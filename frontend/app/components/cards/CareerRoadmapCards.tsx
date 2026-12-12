"use client";
import { CheckCircle2, Circle, Video, Download } from "lucide-react";
import { CareerOption } from "../../types";
import { exportRoadmapPdf } from "../../utils/pdfExport";
export function CareerRoadmapCards({
  msgId,
  careers,
  completedSteps,
  onToggleStep,
  onStartMockInterview,
}: {
  msgId: string;
  careers: CareerOption[];
  completedSteps: Record<string, boolean>;
  onToggleStep: (careerTitle: string, stepIndex: number) => void;
  onStartMockInterview: (roleTitle: string) => void;
}) {
  return (
    <div className="w-full mt-3 space-y-3">
      {careers.map((c, idx) => (
        <div key={`${msgId}-cr-${idx}`} className="bg-slate-900/95 border border-indigo-500/40 rounded-2xl p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-white">{c.title}</h4>
              <p className="text-xs text-emerald-300">{c.avg_salary_inr} • {c.city_name || ""}</p>
            </div>
            <span className="text-xs font-bold bg-indigo-500/20 text-indigo-300 px-2.5 py-1 rounded-full">
              {c.match_score}% Match
            </span>
          </div>
          {c.work_mode_and_fit && <p className="text-xs text-slate-300">{c.work_mode_and_fit}</p>}
          <div className="space-y-1">
            {c.next_steps.map((step, sIdx) => {
              const done = !!completedSteps[`${c.title}::${sIdx}`];
              return (
                <button
                  key={sIdx}
                  type="button"
                  onClick={() => onToggleStep(c.title, sIdx)}
                  className="w-full text-left text-xs text-slate-200 flex items-start gap-2 py-0.5"
                >
                  {done ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" /> : <Circle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />}
                  <span className={done ? "line-through text-slate-400" : ""}>{step}</span>
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={() => onStartMockInterview(c.title)}
              className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5"
            >
              <Video className="w-3.5 h-3.5" /> Practice Camera Interview
            </button>
            <button
              type="button"
              onClick={() => exportRoadmapPdf(careers)}
              className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Download Roadmap
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
