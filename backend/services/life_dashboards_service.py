from datetime import datetime
from zoneinfo import ZoneInfo

from core.llm import llm
from schemas.models import AuspiciousCalendarResponse, FinancialAssessmentResponse


def detect_calendar_system_from_text(text: str, override_system: str = "") -> tuple[str, str]:
    if override_system and override_system.strip() and override_system.lower() != "auto":
        return override_system.strip(), "Manual Selection"
    low = (text or "").lower()
    if any(k in low for k in ("islam", "islamic", "muslim", "ramadan", "eid", "hijri", "masjid", "quran")):
        return "Standard Islamic Calendar", "Islamic / Muslim context detected"
    if any(k in low for k in ("jain", "jainism", "mahavir", "paryushan", "tirthankar", "digambar", "shwetambar")):
        return "Standard Jain Calendar", "Jain context detected"
    if any(k in low for k in ("buddh", "buddhist", "buddha", "dhamma", "sangha", "vesak", "pali")):
        return "Standard Buddhist Calendar", "Buddhist context detected"
    if any(k in low for k in ("hindu", "sanatan", "panchang", "muhurat", "ekadashi", "navaratri", "diwali", "puja")):
        return "Auspicious Hindu Calendar", "Hindu / Sanatan context detected"
    if any(k in low for k in ("christian", "church", "secular", "indian calendar", "saka", "national calendar")):
        return "Standard Indian Calendar", "Standard Indian Calendar context"
    return "Auspicious Hindu Calendar", "Default Auspicious Hindu Calendar"


async def build_auspicious_calendar_guidance(
    context_text: str = "",
    preferred_system: str = "auto",
    location: str = "Visakhapatnam, Andhra Pradesh",
    language: str = "English",
) -> dict:
    now_ist = datetime.now(ZoneInfo("Asia/Kolkata"))
    day_time_str = now_ist.strftime("%A, %d %b %Y • %I:%M:%S %p IST")
    cal_system, trigger = detect_calendar_system_from_text(context_text, preferred_system)

    analyzer = llm.with_structured_output(AuspiciousCalendarResponse)
    prompt = f"""
    You are the Sacred & Cultural Calendar Agent.
    Active Calendar System: **{cal_system}** (Trigger: {trigger}).
    Current Day & Time: **{day_time_str}** | Location: **{location}**.
    Target Language: **{language}** (Write `calendar_date_label`, `auspicious_windows`, and `observance_notes` strictly in {language}).

    Provide accurate, respectful guidance matching `{cal_system}` for `{day_time_str}`:
    - If 'Auspicious Hindu Calendar': include Panchang/Tithi/Nakshatra/Muhurat guidance and Abhijit/auspicious daytime windows.
    - If 'Standard Islamic Calendar': include Hijri calendar guidance, daily Salah (prayer) focus windows, and Jumu'ah/weekly reflections.
    - If 'Standard Jain Calendar': include Tirthankar/Samayik/Pratikraman & mindful ahimsa/austerity windows.
    - If 'Standard Buddhist Calendar': include Buddhist Era / Uposatha / Metta & mindfulness meditation windows.
    - If 'Standard Indian Calendar': include Indian National Calendar (Saka) & Gregorian civic/observance notes.
    """
    res = await analyzer.ainvoke(prompt)
    data = res.model_dump()
    data["calendar_system"] = cal_system
    data["detected_religion_trigger"] = trigger
    data["current_day_and_time"] = day_time_str
    return data


def classify_economic_indicator(
    monthly_income: float,
    monthly_loans: float,
    monthly_obligations: float,
    total_assets: float,
    total_liabilities: float,
    residence_status: str,
) -> tuple[str, int]:
    net_worth = total_assets - total_liabilities
    monthly_surplus = monthly_income - monthly_loans - monthly_obligations
    debt_to_income = (monthly_loans / monthly_income) if monthly_income > 0 else 1.0

    # Annualized household income heuristic (INR)
    annual_income = monthly_income * 12
    if annual_income <= 150000 and total_assets < 300000:
        tier = "Below Poverty Line"
    elif annual_income <= 450000:
        tier = "Low Income Range"
    elif annual_income <= 1500000:
        tier = "Middle Class"
    elif annual_income <= 3500000 or net_worth >= 15000000:
        tier = "Sounds Rich"
    else:
        tier = "Luxurious & Premium Class"

    score = 65
    if monthly_surplus > 0:
        score += 15
    else:
        score -= 20
    if net_worth > 0:
        score += 10
    else:
        score -= 15
    if debt_to_income < 0.35:
        score += 10
    elif debt_to_income > 0.55:
        score -= 15
    if "owned" in (residence_status or "").lower():
        score += 5

    return tier, max(15, min(98, score))


