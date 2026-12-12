from typing import List, Optional, TypedDict
from pydantic import BaseModel, Field


class StudentProfile(BaseModel):
    intent: str = Field(
        description="One of: 'needs_info', 'student_under_16', 'senior_61_plus', 'recommend_careers', 'mock_interview', or 'chat_followup'"
    )
    age_cohort: str = Field(
        description="One of: 'student_under_16', 'youth_17_30', 'professional_31_60', 'senior_61_plus'"
    )
    reply_text: str = Field(description="Response in user's selected language")
    qualification: str = Field(default="")
    interests: List[str] = Field(default_factory=list)
    extracted_skills: List[str] = Field(default_factory=list)


class OpenEdResource(BaseModel):
    portal_name: str = Field(
        description="e.g., 'DIKSHA (Govt of India)', 'SWAYAM', 'NCERT ePathshala', 'Khan Academy India', 'Olympiad / NTSE Prep'"
    )
    course_title: str = Field(description="Curriculum module, study guide, or competitive exam prep track")
    subject_area: str = Field(description="Target school subject, competitive exam, or future skill stream")
    description: str = Field(description="1-sentence learning benefit in user's selected language")
    url: str = Field(description="Official open-standard portal URL")


class CompetitiveExamNotification(BaseModel):
    exam_name: str
    conducting_body: str
    qualification_eligibility: str
    notification_status: str
    url: str


class StudentUnder16Plan(BaseModel):
    reply_message: str = Field(
        description="Warm, motivating student guidance enquiring about class, board & interests while presenting the pocket reference guide in selected language"
    )
    student_class_or_stage: str = Field(default="Classes 6–10")
    board_name: str = Field(default="State Board / CBSE")
    interests_matched: List[str] = Field(default_factory=list)
    enquiry_questions: List[str] = Field(default_factory=list)
    competitive_exams: List[str] = Field(
        description="Relevant school competitive exams e.g., Olympiads, NTSE, NMMS, JEE/NEET Foundation"
    )
    live_exam_notifications: List[CompetitiveExamNotification] = Field(default_factory=list)
    future_guidelines: List[str] = Field(
        description="3 clear academic & stream-selection guidelines for school students"
    )
    resources: List[OpenEdResource]


class SeniorCareItem(BaseModel):
    category: str = Field(
        description="One of: 'Religious & Spiritual', 'Entertainment & Culture', 'Rest & Daily Routine', 'Health & Wellness'"
    )
    title: str = Field(description="Activity, devotional broadcast, health habit, or restful practice")
    details: str = Field(description="Practical, respectful guidance tailored to senior citizens in selected language")
    action_link: str = Field(
        default="https://wavespb.com",
        description="Relevant portal link such as Waves OTT or national senior helpline",
    )


class SeniorCitizenPlan(BaseModel):
    reply_message: str = Field(
        description="Warm, deeply respectful response tailored to a Senior Citizen (61+) in selected language"
    )
    care_pillars: List[SeniorCareItem]


class MentalAbilityReport(BaseModel):
    dominant_aptitude: str
    logical_reasoning_score: int
    emotional_resilience_score: int
    learning_agility_score: int
    cognitive_summary: str


class PortalJobMatch(BaseModel):
    portal_name: str
    role_title: str
    relevancy_score: int
    match_reason: str
    salary_or_insight: str
    url: str


class PortalJobList(BaseModel):
    jobs: List[PortalJobMatch]


class CareerOption(BaseModel):
    title: str
    match_score: int
    avg_salary_inr: str
    city_name: str
    latitude: float
    longitude: float
    work_mode_and_fit: str
    societal_support_schemes: List[str]
    entrance_exams: List[str]
    key_skills: List[str]
    next_steps: List[str]


class FinalCareerPlan(BaseModel):
    reply_message: str
    recommended_careers: List[CareerOption]


class InterviewFeedback(BaseModel):
    interviewer_reply: str
    communication_score: int
    technical_depth_score: int
    confidence_tip: str


class WavesBroadcastItem(BaseModel):
    channel_or_station: str
    program_title: str
    category: str
    airing_slot: str
    watch_url: str


class WavesSchedule(BaseModel):
    current_ist_time: str
    broadcasts: List[WavesBroadcastItem]


