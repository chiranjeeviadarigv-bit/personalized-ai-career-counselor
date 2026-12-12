import urllib.parse
from typing import Optional
from langgraph.graph import END, StateGraph

from core.llm import llm
from schemas.models import (
    AgentState,
    FinalCareerPlan,
    InterviewFeedback,
    MentalAbilityReport,
    PortalJobList,
    SeniorCitizenPlan,
    StudentProfile,
    StudentUnder16Plan,
)


def classify_age_cohort(age_years: Optional[int], raw_group: str = "") -> str:
    if age_years is not None and age_years > 0:
        if age_years <= 16:
            return "student_under_16"
        if age_years <= 30:
            return "youth_17_30"
        if age_years <= 60:
            return "professional_31_60"
        return "senior_61_plus"

    cleaned = (raw_group or "").strip().lower()
    if "16" in cleaned or "under" in cleaned or "student" in cleaned:
        return "student_under_16"
    if "17" in cleaned or "18" in cleaned or "30" in cleaned or "youth" in cleaned:
        return "youth_17_30"
    if "31" in cleaned or "60" in cleaned or "educator" in cleaned or "employed" in cleaned:
        return "professional_31_60"
    if "61" in cleaned or "senior" in cleaned or "+" in cleaned:
        return "senior_61_plus"
    return "youth_17_30"


def intake_profiler_agent(state: AgentState):
    cohort = classify_age_cohort(state.get("age_years"), state.get("age_group", ""))
    if state.get("mode") == "interview":
        return {"profile": {"intent": "mock_interview", "age_cohort": cohort}}

    extractor = llm.with_structured_output(StudentProfile)
    prompt = f"""
    You are Agent 1 (Intake & Age-Cohort Classifier).
    Target Language: {state['language']} (Write `reply_text` strictly in this language).
    Visitor Age: {state.get('age_years') or 'Not explicitly numeric'} -> Classified Cohort: {cohort}
    Visitor State / Location: {state['location']} ({state['state_name']})
    Gender: {state['gender']} | Health: {state['health_notes']} | Societal: {state['societal_status']}

    COHORT ROUTING RULES:
    - If `age_cohort` == 'student_under_16' (Age <= 16): set `intent='student_under_16'`.
    - If `age_cohort` == 'senior_61_plus' (Age >= 61): set `intent='senior_61_plus'`.
    - If `age_cohort` in ('youth_17_30', 'professional_31_60'):
      * Set `intent='recommend_careers'` if the user asks for career/role/upskilling guidance, uploads a resume, or clicks a domain explorer track; otherwise `'chat_followup'` or `'needs_info'`.

    History: {state['history']}
    Resume: {state['pdf_text'][:3000]}
    Message: {state['user_message']}
    """
    profile = extractor.invoke(prompt)
    profile.age_cohort = cohort

    msg_lower = state["user_message"].lower()
    if cohort == "student_under_16" or any(
        k in msg_lower for k in ("ncert", "diksha", "swayam", "study material", "syllabus", "olympiad", "textbook")
    ):
        profile.intent = "student_under_16"
    elif cohort == "senior_61_plus" or any(
        k in msg_lower
        for k in ("devotional", "temple", "bhajan", "meditation", "peace", "spiritual", "senior citizen", "pranayama")
    ):
        profile.intent = "senior_61_plus"
    elif cohort in ("youth_17_30", "professional_31_60"):
        profile.intent = "recommend_careers"

    if profile.intent in ("needs_info", "chat_followup"):
        return {
            "profile": profile.model_dump(),
            "final_output": {
                "reply_message": profile.reply_text,
                "age_cohort": cohort,
                "recommended_careers": None,
            },
        }
    return {"profile": profile.model_dump()}


