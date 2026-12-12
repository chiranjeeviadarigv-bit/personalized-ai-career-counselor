import urllib.parse
from fastapi import APIRouter, Form
from services.life_dashboards_service import (
    build_auspicious_calendar_guidance,
    build_financial_assessment_guidance,
)

router = APIRouter(prefix="/api", tags=["Life, Psych-Health & Sports Dashboards"])


@router.post("/auspicious-calendar")
async def get_auspicious_calendar(
    context_text: str = Form(""),
    preferred_system: str = Form("auto"),
    location: str = Form("Visakhapatnam, Andhra Pradesh"),
    language: str = Form("English"),
):
    return await build_auspicious_calendar_guidance(
        context_text=context_text,
        preferred_system=preferred_system,
        location=location,
        language=language,
    )


@router.post("/financial-assess")
async def post_financial_assessment(
    income_source: str = Form(""),
    monthly_income: float = Form(0.0),
    monthly_loans: float = Form(0.0),
    monthly_obligations: float = Form(0.0),
    residence_status: str = Form("Rented"),
    total_assets: float = Form(0.0),
    total_liabilities: float = Form(0.0),
    language: str = Form("English"),
):
    return await build_financial_assessment_guidance(
        income_source=income_source,
        monthly_income=monthly_income,
        monthly_loans=monthly_loans,
        monthly_obligations=monthly_obligations,
        residence_status=residence_status,
        total_assets=total_assets,
        total_liabilities=total_liabilities,
        language=language,
    )


@router.post("/psych-health")
async def post_psych_health_assessment(
    consent_granted: bool = Form(False),
    mood_observation: str = Form("Calm / Neutral"),
    voice_tone_observation: str = Form("Steady & Clear"),
    estimated_age: int = Form(35),
    location: str = Form("Visakhapatnam, Andhra Pradesh"),
    language: str = Form("English"),
    current_upset: str = Form(""),
    daily_routine: str = Form(""),
    eating_habits: str = Form(""),
    ongoing_medication: str = Form(""),
    physical_symptoms: str = Form(""),
):
    city_only = location.split(",")[0].strip() or "Visakhapatnam"
    clinics_url = f"https://www.google.com/maps/search/?api=1&query={urllib.parse.quote_plus(f'clinics and general physicians near {location}')}"
    has_illness = bool(physical_symptoms.strip()) and physical_symptoms.strip().lower() not in ("none", "no", "nil")
    return {
        "estimated_age_years": estimated_age,
        "estimated_age_range": f"{max(14, estimated_age - 3)}–{estimated_age + 3} yrs",
        "observed_facial_mood": mood_observation,
        "voice_cue_summary": voice_tone_observation,
        "wellbeing_score": 64 if has_illness else 78,
        "confirmed_location": location,
        "follow_up_questions": [
            "Is there any present upset or stressor affecting your mood today?",
            "How have your daily routine and sleep hours been recently?",
            "Are your eating habits regular, and are you taking any ongoing medication?",
        ],
        "natural_remedies": [
            "15–20 minutes of morning sunlight exposure",
            "10 minutes of slow alternate-nostril breathing (Nadi Shodhana)",
            "Warm Tulsi-Ginger or Chamomile herbal infusion",
            "Regular balanced home-cooked meals and hydration",
        ],
        "non_addictive_mood_support": [
            "L-Theanine (100–200 mg) for non-drowsy calm support",
            "Magnesium Glycinate (200–300 mg) for evening relaxation",
            "Ashwagandha / Brahmi adaptogenic support (verify with doctor if on ongoing medication)",
        ],
        "physical_illness_detected": has_illness,
        "clinic_advisory": f"Please visit a nearby clinic or doctor in {city_only} for physical symptoms." if has_illness else f"Nearby clinics in {city_only} are linked if needed.",
        "nearby_clinics_url": clinics_url,
        "spoken_summary": f"Estimated age {estimated_age} years in {location}. Mood observed: {mood_observation}.",
    }


