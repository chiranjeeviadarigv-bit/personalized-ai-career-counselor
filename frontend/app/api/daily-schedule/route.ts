import { NextRequest, NextResponse } from "next/server";
import { parseRssUrl } from "@/api/_lib/liveFetchers";
import { resolveTranslateCode, translateText } from "@/api/_lib/translator";

interface GeoPlace {
  category: string;
  place_name: string;
  area_and_distance: string;
  highlights_and_timings: string;
  directions_url: string;
  web_info_url: string;
}

interface ScheduleSlot {
  time_slot: string;
  activity_title: string;
  category: string;
  location_name: string;
  practical_guidelines: string;
  directions_url: string;
  web_url: string;
}

const STOP_WORDS = new Set([
  "the", "a", "an", "some", "good", "famous", "nearby", "local", "morning",
  "afternoon", "evening", "tomorrow", "today", "office", "work", "temple",
  "mall", "market", "lunch", "dinner", "breakfast", "restaurant", "hotel",
  "park", "beach", "tourist", "place", "places", "shopping", "school",
  "college", "bank", "hospital", "home", "my", "our", "for", "on", "with",
]);

function mapsPlaceSearchUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function mapsDirUrl(destination: string, origin?: string): string {
  const destParam = encodeURIComponent(destination);
  if (origin && origin.toLowerCase() !== destination.toLowerCase()) {
    return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
      origin
    )}&destination=${destParam}`;
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${destParam}`;
}

function webSearchUrl(query: string): string {
  return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
}

function addMinutesToTime(startStr: string, offsetMins: number): string {
  const match = startStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  let totalMins = 8 * 60;
  if (match) {
    let h = parseInt(match[1], 10);
    const m = parseInt(match[2], 10);
    const mer = match[3].toUpperCase();
    if (mer === "PM" && h !== 12) h += 12;
    if (mer === "AM" && h === 12) h = 0;
    totalMins = h * 60 + m;
  }
  const next = (totalMins + offsetMins) % (24 * 60);
  const nh24 = Math.floor(next / 60);
  const nm = next % 60;
  const nmer = nh24 >= 12 ? "PM" : "AM";
  const nh12 = nh24 % 12 === 0 ? 12 : nh24 % 12;
  return `${String(nh12).padStart(2, "0")}:${String(nm).padStart(2, "0")} ${nmer}`;
}

function toTitleCase(str: string): string {
  return str
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

function detectTargetPlace(userPlans: string, defaultCity: string): string {
  const regex =
    /\b(?:travel\s+to|go\s+to|going\s+to|visit|explore|reach|in|at|to|go)\s+([a-zA-Z]{3,28}(?:\s+[a-zA-Z]{3,22})?)/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(userPlans)) !== null) {
    const words = match[1]
      .trim()
      .split(/\s+/)
      .filter((w) => !STOP_WORDS.has(w.toLowerCase()));
    if (words.length > 0) {
      return toTitleCase(words.join(" "));
    }
  }
  return defaultCity;
}

function buildLowConnectionAdvice(
  effectiveType: string,
  downlinkMbps: number,
  isOnline: boolean,
  language: string
): string {
  const low = language.toLowerCase();
  if (!isOnline) {
    if (low.includes("telugu")) {
      return "మీ ఇంటర్నెట్ కనెక్షన్ ఆఫ్‌లైన్‌లో ఉంది. మెరుగైన అనుభవం కోసం దయచేసి వేరే నెట్‌వర్క్ (Wi-Fi లేదా మొబైల్ డేటా) మార్చండి లేదా సిగ్నల్ బాగున్న ప్రాంతానికి మారండి.";
    }
    if (low.includes("hindi")) {
      return "आपका इंटरनेट कनेक्शन ऑफ़लाइन है। बेहतर अनुभव के लिए कृपया नेटवर्क (Wi-Fi या मोबाइल डेटा) बदलें या बेहतर सिग्नल वाले स्थान पर जाएं।";
    }
    return "Your connection is currently offline. Please switch to a stronger network (Wi-Fi or mobile data) or move to a location with better signal reception for a smoother experience.";
  }

  const isVeryLow =
    ["slow-2g", "2g"].includes((effectiveType || "").toLowerCase()) ||
    (!Number.isNaN(downlinkMbps) && downlinkMbps > 0 && downlinkMbps < 0.8);

  if (!isVeryLow) return "";

  if (low.includes("telugu")) {
    return `ప్రస్తుతం మీ నెట్‌వర్క్ వేగం చాలా తక్కువగా ఉంది (${effectiveType || "Low"} • ${downlinkMbps || "<0.8"} Mbps). మెరుగైన అనుభవం కోసం దయచేసి నెట్‌వర్క్ మార్చండి లేదా మెరుగైన సిగ్నల్ ఉన్న ప్రదేశానికి మారండి.`;
  }
  if (low.includes("hindi")) {
    return `वर्तमान में आपके नेटवर्क की स्पीड बहुत कम है (${effectiveType || "Low"} • ${downlinkMbps || "<0.8"} Mbps)। बेहतर अनुभव के लिए कृपया नेटवर्क बदलें या बेहतर सिग्नल वाले स्थान पर जाएं।`;
  }
  return `Your connection strength is very low (${effectiveType || "2G/Slow"} • ${
    downlinkMbps || "<0.8"
  } Mbps). For a better experience, please switch to a stronger network or move to a location with better signal coverage.`;
}