def student_under_16_agent(state: AgentState):
    curator = llm.with_structured_output(StudentUnder16Plan)
    loc = state.get("location") or state.get("state_name") or "India"
    prompt = f"""
    You are Agent 3 (School Student Academic, Competitive Exam & Future Mentor for Age <= 16).
    Language: {state['language']} (Write ALL text fields in {state['language']}).
    Visitor Age: {state.get('age_years') or '<= 16'} | Region/State: {loc}
    Student Query/Profile: {state['profile']} | Message: {state['user_message']}

    Provide:
    1. `reply_message`: Encouraging guidance tailored to a school student in {loc}.
    2. `competitive_exams`: 4 relevant exams for school students in {loc}/India (e.g., NTSE, NMMS, Science & Math Olympiads, State Talent Search, JEE/NEET Foundation).
    3. `future_guidelines`: 3 practical future study & career-foundation guidelines.
    4. `resources`: 5 free standard & local educational portals including NCERT Textbooks & ePathshala, Local State Board / SCERT Educational Portal for {loc}, DIKSHA, SWAYAM, and Khan Academy India.
    """
    plan = curator.invoke(prompt)
    return {
        "final_output": {
            "reply_message": plan.reply_message,
            "age_cohort": "student_under_16",
            "student_plan": {
                "student_class_or_stage": plan.student_class_or_stage,
                "board_name": plan.board_name,
                "interests_matched": plan.interests_matched,
                "enquiry_questions": plan.enquiry_questions or [
                    "Which class/grade are you currently studying in?",
                    "Which education board do you follow (State Board, CBSE, or ICSE)?",
                    "Which subjects or topics interest you most?",
                ],
                "competitive_exams": plan.competitive_exams,
                "live_exam_notifications": [n.model_dump() for n in plan.live_exam_notifications],
                "future_guidelines": plan.future_guidelines,
            },
            "edtech_resources": [r.model_dump() for r in plan.resources],
            "recommended_careers": None,
        }
    }


def senior_citizen_agent(state: AgentState):
    advisor = llm.with_structured_output(SeniorCitizenPlan)
    loc = state.get("location") or state.get("state_name") or "India"
    health = state.get("health_notes") or "General senior wellness & gentle mobility"
    prompt = f"""
    You are a warm, deeply respectful Senior Citizen Companion for visitors aged 61 and above.
    Language: {state['language']} (Write ALL text fields strictly in {state['language']}).
    Visitor Age: {state.get('age_years') or '61+'} | State/City: {loc} | Health Notes: {health}
    User Query: {state['user_message']}

    Focus specifically on these 5 pillars of senior life in {loc}:
    1. 'Devotional & Spiritual'
    2. 'Meditation & Inner Peace'
    3. 'Rest & Daily Routine'
    4. 'Local Happenings & Community'
    5. 'Entertainment & Heritage'
    """
    plan = advisor.invoke(prompt)
    return {
        "final_output": {
            "reply_message": plan.reply_message,
            "age_cohort": "senior_61_plus",
            "senior_plan": [item.model_dump() for item in plan.care_pillars],
            "recommended_careers": None,
        }
    }


def psychometric_estimator_agent(state: AgentState):
    estimator = llm.with_structured_output(MentalAbilityReport)
    cohort = (state.get("profile") or {}).get("age_cohort", "youth_17_30")
    role_context = (
        "Unemployed or Employed Student (17–30 years) seeking career launch, internships, or skill growth"
        if cohort == "youth_17_30"
        else "Educator or Employed Professional (31–60 years) seeking leadership, teaching excellence, domain specialization, or career advancement"
    )
    prompt = f"""
    You are Agent 4 (Psychometric & Cognitive Analyst). Write `cognitive_summary` in {state['language']}.
    Target Cohort: {role_context}.
    Location/State: {state['location']} ({state['state_name']})
    Profile: {state['profile']} | Resume: {state['pdf_text'][:2000]} | History: {state['history']}
    """
    report = estimator.invoke(prompt)
    return {"mental_ability": report.model_dump()}


