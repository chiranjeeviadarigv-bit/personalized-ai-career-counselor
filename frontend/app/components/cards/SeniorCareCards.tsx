"use client";
import { ExternalLink, HelpCircle, Landmark, ShieldCheck } from "lucide-react";
import { SeniorCareItem } from "../../types";

const SENIOR_ASSISTANCE_OPTIONS = [
  {
    label: "Pension & Govt Schemes",
    prompt: "I am a senior citizen seeking assistance with pension schemes, NSAP/IGNOAPS, and Government of India welfare schemes.",
  },
  {
    label: "Bank Information & Senior Savings",
    prompt: "I am a senior citizen seeking bank information, Senior Citizen Savings Scheme (SCSS), and RBI/banking facilities.",
  },
  {
    label: "Devotional, Peace & Daily Routine",
    prompt: "I am a senior citizen seeking devotional broadcasts, meditation, rest routines, and peace guidance.",
  },
  {
    label: "Health & Medical Support",
    prompt: "I am a senior citizen seeking health wellness, Ayushman/health portals, and nearby medical support.",
  },
];

export function SeniorCareCard({
  msgId,
  items,
  onSelectAssistance,
}: {
  msgId: string;
  items: SeniorCareItem[];
  onSelectAssistance?: (prompt: string) => void;
}) {
  return (
    <div className="w-full mt-3 bg-slate-900/95 border border-amber-500/40 rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
        <p className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-amber-400" />
          Senior Citizen Assistance, Pension, Banking &amp; Govt of India Portals
        </p>
      </div>

      {onSelectAssistance && (
        <div className="bg-slate-950/90 border border-indigo-500/30 rounded-xl p-3 space-y-2 text-xs">
          <p className="font-semibold text-indigo-200 flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-indigo-400" />
            What kind of assistance would you like to be offered? Choose an option below:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {SENIOR_ASSISTANCE_OPTIONS.map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => onSelectAssistance(opt.prompt)}
                className="text-[11px] px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-amber-500/20 text-amber-200 border border-slate-700 hover:border-amber-400 transition"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-2.5">
        {items.map((item, idx) => (
          <div key={`${msgId}-sr-${idx}`} className="bg-slate-950/90 border border-slate-800 rounded-xl p-3 text-xs">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-[10px] font-bold uppercase text-amber-400 inline-flex items-center gap-1">
                <Landmark className="w-3 h-3" /> {item.category}
              </span>
              {item.action_link && (
                <a
                  href={item.action_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sky-400 hover:underline inline-flex items-center gap-1 text-[11px] font-medium"
                >
                  <span>{item.portal_label || "Official Govt Portal"}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
            <p className="font-bold text-white mb-0.5">{item.title}</p>
            <p className="text-slate-300 leading-relaxed">{item.details}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