async def build_financial_assessment_guidance(
    income_source: str,
    monthly_income: float,
    monthly_loans: float,
    monthly_obligations: float,
    residence_status: str,
    total_assets: float,
    total_liabilities: float,
    language: str = "English",
) -> dict:
    tier, score = classify_economic_indicator(
        monthly_income=monthly_income,
        monthly_loans=monthly_loans,
        monthly_obligations=monthly_obligations,
        total_assets=total_assets,
        total_liabilities=total_liabilities,
        residence_status=residence_status,
    )
    net_worth = total_assets - total_liabilities
    surplus = monthly_income - monthly_loans - monthly_obligations

    analyzer = llm.with_structured_output(FinancialAssessmentResponse)
    prompt = f"""
    You are the Personal Financial & Economic Indicator Agent.
    Economic Indicator Classification: **{tier}** | Financial Health Score: {score}/100.
    Income Source: {income_source or 'Not specified'} | Monthly Income/Salary: ₹{monthly_income:,.0f}
    Monthly Running Loans/EMIs: ₹{monthly_loans:,.0f} | Domestic Obligations: ₹{monthly_obligations:,.0f}
    Monthly Surplus/Deficit: ₹{surplus:,.0f} | Residence Status: {residence_status or 'Not specified'}
    Total Assets: ₹{total_assets:,.0f} | Total Liabilities: ₹{total_liabilities:,.0f} | Net Worth: ₹{net_worth:,.0f}
    Target Language: **{language}** (Write `assessment_summary` and `action_recommendations` strictly in {language}).

    Provide a clear, empathetic, practical financial assessment explaining why the visitor falls into `{tier}` and give 3-4 concrete next steps.
    """
    res = await analyzer.ainvoke(prompt)
    data = res.model_dump()
    data["economic_tier"] = tier
    data["financial_health_score"] = score
    data["net_worth_inr"] = net_worth
    data["monthly_surplus_inr"] = surplus
    return data


def build_senior_facilities_guidance(location: str, assistance_type: str = "", language: str = "English") -> dict:
    city_only = (location or "Visakhapatnam").split(",")[0].strip() or "Visakhapatnam"
    return {
        "location": location,
        "assistance_requested": assistance_type or "General Senior Assistance",
        "language": language,
        "official_portals": [
            {"name": "NSAP Pension Portal (Govt of India)", "url": "https://nsap.nic.in"},
            {"name": "myScheme Senior Citizen Schemes (Govt of India)", "url": "https://www.myscheme.gov.in"},
            {"name": "Reserve Bank of India (Banking & Senior Rules)", "url": "https://www.rbi.org.in"},
            {"name": "National Health Portal (Govt of India)", "url": "https://nhp.gov.in"},
        ],
        "regional_focus": city_only,
    }


def build_physical_fitness_wellbeing_guidance(location: str, sport_or_goal: str = "Fitness", language: str = "English") -> dict:
    city_only = (location or "Visakhapatnam").split(",")[0].strip() or "Visakhapatnam"
    return {
        "location": location,
        "sport_or_goal": sport_or_goal,
        "language": language,
        "gyms_search_url": f"https://www.google.com/maps/search/?api=1&query=gyms+and+fitness+centres+near+{city_only}",
        "health_centres_search_url": f"https://www.google.com/maps/search/?api=1&query=health+centres+near+{city_only}",
        "sports_events_search_url": f"https://www.google.com/maps/search/?api=1&query=sports+events+stadium+near+{city_only}",
        "official_portals": [
            {"name": "Khelo India (Govt of India)", "url": "https://kheloindia.gov.in"},
            {"name": "Fit India Movement (Govt of India)", "url": "https://fitindia.gov.in"},
        ],
    }


def build_dynamic_readjustment_guidance(
    new_language: str,
    new_location: str,
    age_group: str = "17-30",
) -> dict:
    city_only = (new_location or "Visakhapatnam").split(",")[0].strip() or "Visakhapatnam"
    return {
        "agent": "Dynamic Context & Readjustment Agent",
        "active_language": new_language,
        "active_location": new_location,
        "city_focus": city_only,
        "age_group": age_group,
        "readjusted_modules": [
            "Voice Engine & Bilingual Output Language",
            "Regional Portals, Local Classifieds & Geo-Location",
            "Daily Schedule, News, Sports & Senior Govt Portals",
        ],
    }
