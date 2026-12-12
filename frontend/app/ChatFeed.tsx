"use client";
import { useState } from "react";
import { FileText, Volume2, Brain, Sparkles, Languages } from "lucide-react";
import { Message } from "./types";
import { EdTechResourcesCard, StudentPlanCard } from "./components/cards/StudentResourceCards";
import { SeniorCareCard } from "./components/cards/SeniorCareCards";
import { JobAggregatorCard } from "./components/cards/JobAggregatorCard";
import { CareerRoadmapCards } from "./components/cards/CareerRoadmapCards";

export default function ChatFeed({
  messages,
  loading,
  languageLabel,
  completedSteps,
  onToggleStep,
  onSpeakText,
  onStartMockInterview,
  onQuickPrompt,
}: {
  messages: Message[];
  loading: boolean;
  languageLabel: string;
  completedSteps: Record<string, boolean>;
  onToggleStep: (careerTitle: string, stepIndex: number) => void;
  onSpeakText: (text: string) => void;
  onStartMockInterview: (roleTitle: string) => void;
  onQuickPrompt?: (prompt: string) => void;
}) {
  const [selectedPortal, setSelectedPortal] = useState("All");
  const shortLang = languageLabel.split(" ")[0] || "English";

  return (
    <div className="flex-1 overflow-y-auto py-2 space-y-5 max-h-[58vh]">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={"flex flex-col " + (msg.role === "user" ? "items-end" : "items-start")}
        >
          <div
            className={
              "max-w-xl rounded-2xl px-4 py-3 text-sm leading-relaxed " +
              (msg.role === "user"
                ? "bg-indigo-600 text-white"
                : "bg-slate-900 border border-slate-800 text-slate-200")
            }
          >
            {msg.fileName && (
              <div className="flex items-center gap-1.5 text-xs bg-indigo-700/70 px-2.5 py-1 rounded-lg mb-2 w-fit">
                <FileText className="w-3.5 h-3.5" /> {msg.fileName}
              </div>
            )}

            <p className="text-slate-100">{msg.text}</p>

            {/* Bilingual English Companion Output when a regional Indian language is selected */}
            {msg.role === "agent" && msg.englishText && (
              <div className="mt-2.5 pt-2 border-t border-slate-800/90 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-sky-400 font-semibold mb-0.5">
                  <Languages className="w-3 h-3" /> English Translation
                </span>
                <p>{msg.englishText}</p>
              </div>
            )}

            <div className="flex items-center justify-between gap-4 mt-2.5">
              {msg.role === "agent" ? (
                <button
                  type="button"
                  onClick={() => onSpeakText(msg.text)}
                  className="inline-flex items-center gap-1 text-[11px] text-indigo-400 hover:text-indigo-300 transition"
                >
                  <Volume2 className="w-3 h-3" /> Listen ({shortLang} Audio)
                </button>
              ) : (
                <span />
              )}
              {msg.timestamp && <span className="text-[10px] opacity-65">{msg.timestamp}</span>}
            </div>
          </div>

          {msg.student_plan && (
            <StudentPlanCard msgId={msg.id} plan={msg.student_plan} onQuickEnquiry={onQuickPrompt} />
          )}

          {msg.edtech_resources && msg.edtech_resources.length > 0 && (
            <EdTechResourcesCard msgId={msg.id} resources={msg.edtech_resources} />
          )}

          {msg.senior_plan && msg.senior_plan.length > 0 && (
            <SeniorCareCard
              msgId={msg.id}
              items={msg.senior_plan}
              onSelectAssistance={onQuickPrompt}
            />
          )}

          {msg.mental_ability && (
            <div className="w-full mt-3 bg-slate-900/90 border border-purple-500/30 rounded-xl p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                  <Brain className="w-4 h-4" /> Cognitive Profile:{" "}
                  {msg.mental_ability.dominant_aptitude}
                </span>
                <div className="flex gap-3 text-[11px] text-slate-300">
                  <span>
                    Logic: <strong>{msg.mental_ability.logical_reasoning_score}%</strong>
                  </span>
                  <span>
                    Resilience: <strong>{msg.mental_ability.emotional_resilience_score}%</strong>
                  </span>
                  <span>
                    Agility: <strong>{msg.mental_ability.learning_agility_score}%</strong>
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-300">{msg.mental_ability.cognitive_summary}</p>
            </div>
          )}

          {msg.live_jobs && msg.live_jobs.length > 0 && (
            <JobAggregatorCard
              msgId={msg.id}
              jobs={msg.live_jobs}
              selectedPortal={selectedPortal}
              onSelectPortal={setSelectedPortal}
            />
          )}

          {msg.careers && msg.careers.length > 0 && (
            <CareerRoadmapCards
              msgId={msg.id}
              careers={msg.careers}
              completedSteps={completedSteps}
              onToggleStep={onToggleStep}
              onStartMockInterview={onStartMockInterview}
            />
          )}
        </div>
      ))}

      {loading && (
        <div className="flex items-center gap-2 text-xs text-indigo-400 animate-pulse">
          <Sparkles className="w-4 h-4" /> AI Agents preparing bilingual response in {languageLabel}...
        </div>
      )}
    </div>
  );
}
