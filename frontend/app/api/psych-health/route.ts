import { NextRequest, NextResponse } from "next/server";
import { resolveTranslateCode, translateText } from "../_lib/translator";

export async function POST(req: NextRequest) {
  let consentGranted = false;
  let moodObservation = "Calm / Neutral";
  let voiceToneObservation = "Steady & Clear";
  let estimatedAge = 35;
  let location = "Visakhapatnam, Andhra Pradesh";
  let language = "English";
  let currentUpset = "";
  let dailyRoutine = "";
  let eatingHabits = "";
  let ongoingMedication = "";
  let physicalSymptoms = "";
  let imageBase64 = "";
  let clientApiKey = "";

  try {
    const fd = await req.formData();
    consentGranted = String(fd.get("consent_granted") || "false") === "true";
    moodObservation = String(fd.get("mood_observation") || moodObservation);
    voiceToneObservation = String(fd.get("voice_tone_observation") || voiceToneObservation);
    estimatedAge = Number(fd.get("estimated_age") ?? 35) || 35;
    location = String(fd.get("location") || location).trim();
    language = String(fd.get("language") || language).trim();
    currentUpset = String(fd.get("current_upset") || "").trim();
    dailyRoutine = String(fd.get("daily_routine") || "").trim();
    eatingHabits = String(fd.get("eating_habits") || "").trim();
    ongoingMedication = String(fd.get("ongoing_medication") || "").trim();
    physicalSymptoms = String(fd.get("physical_symptoms") || "").trim();
    imageBase64 = String(fd.get("image_base64") || "");
    clientApiKey = String(fd.get("gemini_api_key") || "").trim();
  } catch {
    // Use defaults
  }

  if (!consentGranted) {
    return NextResponse.json(
      { error: "Visitor opt-in permission is required before running camera and voice psychological/health assessment." },
      { status: 403 }
    );
  }

  const cityOnly = location.split(",")[0].trim() || "Visakhapatnam";
  const nearbyClinicsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `clinics and general physicians near ${location}`
  )}`;

  const isDullOrMoody =
    /dull|moody|sad|tired|stressed|low|anxious|fatigued/i.test(moodObservation) ||
    /low|soft|shaky|fatigued|monotone|stressed/i.test(voiceToneObservation) ||
    currentUpset.length > 2;

  const hasPhysicalIllness =
    physicalSymptoms.length > 2 && !/^(none|no|nil|healthy|fine)$/i.test(physicalSymptoms);

  // Optional Gemini Vision enhancement if API key is available
  const geminiKey = clientApiKey || process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;
  if (geminiKey && imageBase64.includes("base64,")) {
    try {
      const cleanB64 = imageBase64.split(",")[1]?.trim();
      if (cleanB64) {
        const prompt = `You are a compassionate, opt-in Psychological & Holistic Wellness Observer.
Target Language: ${language} (Write ALL text fields strictly in ${language}).
Visitor Opt-In Permission: GRANTED.
Detected Location: ${location}.
Visitor Check-in Answers:
- Current Upset / Stressors: ${currentUpset || "Not shared yet"}
- Daily Routine & Sleep: ${dailyRoutine || "Not shared yet"}
- Eating Habits & Hydration: ${eatingHabits || "Not shared yet"}
- Ongoing Medications: ${ongoingMedication || "None reported"}
- Physical Illness / Symptoms: ${physicalSymptoms || "None reported"}
- Voice Tone Cue: ${voiceToneObservation}

Inspect the webcam snapshot carefully:
1. Estimate the visitor's approximate age in years ('estimated_age_years': integer) and age bracket ('estimated_age_range', e.g., "36–42 yrs").
2. Observe facial expression, eye energy, and mood ('observed_facial_mood').
3. If the face looks dull, tired, or moody, generate 3-4 gentle, supportive check-in questions ('follow_up_questions') asking about present upset, daily routine, eating habits, and ongoing medications.
4. Provide practical natural remedies ('natural_remedies': array of 4 strings like morning sunlight, pranayama, warm chamomile/tulsi infusion, balanced meals) and non-addictive, non-habit-forming herbal/nutritional mood-support options ('non_addictive_mood_support': array of 3 strings such as L-Theanine, Magnesium Glycinate, Ashwagandha/Brahmi with a note to check interactions if taking ongoing medication).
5. Evaluate physical illness ('physical_illness_detected': boolean, 'clinic_advisory': string). If physical symptoms are present, clearly advise visiting a nearby clinic or doctor in ${cityOnly}.
6. Write a warm, empathetic 3-4 sentence 'spoken_summary' in ${language}.