def job_portal_scraper_agent(state: AgentState):
    profile = state.get("profile") or {}
    cohort = profile.get("age_cohort", "youth_17_30")
    skills = [s.replace(".", "") for s in profile.get("extracted_skills", [])[:3]]
    qual = profile.get("qualification", "").replace(".", "").strip()
    loc = (state.get("location") or state.get("state_name") or "Visakhapatnam").strip()
    msg_lower = (state.get("user_message") or "").lower()

    primary_role = f"{' '.join(skills[:2]) or qual or 'Specialist'}".strip()
    encoded_role = urllib.parse.quote_plus(primary_role)
    encoded_loc = urllib.parse.quote_plus(loc)
    slug_role = urllib.parse.quote(primary_role.lower().replace(" ", "-"))
    city_only = loc.split(",")[0].strip() or "Visakhapatnam"
    slug_city = urllib.parse.quote(city_only.lower().replace(" ", "-"))

    if any(k in msg_lower for k in ("teacher", "faculty", "professor", "lecturer", "school", "college")):
        portals = [
            ("FacultyPlus (Academic Classifieds)", f"https://www.facultyplus.com/?s={encoded_role}"),
            ("FacultyTick (Teaching & College Jobs)", f"https://www.facultytick.com/?s={encoded_role}"),
            ("Indeed India (Schools & Colleges)", f"https://in.indeed.com/jobs?q={encoded_role}&l={urllib.parse.quote_plus(city_only)}"),
            ("LinkedIn Academic", f"https://www.linkedin.com/jobs/search/?keywords={encoded_role}&location={encoded_loc}"),
            ("Naukri Education", f"https://www.naukri.com/{slug_role}-jobs-in-{slug_city}"),
        ]
    elif any(k in msg_lower for k in ("government", "govt", "psu", "departmental")):
        portals = [
            ("National Career Service (NCS)", "https://www.ncs.gov.in"),
            ("iGOT Karmayogi Bharat", "https://igotkarmayogi.gov.in"),
            ("UPSC / Departmental Notices", "https://upsc.gov.in"),
        ]
    elif any(k in msg_lower for k in ("entrepreneur", "business", "startup", "msme")):
        portals = [
            ("Udyam MSME Registration", "https://udyamregistration.gov.in"),
            ("GeM Seller Portal", "https://gem.gov.in"),
            ("Startup India Seed Fund", "https://www.startupindia.gov.in"),
        ]
    elif any(k in msg_lower for k in ("unorganized", "trade", "freelancer", "artisan")):
        portals = [
            ("PM Vishwakarma Portal", "https://pmvishwakarma.gov.in"),
            ("Apna Local Skilled Jobs", f"https://apna.co/jobs?search={encoded_role}&location={urllib.parse.quote_plus(city_only)}"),
            ("Quikr Local Classifieds", f"https://www.quikr.com/jobs/{slug_role}+{slug_city}"),
        ]
    else:
        portals = [
            ("LinkedIn", f"https://www.linkedin.com/jobs/search/?keywords={encoded_role}&location={encoded_loc}"),
            ("Naukri", f"https://www.naukri.com/{slug_role}-jobs-in-{slug_city}"),
            ("Glassdoor", f"https://www.glassdoor.co.in/Job/jobs.htm?sc.keyword={encoded_role}&locT=C&locKeyword={encoded_loc}"),
            ("Indeed India", f"https://in.indeed.com/jobs?q={encoded_role}&l={urllib.parse.quote_plus(city_only)}"),
            ("Local Classifieds (Apna)", f"https://apna.co/jobs?search={encoded_role}&location={urllib.parse.quote_plus(city_only)}"),
        ]

    scorer = llm.with_structured_output(PortalJobList)
    prompt = f"""
    You are Agent 5 (Sector-Aware Multi-Portal & Local Classifieds Aggregator).
    Do NOT assume the visitor's profession unless stated in their message/profile.
    Cohort: {cohort} | User Message: {state.get('user_message')}
    Profile: {profile} | Location/State: {loc} | Language: {state['language']}.
    Generate tailored `PortalJobMatch` entries using these exact sector-matched URLs:
    {portals}
    """
    ranked = scorer.invoke(prompt)
    return {"live_jobs": [j.model_dump() for j in ranked.jobs]}


def scheme_grant_advisor_agent(state: AgentState):
    cohort = (state.get("profile") or {}).get("age_cohort", "youth_17_30")
    loc = state.get("location") or state.get("state_name") or "Andhra Pradesh"
    societal = state.get("societal_status") or "General"
    gender = state.get("gender") or "Not specified"
    prompt = f"""
    List 3 real Indian central or {loc} state government schemes/fellowships/grants (comma-separated plain text only) for:
    Cohort: {cohort} | State/Location: {loc} | Societal Status: {societal} | Gender: {gender}.
    """
    res = llm.invoke(prompt)
    schemes = [s.strip() for s in str(res.content).split(",") if s.strip()][:4]
    return {"schemes": schemes}