@router.post("/sports-fitness")
async def post_sports_fitness_plan(
    sport_discipline: str = Form("Running / Athletics"),
    fitness_level: str = Form("Intermediate / Club Athlete"),
    primary_goal: str = Form("Stamina, Speed & Match Readiness"),
    training_hours: str = Form("6–10 hrs/week"),
    injury_notes: str = Form(""),
    location: str = Form("Visakhapatnam, Andhra Pradesh"),
    language: str = Form("English"),
):
    city_only = location.split(",")[0].strip() or "Visakhapatnam"
    return {
        "summary_message": f"Sports & Fitness plan for {sport_discipline} ({fitness_level}) in {location} ({language}).",
        "sport_discipline": sport_discipline,
        "fitness_level": fitnessLevel if False else fitness_level,
        "weekly_training_blocks": [
            {"day_focus": "Day 1 & 4 • Sport Skill & Speed", "session_details": f"60 mins {sport_discipline} drills", "intensity": "High"},
            {"day_focus": "Day 2 & 5 • Functional Strength", "session_details": "45 mins core & explosive strength", "intensity": "Moderate-High"},
        ],
        "nutrition_and_hydration": [
            "Complex carbs + light protein 60–90 mins pre-training",
            "Electrolyte hydration + 20–30 g protein within 45 mins post-training",
        ],
        "local_venues_and_portals": [
            {
                "title": f"{sport_discipline} Academies & Stadiums in {city_only}",
                "subtitle": "Google Maps local grounds & coaching",
                "url": f"https://www.google.com/maps/search/?api=1&query={urllib.parse.quote_plus(f'{sport_discipline} academy stadium near {city_only}')}",
            },
            {
                "title": "Khelo India & Sports Authority of India",
                "subtitle": "National athlete schemes & trials",
                "url": "https://kheloindia.gov.in",
            },
        ],
        "live_tournaments": [],
    }


@router.post("/kids-hub")
async def post_kids_hub(
    language: str = Form("English"),
    story_topic: str = Form("Forest Friendship & Moral Tale"),
    location: str = Form("Visakhapatnam, Andhra Pradesh"),
):
    short_lang = language.split(" ")[0] if language else "English"
    city_only = location.split(",")[0].strip() or "Visakhapatnam"
    return {
        "language_label": language,
        "story_title": f"Pip the Clever Rabbit & The Forest Stream ({short_lang})",
        "scenes": [
            {
                "scene_title": "Scene 1: Sunny Morning in Green Valley",
                "animation_emoji": "🐰🌳🦋",
                "bg_gradient": "from-emerald-900 via-green-900 to-slate-900",
                "narration_text": "In a bright green forest, Pip the playful rabbit loved hopping beside the sparkling pond with his friends.",
                "moral_takeaway": "Kindness and friendship make every day brighter.",
            },
            {
                "scene_title": "Scene 2: A Clever Team Idea",
                "animation_emoji": "🦁💡🌈",
                "bg_gradient": "from-amber-900 via-orange-900 to-slate-900",
                "narration_text": "When a fallen branch blocked the stream, Pip gathered all friends together to build a safe bridge.",
                "moral_takeaway": "Working together solves big problems easily.",
            },
        ],
        "cartoon_movies": [
            {
                "title": f"Waves OTT Kids & Indian Cartoons ({short_lang})",
                "platform": "Prasar Bharati Waves OTT",
                "language_tag": short_lang,
                "description": "Kid-safe animated series and folk tales on Waves OTT.",
                "watch_url": "https://wavespb.com",
            },
            {
                "title": f"Panchatantra Animated Moral Movies ({short_lang})",
                "platform": "Curated Kids Animation",
                "language_tag": short_lang,
                "description": f"Classic Panchatantra & moral cartoon stories in {short_lang}.",
                "watch_url": f"https://www.youtube.com/results?search_query={urllib.parse.quote_plus(f'Panchatantra animated stories for kids in {short_lang}')}",
            },
        ],
        "kids_learning_portals": [
            {
                "title": f"StoryWeaver Pratham Books ({short_lang})",
                "category": "Multilingual Picture Books",
                "description": "Free illustrated children's stories in Indian languages.",
                "url": "https://storyweaver.org.in",
            },
            {
                "title": "NASA Space Place for Kids",
                "category": "Space & Science Games",
                "description": "Interactive space games, planets, and astronomy facts.",
                "url": "https://spaceplace.nasa.gov",
            },
            {
                "title": f"Kids Parks & Museums in {city_only}",
                "category": "Local Kids Outings",
                "description": f"Nearby parks, planetariums, and zoos in {location}.",
                "url": f"https://www.google.com/maps/search/?api=1&query={urllib.parse.quote_plus(f'kids park science museum zoo in {location}')}",
            },
        ],
    }
