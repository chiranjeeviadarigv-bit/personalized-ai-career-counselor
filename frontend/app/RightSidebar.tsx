"use client";
export default function RightSidebar({
  location,
  onChangeLocation,
  liveSummary,
}: {
  languageLabel: string;
  ageGroup: string;
  location: string;
  onChangeLocation: (loc: string) => void;
  societalStatus: string;
  onChangeSocietalStatus: (v: string) => void;
  gender: string;
  onChangeGender: (v: string) => void;
  healthNotes: string;
  onChangeHealthNotes: (v: string) => void;
  activeContext: string;
  liveSummary: string;
  healthAssessments: unknown[];
  onNewHealthAssessment: (item: never) => void;
  onSpeak: (t: string) => void;
  onSelectStream: (p: string) => void;
}) {
  return (
    <aside className="lg:col-span-3 bg-slate-900/70 border border-slate-800 rounded-2xl p-4 space-y-3 text-xs">
      <div>
        <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">Location</label>
        <input
          type="text"
          value={location}
          onChange={(e) => onChangeLocation(e.target.value)}
          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-white"
        />
      </div>
      <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3">
        <p className="text-[10px] uppercase tracking-wider text-indigo-300 font-bold mb-1">Live Session Summary</p>
        <p className="text-slate-300 leading-relaxed">{liveSummary}</p>
      </div>
    </aside>
  );
}