def career_strategist_agent(state: AgentState):
    planner = llm.with_structured_output(FinalCareerPlan)
    cohort = (state.get("profile") or {}).get("age_cohort", "youth_17_30")
    loc = state.get("location") or state.get("state_name") or "Visakhapatnam, Andhra Pradesh"
    cohort_desc = (
        "Unemployed or Employed Student (Ages 17–30): focus on internships, entry/mid roles, higher studies, and skill certifications"
        if cohort == "youth_17_30"
        else "Educator or Employed Person (Ages 31–60): focus on senior roles, academic/corporate leadership, faculty fellowships, or domain transitions"
    )
    prompt = f"""
    You are Agent 7 (Senior Career Strategist & Geolocation Architect).
    Write `reply_message`, `work_mode_and_fit`, `key_skills`, and `next_steps` strictly in **{state['language']}**.

    Visitor Cohort: {cohort_desc}
    Detected State / City: {loc}
    Profile: {state['profile']}
    Psychometric Report: {state.get('mental_ability')}
    Support Schemes: {state.get('schemes')}
    Health Needs: {state['health_notes'] or 'None'}

    Prioritize opportunities in {loc} and major nearby hubs, providing accurate decimal `latitude` and `longitude` for each `city_name`.
    """
    plan = planner.invoke(prompt)
    return {
        "final_output": {
            "reply_message": plan.reply_message,
            "age_cohort": cohort,
            "recommended_careers": [c.model_dump() for c in plan.recommended_careers],
            "mental_ability": state.get("mental_ability"),
            "live_jobs": state.get("live_jobs"),
        }
    }


def mock_interview_agent(state: AgentState):
    evaluator = llm.with_structured_output(InterviewFeedback)
    prompt = f"""
    You are Agent 9 & 10 (Live Camera Mock Interviewer & Behavioral Evaluator).
    Target Role: {state['target_role'] or 'Professional Role'} | Language: {state['language']}.
    History: {state['history']} | Candidate Answer: {state['user_message']}
    Welcome the candidate on camera and ask Question 1 if starting, or score `communication_score` & `technical_depth_score` (1-100), give a camera presence `confidence_tip`, and ask the next question.
    """
    feedback = evaluator.invoke(prompt)
    return {
        "final_output": {
            "reply_message": feedback.interviewer_reply,
            "interview_feedback": feedback.model_dump(),
            "recommended_careers": None,
        }
    }


def route_after_intake(state: AgentState):
    intent = (state.get("profile") or {}).get("intent")
    if intent == "mock_interview":
        return "mock_interview"
    if intent == "student_under_16":
        return "student_under_16"
    if intent == "senior_61_plus":
        return "senior_citizen"
    if intent == "recommend_careers":
        return "psychometric"
    return END


def build_agent_graph():
    workflow = StateGraph(AgentState)
    workflow.add_node("intake_profiler", intake_profiler_agent)
    workflow.add_node("student_under_16", student_under_16_agent)
    workflow.add_node("senior_citizen", senior_citizen_agent)
    workflow.add_node("psychometric", psychometric_estimator_agent)
    workflow.add_node("job_scraper", job_portal_scraper_agent)
    workflow.add_node("scheme_advisor", scheme_grant_advisor_agent)
    workflow.add_node("strategist", career_strategist_agent)
    workflow.add_node("mock_interview", mock_interview_agent)

    workflow.set_entry_point("intake_profiler")
    workflow.add_conditional_edges(
        "intake_profiler",
        route_after_intake,
        {
            "student_under_16": "student_under_16",
            "senior_citizen": "senior_citizen",
            "psychometric": "psychometric",
            "mock_interview": "mock_interview",
            END: END,
        },
    )
    workflow.add_edge("student_under_16", END)
    workflow.add_edge("senior_citizen", END)
    workflow.add_edge("psychometric", "job_scraper")
    workflow.add_edge("job_scraper", "scheme_advisor")
    workflow.add_edge("scheme_advisor", "strategist")
    workflow.add_edge("strategist", END)
    workflow.add_edge("mock_interview", END)

    return workflow.compile()


agent_app = build_agent_graph()
