import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  let language = "English";
  let ageGroup = "17-30";
  let location = "Visakhapatnam, Andhra Pradesh";
  try {
    const fd = await req.formData();
    language = String(fd.get("language") || language).trim();
    ageGroup = String(fd.get("age_group") || ageGroup).trim();
    location = String(fd.get("location") || location).trim();
  } catch {
    // Use defaults
  }

  const nowIst = new Date().toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  const shortLang = language.split(" ")[0] || "English";
  const cityOnly = location.split(",")[0].trim() || "India";

  const broadcasts = [
    {
      channel_or_station: "DD News & Waves OTT Live (National)",
      program_title: "National & Regional Live News Stream",
      category: "Live News Stream",
      airing_slot: `Live Now (${nowIst} IST) • 24x7`,
      watch_url: "https://wavespb.com",
      link_label: "Watch Live on Waves OTT",
    },
    {
      channel_or_station: `Regional Broadcast Desk (${cityOnly} / ${shortLang})`,
      program_title: `${cityOnly} Regional TV & Audio Live Streaming`,
      category: "Regional Live Stream",
      airing_slot: `Streaming Now • ${shortLang}`,
      watch_url: `https://www.youtube.com/results?search_query=${encodeURIComponent(
        `DD News ${cityOnly} ${shortLang} live stream`
      )}`,
      link_label: `Open ${cityOnly} / ${shortLang} Stream`,
    },
    {
      channel_or_station: "Akashvani / All India Radio (Waves OTT)",
      program_title: "Live Radio Channels, News Bulletins & Cultural Programs",
      category: "Live Radio Stream",
      airing_slot: "24x7 Live Audio Stream",
      watch_url: "https://wavespb.com",
      link_label: "Listen Live on Waves OTT",
    },
    {
      channel_or_station: "DD Bharati & Waves OTT Specials",
      program_title: ageGroup.includes("61")
        ? "Devotional, Classical Heritage & Cultural Specials"
        : "Arts, Science, Heritage & Live Specials",
      category: "Live Cultural & Special Stream",
      airing_slot: "Featured Live & On-Demand",
      watch_url: "https://wavespb.com",
      link_label: "Visit Waves OTT Channel",
    },
  ];

  return NextResponse.json({
    current_ist_time: `${nowIst} IST`,
    broadcasts,
  });
}
