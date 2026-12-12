import { NextRequest, NextResponse } from "next/server";
import { parseRssUrl } from "../_lib/liveFetchers";
import { resolveTranslateCode, translateText } from "../_lib/translator";

export async function POST(req: NextRequest) {
  let sportDiscipline = "Running / Athletics";
  let fitnessLevel = "Intermediate / Club Athlete";
  let primaryGoal = "Stamina, Speed & Match Readiness";
  let trainingHoursPerWeek = "6–10 hrs/week";
  let injuryNotes = "";
  let location = "Visakhapatnam, Andhra Pradesh";
  let language = "English";

  try {
    const fd = await req.formData();
    sportDiscipline = String(fd.get("sport_discipline") || sportDiscipline).trim();
    fitnessLevel = String(fd.get("fitness_level") || fitnessLevel).trim();
    primaryGoal = String(fd.get("primary_goal") || primaryGoal).trim();
    trainingHoursPerWeek = String(fd.get("training_hours") || trainingHoursPerWeek).trim();
    injuryNotes = String(fd.get("injury_notes") || "").trim();
    location = String(fd.get("location") || location).trim();
    language = String(fd.get("language") || language).trim();
  } catch {
    // Use defaults
  }

  const cityOnly = location.split(",")[0].trim() || "Visakhapatnam";
  const encodedSport = encodeURIComponent(sportDiscipline);
  const encodedCity = encodeURIComponent(cityOnly);

  const liveTournaments = await parseRssUrl(
    `https://news.google.com/rss/search?q=${encodeURIComponent(
      `${sportDiscipline} tournament OR event OR marathon OR coaching ${cityOnly} India`
    )}&hl=en-IN&gl=IN&ceid=IN:en`,
    `${cityOnly} Sports Events Desk`,
    4
  );

  const weeklyTrainingBlocks = [
    {
      day_focus: "Day 1 & Day 4 • Sport-Specific Skill & Speed Drills",
      session_details: `60–75 mins structured ${sportDiscipline} footwork, agility ladder, interval sprints, and technique refinement calibrated for ${fitnessLevel}.`,
      intensity: "High (80–85% Max HR)",
    },
    {
      day_focus: "Day 2 & Day 5 • Functional Strength & Core Stability",
      session_details: "45–60 mins compound lower/upper body strength, single-leg balance, rotational core work, and explosive plyometrics.",
      intensity: "Moderate-High (70–80% Max HR)",
    },
    {
      day_focus: "Day 3 • Aerobic Endurance & Zone-2 Conditioning",
      session_details: "40–50 mins steady-state cardiovascular conditioning to build stamina and rapid heart-rate recovery between sets/rounds.",
      intensity: "Moderate (65–75% Max HR)",
    },
    {
      day_focus: "Day 6 & Day 7 • Mobility, Active Recovery & Physio Check",
      session_details: injuryNotes
        ? `30 mins dynamic stretching, foam rolling, and targeted rehab/prehab modified safely around: ${injuryNotes}.`
        : "30 mins hip/shoulder mobility flow, light swimming or brisk walk, and full nervous-system recovery.",
      intensity: "Low / Restorative",
    },
  ];

  const nutritionAndHydration = [
    "Pre-Training Fuel (60–90 mins prior): Complex carbs + light protein (e.g., banana with peanut butter, oats, or poha/idli) for sustained energy.",
    "Intra & Post-Workout Hydration: 500–750 ml water with natural electrolytes (lemon, pinch of rock salt, or tender coconut water) + 20–30 g lean protein within 45 mins post-session.",
    "Joint & Muscle Recovery Foods: Turmeric-black pepper milk, soaked almonds, eggs/sprouts/paneer, and 7.5–8.5 hours of uninterrupted sleep.",
  ];

  const localVenuesAndPortals = [
    {
      title: `Gyms & Fitness Centres in ${cityOnly}`,
      subtitle: `Local gyms, fitness studios & strength centers near ${location}`,
      url: `https://www.google.com/maps/search/?api=1&query=gyms+and+fitness+centres+near+${encodedCity}`,
    },
    {
      title: `Health Centres & Sports Physio in ${cityOnly}`,
      subtitle: `Health centres, wellness clinics & sports physiotherapy near ${location}`,
      url: `https://www.google.com/maps/search/?api=1&query=health+centres+and+physiotherapy+near+${encodedCity}`,
    },
    {
      title: `${sportDiscipline} Grounds & Sports Events (${cityOnly})`,
      subtitle: `Stadiums, courts & local ${sportDiscipline} venues in ${cityOnly}`,
      url: `https://www.google.com/maps/search/?api=1&query=${encodedSport}+stadium+sports+event+near+${encodedCity}`,
    },
    {
      title: "Khelo India & Fit India (Govt of India)",
      subtitle: "Official sports events, fitness protocols & athlete portals",
      url: "https://kheloindia.gov.in",
    },
  ];

  const summaryMessage =
    `Physical Fitness & Sports Plan for ${sportDiscipline} (${fitnessLevel} • ${trainingHoursPerWeek}) in ${location} (${language}): ` +
    `Includes gyms, health centres, sports events, and training guidance for ${primaryGoal}` +
    (injuryNotes ? ` with recovery notes for ${injuryNotes}.` : ".");

  const tCode = resolveTranslateCode(language);
  const finalMsg =
    tCode === "en" ? summaryMessage : `${await translateText(summaryMessage, tCode)} (${summaryMessage})`;

  return NextResponse.json({
    summary_message: finalMsg,
    sport_discipline: sportDiscipline,
    fitness_level: fitnessLevel,
    weekly_training_blocks: weeklyTrainingBlocks,
    nutrition_and_hydration: nutritionAndHydration,
    local_venues_and_portals: localVenuesAndPortals,
    live_tournaments: liveTournaments,
  });
}
