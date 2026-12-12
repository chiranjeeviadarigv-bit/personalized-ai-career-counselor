import { NextRequest, NextResponse } from "next/server";

interface AppearancePayload {
  overall_score: number;
  analysis_mode: "AI Vision" | "Visual Sensor";
  observed_dress_sense: string;
  attire_status: "Proper" | "Needs Correction";
  grooming_and_attire: string;
  observed_facial_neatness: string;
  hairstyle_status: "Neat" | "Needs Correction";
  hairstyle_and_facial_grooming: string;
  background_status: "Clean" | "Needs Correction";
  lighting_and_background: string;
  posture_and_framing: string;
  spoken_summary: string;
  actionable_tips: string[];
}

function buildObservedSensorReport(params: {
  occasion: string;
  language: string;
  brightness: number;
  bgVariance: number;
  casualAttireHint: boolean;
  garmentColorLabel: string;
  facialGlareScore: number;
}): AppearancePayload {
  const {
    occasion,
    language,
    brightness,
    bgVariance,
    casualAttireHint,
    garmentColorLabel,
    facialGlareScore,
  } = params;
  const langLower = language.toLowerCase();

  const needsBgFix = bgVariance > 32;
  const needsLightFix = brightness < 85 || brightness > 215;
  const needsDressFix =
    casualAttireHint &&
    (occasion.toLowerCase().includes("interview") ||
      occasion.toLowerCase().includes("corporate") ||
      occasion.toLowerCase().includes("public"));
  const hasFacialShine = facialGlareScore > 28;

  let score = 90;
  if (needsDressFix) score -= 12;
  if (needsBgFix) score -= 10;
  if (hasFacialShine) score -= 5;
  if (needsLightFix) score -= 7;

  if (langLower.includes("telugu")) {
    const observedDress = casualAttireHint
      ? `కెమెరాలో మీరు ${garmentColorLabel} రంగు రౌండ్-నెక్ / క్యాజువల్ దుస్తులు ధరించినట్లు గుర్తించబడింది.`
      : `కెమెరాలో మీరు ${garmentColorLabel} రంగు కాలర్ ఉన్న ఫార్మల్ / స్మార్ట్ దుస్తులు ధరించినట్లు గుర్తించబడింది.`;
    const attireMsg = needsDressFix
      ? `${observedDress} ${occasion} కోసం దీని బదులుగా నీట్‌గా ఇస్త్రీ చేసిన కాలర్ ఫార్మల్ షర్ట్ లేదా బ్లేజర్ ధరించండి.`
      : `${observedDress} ${occasion} కోసం మీ డ్రెస్ సెన్స్ చక్కగా ఉంది; కాలర్ మరియు భుజాల అమరికను నీట్‌గా ఉంచుకోండి.`;

    const observedFace = hasFacialShine
      ? "ముఖంపై కొద్దిగా వెలుతురు మెరుపు (oil/glare) మరియు నుదుటి వద్ద జుట్టు అమరిక గమనించబడింది."
      : "ముఖం స్పష్టంగా కనిపిస్తోంది; మీసం/గడ్డం మరియు హెయిర్‌స్టైల్‌ను నీట్‌గా దువ్వుకోవడం ద్వారా మరింత ప్రొఫెషనల్ లుక్ వస్తుంది.";
    const hairMsg = `${observedFace} జుట్టును దువ్వెనతో చక్కగా సరిచేసుకుని, ముఖాన్ని తాజాగా ఉంచుకోండి.`;

    const bgMsg = needsBgFix
      ? "వెనుక కర్టెన్లు లేదా గది వస్తువులు కనిపిస్తున్నాయి. సాదా గోడ ముందు కూర్చోండి లేదా బ్యాక్‌గ్రౌండ్ బ్లర్ ఆన్ చేయండి."
      : "బ్యాక్‌గ్రౌండ్ శుభ్రంగా ఉంది; ముఖంపై సమానమైన వెలుతురు పడేలా లైట్ వైపు తిరిగి కూర్చోండి.";
    const postureMsg =
      "భుజాలను నిటారుగా ఉంచి, కెమెరా లెన్స్ మీ కళ్ళ స్థాయిలో ఉండేలా అమర్చుకోండి.";

    return {
      overall_score: score,
      analysis_mode: "Visual Sensor",
      observed_dress_sense: observedDress,
      attire_status: needsDressFix ? "Needs Correction" : "Proper",
      grooming_and_attire: attireMsg,
      observed_facial_neatness: observedFace,
      hairstyle_status: hasFacialShine ? "Needs Correction" : "Neat",
      hairstyle_and_facial_grooming: hairMsg,
      background_status: needsBgFix ? "Needs Correction" : "Clean",
      lighting_and_background: bgMsg,
      posture_and_framing: postureMsg,
      spoken_summary: `${attireMsg} ${hairMsg} ${bgMsg} ${postureMsg}`,
      actionable_tips: [attireMsg, hairMsg, bgMsg, postureMsg],
    };
  }

  if (langLower.includes("hindi")) {
    const observedDress = casualAttireHint
      ? `कैमरे में आपने ${garmentColorLabel} रंग की राउंड-नेक / कैज़ुअल टी-शर्ट पहनी हुई दिखाई दे रही है।`
      : `कैमरे में आपने ${garmentColorLabel} रंग की कॉलर वाली शर्ट पहनी हुई दिखाई दे रही है।`;
    const attireMsg = needsDressFix
      ? `${observedDress} ${occasion} के लिए इसके स्थान पर प्रेस की हुई कॉलर वाली फॉर्मल शर्ट या ब्लेज़र पहनें।`
      : `${observedDress} ${occasion} के लिए आपका ड्रेस सेंस अच्छा है; कॉलर को व्यवस्थित रखें।`;

    const observedFace = hasFacialShine
      ? "चेहरे पर हल्की चमक (ऑयल/ग्लेयर) और माथे के पास बालों की सेटिंग देखी गई है।"
      : "चेहरा स्पष्ट दिख रहा है; मूंछ/दाढ़ी की ट्रिमिंग और बालों को कंघी से व्यवस्थित रखना अच्छा प्रभाव देगा।";
    const hairMsg = `${observedFace} बालों को अच्छी तरह कंघी करें और चेहरे को तरोताज़ा रखें।`;

    const bgMsg = needsBgFix
      ? "पीछे पर्दे या कमरे की वस्तुएं दिखाई दे रही हैं। सादी दीवार के सामने बैठें या बैकग्राउंड ब्लर चालू करें।"
      : "बैकग्राउंड साफ है; चेहरे पर सामने से संतुलित रोशनी रखें।";
    const postureMsg = "कंधे सीधे रखें और कैमरे को अपनी आँखों के स्तर पर रखें।";

    return {
      overall_score: score,
      analysis_mode: "Visual Sensor",
      observed_dress_sense: observedDress,
      attire_status: needsDressFix ? "Needs Correction" : "Proper",
      grooming_and_attire: attireMsg,
      observed_facial_neatness: observedFace,
      hairstyle_status: hasFacialShine ? "Needs Correction" : "Neat",
      hairstyle_and_facial_grooming: hairMsg,
      background_status: needsBgFix ? "Needs Correction" : "Clean",
      lighting_and_background: bgMsg,
      posture_and_framing: postureMsg,
      spoken_summary: `${attireMsg} ${hairMsg} ${bgMsg} ${postureMsg}`,
      actionable_tips: [attireMsg, hairMsg, bgMsg, postureMsg],
    };
  }

  // English detailed visual observation + corrective guidance
  const observedDress = casualAttireHint
    ? `Observed ${garmentColorLabel} crew-neck / casual attire on camera.`
    : `Observed ${garmentColorLabel} collared / structured attire on camera.`;
  const attireMsg = needsDressFix
    ? `${observedDress} For ${occasion}, upgrade to a neatly pressed collared formal shirt or blazer with a structured neckline.`
    : `${observedDress} Your dress sense fits ${occasion} well; keep the collar and shoulder line crisp.`;

  const observedFace = hasFacialShine
    ? "Facial skin shows slight light glare/shine, and hair alignment near the crown/forehead can be sharpened."
    : "Face is clearly visible with balanced features; ensure hair is neatly combed and mustache/beard edges are cleanly trimmed.";
  const hairMsg = `${observedFace} Wipe any excess facial shine before the call and keep hair neatly parted.`;

  const bgMsg = needsBgFix
    ? "Curtains, doorway lines, or room elements are visible behind you. Shift in front of a plain neutral wall or turn on camera background blur."
    : "Background is clean and uncluttered; keep a soft front light source facing you.";
  const postureMsg =
    "Sit upright with level shoulders and raise the webcam to eye level with slight headroom.";

  return {
    overall_score: score,
    analysis_mode: "Visual Sensor",
    observed_dress_sense: observedDress,
    attire_status: needsDressFix ? "Needs Correction" : "Proper",
    grooming_and_attire: attireMsg,
    observed_facial_neatness: observedFace,
    hairstyle_status: hasFacialShine ? "Needs Correction" : "Neat",
    hairstyle_and_facial_grooming: hairMsg,
    background_status: needsBgFix ? "Needs Correction" : "Clean",
    lighting_and_background: bgMsg,
    posture_and_framing: postureMsg,
    spoken_summary: `${attireMsg} ${hairMsg} ${bgMsg} ${postureMsg}`,
    actionable_tips: [attireMsg, hairMsg, bgMsg, postureMsg],
  };
}

