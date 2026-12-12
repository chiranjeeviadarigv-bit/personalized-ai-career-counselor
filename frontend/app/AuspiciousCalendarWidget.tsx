"use client";
import { useEffect, useState } from "react";
import {
  Sparkles,
  Clock,
  Volume2,
  XCircle,
  RefreshCw,
  SunMedium,
} from "lucide-react";

interface CalendarData {
  calendar_system: string;
  detected_religion_trigger: string;
  current_day_and_time: string;
  calendar_date_label: string;
  auspicious_windows: string[];
  observance_notes: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

const CALENDAR_SYSTEM_OPTIONS = [
  { id: "auto", label: "Auto (From Chat / Profile)" },
  { id: "Auspicious Hindu Calendar", label: "Auspicious Hindu Calendar" },
  { id: "Standard Islamic Calendar", label: "Standard Islamic Calendar" },
  { id: "Standard Jain Calendar", label: "Standard Jain Calendar" },
  { id: "Standard Buddhist Calendar", label: "Standard Buddhist Calendar" },
  { id: "Standard Indian Calendar", label: "Standard Indian Calendar" },
];

function formatLiveClockIST(): string {
  return new Date().toLocaleString("en-IN", {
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
}

export default function AuspiciousCalendarWidget({
  contextText,
  language,
  onSpeak,
  onClose,
}: {
  contextText: string;
  language: string;
  onSpeak?: (text: string) => void;
  onClose: () => void;
}) {
  const [liveClock, setLiveClock] = useState<string>(() => formatLiveClockIST());
  const [selectedMode, setSelectedMode] = useState<string>("auto");
  const [loading, setLoading] = useState(false);
  const [calData, setCalData] = useState<CalendarData | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLiveClock(formatLiveClockIST());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const fetchCalendar = async (modeOverride?: string) => {
    const mode = modeOverride ?? selectedMode;
    setLoading(true);
    const endpoints = ["/api/auspicious-calendar"];
    if (API_URL) endpoints.push(`${API_URL}/api/auspicious-calendar`);

    for (const ep of endpoints) {
      try {
        const fd = new FormData();
        fd.append("context_text", contextText);
        fd.append("preferred_system", mode);
        fd.append("language", language);

        const res = await fetch(ep, { method: "POST", body: fd });
        if (!res.ok) continue;
        const json = await res.json();
        if (json && json.calendar_system) {
          setCalData(json);
          break;
        }
      } catch {
        // Try next endpoint
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCalendar(selectedMode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contextText, selectedMode, language]);

  const speakCalendar = () => {
    if (!calData) return;
    onSpeak?.(
      `${calData.calendar_system}. ${liveClock}. ${calData.observance_notes} ${calData.auspicious_windows.join(" ")}`
    );
  };

  return (
    <div className="w-full bg-slate-900/95 border border-amber-500/40 rounded-2xl p-4 shadow-xl space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-400" />
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-white">
              {calData?.calendar_system || "Auspicious Hindu Calendar"}
            </h3>
            <p className="text-[11px] text-emerald-300 flex items-center gap-1.5 font-medium">
              <Clock className="w-3.5 h-3.5 text-amber-300" />
              <span>{liveClock}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedMode}
            onChange={(e) => setSelectedMode(e.target.value)}
            aria-label="Select calendar system"
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-amber-200 focus:outline-none focus:border-amber-400"
          >
            {CALENDAR_SYSTEM_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={speakCalendar}
            className="inline-flex items-center gap-1 text-[11px] bg-indigo-500/25 hover:bg-indigo-500/40 text-indigo-200 border border-indigo-500/40 px-2.5 py-1 rounded-full transition"
          >
            <Volume2 className="w-3 h-3" /> Hear ({language.split(" ")[0]})
          </button>

          <button
            type="button"
            onClick={() => fetchCalendar()}
            className="text-xs text-slate-300 hover:text-white p-1"
            title="Refresh calendar"
          >
            <RefreshCw className={"w-3.5 h-3.5 " + (loading ? "animate-spin" : "")} />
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

      {calData && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-950/90 border border-slate-800 rounded-xl p-3 text-xs">
            <div>
              <p className="font-bold text-amber-300">{calData.calendar_date_label}</p>
              <p className="text-slate-300 mt-0.5">{calData.observance_notes}</p>
            </div>
            <span className="text-[10px] px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-200 border border-amber-500/30">
              {calData.detected_religion_trigger}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {calData.auspicious_windows.map((win, idx) => (
              <div
                key={idx}
                className="bg-slate-950/90 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 flex items-start gap-2"
              >
                <SunMedium className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{win}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
