"use client";
export interface InterviewFeedback {
  interviewer_reply: string;
  communication_score: number;
  technical_depth_score: number;
  confidence_tip: string;
}
export default function CameraInterview({ roleTitle, onExit }: { roleTitle: string; feedback: InterviewFeedback | null; onExit: () => void }) {
  return (
    <div className="mb-3 bg-slate-950 border border-indigo-500/40 rounded-xl p-3 text-xs flex items-center justify-between">
      <span>Mock Interview Mode Active: <strong>{roleTitle}</strong></span>
      <button type="button" onClick={onExit} className="text-rose-400 hover:underline">Exit</button>
    </div>
  );
}