class AppearanceCoachReport(BaseModel):
    overall_score: int = Field(description="Score from 1 to 100")
    analysis_mode: str = Field(default="AI Vision")
    observed_dress_sense: str = Field(
        description="Specific description of the clothing type, color, neckline/collar, and dress sense observed in the webcam photo in target language"
    )
    attire_status: str = Field(description="One of: 'Proper', 'Needs Correction'")
    grooming_and_attire: str = Field(
        description="Direct, constructive evaluation and correction of dress sense and occasion appropriateness in target language"
    )
    observed_facial_neatness: str = Field(
        description="Specific assessment of facial neatness, hair parting/stray strands, mustache/beard trim, and facial skin freshness observed in target language"
    )
    hairstyle_status: str = Field(description="One of: 'Neat', 'Needs Correction'")
    hairstyle_and_facial_grooming: str = Field(
        description="Direct, respectful direction on hairstyle and facial grooming in target language"
    )
    background_status: str = Field(description="One of: 'Clean', 'Needs Correction'")
    lighting_and_background: str = Field(
        description="Direct, actionable direction on background clutter, curtains/doorways/objects behind, and facial lighting in target language"
    )
    posture_and_framing: str = Field(
        description="Direction on posture, shoulder alignment, and eye-level camera framing in target language"
    )
    spoken_summary: str = Field(
        description="A concise 3-4 sentence spoken audio coach summary strictly in the user's selected target language stating observed dress sense, facial neatness, and exact corrections"
    )
    actionable_tips: List[str] = Field(
        description="4 immediate, respectful, step-by-step dress sense, facial neatness, and background corrections strictly in target language"
    )


class PoseAssessRequest(BaseModel):
    language: str = "English"
    brightness_score: float
    face_centered: bool
    distance_status: str = "optimal"
    head_tilt_degrees: float = 0.0


class HealthAssessRequest(BaseModel):
    language: str = "English"
    age_group: str = "17-30"
    sleep_hours: float = 7.0
    water_glasses: int = 7
    screen_hours: float = 6.0
    stress_level: int = 4
    activity_minutes: int = 30
    symptoms_or_notes: Optional[str] = ""


class AgentState(TypedDict):
    mode: str
    target_role: str
    age_years: Optional[int]
    age_group: str
    user_message: str
    history: str
    pdf_text: str
    language: str
    location: str
    state_name: str
    gender: str
    health_notes: str
    societal_status: str
    profile: Optional[dict]
    mental_ability: Optional[dict]
    live_jobs: List[dict]
    schemes: List[str]
    final_output: dict


class GeoPlaceRecommendation(BaseModel):
    category: str = Field(
        description="One of: 'Temple & Religious', 'Tourist & Heritage', 'Market & Shopping Mall', 'Food & Dining', or 'Civic / Errand'"
    )
    place_name: str = Field(description="Specific real place name near the user's geological location")
    area_and_distance: str = Field(description="Neighborhood/locality and approximate distance from city center")
    highlights_and_timings: str = Field(
        description="Practical visiting guidelines, darshan/opening timings, or specialty dishes in target language"
    )
    directions_url: str = Field(description="Direct Google Maps directions URL")
    web_info_url: str = Field(description="Relevant official web source, tourism portal, or search reference URL")


class DailyScheduleSlot(BaseModel):
    time_slot: str = Field(description="e.g., '07:30 AM – 09:30 AM'")
    activity_title: str = Field(description="Clear task or destination stop in target language")
    category: str = Field(description="e.g., 'Religious / Temple', 'Tourism', 'Dining / Lunch', 'Shopping / Market', 'Personal Task'")
    location_name: str = Field(description="Specific venue or area name")
    practical_guidelines: str = Field(description="Actionable tip, dress code, crowd tip, or travel buffer note in target language")
    directions_url: str = Field(description="Google Maps directions link for this stop")
    web_url: str = Field(description="Web reference link for this stop")


class DailyPlannerPlan(BaseModel):
    summary_message: str = Field(
        description="Warm, practical overview of the day's schedule and local spots strictly in the visitor's target language"
    )
    recommended_places: List[GeoPlaceRecommendation]
    schedule_slots: List[DailyScheduleSlot]


class AuspiciousCalendarResponse(BaseModel):
    calendar_system: str = Field(
        description="One of: 'Auspicious Hindu Calendar', 'Standard Islamic Calendar', 'Standard Jain Calendar', 'Standard Buddhist Calendar', or 'Standard Indian Calendar'"
    )
    detected_religion_trigger: str = Field(default="Default / Hindu")
    current_day_and_time: str = Field(description="Day of week and live time")
    calendar_date_label: str = Field(description="Corresponding calendar date/tithi/hijri/era label")
    auspicious_windows: List[str] = Field(description="2 to 4 auspicious windows, observances, or daily guidance items in target language")
    observance_notes: str = Field(description="Practical guidance in target language")


class FinancialAssessmentResponse(BaseModel):
    economic_tier: str = Field(
        description="One of: 'Below Poverty Line', 'Low Income Range', 'Middle Class', 'Sounds Rich', or 'Luxurious & Premium Class'"
    )
    financial_health_score: int = Field(description="Score from 1 to 100")
    net_worth_inr: float = Field(description="Assets minus liabilities")
    monthly_surplus_inr: float = Field(description="Monthly income minus loans and domestic obligations")
    assessment_summary: str = Field(description="Clear, practical assessment strictly in target language")
    action_recommendations: List[str] = Field(description="3 to 4 actionable financial steps strictly in target language")
