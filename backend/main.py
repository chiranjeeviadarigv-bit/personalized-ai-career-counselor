import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from core.security import security_and_rate_limit_middleware
from routers import daily_planner, feeds, guide, life_dashboards, vision_wellness

app = FastAPI(title="Personal Career & Life Companion - Guided Age-Cohort & Geo-Aware Platform")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
app.middleware("http")(security_and_rate_limit_middleware)

app.include_router(guide.router)
app.include_router(feeds.router)
app.include_router(vision_wellness.router)
app.include_router(daily_planner.router)
app.include_router(life_dashboards.router)

frontend_dist = os.path.join(os.path.dirname(__file__), "..", "frontend", "out")
if os.path.exists(frontend_dist):
    app.mount("/", StaticFiles(directory=frontend_dist, html=True), name="static")
