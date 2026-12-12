from fastapi import APIRouter, Form
from services.daily_planner_service import generate_daily_schedule_and_spots

router = APIRouter(prefix="/api", tags=["Daily Schedule & Geo Places"])


@router.post("/daily-schedule")
async def create_daily_schedule(
    location: str = Form("Visakhapatnam, Andhra Pradesh"),
    user_plans: str = Form(...),
    start_time: str = Form("08:00 AM"),
    travel_mode: str = Form("Car / Auto / Local Transit"),
    language: str = Form("English"),
    age_group: str = Form("31-60"),
):
    return await generate_daily_schedule_and_spots(
        location=location,
        user_plans=user_plans,
        start_time=start_time,
        travel_mode=travel_mode,
        language=language,
        age_group=age_group,
    )
