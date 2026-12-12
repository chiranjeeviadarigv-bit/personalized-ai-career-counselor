from fastapi import APIRouter, Form
from langchain_core.messages import HumanMessage

from core.llm import llm
from schemas.models import AppearanceCoachReport, HealthAssessRequest, PoseAssessRequest

router = APIRouter(prefix="/api", tags=["Vision & Wellness"])


@router.post("/appearance")
async def analyze_appearance(
    image_base64: str = Form(...),
    occasion: str = Form("Job Interview / Video Call"),
    age_group: str = Form("17-30"),
    language: str = Form("English"),
):
    clean_b64 = image_base64.split(",", 1)[-1].strip()
    analyzer = llm.with_structured_output(AppearanceCoachReport)

    prompt_text = f"""
    You are a live camera-based Personal Appearance, Dress Sense & Facial Neatness Coach. Explicitly identify the exact garment color, collar/neckline, hairstyle, and facial neatness visible in the photo in `observed_dress_sense` and `observed_facial_neatness`.
    Target Language: {language} (Write ALL text fields and `spoken_summary` strictly in {language}).
    Occasion: {occasion} | Age Group: {age_group}.

    Carefully inspect the live webcam image for:
    1. **Dress / Attire (`grooming_and_attire` & `attire_status`)**: Check if the person's clothing is appropriate for '{occasion}'. If they are wearing a casual t-shirt, wrinkled shirt, unbuttoned collar, or informal home wear when formal/smart attire is expected, set `attire_status='Needs Correction'` and give clear, respectful directions on how to correct their dress (e.g., switch to a collared formal shirt/blazer, button up neatly, adjust collar).
    2. **Hairstyle & Grooming (`hairstyle_and_facial_grooming` & `hairstyle_status`)**: Check if the hairstyle is neat and combed. If hair is messy, uncombed, or falling across the forehead/face, set `hairstyle_status='Needs Correction'` and give clear directions to comb/tidy the hairstyle.
    3. **Background & Lighting (`lighting_and_background` & `background_status`)**: Check behind the person (e.g., curtains, open doors, shelves, cluttered room, uneven lighting). If the background is distracting or cluttered, set `background_status='Needs Correction'` and direct the visitor to move in front of a plain neutral wall, close curtains/doors, or enable background blur, and improve front lighting.
    4. **Posture & Camera Framing (`posture_and_framing`)**: Direct the user on sitting upright, centering shoulders, and raising the camera to eye level.
    5. **Spoken Audio Summary (`spoken_summary`)**: Write a clear, natural 3–4 sentence audio script in {language} summarizing the exact corrections needed for dress, hairstyle, background, and posture so it can be read aloud directly to the user.
    """

    msg = HumanMessage(
        content=[
            {"type": "text", "text": prompt_text},
            {
                "type": "image_url",
                "image_url": {"url": f"data:image/jpeg;base64,{clean_b64}"},
            },
        ]
    )
    report = await analyzer.ainvoke([msg])
    return report.model_dump()


@router.post("/pose-assess")
async def assess_pose_visibility(req: PoseAssessRequest):
    tips = []
    if req.brightness_score < 45:
        tips.append("Increase front lighting or face a window so your face is clearly illuminated.")
    elif req.brightness_score > 225:
        tips.append("Reduce harsh backlight or glare behind you.")
    if not req.face_centered:
        tips.append("Center your face in the frame and align the camera closer to eye level.")
    if req.distance_status == "too_close":
        tips.append("Move back slightly so your head and shoulders are comfortably framed.")
    elif req.distance_status == "too_far":
        tips.append("Move closer to the camera for clearer facial visibility and audio pickup.")
    if abs(req.head_tilt_degrees) > 12:
        tips.append("Level your head and sit upright to maintain neutral neck posture.")

    if not tips:
        status = "Optimal"
        guidance = f"({req.language}) Visibility and posture are optimal. Good lighting detected, face is centered at eye level, and posture looks confident."
    else:
        status = "Needs Adjustment"
        guidance = f"({req.language}) Visibility guidance: {' '.join(tips)}"

    return {"status": status, "guidance": guidance, "tips": tips}


@router.post("/health-assess")
async def assess_health_vitals(req: HealthAssessRequest):
    score = 100
    advice_parts = []
    if req.sleep_hours < 6.5:
        score -= 20
        advice_parts.append("Aim for 7 to 8 hours of consistent sleep to support focus and recovery.")
    if req.water_glasses < 6:
        score -= 15
        advice_parts.append("Increase hydration to at least 7 to 8 glasses of water daily.")
    if req.screen_hours > 8:
        score -= 15
        advice_parts.append("Follow the 20-20-20 eye rule every 20 minutes to reduce digital eye strain.")
    if req.stress_level >= 7:
        score -= 20
        advice_parts.append("Practice 5 minutes of slow box breathing and take regular micro-breaks.")
    if req.activity_minutes < 20:
        score -= 10
        advice_parts.append("Add a brisk 20 to 30 minute walk or gentle stretching session.")

    if not advice_parts:
        advice_parts.append("Your daily wellness habits look well balanced. Keep maintaining steady sleep and hydration.")

    final_score = max(score, 20)
    summary = (
        f"({req.language}) Wellness Assessment Score {final_score} out of 100: "
        f"Sleep {req.sleep_hours} hours, hydration {req.water_glasses} glasses, "
        f"screen time {req.screen_hours} hours, stress {req.stress_level} out of 10. "
        + " ".join(advice_parts)
    )
    return {
        "wellness_score": final_score,
        "assessment_summary": summary,
        "action_items": advice_parts,
    }
