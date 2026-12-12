"use client";
import { useState } from "react";
import {
  Dumbbell,
  Trophy,
  Flame,
  HeartHandshake,
  MapPin,
  ExternalLink,
  Volume2,
  XCircle,
  RefreshCw,
  Sparkles,
} from "lucide-react";

interface TrainingBlock {
  day_focus: string;
  session_details: string;
  intensity: string;
}

interface VenuePortal {
  title: string;
  subtitle: string;
  url: string;
}

interface TournamentNews {
  source: string;
  headline: string;
  summary: string;
  published_at: string;
  url: string;
}

interface SportsPlanResult {
  summary_message: string;
  sport_discipline: string;
  fitness_level: string;
  weekly_training_blocks: TrainingBlock[];
  nutrition_and_hydration: string[];
  local_venues_and_portals: VenuePortal[];
  live_tournaments: TournamentNews[];
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

const SPORT_PRESETS = [
  "Cricket",
  "Badminton",
  "Football / Soccer",
  "Running / Athletics",
  "Kabaddi / Wrestling",
  "Swimming",
  "Gym / Strength & Conditioning",
  "Yoga & Flexibility",
];

export default function SportsFitnessWidget({
  location,
  language,
  onSpeak,
  onClose,
}: {
  location: string;
  language: string;
  onSpeak?: (text: string) => void;
  onClose: () => void;
}) {
  const [sportDiscipline, setSportDiscipline] = useState("Running / Athletics");
  const [fitnessLevel, setFitnessLevel] = useState("Intermediate / Club Athlete");
  const [primaryGoal, setPrimaryGoal] = useState("Stamina, Speed & Match Readiness");
  const [trainingHours, setTrainingHours] = useState("6–10 hrs/week");
  const [injuryNotes, setInjuryNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<SportsPlanResult | null>(null);

  const buildSportsPlan = async (overrideSport?: string) => {
    const activeSport = (overrideSport ?? sportDiscipline).trim() || "Running / Athletics";
    if (overrideSport) setSportDiscipline(overrideSport);
    setLoading(true);

    const endpoints = ["/api/sports-fitness"];
    if (API_URL) endpoints.push(`${API_URL}/api/sports-fitness`);

    for (const ep of endpoints) {
      try {
        const fd = new FormData();
        fd.append("sport_discipline", activeSport);
        fd.append("fitness_level", fitnessLevel);
        fd.append("primary_goal", primaryGoal);
        fd.append("training_hours", trainingHours);
        fd.append("injury_notes", injuryNotes);
        fd.append("location", location || "Visakhapatnam, Andhra Pradesh");
        fd.append("language", language);

        const res = await fetch(ep, { method: "POST", body: fd });
        if (!res.ok) continue;
        const data = await res.json();
        if (data && Array.isArray(data.weekly_training_blocks)) {
          setPlan(data);
          if (data.summary_message) onSpeak?.(data.summary_message);
          break;
        }
      } catch {
        // Try next endpoint
      }
    }
    setLoading(false);
  };

  return (
    <div className="w-full bg-slate-900/95 border border-orange-500/40 rounded-2xl p-4 shadow-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-orange-400" />
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-white">
              Sports Persons &amp; Fitness Performance Hub
            </h3>
            <p className="text-[11px] text-slate-400">
              Periodized Training Splits, Sports Nutrition, Injury Recovery, Local Academies &amp; Live Trials ({location})
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="text-xs text-slate-400 hover:text-rose-400 flex items-center gap-1"
        >
          <XCircle className="w-4 h-4" /> Close
        </button>
      </div>

      {/* Quick Sport Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[10px] uppercase tracking-wider text-slate-400 mr-1">
          Select Sport / Fitness Track:
        </span>
        {SPORT_PRESETS.map((sp) => (
          <button
            key={sp}
            type="button"
            onClick={() => buildSportsPlan(sp)}
            className={
              "text-[11px] px-2.5 py-1 rounded-lg border transition " +
              (sportDiscipline === sp
                ? "bg-orange-500/25 text-orange-200 border-orange-400 font-semibold"
                : "bg-slate-950 text-slate-300 border-slate-700 hover:border-orange-400")
            }
          >
            {sp}
          </button>
        ))}
      </div>

      {/* Athlete Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 bg-slate-950/90 border border-slate-800 rounded-xl p-3">
        <div>
          <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
            Sport / Discipline
          </label>
          <input
            type="text"
            value={sportDiscipline}
            onChange={(e) => setSportDiscipline(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-orange-400"
          />
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
            Athlete Level
          </label>
          <select
            value={fitnessLevel}
            onChange={(e) => setFitnessLevel(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-orange-400"
          >
            <option value="Beginner / Fitness Starter">Beginner / Fitness Starter</option>
            <option value="Intermediate / Club Athlete">Intermediate / Club Athlete</option>
            <option value="Competitive / State & National">Competitive / State &amp; National</option>
            <option value="Senior / Low-Impact Fitness">Senior / Low-Impact Fitness</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
            Primary Goal
          </label>
          <input
            type="text"
            value={primaryGoal}
            onChange={(e) => setPrimaryGoal(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-orange-400"
          />
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
            Injury / Recovery Notes
          </label>
          <input
            type="text"
            value={injuryNotes}
            onChange={(e) => setInjuryNotes(e.target.value)}
            placeholder="e.g., Knee stiffness, none"
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-orange-400"
          />
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={() => buildSportsPlan()}
            disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-400 disabled:opacity-50 text-slate-950 font-bold text-xs py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 transition"
          >
            {loading ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Building...
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" /> Generate Plan
              </>
            )}
          </button>
        </div>
      </div>

      {plan && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-orange-500/10 border border-orange-500/30 rounded-xl p-3 text-xs">
            <p className="text-orange-100">{plan.summary_message}</p>
            <button
              type="button"
              onClick={() => onSpeak?.(plan.summary_message)}
              className="inline-flex items-center gap-1 text-[11px] bg-indigo-500/25 hover:bg-indigo-500/40 text-indigo-200 border border-indigo-500/40 px-2.5 py-1 rounded-full transition"
            >
              <Volume2 className="w-3 h-3" /> Hear Plan ({language.split(" ")[0]})
            </button>
          </div>

          {/* Weekly Periodized Training Blocks */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {plan.weekly_training_blocks.map((blk, i) => (
              <div
                key={i}
                className="bg-slate-950/90 border border-slate-800 rounded-xl p-3 space-y-1.5 text-xs"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-bold uppercase text-orange-400 flex items-center gap-1">
                    <Dumbbell className="w-3 h-3" /> {blk.intensity}
                  </span>
                </div>
                <p className="font-bold text-white">{blk.day_focus}</p>
                <p className="text-[11px] text-slate-300 leading-relaxed">{blk.session_details}</p>
              </div>
            ))}
          </div>

          {/* Nutrition + Local Venues & SAI/Khelo India */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">
            <div className="bg-slate-950/90 border border-emerald-500/30 rounded-xl p-3 space-y-1.5">
              <p className="font-bold text-emerald-300 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5" /> Sports Nutrition &amp; Recovery Protocol
              </p>
              <ul className="space-y-1 text-slate-200">
                {plan.nutrition_and_hydration.map((n, i) => (
                  <li key={i}>• {n}</li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-950/90 border border-sky-500/30 rounded-xl p-3 space-y-2">
              <p className="font-bold text-sky-300 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" /> Local Grounds, Sports Physio &amp; National Portals
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {plan.local_venues_and_portals.map((v, i) => (
                  <a
                    key={i}
                    href={v.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-sky-400/50 rounded-lg p-2.5 flex items-start justify-between gap-1.5 transition"
                  >
                    <div>
                      <p className="font-semibold text-white text-[11px]">{v.title}</p>
                      <p className="text-[10px] text-slate-400">{v.subtitle}</p>
                    </div>
                    <ExternalLink className="w-3 h-3 text-sky-300 shrink-0 mt-0.5" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {plan.live_tournaments && plan.live_tournaments.length > 0 && (
            <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3 space-y-2 text-xs">
              <p className="font-bold text-amber-300 flex items-center gap-1.5">
                <HeartHandshake className="w-3.5 h-3.5" /> Live Tournaments, Trials &amp; Sports Updates ({location})
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {plan.live_tournaments.map((t, idx) => (
                  <a
                    key={idx}
                    href={t.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-slate-900/90 hover:bg-slate-800 border border-slate-800 rounded-lg p-2.5 flex items-center justify-between gap-2 transition"
                  >
                    <div>
                      <p className="font-semibold text-white line-clamp-1">{t.headline}</p>
                      <p className="text-[10px] text-slate-400">{t.source} • {t.published_at}</p>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
