import { NextRequest, NextResponse } from "next/server";
import { resolveTranslateCode, translateText } from "../_lib/translator";

interface CalendarPayload {
  calendar_system: string;
  detected_religion_trigger: string;
  current_day_and_time: string;
  calendar_date_label: string;
  auspicious_windows: string[];
  observance_notes: string;
}

function detectCalendarSystem(
  contextText: string,
  preferredSystem: string
): { system: string; trigger: string } {
  if (preferredSystem && preferredSystem.trim() && preferredSystem.toLowerCase() !== "auto") {
    return { system: preferredSystem.trim(), trigger: "Selected on Calendar Dashboard" };
  }
  const low = (contextText || "").toLowerCase();
  if (/\b(islam|islamic|muslim|ramadan|eid|hijri|masjid|quran|namaz|salah)\b/i.test(low)) {
    return { system: "Standard Islamic Calendar", trigger: "Islamic / Muslim mention detected" };
  }
  if (/\b(jain|jainism|mahavir|paryushan|tirthankar|digambar|shwetambar|ahimsa)\b/i.test(low)) {
    return { system: "Standard Jain Calendar", trigger: "Jain mention detected" };
  }
  if (/\b(buddh|buddhist|buddha|dhamma|sangha|vesak|uposatha|pali)\b/i.test(low)) {
    return { system: "Standard Buddhist Calendar", trigger: "Buddhist mention detected" };
  }
  if (/\b(hindu|sanatan|panchang|muhurat|ekadashi|navaratri|diwali|puja|darshan|temple)\b/i.test(low)) {
    return { system: "Auspicious Hindu Calendar", trigger: "Hindu / Sanatan mention detected" };
  }
  if (/\b(christian|church|indian calendar|saka|national calendar|secular)\b/i.test(low)) {
    return { system: "Standard Indian Calendar", trigger: "Standard Indian Calendar preference" };
  }
  return { system: "Auspicious Hindu Calendar", trigger: "Default Auspicious Hindu Calendar" };
}

