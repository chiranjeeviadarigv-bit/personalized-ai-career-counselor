"use client";
import { useEffect, useState } from "react";
import {
  CalendarClock,
  MapPin,
  Navigation,
  ExternalLink,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  Circle,
  Volume2,
  XCircle,
  Compass,
  Utensils,
  ShoppingBag,
  Landmark,
  WifiOff,
} from "lucide-react";

interface GeoPlaceRecommendation {
  category: string;
  place_name: string;
  area_and_distance: string;
  highlights_and_timings: string;
  directions_url: string;
  web_info_url: string;
}

interface DailyScheduleSlot {
  time_slot: string;
  activity_title: string;
  category: string;
  location_name: string;
  practical_guidelines: string;
  directions_url: string;
  web_url: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

const QUICK_DAY_PRESETS = [
  {
    label: "Temple + Lunch + Shopping Mall",
    prompt:
      "I want to visit a famous temple, have a good lunch, and visit a shopping mall or local market.",
  },
  {
    label: "Tourist Spots + Local Food",
    prompt:
      "Explore tourist places, scenic spots, and good food dining for this location.",
  },
  {
    label: "Market Errands + Evening Walk",
    prompt:
      "Finish shopping at a market or mall, have lunch, and take an evening walk.",
  },
];

function readConnectionMetrics() {
  if (typeof navigator === "undefined") {
    return { effectiveType: "4g", downlink: 5.0, online: true };
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const conn = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
  return {
    effectiveType: String(conn?.effectiveType || "4g"),
    downlink: Number(conn?.downlink ?? 5.0),
    online: navigator.onLine !== false,
  };
}

export default function DailyScheduleWidget({
  location,
  language,
  ageGroup,
  onLocationChange,
  onSpeak,
  onClose,
  motionTelemetry,
}: {
  location: string;
  language: string;
  ageGroup: string;
  onLocationChange?: (newLoc: string) => void;
  onSpeak?: (text: string) => void;
  onClose: () => void;
  motionTelemetry?: {
    speedKmh: number;
    motionMode: "Stationary" | "Walking" | "Travelling / Moving";
    isMovingDevice: boolean;
    coordsLabel?: string;
  };
}) {
  const [localCityInput, setLocalCityInput] = useState(
    location || "Visakhapatnam, Andhra Pradesh"
  );
  const [userPlans, setUserPlans] = useState(
    "Visit a temple, have a good lunch, and visit a shopping mall or local market."
  );
  const [startTime, setStartTime] = useState("08:00 AM");
  const [travelMode, setTravelMode] = useState("Car / Auto / Local Transit");
  const [loading, setLoading] = useState(false);

  const [summaryMessage, setSummaryMessage] = useState("");
  const [exploredPlace, setExploredPlace] = useState("");
  const [lowConnectionAdvice, setLowConnectionAdvice] = useState("");
  const [places, setPlaces] = useState<GeoPlaceRecommendation[]>([]);
  const [slots, setSlots] = useState<DailyScheduleSlot[]>([]);
  const [doneSlots, setDoneSlots] = useState<Record<number, boolean>>({});
  const [activeTab, setActiveTab] = useState<"both" | "places" | "schedule">("both");

  useEffect(() => {
    const trimmed = location.trim();
    if (trimmed && trimmed !== localCityInput) {
      setLocalCityInput(trimmed);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  useEffect(() => {
    const m = readConnectionMetrics();
    if (!m.online || ["slow-2g", "2g"].includes(m.effectiveType.toLowerCase()) || m.downlink < 0.8) {
      setLowConnectionAdvice(
        "Your connection strength appears very low. For a better experience, please switch to a stronger network or move to a location with better signal coverage."
      );
    }
  }, []);

  const handleManualCityEdit = (val: string) => {
    setLocalCityInput(val);
    if (onLocationChange && val.trim().length >= 2) {
      onLocationChange(val);
    }
  };

  const generatePlan = async (overridePrompt?: string) => {
    const queryPlans = (overridePrompt ?? userPlans).trim();
    if (!queryPlans) return;
    if (overridePrompt) setUserPlans(overridePrompt);

    const activeLocation = localCityInput.trim() || location || "Visakhapatnam, Andhra Pradesh";
    const conn = readConnectionMetrics();
    setLoading(true);
    setDoneSlots({});

    const endpoints = ["/api/daily-schedule"];
    if (API_URL) endpoints.push(`${API_URL}/api/daily-schedule`);

    let succeeded = false;
    for (const endpoint of endpoints) {
      try {
        const fd = new FormData();
        fd.append("location", activeLocation);
        fd.append("user_plans", queryPlans);
        fd.append("start_time", startTime);
        fd.append("travel_mode", travelMode);
        fd.append("language", language);
        fd.append("age_group", ageGroup);
        fd.append("network_effective_type", conn.effectiveType);
        fd.append("downlink_mbps", String(conn.downlink));
        fd.append("is_online", String(conn.online));

        const res = await fetch(endpoint, { method: "POST", body: fd });
        if (!res.ok) continue;
        const data = await res.json();
        if (Array.isArray(data.schedule_slots) && data.schedule_slots.length > 0) {
          setSummaryMessage(data.summary_message || "");
          setExploredPlace(data.explored_location || activeLocation);
          setLowConnectionAdvice(data.low_connection_advice || "");
          setPlaces(Array.isArray(data.recommended_places) ? data.recommended_places : []);
          setSlots(data.schedule_slots);
          succeeded = true;

          const voiceMsg = [data.summary_message, data.low_connection_advice]
            .filter(Boolean)
            .join(" ");
          if (voiceMsg) onSpeak?.(voiceMsg);
          break;
        }
      } catch {
        // Try next endpoint
      }
    }

    if (!succeeded) {
      const advice =
        "Connection is slow or unreachable. Please switch to a stronger network or move to a location with better signal coverage.";
      setLowConnectionAdvice(advice);
      onSpeak?.(advice);
    }

    setLoading(false);
  };

  const toggleSlotDone = (idx: number, title: string) => {
    setDoneSlots((prev) => {
      const next = !prev[idx];
      onSpeak?.(next ? `Completed: ${title}` : `Unmarked: ${title}`);
      return { ...prev, [idx]: next };
    });
  };

  const speakFullSchedule = () => {
    if (slots.length === 0) return;
    const script =
      `${summaryMessage} ${lowConnectionAdvice} ` +
      slots.map((s) => `${s.time_slot}: ${s.activity_title} at ${s.location_name}.`).join(" ");
    onSpeak?.(script);
  };

  const completedCount = Object.values(doneSlots).filter(Boolean).length;
  const activeGoogleMapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${exploredPlace || localCityInput} ${userPlans}`
  )}`;

  return (
    <div className="w-full bg-slate-900/95 border border-cyan-500/40 rounded-2xl p-4 shadow-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <CalendarClock className="w-5 h-5 text-cyan-400" />
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-white">
              Daily Activity Schedule &amp; Geo-Local Places Dashboard
            </h3>
            <p className="text-[11px] text-slate-400">
              Detected / Active Place: <strong className="text-emerald-300">{location}</strong>
              {motionTelemetry && motionTelemetry.isMovingDevice && (
                <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-200 border border-cyan-400/40 font-semibold">
                  {motionTelemetry.motionMode}: {motionTelemetry.speedKmh.toFixed(1)} km/h
                </span>
              )}
              {" "}• Google Maps Explorer &amp; Daily Schedule
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-700 focus-within:border-emerald-400 rounded-lg px-2.5 py-1">
            <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <input
              type="text"
              value={localCityInput}
              onChange={(e) => handleManualCityEdit(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && generatePlan()}
              placeholder="Detected or custom place..."
              aria-label="Current or detected location"
              className="bg-transparent text-xs text-emerald-200 w-44 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-xs text-slate-400 hover:text-rose-400 flex items-center gap-1"
          >
            <XCircle className="w-4 h-4" /> Close
          </button>
        </div>
      </div>

      {lowConnectionAdvice && (
        <div className="bg-amber-500/15 border border-amber-500/50 text-amber-200 rounded-xl p-3 text-xs flex items-start gap-2">
          <WifiOff className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong>Low Connection Advisory:</strong> {lowConnectionAdvice}
          </div>
        </div>
      )}

      <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3 space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] uppercase tracking-wider text-slate-400 mr-1">
            Quick Templates:
          </span>
          {QUICK_DAY_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => generatePlan(preset.prompt)}
              className="text-[11px] bg-slate-900 hover:bg-cyan-950/60 text-cyan-200 border border-slate-700 hover:border-cyan-400 px-2.5 py-1 rounded-lg transition"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <div className="md:col-span-6">
            <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
              Enter town/city/place to explore &amp; daily activities to finish:
            </label>
            <input
              type="text"
              value={userPlans}
              onChange={(e) => setUserPlans(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && generatePlan()}
              placeholder="e.g., Explore Araku or Hyderabad temples, lunch & shopping mall..."
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
              Start Time
            </label>
            <select
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="06:30 AM">06:30 AM</option>
              <option value="07:30 AM">07:30 AM</option>
              <option value="08:00 AM">08:00 AM</option>
              <option value="09:00 AM">09:00 AM</option>
              <option value="10:00 AM">10:00 AM</option>
              <option value="02:00 PM">02:00 PM</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
              Travel Mode
            </label>
            <select
              value={travelMode}
              onChange={(e) => setTravelMode(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="Car / Auto / Local Transit">Car / Auto / Cab</option>
              <option value="Public Bus / Metro">Public Bus / Metro</option>
              <option value="Two-Wheeler">Two-Wheeler</option>
              <option value="Walking / Short Distance">Walking</option>
            </select>
          </div>

          <div className="md:col-span-2 flex items-end">
            <button
              type="button"
              onClick={() => generatePlan()}
              disabled={loading}
              className="w-full bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-bold text-xs py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 transition"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Exploring...
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" /> Build Plan
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {slots.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-cyan-500/10 border border-cyan-500/30 rounded-xl p-3">
            <div className="flex-1 min-w-[240px] space-y-1">
              <p className="text-xs text-cyan-100">{summaryMessage}</p>
              <a
                href={activeGoogleMapsSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] text-emerald-300 hover:underline font-medium"
              >
                <Navigation className="w-3 h-3" /> Open Google Maps Location Explorer for{" "}
                {exploredPlace || localCityInput}
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={speakFullSchedule}
                className="inline-flex items-center gap-1 text-[11px] bg-indigo-500/25 hover:bg-indigo-500/40 text-indigo-200 border border-indigo-500/40 px-2.5 py-1 rounded-full transition"
              >
                <Volume2 className="w-3 h-3" /> Read Schedule ({language.split(" ")[0]})
              </button>

              {(["both", "places", "schedule"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setActiveTab(t)}
                  className={
                    "text-[11px] px-2.5 py-1 rounded-full border capitalize transition " +
                    (activeTab === t
                      ? "bg-cyan-500/25 text-cyan-200 border-cyan-400 font-semibold"
                      : "bg-slate-950 text-slate-400 border-slate-800")
                  }
                >
                  {t === "both" ? "All" : t === "places" ? "Nearby Spots" : "Time Schedule"}
                </button>
              ))}
            </div>
          </div>

          {(activeTab === "both" || activeTab === "places") && places.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" /> Explored Location Data, Google Maps Directions &amp; Web Links
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {places.map((p, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-950/90 border border-slate-800 hover:border-cyan-400/50 rounded-xl p-3 flex flex-col justify-between gap-2.5 transition"
                  >
                    <div>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-cyan-400 mb-1">
                        {p.category.toLowerCase().includes("dining") ? (
                          <Utensils className="w-3 h-3" />
                        ) : p.category.toLowerCase().includes("mall") ? (
                          <ShoppingBag className="w-3 h-3" />
                        ) : (
                          <Landmark className="w-3 h-3" />
                        )}
                        {p.category}
                      </span>
                      <p className="text-xs font-bold text-white mb-0.5">{p.place_name}</p>
                      <p className="text-[10px] text-emerald-300 mb-1.5">{p.area_and_distance}</p>
                      <p className="text-[11px] text-slate-300 leading-relaxed">
                        {p.highlights_and_timings}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-900">
                      <a
                        href={p.directions_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1 text-[11px] font-semibold bg-emerald-600/25 hover:bg-emerald-600/40 text-emerald-300 border border-emerald-500/40 py-1.5 px-2 rounded-lg transition"
                      >
                        <Navigation className="w-3 h-3" /> Directions
                      </a>
                      <a
                        href={p.web_info_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1 text-[11px] font-semibold bg-sky-600/25 hover:bg-sky-600/40 text-sky-300 border border-sky-500/40 py-1.5 px-2 rounded-lg transition"
                      >
                        <ExternalLink className="w-3 h-3" /> Web Info
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(activeTab === "both" || activeTab === "schedule") && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-bold text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
                  <CalendarClock className="w-3.5 h-3.5" /> Time-Blocked Daily Activities Checklist
                </h4>
                <span className="text-[11px] text-slate-400">
                  Finished: <strong className="text-emerald-400">{completedCount}</strong> / {slots.length}
                </span>
              </div>

              <div className="space-y-2">
                {slots.map((slot, sIdx) => {
                  const isDone = !!doneSlots[sIdx];
                  return (
                    <div
                      key={sIdx}
                      className={
                        "bg-slate-950/90 border rounded-xl p-3 flex flex-wrap items-start justify-between gap-3 transition " +
                        (isDone
                          ? "border-emerald-500/40 opacity-75"
                          : "border-slate-800 hover:border-slate-700")
                      }
                    >
                      <div className="flex items-start gap-2.5 flex-1 min-w-[240px]">
                        <button
                          type="button"
                          onClick={() => toggleSlotDone(sIdx, slot.activity_title)}
                          className="mt-0.5 text-emerald-400 hover:scale-110 transition shrink-0"
                          title="Mark activity finished"
                        >
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Circle className="w-4 h-4 text-slate-500" />
                          )}
                        </button>

                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-0.5">
                            <span className="text-[11px] font-bold text-amber-300 bg-amber-500/15 px-2 py-0.5 rounded">
                              {slot.time_slot}
                            </span>
                            <span className="text-[10px] uppercase tracking-wider text-cyan-400">
                              {slot.category}
                            </span>
                          </div>
                          <p
                            className={
                              "text-xs font-bold " +
                              (isDone ? "line-through text-slate-400" : "text-white")
                            }
                          >
                            {slot.activity_title}
                          </p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {slot.practical_guidelines}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <a
                          href={slot.directions_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] bg-slate-900 hover:bg-emerald-600/30 text-emerald-300 border border-slate-700 hover:border-emerald-500/40 px-2.5 py-1 rounded-lg transition"
                        >
                          <Navigation className="w-3 h-3" /> Map
                        </a>
                        <a
                          href={slot.web_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] bg-slate-900 hover:bg-sky-600/30 text-sky-300 border border-slate-700 hover:border-sky-500/40 px-2.5 py-1 rounded-lg transition"
                        >
                          <ExternalLink className="w-3 h-3" /> Link
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
