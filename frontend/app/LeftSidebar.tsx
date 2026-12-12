"use client";
import { LanguageOption } from "./types";

export default function LeftSidebar({
  selectedLang,
  ageGroup,
  onChangeAgeGroup,
  voiceOutputEnabled,
  isSpeaking,
  onToggleVoiceOutput,
}: {
  selectedLang: LanguageOption;
  onSelectLang?: (l: LanguageOption) => void;
  ageGroup: string;
  onChangeAgeGroup: (g: string) => void;
  userAccount?: string;
  onVaultLogin?: (id: string) => void;
  onVaultLogout?: () => void;
  voiceOutputEnabled: boolean;
  isSpeaking: boolean;
  onToggleVoiceOutput: () => void;
}) {
  return (
    <aside className="lg:col-span-3 bg-slate-900/70 border border-slate-800 rounded-2xl p-4 space-y-4 text-xs">
      <div>
        <span className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
          Active Language
        </span>
        <div className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-indigo-300 font-semibold">
          {selectedLang.label}
        </div>
      </div>

      <div>
        <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
          Age Category
        </label>
        <select
          value={ageGroup}
          onChange={(e) => onChangeAgeGroup(e.target.value)}
          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-white"
        >
          <option value="Under 16 (Student)">Under 16 (Student)</option>
          <option value="17-30 (Student / Youth)">17-30 (Student / Youth)</option>
          <option value="31-60 (Educator / Employed)">31-60 (Educator / Employed)</option>
          <option value="61+ (Senior Citizen)">61+ (Senior Citizen)</option>
        </select>
      </div>

      <button
        type="button"
        onClick={onToggleVoiceOutput}
        className="w-full py-2 px-3 rounded-xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 font-semibold"
      >
        {voiceOutputEnabled
          ? isSpeaking
            ? "Speaking..."
            : "Voice Output: ON"
          : "Voice Output: OFF"}
      </button>
    </aside>
  );
}
