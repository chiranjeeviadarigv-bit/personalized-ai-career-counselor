import asyncio
import re
from typing import List

from core.llm import llm
from schemas.models import DailyPlannerPlan

try:
    from ddgs import DDGS  # type: ignore
except ImportError:
    from duckduckgo_search import DDGS  # type: ignore

STOP_WORDS = {
    "the", "a", "an", "some", "good", "famous", "nearby", "local", "morning",
    "afternoon", "evening", "tomorrow", "today", "office", "work", "temple",
    "mall", "market", "lunch", "dinner", "breakfast", "restaurant", "hotel",
    "park", "beach", "tourist", "place", "places", "shopping", "school",
    "college", "bank", "hospital", "home", "my", "our", "for", "on", "with",
}


def _detect_destination_city(user_plans: str, origin_city: str) -> str:
    for match in re.finditer(
        r"\b(?:travel\s+to|go\s+to|going\s+to|visit|reach|to|go)\s+([a-zA-Z]{3,24}(?:\s+[a-zA-Z]{3,20})?)",
        user_plans,
        flags=re.IGNORECASE,
    ):
        words = [w for w in match.group(1).strip().split() if w.lower() not in STOP_WORDS]
        if words:
            return " ".join(w.capitalize() for w in words)
    return origin_city


def _search_geo_spots_sync(target_city: str, user_plans: str) -> List[dict]:
    results: List[dict] = []
    queries = [
        f"{user_plans} in {target_city} timings address",
        f"best places {target_city} temples tourist spots malls restaurants",
    ]
    try:
        with DDGS() as ddgs:
            for q in queries:
                hits = list(ddgs.text(q, max_results=4))
                for h in hits:
                    title = (h.get("title") or "").strip()
                    href = (h.get("href") or "").strip()
                    body = (h.get("body") or "").strip()
                    if title and href and not any(r["url"] == href for r in results):
                        results.append({"title": title, "url": href, "snippet": body[:180]})
    except Exception:
        pass
    return results[:8]


async def generate_daily_schedule_and_spots(
    location: str,
    user_plans: str,
    start_time: str = "08:00 AM",
    travel_mode: str = "Car / Auto / Local Transit",
    language: str = "English",
    age_group: str = "31-60",
) -> dict:
    clean_loc = (location or "Visakhapatnam, Andhra Pradesh").strip()
    origin_city = clean_loc.split(",")[0].strip() or "Visakhapatnam"
    target_city = _detect_destination_city(user_plans, origin_city)

    web_hits = await asyncio.to_thread(_search_geo_spots_sync, target_city, user_plans)

    architect = llm.with_structured_output(DailyPlannerPlan)
    prompt = f"""
    You are a dual-agent system:
    - **Agent 11 (Geo-Local Places & Web Spot Scout)**: Identifies real destinations, transit hubs, business districts, temples/religious centers, tourist spots, malls, or dining places in **{target_city}** (departing from **{origin_city}** if intercity) using the live web snippets below.
    - **Agent 12 (Daily Schedule Architect)**: Organizes the visitor's requested activities into a practical, chronological time-blocked daily schedule starting at **{start_time}** via **{travel_mode}**, tailored for age group **{age_group}**.

    Target Language: **{language}** (Write `summary_message`, `highlights_and_timings`, `activity_title`, and `practical_guidelines` strictly in {language}).
    Origin Location: {clean_loc} | Destination City: {target_city}
    Visitor's Input / Desired Activities: {user_plans}
    Live Web Search Findings: {web_hits}
    """
    plan = await architect.ainvoke(prompt)
    return plan.model_dump()