function buildCalendarData(
  system: string,
  trigger: string,
  dayTimeLabel: string,
  language: string
): CalendarPayload {
  const lowLang = language.toLowerCase();

  if (system === "Standard Islamic Calendar") {
    return {
      calendar_system: system,
      detected_religion_trigger: trigger,
      current_day_and_time: dayTimeLabel,
      calendar_date_label: "Hijri 1448 AH • Daily Salah & Reflection Guide",
      auspicious_windows: [
        "Fajr & Early Morning Reflection: Dawn to sunrise — quiet remembrance and daily intention setting.",
        "Zuhr Midday Window: Post-noon — balanced work break and midday reflection.",
        "Asr Late Afternoon Window: Late afternoon — calm review of commitments and gratitude.",
        "Maghrib & Isha Evening Window: Sunset & night — peaceful family time and rest.",
      ],
      observance_notes: lowLang.includes("telugu")
        ? `ప్రస్తుతం ${dayTimeLabel} — స్టాండర్డ్ ఇస్లామిక్ క్యాలెండర్ ప్రకారం రోజువారీ ప్రార్థనలు మరియు ప్రశాంత జీవనశైలి మార్గదర్శకాలు అందుబాటులో ఉన్నాయి.`
        : `Displaying the Standard Islamic Calendar for ${dayTimeLabel}. Daily prayer windows, mindful routines, and community observances are aligned to your local time.`,
    };
  }

  if (system === "Standard Jain Calendar") {
    return {
      calendar_system: system,
      detected_religion_trigger: trigger,
      current_day_and_time: dayTimeLabel,
      calendar_date_label: "Vir Nirvana Samvat • Ahimsa, Samayik & Mindful Living",
      auspicious_windows: [
        "Morning Samayik & Jinendra Vandana: Early morning — stillness, forgiveness, and clarity.",
        "Daytime Ahimsa & Mindful Conduct: Daytime — gentle speech, non-violence, and ethical action.",
        "Evening Pratikraman & Self-Audit: Dusk — calm reflection on thoughts, speech, and deeds.",
      ],
      observance_notes: `Displaying the Standard Jain Calendar for ${dayTimeLabel}. Focused on Samayik stillness, mindful conduct, and serene daily balance.`,
    };
  }

  if (system === "Standard Buddhist Calendar") {
    return {
      calendar_system: system,
      detected_religion_trigger: trigger,
      current_day_and_time: dayTimeLabel,
      calendar_date_label: "Buddhist Era (B.E. 2570) • Dhamma, Metta & Mindfulness",
      auspicious_windows: [
        "Morning Anapanasati / Breath Mindfulness: Early morning — 15–20 minutes of calm breath awareness.",
        "Midday Dhamma Study & Right Action: Daytime — steady, compassionate, and focused work.",
        "Evening Metta (Loving-Kindness) Practice: Evening — quiet contemplation and peaceful rest.",
      ],
      observance_notes: `Displaying the Standard Buddhist Calendar for ${dayTimeLabel}. Centered on mindfulness, Metta (loving-kindness), and balanced daily pacing.`,
    };
  }

  if (system === "Standard Indian Calendar") {
    return {
      calendar_system: system,
      detected_religion_trigger: trigger,
      current_day_and_time: dayTimeLabel,
      calendar_date_label: "Indian National Calendar (Saka Era) & Gregorian Standard",
      auspicious_windows: [
        "Morning Focus Block (07:00 AM – 11:30 AM): Peak mental clarity for planning, study, and priority tasks.",
        "Midday Rest & Recharge (12:30 PM – 02:00 PM): Nutritious meal and short recovery break.",
        "Afternoon & Evening Execution (02:30 PM – 07:30 PM): Meetings, errands, and skill/community work.",
      ],
      observance_notes: `Displaying the Standard Indian Calendar for ${dayTimeLabel} with structured daily productivity and civic schedule windows.`,
    };
  }

  // Default: Auspicious Hindu Calendar
  return {
    calendar_system: "Auspicious Hindu Calendar",
    detected_religion_trigger: trigger,
    current_day_and_time: dayTimeLabel,
    calendar_date_label: "Panchang & Shubh Muhurat Guide • Margashirsha / Vikram Samvat",
    auspicious_windows: [
      "Brahma Muhurta & Morning Puja / Dhyana (05:00 AM – 08:30 AM): Auspicious for prayer, meditation, and starting new plans.",
      "Abhijit & Daytime Shubh Window (11:45 AM – 12:35 PM): Favorable midday window for important decisions and travel.",
      "Sandhya Deeparadhana & Evening Calm (05:45 PM – 07:15 PM): Auspicious evening lamp lighting, gratitude, and family time.",
    ],
    observance_notes: lowLang.includes("telugu")
      ? `ప్రస్తుతం ${dayTimeLabel} — శుభ హిందూ క్యాలెండర్ ప్రకారం రోజువారీ శుభ సమయాలు మరియు ఆధ్యాత్మిక మార్గదర్శకాలు ప్రదర్శించబడుతున్నాయి.`
      : `Displaying the Auspicious Hindu Calendar for ${dayTimeLabel} with daily auspicious windows, prayer/reflection timings, and mindful schedule guidance.`,
  };
}

export async function POST(req: NextRequest) {
  let contextText = "";
  let preferredSystem = "auto";
  let language = "English";

  try {
    const fd = await req.formData();
    contextText = String(fd.get("context_text") || "");
    preferredSystem = String(fd.get("preferred_system") || "auto");
    language = String(fd.get("language") || "English");
  } catch {
    // Use defaults
  }

  const now = new Date();
  const dayTimeLabel = now.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  const { system, trigger } = detectCalendarSystem(contextText, preferredSystem);
  const cal = buildCalendarData(system, trigger, dayTimeLabel, language);
  const tCode = resolveTranslateCode(language);
  if (tCode !== "en") {
    const trNote = await translateText(cal.observance_notes, tCode);
    cal.observance_notes = `${trNote} (${cal.observance_notes})`;
  }
  return NextResponse.json(cal);
}
