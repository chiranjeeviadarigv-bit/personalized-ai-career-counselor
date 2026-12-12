import { NextRequest, NextResponse } from "next/server";

const ALLOWED_TTS_LANGS = new Set([
  "en", "en-in", "hi", "te", "ta", "bn", "mr", "gu", "kn", "ml", "or", "pa", "ur", "ne", "as", "sa",
]);

function normalizeTtsLang(raw: string): string {
  const low = (raw || "en").toLowerCase().trim();
  if (low.startsWith("en")) return "en";
  const prefix = low.split("-")[0];
  if (ALLOWED_TTS_LANGS.has(prefix)) return prefix;
  // Map scheduled Indian languages to closest supported acoustic script engine
  if (prefix === "kok") return "mr";
  if (["mai", "doi", "brx", "sa", "sat"].includes(prefix)) return "hi";
  if (prefix === "as" || prefix === "mni") return "bn";
  if (["sd", "ks"].includes(prefix)) return "ur";
  return "hi";
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const text = (searchParams.get("q") || "").replace(/\s+/g, " ").trim().slice(0, 200);
  const lang = normalizeTtsLang(searchParams.get("lang") || "en");

  if (!text) {
    return NextResponse.json({ error: "Missing text" }, { status: 400 });
  }

  const upstreamUrl = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(
    lang
  )}&q=${encodeURIComponent(text)}`;

  try {
    const res = await fetch(upstreamUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        Referer: "https://translate.google.com/",
      },
      cache: "no-store",
    });

    if (!res.ok) {
      return NextResponse.json({ error: "TTS upstream unavailable" }, { status: 502 });
    }

    const audioBuffer = await res.arrayBuffer();
    return new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "TTS fetch failed" }, { status: 502 });
  }
}
