"use client";
import { useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Award,
  BellRing,
  Sparkles,
  HelpCircle,
  Compass,
} from "lucide-react";
import { OpenEdTechResource, StudentUnder16Plan } from "../../types";

const STUDENT_INTEREST_CHIPS = [
  { label: "Mathematics & Olympiads", prompt: "I am interested in Mathematics and Olympiads. Show me NCERT Exemplar, Olympiad portals, and exam notifications." },
  { label: "Science & ISRO Space", prompt: "I love Science and Space (ISRO YUVIKA). Show me STEM portals, science competitions, and reference books." },
  { label: "Coding, Robotics & AI", prompt: "I am interested in Coding, Robotics, and AI. Show me free student coding portals and competitions." },
  { label: "Medicine / NEET Foundation", prompt: "I want to prepare for Medicine / NEET foundation. Show me NCERT Biology portals and scholarship exams." },
  { label: "Engineering / JEE Foundation", prompt: "I want to prepare for Engineering / JEE foundation. Show me IIT Pal, SWAYAM, and Math/Physics portals." },
  { label: "Arts, Civics & GK", prompt: "I am interested in History, Civics, and General Knowledge. Show me digital libraries and quiz competitions." },
];

export function StudentPlanCard({
  msgId,
  plan,
  onQuickEnquiry,
}: {
  msgId: string;
  plan: StudentUnder16Plan;
  onQuickEnquiry?: (prompt: string) => void;
}) {
  const [activeTab, setActiveTab] = useState<"guide" | "exams" | "roadmap">("guide");

  return (
    <div className="w-full mt-3 bg-slate-900/95 border border-amber-500/40 rounded-2xl p-4 space-y-3 shadow-lg">
      {/* Header & Student Profile Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-amber-400" />
          <div>
            <h4 className="text-xs font-bold text-amber-300">
              Student Pocket Reference Guide &amp; Live Exam Tracker
            </h4>
            {(plan.student_class_or_stage || plan.board_name) && (
              <p className="text-[11px] text-slate-400">
                {plan.student_class_or_stage ? `Stage: ${plan.student_class_or_stage}` : ""}
                {plan.student_class_or_stage && plan.board_name ? " • " : ""}
                {plan.board_name || ""}
              </p>
            )}
          </div>
        </div>

        {/* Pocket Guide Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "guide", label: "Enquiry & Interests" },
            { id: "exams", label: "Live Exam Notifications" },
            { id: "roadmap", label: "Study Roadmap" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as "guide" | "exams" | "roadmap")}
              className={
                "text-[11px] px-2.5 py-1 rounded-full border transition " +
                (activeTab === tab.id
                  ? "bg-amber-500/20 text-amber-200 border-amber-400 font-semibold"
                  : "bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-600")
              }
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: Student Education Enquiry & Interest-Based Tailoring */}
      {activeTab === "guide" && (
        <div className="space-y-3">
          {plan.enquiry_questions && plan.enquiry_questions.length > 0 && (
            <div className="bg-slate-950/90 border border-indigo-500/30 rounded-xl p-3">
              <p className="text-[11px] font-bold text-indigo-300 flex items-center gap-1.5 mb-1.5">
                <HelpCircle className="w-3.5 h-3.5" /> Tell Me About Your Studies (Reply Below or Tap an Interest)
              </p>
              <ul className="space-y-1 text-xs text-slate-300">
                {plan.enquiry_questions.map((q, idx) => (
                  <li key={`${msgId}-q-${idx}`} className="flex items-start gap-1.5">
                    <span className="text-amber-400 font-bold">{idx + 1}.</span>
                    <span>{q}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {onQuickEnquiry && (
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
                <Compass className="w-3 h-3 text-sky-400" /> Tap Your Subject Interest for Live Resources
              </p>
              <div className="flex flex-wrap gap-1.5">
                {STUDENT_INTEREST_CHIPS.map((chip) => {
                  const isSelected = plan.interests_matched?.some((m) =>
                    m.toLowerCase().includes(chip.label.split(" ")[0].toLowerCase())
                  );
                  return (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => onQuickEnquiry(chip.prompt)}
                      className={
                        "text-[11px] px-2.5 py-1 rounded-lg border transition flex items-center gap-1 " +
                        (isSelected
                          ? "bg-emerald-500/20 text-emerald-300 border-emerald-400 font-semibold"
                          : "bg-slate-950 hover:bg-indigo-950/60 text-slate-200 border-slate-700 hover:border-indigo-400")
                      }
                    >
                      <Sparkles className="w-3 h-3 text-amber-400" /> {chip.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Running Competitive Exam Notifications & Qualifications */}
      {activeTab === "exams" && (
        <div className="space-y-2.5">
          <p className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5">
            <BellRing className="w-3.5 h-3.5" /> Running Competitive Exams, Scholarships &amp; Required Qualifications
          </p>
          {plan.live_exam_notifications && plan.live_exam_notifications.length > 0 ? (
            <div className="grid grid-cols-1 gap-2.5">
              {plan.live_exam_notifications.map((notif, idx) => (
                <a
                  key={`${msgId}-notif-${idx}`}
                  href={notif.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block bg-slate-950/90 hover:bg-slate-800/90 border border-slate-800 hover:border-amber-400/50 rounded-xl p-3 transition group"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                      {notif.conducting_body}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-300 shrink-0" />
                  </div>
                  <p className="text-xs font-bold text-white mb-1">{notif.exam_name}</p>
                  <p className="text-[11px] text-emerald-300 mb-0.5">
                    <strong>Qualification:</strong> {notif.qualification_eligibility}
                  </p>
                  <p className="text-[10px] text-sky-300">{notif.notification_status}</p>
                </a>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {plan.competitive_exams?.map((exam, idx) => (
                <span
                  key={`${msgId}-ex-${idx}`}
                  className="text-xs bg-amber-500/15 border border-amber-500/30 text-amber-200 px-2.5 py-1 rounded-lg"
                >
                  {exam}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Future Study & Stream Guidelines */}
      {activeTab === "roadmap" && plan.future_guidelines?.length > 0 && (
        <div>
          <p className="text-[11px] uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
            <Award className="w-3.5 h-3.5 text-emerald-400" /> Academic &amp; Stream Preparation Guidelines
          </p>
          <ul className="space-y-1.5 text-xs text-slate-200">
            {plan.future_guidelines.map((g, idx) => (
              <li key={`${msgId}-fg-${idx}`} className="flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>{g}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function EdTechResourcesCard({
  msgId,
  resources,
}: {
  msgId: string;
  resources: OpenEdTechResource[];
}) {
  const [filterType, setFilterType] = useState<"All" | "NCERT" | "State Board" | "Interest">("All");

  const filtered = resources.filter((r) => {
    if (filterType === "All") return true;
    const p = (r.portal_name + " " + r.subject_area).toLowerCase();
    if (filterType === "NCERT") return p.includes("ncert") || p.includes("diksha") || p.includes("swayam");
    if (filterType === "State Board") return p.includes("state") || p.includes("scert") || p.includes("board");
    if (filterType === "Interest") return p.includes("interest") || p.includes("olympiad") || p.includes("isro");
    return true;
  });

  return (
    <div className="w-full mt-3 bg-slate-900/95 border border-sky-500/40 rounded-2xl p-4 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <p className="text-xs font-bold text-sky-300">
          Pocket Reference Library • NCERT, State Board &amp; Live Portals
        </p>
        <div className="flex flex-wrap gap-1.5">
          {(["All", "NCERT", "State Board", "Interest"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterType(tab)}
              className={
                "text-[10px] px-2.5 py-0.5 rounded-full border transition " +
                (filterType === tab
                  ? "bg-sky-500/20 text-sky-300 border-sky-400 font-semibold"
                  : "bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-600")
              }
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5">
        {filtered.map((res, rIdx) => (
          <a
            key={`${msgId}-ed-${rIdx}`}
            href={res.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block bg-slate-950/90 hover:bg-slate-800 border border-slate-800 hover:border-sky-400 rounded-xl p-3 transition group"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-bold uppercase text-sky-400">
                {res.portal_name} • {res.subject_area}
              </span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-300" />
            </div>
            <p className="text-xs font-bold text-white mb-1">{res.course_title}</p>
            <p className="text-[11px] text-slate-400">{res.description}</p>
          </a>
        ))}
      </div>
    </div>
  );
}
