"use client";
import { useEffect, useState } from "react";
import { Tv, ExternalLink, RefreshCw, XCircle, Radio } from "lucide-react";

interface WavesBroadcastItem {
  channel_or_station: string;
  program_title: string;
  category: string;
  airing_slot: string;
  watch_url: string;
  link_label?: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export default function WavesEntertainmentWidget({
  language,
  ageGroup,
  location,
  onClose,
}: {
  language: string;
  ageGroup?: string;
  location?: string;
  onClose: () => void;
}) {
  const [istTime, setIstTime] = useState<string>("");
  const [broadcasts, setBroadcasts] = useState<WavesBroadcastItem[]>([]);
  const [loading, setLoading] = useState(false);

  const loadSchedule = async () => {
    setLoading(true);
    const endpoints = ["/api/entertainment"];
    if (API_URL) endpoints.push(`${API_URL}/api/entertainment`);

    for (const ep of endpoints) {
      try {
        const fd = new FormData();
        fd.append("language", language);
        fd.append("age_group", ageGroup || "17-30");
        fd.append("location", location || "Visakhapatnam, Andhra Pradesh");
        const res = await fetch(ep, { method: "POST", body: fd });
        if (!res.ok) continue;
        const data = await res.json();
        if (Array.isArray(data.broadcasts) && data.broadcasts.length > 0) {
          setIstTime(data.current_ist_time || "");
          setBroadcasts(data.broadcasts);
          break;
        }
      } catch {
        // Try next endpoint
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    loadSchedule();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, ageGroup, location]);

  return (
    <div className="w-full bg-slate-900/95 border border-amber-500/40 rounded-2xl p-4 shadow-lg space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Tv className="w-4 h-4 text-amber-400" />
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-white">
              Waves OTT &amp; National / Regional Live Streaming Hub
            </h3>
            <p className="text-[11px] text-slate-400">
              {istTime ? `Live IST: ${istTime} • ` : ""}
              Direct live links on{" "}
              <a
                href="https://wavespb.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-300 hover:underline font-medium"
              >
                https://wavespb.com
              </a>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="https://wavespb.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40 px-2.5 py-1 rounded-lg inline-flex items-center gap-1 transition"
          >
            <Radio className="w-3 h-3" /> Open wavespb.com
          </a>
          <button
            type="button"
            onClick={loadSchedule}
            disabled={loading}
            className="text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1 rounded-lg inline-flex items-center gap-1 transition"
          >
            <RefreshCw className={"w-3 h-3 " + (loading ? "animate-spin" : "")} /> Refresh
          </button>
          <button
            type="button"
            onClick={onClose}
            className="text-xs text-slate-400 hover:text-rose-400 flex items-center gap-1"
          >
            <XCircle className="w-4 h-4" /> Close
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {broadcasts.map((b, idx) => (
          <div
            key={idx}
            className="bg-slate-950/90 border border-slate-800 hover:border-amber-400/50 rounded-xl p-3 flex flex-col justify-between gap-2.5 transition"
          >
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block mb-1">
                {b.category}
              </span>
              <p className="text-xs font-bold text-white mb-0.5">{b.program_title}</p>
              <p className="text-[11px] text-slate-400">{b.channel_or_station}</p>
              <p className="text-[10px] text-emerald-300 mt-1">{b.airing_slot}</p>
            </div>

            <a
              href={b.watch_url || "https://wavespb.com"}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-between gap-1 text-[11px] font-semibold bg-amber-500/15 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40 px-2.5 py-1.5 rounded-lg transition"
            >
              <span className="truncate">{b.link_label || "Visit Live Stream"}</span>
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
