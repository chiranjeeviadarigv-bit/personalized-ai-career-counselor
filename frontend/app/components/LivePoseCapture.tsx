"use client";
export default function LivePoseCapture({ language, onClose }: { language: string; onSpeak?: (m: string) => void; onClose: () => void }) {
  return (
    <div className="w-full bg-slate-900/95 border border-emerald-500/40 rounded-2xl p-4 text-xs flex items-center justify-between">
      <span>Live Pose &amp; Visibility Monitor ({language}) — Keep shoulders aligned and camera at eye level.</span>
      <button type="button" onClick={onClose} className="text-slate-400 hover:text-white">✕</button>
    </div>
  );
}