export async function POST(req: NextRequest) {
  let location = "Visakhapatnam, Andhra Pradesh";
  let userPlans = "Visit a temple, have a good lunch, and visit a shopping mall";
  let startTime = "08:00 AM";
  let travelMode = "Car / Auto / Local Transit";
  let language = "English";
  let ageGroup = "31-60";
  let effectiveType = "4g";
  let downlinkMbps = 5.0;
  let isOnline = true;

  try {
    const fd = await req.formData();
    location = String(fd.get("location") || location).trim();
    userPlans = String(fd.get("user_plans") || userPlans).trim();
    startTime = String(fd.get("start_time") || startTime).trim();
    travelMode = String(fd.get("travel_mode") || travelMode).trim();
    language = String(fd.get("language") || language).trim();
    ageGroup = String(fd.get("age_group") || ageGroup).trim();
    effectiveType = String(fd.get("network_effective_type") || "4g").trim();
    downlinkMbps = Number(fd.get("downlink_mbps") ?? 5.0);
    isOnline = String(fd.get("is_online") ?? "true") !== "false";
  } catch {
    // Use defaults
  }

  const lowConnectionAdvice = buildLowConnectionAdvice(
    effectiveType,
    downlinkMbps,
    isOnline,
    language
  );

  const detectedCity = location.split(",")[0].trim() || "Visakhapatnam";
  const exploredPlace = detectTargetPlace(userPlans, detectedCity);
  const isDifferentPlace =
    exploredPlace.toLowerCase() !== detectedCity.toLowerCase();
  const intercityRoute = isDifferentPlace
    ? `${detectedCity} -> ${exploredPlace}`
    : `${detectedCity} Local`;

  const lowerPlans = userPlans.toLowerCase();
  const wantsOfficeWork =
    /office|work|meeting|official|interview|client|bank|document|conference|business/i.test(
      lowerPlans
    );
  const wantsReligious =
    /temple|religious|church|mosque|ashram|darshan|spiritual|puja|gurudwara/i.test(lowerPlans);
  const wantsTourist =
    /tourist|tourism|beach|park|museum|hill|sightseeing|monument|lake|fort/i.test(lowerPlans);
  const wantsMall =
    /mall|market|shopping|bazaar|store|groceries|clothes|purchase/i.test(lowerPlans);
  const wantsDining =
    /food|dining|lunch|breakfast|dinner|restaurant|eat|hotel|tiffin|cafe/i.test(lowerPlans);

  const liveWebItems = isOnline
    ? await parseRssUrl(
        `https://news.google.com/rss/search?q=${encodeURIComponent(
          `${exploredPlace} ${userPlans}`
        )}&hl=en-IN&gl=IN&ceid=IN:en`,
        `${exploredPlace} Live Web Explorer`,
        4
      )
    : [];

  const places: GeoPlace[] = [];
  const slots: ScheduleSlot[] = [];
  let cursorMins = 0;

  if (isDifferentPlace) {
    places.push({
      category: "Google Maps Location & Route",
      place_name: `${exploredPlace} (From ${detectedCity})`,
      area_and_distance: `Origin: ${detectedCity} → Target: ${exploredPlace}`,
      highlights_and_timings: `Live Google Maps route & place search for ${exploredPlace} via ${travelMode}.`,
      directions_url: mapsDirUrl(exploredPlace, detectedCity),
      web_info_url: mapsPlaceSearchUrl(`${exploredPlace} near ${location}`),
    });
    slots.push({
      time_slot: `${addMinutesToTime(startTime, cursorMins)} – ${addMinutesToTime(
        startTime,
        cursorMins + 105
      )}`,
      activity_title: `Travel to ${exploredPlace} (From ${detectedCity})`,
      category: "Location Travel",
      location_name: exploredPlace,
      practical_guidelines: `Navigate to ${exploredPlace} using Google Maps directions via ${travelMode}.`,
      directions_url: mapsDirUrl(exploredPlace, detectedCity),
      web_url: mapsPlaceSearchUrl(exploredPlace),
    });
    cursorMins += 120;
  }

  const hasSpecificCategory =
    wantsOfficeWork || wantsReligious || wantsTourist || wantsMall || wantsDining;

  if (wantsOfficeWork) {
    const spotTitle = `${exploredPlace} Business & Office Zone`;
    const liveHit = liveWebItems[0];
    places.push({
      category: "Office & Business Hub",
      place_name: liveHit ? liveHit.headline : spotTitle,
      area_and_distance: `Location: ${exploredPlace}`,
      highlights_and_timings:
        liveHit?.summary || `Offices, commercial hubs, and service points in ${exploredPlace}.`,
      directions_url: mapsDirUrl(`${exploredPlace} office business hub`, detectedCity),
      web_info_url: liveHit?.url || mapsPlaceSearchUrl(`${exploredPlace} offices`),
    });
    slots.push({
      time_slot: `${addMinutesToTime(startTime, cursorMins)} – ${addMinutesToTime(
        startTime,
        cursorMins + 150
      )}`,
      activity_title: `Complete Office / Official Work in ${exploredPlace}`,
      category: "Office / Task",
      location_name: exploredPlace,
      practical_guidelines: `Arrive early, carry required documents, and complete priority tasks in ${exploredPlace}.`,
      directions_url: mapsDirUrl(`${exploredPlace} office business hub`, detectedCity),
      web_url: liveHit?.url || webSearchUrl(`${exploredPlace} office work`),
    });
    cursorMins += 165;
  }

  if (wantsReligious || !hasSpecificCategory) {
    const templeQuery = `temples and religious places in ${exploredPlace}`;
    const hit = liveWebItems.find((x) => /temple|darshan|swamy|devi|shrine|church|mosque/i.test(x.headline));
    places.push({
      category: "Temple & Religious",
      place_name: hit ? hit.headline : `Temples & Religious Spots in ${exploredPlace}`,
      area_and_distance: `Location: ${exploredPlace}`,
      highlights_and_timings:
        hit?.summary || `Explore religious landmarks and darshan timings in ${exploredPlace}.`,
      directions_url: mapsDirUrl(templeQuery, isDifferentPlace ? detectedCity : undefined),
      web_info_url: hit?.url || mapsPlaceSearchUrl(templeQuery),
    });
    slots.push({
      time_slot: `${addMinutesToTime(startTime, cursorMins)} – ${addMinutesToTime(
        startTime,
        cursorMins + 90
      )}`,
      activity_title: `Visit Temple / Religious Spot in ${exploredPlace}`,
      category: "Religious / Temple",
      location_name: exploredPlace,
      practical_guidelines: `Check darshan/visiting hours in ${exploredPlace} and follow local dress/etiquette guidelines.`,
      directions_url: mapsDirUrl(templeQuery, isDifferentPlace ? detectedCity : undefined),
      web_url: hit?.url || mapsPlaceSearchUrl(templeQuery),
    });
    cursorMins += 105;
  }

  if (wantsTourist || !hasSpecificCategory) {
    const touristQuery = `tourist places to visit in ${exploredPlace}`;
    const hit = liveWebItems.find((x) => /tourist|tourism|beach|park|museum|hill|fort|lake/i.test(x.headline));
    places.push({
      category: "Tourist & Heritage",
      place_name: hit ? hit.headline : `Tourist & Local Spots in ${exploredPlace}`,
      area_and_distance: `Location: ${exploredPlace}`,
      highlights_and_timings:
        hit?.summary || `Sightseeing spots, local landmarks, and visiting tips for ${exploredPlace}.`,
      directions_url: mapsDirUrl(touristQuery, isDifferentPlace ? detectedCity : undefined),
      web_info_url: hit?.url || mapsPlaceSearchUrl(touristQuery),
    });
    slots.push({
      time_slot: `${addMinutesToTime(startTime, cursorMins)} – ${addMinutesToTime(
        startTime,
        cursorMins + 90
      )}`,
      activity_title: `Explore Tourist / Local Spots in ${exploredPlace}`,
      category: "Tourism",
      location_name: exploredPlace,
      practical_guidelines: `Explore top spots around ${exploredPlace} and keep buffer time for local transit.`,
      directions_url: mapsDirUrl(touristQuery, isDifferentPlace ? detectedCity : undefined),
      web_url: hit?.url || mapsPlaceSearchUrl(touristQuery),
    });
    cursorMins += 105;
  }

  if (wantsDining || wantsOfficeWork || !hasSpecificCategory) {
    const foodQuery = `best lunch restaurants and dining in ${exploredPlace}`;
    places.push({
      category: "Food & Dining",
      place_name: `Dining & Lunch Spots in ${exploredPlace}`,
      area_and_distance: `Location: ${exploredPlace}`,
      highlights_and_timings: `Find top-rated lunch & local dining spots in ${exploredPlace} on Google Maps.`,
      directions_url: mapsDirUrl(foodQuery, isDifferentPlace ? detectedCity : undefined),
      web_info_url: mapsPlaceSearchUrl(foodQuery),
    });
    slots.push({
      time_slot: `${addMinutesToTime(startTime, cursorMins)} – ${addMinutesToTime(
        startTime,
        cursorMins + 60
      )}`,
      activity_title: `Lunch & Dining Break in ${exploredPlace}`,
      category: "Dining / Lunch",
      location_name: exploredPlace,
      practical_guidelines: `Pick a nearby lunch spot in ${exploredPlace} and hydrate well.`,
      directions_url: mapsDirUrl(foodQuery, isDifferentPlace ? detectedCity : undefined),
      web_url: mapsPlaceSearchUrl(foodQuery),
    });
    cursorMins += 75;
  }

  if (wantsMall || !hasSpecificCategory) {
    const mallQuery = `shopping malls and markets in ${exploredPlace}`;
    places.push({
      category: "Market & Shopping Mall",
      place_name: `Markets & Shopping Malls in ${exploredPlace}`,
      area_and_distance: `Location: ${exploredPlace}`,
      highlights_and_timings: `Browse shopping malls, bazaars, and local markets in ${exploredPlace}.`,
      directions_url: mapsDirUrl(mallQuery, isDifferentPlace ? detectedCity : undefined),
      web_info_url: mapsPlaceSearchUrl(mallQuery),
    });
    slots.push({
      time_slot: `${addMinutesToTime(startTime, cursorMins)} – ${addMinutesToTime(
        startTime,
        cursorMins + 90
      )}`,
      activity_title: `Market & Mall Shopping in ${exploredPlace}`,
      category: "Shopping / Market",
      location_name: exploredPlace,
      practical_guidelines: `Check store timings in ${exploredPlace} and keep your shopping list handy.`,
      directions_url: mapsDirUrl(mallQuery, isDifferentPlace ? detectedCity : undefined),
      web_url: mapsPlaceSearchUrl(mallQuery),
    });
    cursorMins += 105;
  }

  slots.push({
    time_slot: `${addMinutesToTime(startTime, cursorMins)} – ${addMinutesToTime(
      startTime,
      cursorMins + 60
    )}`,
    activity_title: `Wrap-Up & Return / Next-Step Check (${exploredPlace})`,
    category: "Daily Wrap-Up",
    location_name: exploredPlace,
    practical_guidelines: "Mark completed tasks, check return directions, and rest.",
    directions_url: mapsDirUrl(detectedCity, isDifferentPlace ? exploredPlace : undefined),
    web_url: webSearchUrl(`${exploredPlace} local travel guide`),
  });

  const engSummary = `Daily Schedule & Google Maps Explorer for ${exploredPlace} (Detected Location: ${location}).`;
  const tCode = resolveTranslateCode(language);
  const localSummary = tCode === "en" ? engSummary : `${await translateText(engSummary, tCode)} (${engSummary})`;

  return NextResponse.json({
    summary_message: localSummary,
    explored_location: exploredPlace,
    detected_location: location,
    intercity_route: intercityRoute,
    low_connection_advice: lowConnectionAdvice,
    recommended_places: places,
    schedule_slots: slots,
  });
}