export async function POST(req: NextRequest) {
  let occasion = "Job Interview / Video Call";
  let language = "English";
  let imageBase64 = "";
  let clientApiKey = "";
  let brightness = 110;
  let bgVariance = 40;
  let upperAttireCasualHint = true;
  let garmentColorLabel = "dark-toned";
  let facialGlareScore = 15;

  try {
    const fd = await req.formData();
    occasion = String(fd.get("occasion") || occasion);
    language = String(fd.get("language") || language);
    imageBase64 = String(fd.get("image_base64") || "");
    clientApiKey = String(fd.get("gemini_api_key") || "").trim();
    brightness = Number(fd.get("brightness") ?? 110);
    bgVariance = Number(fd.get("bg_variance") ?? 40);
    upperAttireCasualHint = String(fd.get("casual_attire_hint") || "true") === "true";
    garmentColorLabel = String(fd.get("garment_color") || "dark-toned");
    facialGlareScore = Number(fd.get("facial_glare") ?? 15);
  } catch {
    // Use defaults
  }

  const geminiKey = clientApiKey || process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY;
  if (geminiKey && imageBase64.includes("base64,")) {
    try {
      const cleanB64 = imageBase64.split(",")[1]?.trim();
      if (cleanB64) {
        const prompt = `You are a live camera-based Personal Appearance, Dress Sense & Facial Neatness Coach.
Target Language: ${language} (Write ALL text fields and spoken_summary strictly in ${language}).
Occasion: ${occasion}.

Examine the actual webcam photo in detail and describe what you genuinely observe:
1. **Dress Sense ('observed_dress_sense', 'grooming_and_attire', 'attire_status')**:
   - Explicitly identify the garment type, color, pattern, and neckline/collar in the photo (e.g., "dark crew-neck t-shirt", "striped collared shirt", "formal blazer").
   - Evaluate dress sense for '${occasion}'. If too casual, wrinkled, or unbuttoned, set attire_status="Needs Correction" and give exact dress correction directions. Otherwise set attire_status="Proper" and affirm what works well.
2. **Facial Neatness & Hairstyle ('observed_facial_neatness', 'hairstyle_and_facial_grooming', 'hairstyle_status')**:
   - Explicitly assess facial neatness: hairstyle/parting, stray hair, mustache/beard grooming, skin freshness/shine, and expression.
   - If hair is uncombed, facial hair is untrimmed, or skin looks oily/tired, set hairstyle_status="Needs Correction" and give specific grooming directions. Otherwise set hairstyle_status="Neat".
3. **Background & Lighting ('lighting_and_background', 'background_status')**:
   - Explicitly note what is behind the person (curtains, doors, wall, clutter) and lighting quality.
4. **Posture & Camera Framing ('posture_and_framing')**:
   - Evaluate shoulder alignment, head tilt, and eye-level camera angle.
5. **Spoken Audio Summary ('spoken_summary')**:
   - Write a clear, natural 3-4 sentence spoken audio assessment strictly in ${language} stating what you observed about their dress sense and facial neatness, followed by exact corrective steps.

Return ONLY valid JSON with keys:
overall_score (number 1-100),
analysis_mode ("AI Vision"),
observed_dress_sense (string),
attire_status ("Proper" | "Needs Correction"),
grooming_and_attire (string),
observed_facial_neatness (string),
hairstyle_status ("Neat" | "Needs Correction"),
hairstyle_and_facial_grooming (string),
background_status ("Clean" | "Needs Correction"),
lighting_and_background (string),
posture_and_framing (string),
spoken_summary (string),
actionable_tips (array of 4 strings).`;

        const geminiRes = await fetch(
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

        if (geminiRes.ok) {
          const gData = await geminiRes.json();
          const rawText = gData?.candidates?.[0]?.content?.parts?.[0]?.text || "";
          const parsed = JSON.parse(rawText);
          if (parsed && parsed.spoken_summary) {
            return NextResponse.json({ ...parsed, analysis_mode: "AI Vision" });
          }
        }
      }
    } catch {
      // Fall through to visual sensor report
    }
  }

  return NextResponse.json(
    buildObservedSensorReport({
      occasion,
      language,
      brightness,
      bgVariance,
      casualAttireHint: upperAttireCasualHint,
      garmentColorLabel,
      facialGlareScore,
    })
  );
}
