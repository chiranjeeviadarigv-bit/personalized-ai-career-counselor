"use client";
import { useRef } from "react";
import { Send, Mic, Paperclip, FileText, X } from "lucide-react";

export default function ChatInputBar({
  input,
  onChangeInput,
  selectedFile,
  onSelectFile,
  isListening,
  onToggleListening,
  loading,
  languageLabel,
  onSend,
}: {
  input: string;
  onChangeInput: (v: string) => void;
  selectedFile: File | null;
  onSelectFile: (f: File | null) => void;
  isListening: boolean;
  onToggleListening: () => void;
  loading: boolean;
  languageLabel: string;
  interviewMode: boolean;
  interviewRole: string;
  onSend: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="mt-3 pt-3 border-t border-slate-800 space-y-2">
      {selectedFile && (
        <div className="flex items-center justify-between gap-2 bg-indigo-950/70 border border-indigo-500/40 text-indigo-200 rounded-xl px-3 py-1.5 text-xs">
          <div className="flex items-center gap-2 truncate">
            <FileText className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <span className="truncate font-medium">Attached CV / Resume: {selectedFile.name}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              onSelectFile(null);
              if (fileInputRef.current) fileInputRef.current.value = "";
            }}
            className="text-slate-400 hover:text-rose-400 shrink-0"
            title="Remove attached file"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="flex items-center gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.doc,.docx,.txt,.rtf"
          onChange={(e) => {
            const file = e.target.files?.[0] || null;
            onSelectFile(file);
          }}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className={
            "p-2.5 rounded-xl border transition shrink-0 " +
            (selectedFile
              ? "bg-indigo-600/30 border-indigo-400 text-indigo-200"
              : "bg-slate-950 border-slate-700 text-slate-300 hover:border-indigo-400 hover:text-indigo-300")
          }
          title="Attach CV / Resume (PDF, DOC, DOCX, TXT)"
          aria-label="Attach CV or Resume"
        >
          <Paperclip className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onToggleListening}
          className={
            "p-2.5 rounded-xl border shrink-0 " +
            (isListening
              ? "bg-rose-600/30 border-rose-400 text-rose-200"
              : "bg-slate-950 border-slate-700 text-slate-300 hover:border-indigo-400")
          }
          title="Voice input"
        >
          <Mic className="w-4 h-4" />
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => onChangeInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onSend()}
          placeholder={`Ask or upload CV/Resume in ${languageLabel.split(" ")[0]}...`}
          className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-400"
        />

        <button
          type="button"
          onClick={onSend}
          disabled={loading}
          className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold px-4 py-2 rounded-xl inline-flex items-center gap-1.5 shrink-0"
        >
          <Send className="w-3.5 h-3.5" /> Send
        </button>
      </div>
    </div>
  );
}
