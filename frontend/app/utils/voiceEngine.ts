class VoiceEngine {
  private enabled = true;
  private langCode = "en-IN";
  private ttsLang = "en-IN";
  private speaking = false;
  private playId = 0;
  private currentAudio: HTMLAudioElement | null = null;

  setEnabled(v: boolean) {
    this.enabled = v;
    if (!v) this.stop();
  }

  getLanguageCode(): string {
    return this.langCode;
  }

  setLanguageConfig(code: string, ttsLang?: string) {
    this.langCode = code || "en-IN";
    this.ttsLang = ttsLang || code || "en-IN";
  }

  setLanguageCode(code: string) {
    this.langCode = code || "en-IN";
    this.ttsLang = code || "en-IN";
  }

  isSpeaking() {
    return this.speaking;
  }

  stop() {
    this.playId += 1;
    this.speaking = false;
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.src = "";
      } catch {
        // Ignore
      }
      this.currentAudio = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }

  private splitIntoChunks(text: string): string[] {
    const sentences = text
      .split(/(?<=[.!?।॥])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const chunks: string[] = [];
    for (const s of sentences.length > 0 ? sentences : [text]) {
      if (s.length <= 185) {
        chunks.push(s);
      } else {
        const words = s.split(/\s+/);
        let cur = "";
        for (const w of words) {
          if ((cur + " " + w).trim().length > 185) {
            if (cur) chunks.push(cur.trim());
            cur = w;
          } else {
            cur = (cur + " " + w).trim();
          }
        }
        if (cur) chunks.push(cur.trim());
      }
    }
    return chunks;
  }

  private speakViaBrowserTts(
    queue: string[],
    targetLang: string,
    currentPlayId: number,
    onDone: () => void
  ) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      onDone();
      return;
    }
    const voices = window.speechSynthesis.getVoices();
    const prefix = targetLang.split("-")[0].toLowerCase();
    const match = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));

    let idx = 0;
    const next = () => {
      if (!this.enabled || this.playId !== currentPlayId || idx >= queue.length) {
        onDone();
        return;
      }
      const utter = new SpeechSynthesisUtterance(queue[idx++]);
      if (match) {
        utter.voice = match;
        utter.lang = match.lang;
      } else {
        utter.lang = targetLang;
      }
      utter.rate = 0.96;
      utter.pitch = 1.02;
      utter.onend = next;
      utter.onerror = next;
      try {
        window.speechSynthesis.speak(utter);
      } catch {
        next();
      }
    };
    next();
  }

  speak(
    text: string,
    overrideLang?: string,
    onStateChange?: (speaking: boolean) => void,
    overrideTtsLang?: string
  ) {
    if (!this.enabled) {
      onStateChange?.(false);
      return;
    }

    const clean = (text || "").replace(/\s+/g, " ").trim();
    if (!clean) {
      onStateChange?.(false);
      return;
    }

    this.stop();
    const currentPlayId = this.playId;
    const activeLang = overrideLang || this.langCode;
    const activeTts = overrideTtsLang || (overrideLang ? overrideLang : this.ttsLang);
    const queue = this.splitIntoChunks(clean);

    this.speaking = true;
    onStateChange?.(true);

    const finish = () => {
      if (this.playId !== currentPlayId) return;
      this.speaking = false;
      this.currentAudio = null;
      onStateChange?.(false);
    };

    // Play chunks via `/api/tts` so ALL 22 Indian official languages + English are 100% audible in the selected language
    const playChunkAudio = (idx: number) => {
      if (!this.enabled || this.playId !== currentPlayId || idx >= queue.length) {
        finish();
        return;
      }

      const url = `/api/tts?lang=${encodeURIComponent(activeTts)}&q=${encodeURIComponent(queue[idx])}`;
      const audio = new Audio(url);
      this.currentAudio = audio;

      audio.onended = () => {
        playChunkAudio(idx + 1);
      };

      audio.onerror = () => {
        // Fallback to native browser speechSynthesis for remaining chunks if `/api/tts` is unreachable
        this.speakViaBrowserTts(queue.slice(idx), activeLang, currentPlayId, finish);
      };

      audio.play().catch(() => {
        this.speakViaBrowserTts(queue.slice(idx), activeLang, currentPlayId, finish);
      });
    };

    playChunkAudio(0);
  }
}

export const voiceEngine = new VoiceEngine();