Return ONLY valid JSON with keys:
estimated_age_years (number),
estimated_age_range (string),
observed_facial_mood (string),
voice_cue_summary (string),
wellbeing_score (number 1-100),
follow_up_questions (array of strings),
natural_remedies (array of strings),
non_addictive_mood_support (array of strings),
physical_illness_detected (boolean),
clinic_advisory (string),
spoken_summary (string).`;

        const gRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    { text: prompt },
                    { inline_data: { mime_type: "image/jpeg", data: cleanB64 } },
                  ],
                },
              ],
              generationConfig: {
                responseMimeType: "application/json",
                temperature: 0.35,
              },
            }),
          }
        );

        if (gRes.ok) {
          const gJson = await gRes.json();
          const raw = gJson?.candidates?.[0]?.content?.parts?.[0]?.text || "";
          const parsed = JSON.parse(raw);
          if (parsed && parsed.spoken_summary) {
            return NextResponse.json({
              ...parsed,
              confirmed_location: location,
              nearby_clinics_url: nearbyClinicsUrl,
            });
          }
        }
      }
    } catch {
      // Fall through to deterministic sensor assessment
    }
  }

  const ageLow = Math.max(14, estimatedAge - 3);
  const ageHigh = estimatedAge + 3;

  const followUpQuestions = isDullOrMoody
    ? [
        "Your expression and voice tone appear slightly low or tired today—is there any specific concern or present upset on your mind?",
        "How has your daily routine and sleep schedule been over the past 3 to 4 days?",
        "Have your eating habits and meal timings been regular, and are you staying hydrated?",
        "Are you currently taking any ongoing medication or supplements?",
      ]
    : [
        "Your facial energy and voice tone look steady—would you like to share your current sleep and daily routine to optimize energy?",
        "Are your daily meal timings and hydration balanced, or is there any ongoing medication we should keep in mind?",
      ];

  const naturalRemedies = [
    "Morning Sunlight & Circadian Reset: Spend 15–20 minutes in natural morning daylight within an hour of waking to support natural serotonin and mood balance.",
    "Nadi Shodhana & Box Breathing (10 mins): Slow alternate-nostril breathing lowers cortisol and calms mental heaviness.",
    "Warm Herbal Infusions: Sip Tulsi-Ginger or Chamomile tea in the afternoon/evening to ease tension without caffeine jitters.",
    "Steady Nourishment: Include magnesium- and B-vitamin-rich foods (walnuts, pumpkin seeds, bananas, leafy greens, and warm home-cooked meals) at regular intervals.",
  ];

  const nonAddictiveSupport = [
    "L-Theanine (100–200 mg, green tea amino acid): Non-addictive, non-drowsy calm support for acute mental stress and focus.",
    "Magnesium Glycinate (200–300 mg in the evening): Non-habit-forming mineral support for nervous system relaxation and deeper sleep.",
    "Standardized Ashwagandha or Brahmi (Bacopa): Traditional adaptogenic herbs for short-term stress resilience (confirm with your doctor if taking ongoing medication).",
    "Omega-3 Fatty Acids (EPA/DHA) & Vitamin D3: Nutritional mood support for short-term low energy and seasonal fatigue.",
  ];

  const clinicAdvisory = hasPhysicalIllness
    ? `Because you reported physical symptoms ("${physicalSymptoms}"), please visit a nearby clinic or general physician in ${cityOnly} for an in-person clinical examination rather than relying solely on home remedies.`
    : `No acute physical illness was reported. If you develop fever, persistent pain, dizziness, or physical discomfort, consult a nearby clinic or doctor in ${cityOnly}.`;

  const score = hasPhysicalIllness ? 62 : isDullOrMoody ? 70 : 86;

  const spokenSummary =
    `Based on your opt-in camera and voice check-in in ${location}, your estimated age is around ${estimatedAge} years (${ageLow} to ${ageHigh} range), and your facial mood appears ${moodObservation.toLowerCase()}. ` +
    (isDullOrMoody
      ? "Since you seem slightly low or tired, I have listed a few gentle questions about your current upset, daily routine, eating habits, and any ongoing medication, along with natural remedies and non-addictive mood-support options. "
      : "Your expression and voice tone appear balanced. Here are natural daily wellness remedies and non-addictive stress-support options. ") +
    (hasPhysicalIllness
      ? `Since you mentioned physical symptoms (${physicalSymptoms}), please visit a nearby clinic or doctor in ${cityOnly} promptly.`
      : "");

  return NextResponse.json({
    estimated_age_years: estimatedAge,
    estimated_age_range: `${ageLow}–${ageHigh} yrs`,
    observed_facial_mood: moodObservation,
    voice_cue_summary: voiceToneObservation,
    wellbeing_score: score,
    confirmed_location: location,
    follow_up_questions: followUpQuestions,
    natural_remedies: naturalRemedies,
    non_addictive_mood_support: nonAddictiveSupport,
    physical_illness_detected: hasPhysicalIllness,
    clinic_advisory: clinicAdvisory,
    nearby_clinics_url: nearbyClinicsUrl,
    spoken_summary:
      resolveTranslateCode(language) === "en"
        ? spokenSummary
        : `${await translateText(spokenSummary, resolveTranslateCode(language))} (${spokenSummary})`,
  });
}
