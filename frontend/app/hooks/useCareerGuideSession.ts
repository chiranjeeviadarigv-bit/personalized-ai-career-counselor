"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import {
  ENGLISH_INITIAL_GREETING,
  LANGUAGES,
  LanguageOption,
  Message,
  AgeClassification,
  HealthAssessment,
  classifyAgeFromNumber,
} from "../types";
import { voiceEngine } from "../utils/voiceEngine";
import { InterviewFeedback } from "../CameraInterview";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export function useCareerGuideSession() {
  const [onboardingStep, setOnboardingStep] = useState<
    "language" | "age" | "student_details" | "adult_details" | "complete"
  >("language");
  const [selectedLang, setSelectedLang] = useState<LanguageOption>(LANGUAGES[0]);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome-en-0",
      role: "agent",
      text: ENGLISH_INITIAL_GREETING,
      langCode: "en-IN",
    },
  ]);

  const [detectedGeo, setDetectedGeo] = useState<{
    ip: string;
    locationLabel: string;
    state: string;
  }>({
    ip: "",
    locationLabel: "Visakhapatnam, Andhra Pradesh, India",
    state: "Andhra Pradesh",
  });

  const [ageYears, setAgeYears] = useState<string>("");
  const [ageGroup, setAgeGroup] = useState<string>("17-30 (Student / Youth)");
  const [classifiedCohort, setClassifiedCohort] = useState<AgeClassification | null>(null);
  const [userAccount, setUserAccount] = useState("");

  const [location, setLocationState] = useState("Visakhapatnam, Andhra Pradesh");
  const [gender, setGender] = useState("");
  const [healthNotes, setHealthNotes] = useState("");
  const [societalStatus, setSocietalStatus] = useState("");

  const [showAppearanceCoach, setShowAppearanceCoach] = useState(false);
  const [showRegionalNews, setShowRegionalNews] = useState(false);
  const [showEntertainment, setShowEntertainment] = useState(false);
  const [showPoseCapture, setShowPoseCapture] = useState(false);
  const [showDailyPlanner, setShowDailyPlanner] = useState(false);
  const [showAuspiciousCalendar, setShowAuspiciousCalendar] = useState(false);
  const [showFinancialAssessment, setShowFinancialAssessment] = useState(false);
  const [showPsychHealthObserver, setShowPsychHealthObserver] = useState(false);
  const [showSportsFitness, setShowSportsFitness] = useState(false);
  const [showKidsDashboard, setShowKidsDashboard] = useState(false);

  const [healthAssessments, setHealthAssessments] = useState<HealthAssessment[]>([]);
  const [liveSummary, setLiveSummary] = useState<string>(
    "Step 1: Select your preferred language (English or any of the 22 Official Languages of India) to begin."
  );

  const [input, setInput] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const [interviewMode, setInterviewMode] = useState(false);
  const [interviewRole, setInterviewRole] = useState("");
  const [latestFeedback, setLatestFeedback] = useState<InterviewFeedback | null>(null);

  const [isListening, setIsListening] = useState(false);
  const [voiceOutputEnabled, setVoiceOutputEnabled] = useState<boolean>(true);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});

  const [motionTelemetry, setMotionTelemetry] = useState<{
    speedKmh: number;
    motionMode: "Stationary" | "Walking" | "Travelling / Moving";
    isMovingDevice: boolean;
    coordsLabel: string;
  }>({
    speedKmh: 0,
    motionMode: "Stationary",
    isMovingDevice: false,
    coordsLabel: "",
  });

  useEffect(() => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) return;

    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const haversineMeters = (lat1: number, lon1: number, lat2: number, lon2: number) => {
      const R = 6371000;
      const dLat = toRad(lat2 - lat1);
      const dLon = toRad(lon2 - lon1);
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
      return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    };

    let lastPos: { lat: number; lng: number; ts: number } | null = null;

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, speed } = pos.coords;
        const nowTs = pos.timestamp || Date.now();
        let speedMs = typeof speed === "number" && !Number.isNaN(speed) && speed >= 0 ? speed : 0;

        if ((!speedMs || speedMs === 0) && lastPos) {
          const dtSec = Math.max((nowTs - lastPos.ts) / 1000, 0.5);
          const distM = haversineMeters(lastPos.lat, lastPos.lng, latitude, longitude);
          if (distM > 1.5) {
            speedMs = distM / dtSec;
          }
        }

        lastPos = { lat: latitude, lng: longitude, ts: nowTs };
        const kmh = Number((speedMs * 3.6).toFixed(1));
        const mode: "Stationary" | "Walking" | "Travelling / Moving" =
          kmh >= 7.5 ? "Travelling / Moving" : kmh >= 1.2 ? "Walking" : "Stationary";

        setMotionTelemetry({
          speedKmh: kmh,
          motionMode: mode,
          isMovingDevice: mode !== "Stationary",
          coordsLabel: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
        });
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, []);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const initialGreetedRef = useRef(false);

  const setLocation = useCallback((newLoc: string) => {
    setLocationState(newLoc);
    const trimmed = newLoc.trim();
    if (trimmed.length >= 2) {
      const parts = trimmed.split(",").map((p) => p.trim()).filter(Boolean);
      const parsedState = parts[1] || parts[0] || "India";
      setDetectedGeo((prev) => ({
        ...prev,
        locationLabel: trimmed,
        state: parsedState,
      }));
    }
  }, []);

  const makeId = (prefix: string) =>
    `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const sanitizeText = (raw: string) =>
    raw.replace(/<[^>]*>?/gm, "").replace(/javascript:/gi, "").trim();

  const formatTimestamp = () =>
    new Date().toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });

  const stopAudio = useCallback(() => {
    voiceEngine.stop();
    setIsSpeaking(false);
  }, []);

  // Speaks strictly in the currently selected language (selectedLang.code / selectedLang.ttsLang)
  const speakText = useCallback(
    (text: string, overrideLangCode?: string, overrideTtsLang?: string) => {
      if (!voiceOutputEnabled) return;
      const targetCode = overrideLangCode || selectedLang.code;
      const matchedOpt = LANGUAGES.find((l) => l.code === targetCode) || selectedLang;
      const targetTts = overrideTtsLang || matchedOpt.ttsLang || targetCode;
      voiceEngine.setEnabled(true);
      voiceEngine.speak(text, targetCode, setIsSpeaking, targetTts);
    },
    [selectedLang, voiceOutputEnabled]
  );

  // Translate an English step prompt to the selected Indian language before displaying & speaking
  const localizeStepMessage = useCallback(
    async (englishText: string, langOpt: LanguageOption): Promise<{ primary: string; english?: string }> => {
      if (langOpt.code === "en-IN") {
        return { primary: englishText };
      }
      try {
        const res = await fetch("/api/guide", {
          method: "POST",
          body: (() => {
            const fd = new FormData();
            fd.append("mode", "translate_step");
            fd.append("message", englishText);
            fd.append("language", langOpt.label);
            return fd;
          })(),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.reply_message) {
            return {
              primary: data.reply_message,
              english: data.english_reply || englishText,
            };
          }
        }
      } catch {}
      return { primary: englishText };
    },
    []
  );

  useEffect(() => {
    if (!initialGreetedRef.current) {
      initialGreetedRef.current = true;
      voiceEngine.setEnabled(true);
      voiceEngine.setLanguageConfig("en-IN", "en-IN");
      const timer = window.setTimeout(() => {
        voiceEngine.speak(ENGLISH_INITIAL_GREETING, "en-IN", setIsSpeaking, "en-IN");
      }, 300);
      return () => window.clearTimeout(timer);
    }

    fetch(API_URL + "/api/geo-detect")
      .then((r) => (r.ok ? r.json() : null))
      .then((geo) => {
        if (geo && geo.location_label) {
          setDetectedGeo({
            ip: geo.ip || "",
            locationLabel: geo.location_label,
            state: geo.state || "Andhra Pradesh",
          });
          setLocationState((prev) =>
            !prev || prev === "Visakhapatnam, Andhra Pradesh"
              ? `${geo.city || "Visakhapatnam"}, ${geo.state || "Andhra Pradesh"}`
              : prev
          );
        }
      })
      .catch(() => {});
  }, []);

  const handleToggleVoiceOutput = () => {
    const nextState = !voiceOutputEnabled;
    setVoiceOutputEnabled(nextState);
    voiceEngine.setEnabled(nextState);
    if (nextState) {
      const activeLang = onboardingStep === "language" ? LANGUAGES[0] : selectedLang;
      voiceEngine.speak(
        activeLang.languageSelectedPrompt,
        activeLang.code,
        setIsSpeaking,
        activeLang.ttsLang
      );
    } else {
      setIsSpeaking(false);
    }
  };

  const getVaultKey = async (identifier: string) => {
    const msgBuffer = new TextEncoder().encode(identifier.toLowerCase().trim());
    const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
    const hashHex = Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    return "pathfinder_vault_" + hashHex.slice(0, 24);
  };

  const handleVaultLogin = async (identifier: string) => {
    setUserAccount(identifier);
    const locMsg = await localizeStepMessage(`Vault unlocked for ${identifier}.`, selectedLang);
    speakText(locMsg.primary, selectedLang.code, selectedLang.ttsLang);
    const saved = localStorage.getItem(await getVaultKey(identifier));
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        setMessages(parsed.map((m: Message, i: number) => ({ ...m, id: m.id || `vault-${i}` })));
      }
    } catch {}
  };

  const handleVaultLogout = () => {
    setUserAccount("");
    setOnboardingStep("language");
    setClassifiedCohort(null);
    setMessages([
      {
        id: makeId("logout"),
        role: "agent",
        text: ENGLISH_INITIAL_GREETING,
        langCode: "en-IN",
        timestamp: formatTimestamp(),
      },
    ]);
    voiceEngine.setLanguageConfig("en-IN", "en-IN");
    speakText(ENGLISH_INITIAL_GREETING, "en-IN", "en-IN");
  };

  useEffect(() => {
    if (!userAccount || messages.length <= 1) return;
    getVaultKey(userAccount).then((key) => localStorage.setItem(key, JSON.stringify(messages)));
  }, [messages, userAccount]);

  useEffect(() => {
    const saved = localStorage.getItem("pathfinder_completed_steps");
    if (saved) {
      try {
        setCompletedSteps(JSON.parse(saved));
      } catch {}
    }
  }, []);

  const toggleStep = async (careerTitle: string, stepIndex: number) => {
    const key = `${careerTitle}::${stepIndex}`;
    const nextDone = !completedSteps[key];
    const updated = { ...completedSteps, [key]: nextDone };
    setCompletedSteps(updated);
    localStorage.setItem("pathfinder_completed_steps", JSON.stringify(updated));
    const statusStr = nextDone
      ? `Step ${stepIndex + 1} for ${careerTitle} marked complete.`
      : `Step ${stepIndex + 1} for ${careerTitle} unmarked.`;
    const locMsg = await localizeStepMessage(statusStr, selectedLang);
    speakText(locMsg.primary, selectedLang.code, selectedLang.ttsLang);
  };

  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = selectedLang.code;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setInput(Array.from(event.results).map((r: any) => r[0].transcript).join(""));
    };
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognitionRef.current = recognition;
  }, [selectedLang]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      speakText("Voice microphone input is not supported in this browser.", "en-IN", "en-IN");
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      stopAudio();
      setInput("");
      recognitionRef.current.lang = selectedLang.code;
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const sendMessage = async (
    overridePrompt?: string,
    overrideAgeYears?: string,
    overrideAgeGroup?: string,
    overrideLang?: LanguageOption
  ) => {
    const activeLang = overrideLang || selectedLang;
    const rawInput = typeof overridePrompt === "string" ? overridePrompt : input;
    if (!rawInput.trim() && !selectedFile) return;

    if (typeof overridePrompt !== "string" && !selectedFile && /^\d{1,3}$/.test(rawInput.trim())) {
      const parsedAge = parseInt(rawInput.trim(), 10);
      if (parsedAge >= 4 && parsedAge <= 115) {
        setInput("");
        handleConfirmAge(parsedAge);
        return;
      }
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }

    const activeLoc = sanitizeText(location) || detectedGeo.locationLabel;
    const userText =
      sanitizeText(rawInput) || "Please analyze my uploaded document and suggest paths.";
    const updated: Message[] = [
      ...messages,
      {
        id: makeId("user"),
        role: "user",
        text: userText,
        timestamp: formatTimestamp(),
        fileName: selectedFile?.name,
      },
    ];
    setMessages(updated);
    setInput("");
    const fileToSend = selectedFile;
    setSelectedFile(null);
    setLoading(true);
    setOnboardingStep("complete");

    const activeAgeStr = overrideAgeYears ?? ageYears;
    const activeGroupStr = overrideAgeGroup ?? ageGroup;

    setLiveSummary(
      `[${activeLang.shortName} • ${activeGroupStr} • ${activeLoc}] Processing your request...`
    );

    const formData = new FormData();
    formData.append("message", userText);
    formData.append("history", updated.map((m) => `${m.role}: ${m.text}`).join("\n"));
    formData.append("mode", interviewMode ? "interview" : "counseling");
    formData.append("target_role", interviewRole);
    formData.append("age_years", activeAgeStr);
    formData.append("age_group", activeGroupStr);
    formData.append("language", activeLang.label);
    formData.append("location", activeLoc);
    formData.append("state_name", detectedGeo.state);
    formData.append("gender", gender);
    formData.append("health_notes", sanitizeText(healthNotes));
    formData.append("societal_status", societalStatus);
    if (fileToSend) formData.append("file", fileToSend);

    try {
      const res = await fetch("/api/guide", { method: "POST", body: formData });
      const data = await res.json();
      const primaryReply =
        typeof data.reply_message === "string" && data.reply_message.trim()
          ? data.reply_message
          : "I have reviewed your request and updated your recommendations.";
      const englishCompanion =
        typeof data.english_reply === "string" &&
        data.english_reply.trim() &&
        data.english_reply.trim() !== primaryReply.trim()
          ? data.english_reply.trim()
          : undefined;

      if (data.interview_feedback) setLatestFeedback(data.interview_feedback);

      setMessages([
        ...updated,
        {
          id: makeId("agent"),
          role: "agent",
          text: primaryReply,
          englishText: englishCompanion,
          langCode: activeLang.code,
          timestamp: formatTimestamp(),
          careers: data.recommended_careers || undefined,
          mental_ability: data.mental_ability || undefined,
          live_jobs: data.live_jobs || undefined,
          edtech_resources: data.edtech_resources || undefined,
          student_plan: data.student_plan || undefined,
          senior_plan: data.senior_plan || undefined,
        },
      ]);
      setLiveSummary(
        `[${activeLang.shortName} • ${activeGroupStr} • ${activeLoc}] ${primaryReply.slice(0, 220)}${
          primaryReply.length > 220 ? "..." : ""
        }`
      );
      // Audio output speaks strictly in the selected language ONLY
      speakText(primaryReply, activeLang.code, activeLang.ttsLang);
    } catch {
      const errMsg = "Connection issue while fetching guidance. Please try again.";
      const locErr = await localizeStepMessage(errMsg, activeLang);
      setMessages([
        ...updated,
        {
          id: makeId("err"),
          role: "agent",
          text: locErr.primary,
          englishText: locErr.english,
          langCode: activeLang.code,
          timestamp: formatTimestamp(),
        },
      ]);
      speakText(locErr.primary, activeLang.code, activeLang.ttsLang);
    } finally {
      setLoading(false);
    }
  };

  // Step 1: Select language -> confirm immediately in the SELECTED language and speak in that language ONLY
  const handleSelectLanguage = (lang: LanguageOption) => {
    setSelectedLang(lang);
    voiceEngine.setLanguageConfig(lang.code, lang.ttsLang);
    setOnboardingStep("age");
    const stepPrimary = `${lang.languageSelectedPrompt} ${lang.askAgePrompt}`;
    const stepEnglish =
      lang.code === "en-IN"
        ? undefined
        : `Confirmed: ${lang.shortName} is selected. Next, please enter your exact age in years or select an age group below to continue.`;

    setLiveSummary(
      `Step 1 complete: Language confirmed as ${lang.label}. Step 2: Enter or select your age.`
    );
    setMessages((prev) => [
      ...prev,
      {
        id: makeId("lang"),
        role: "agent",
        text: stepPrimary,
        englishText: stepEnglish,
        langCode: lang.code,
        timestamp: formatTimestamp(),
      },
    ]);
    speakText(stepPrimary, lang.code, lang.ttsLang);
  };

  // Step 2: Confirm age -> localize step confirmation into the selected language & speak in selected language ONLY
  const handleConfirmAge = async (enteredAge: number, selectedGroupLabel?: string) => {
    const activeLoc = sanitizeText(location) || detectedGeo.locationLabel;
    const classification = classifyAgeFromNumber(enteredAge, activeLoc);
    setAgeYears(String(enteredAge));
    setAgeGroup(classification.ageGroupDropdownValue);
    setClassifiedCohort(classification);

    if (enteredAge <= 30) {
      setOnboardingStep("student_details");
      const engPrompt =
        enteredAge <= 16
          ? `Step 2 complete: Age ${enteredAge} years confirmed. Step 3: Please choose your current class, board, and favorite subjects below so we can prepare your study guide.`
          : `Step 2 complete: Age ${enteredAge} years confirmed. Step 3: Please choose your current course or stream, board or university, and interests below.`;
      const locMsg = await localizeStepMessage(engPrompt, selectedLang);

      setLiveSummary(
        `Step 2 complete (Age ${enteredAge}). Step 3: Awaiting class/stream, board & interests.`
      );
      setMessages((prev) => [
        ...prev,
        {
          id: makeId("stu-enq"),
          role: "agent",
          text: locMsg.primary,
          englishText: locMsg.english,
          langCode: selectedLang.code,
          timestamp: formatTimestamp(),
        },
      ]);
      speakText(locMsg.primary, selectedLang.code, selectedLang.ttsLang);
      return;
    }

    if (enteredAge >= 31 && enteredAge <= 60) {
      setOnboardingStep("adult_details");
      const engPrompt = `Step 2 complete: Age ${enteredAge} years confirmed. Step 3: Please select your occupation or sector, qualification, and goal below, then click Analyze & Fetch Live Opportunities.`;
      const locMsg = await localizeStepMessage(engPrompt, selectedLang);

      setLiveSummary(
        `Step 2 complete (Age ${enteredAge}). Step 3: Awaiting occupation/sector, qualification & goals.`
      );
      setMessages((prev) => [
        ...prev,
        {
          id: makeId("adult-enq"),
          role: "agent",
          text: locMsg.primary,
          englishText: locMsg.english,
          langCode: selectedLang.code,
          timestamp: formatTimestamp(),
        },
      ]);
      speakText(locMsg.primary, selectedLang.code, selectedLang.ttsLang);
      return;
    }

    // Senior Citizen (61+): Ask what kind of assistance to offer in the selected language + English
    setOnboardingStep("complete");
    const baseConfirm = selectedGroupLabel
      ? `Step 2 complete: ${selectedGroupLabel} confirmed for ${activeLoc}.`
      : `Step 2 complete: Age ${enteredAge} years confirmed under ${classification.ageGroupDropdownValue} for ${activeLoc}.`;
    const askAssistEng = `${baseConfirm} What kind of assistance would you like to be offered—pension schemes, bank information, Government of India schemes, devotional peace, or health care?`;
    const locMsg = await localizeStepMessage(askAssistEng, selectedLang);

    setLiveSummary(baseConfirm);
    setMessages((prev) => [
      ...prev,
      {
        id: makeId("sen-step"),
        role: "agent",
        text: locMsg.primary,
        englishText: locMsg.english,
        langCode: selectedLang.code,
        timestamp: formatTimestamp(),
      },
    ]);
    speakText(locMsg.primary, selectedLang.code, selectedLang.ttsLang);
  };

  const handleSubmitStudentDetails = (details: {
    studentClass: string;
    board: string;
    interests: string[];
    customGoal: string;
  }) => {
    setOnboardingStep("complete");
    const activeLoc = sanitizeText(location) || detectedGeo.locationLabel;
    const interestList = details.interests.join(", ");
    const goalPart = details.customGoal ? ` My specific goal is ${details.customGoal}.` : "";
    const tailoredPrompt = `I am ${ageYears} years old studying in ${details.studentClass} under ${details.board} in ${activeLoc}. My interests are ${interestList}.${goalPart} Please show my Student Pocket Reference Guide with NCERT/reference portals, State Board portals, running competitive exam notifications with qualifications, and study roadmap.`;

    sendMessage(tailoredPrompt, ageYears, ageGroup, selectedLang);
  };

  const handleSubmitAdultDetails = (details: {
    occupationSector: string;
    qualification: string;
    specificRoleOrInterest: string;
    goals: string[];
  }) => {
    setOnboardingStep("complete");
    const activeLoc = sanitizeText(location) || detectedGeo.locationLabel;
    const goalStr = details.goals.join(", ");
    const rolePart = details.specificRoleOrInterest
      ? ` Specific role/subject/interest: ${details.specificRoleOrInterest}.`
      : "";
    const tailoredPrompt = `I am ${ageYears} years old in ${activeLoc}. Occupation/Sector: ${details.occupationSector}. Qualification: ${details.qualification}.${rolePart} Goals: ${goalStr}. Please analyze my profile practically, fetch live market opportunities and local classifieds (including FacultyPlus, FacultyTick, Indeed, LinkedIn, Naukri, Glassdoor, or relevant sector portals), or politely advise if exact local matches are limited.`;

    sendMessage(tailoredPrompt, ageYears, ageGroup, selectedLang);
  };

  const handleResetToLanguageStep = () => {
    setOnboardingStep("language");
    voiceEngine.setLanguageConfig("en-IN", "en-IN");
    const resetMsg = "Returned to Step 1: Please select your preferred language.";
    setLiveSummary(resetMsg);
    speakText(resetMsg, "en-IN", "en-IN");
  };

  const replayCurrentStepAudio = () => {
    if (onboardingStep === "language") {
      speakText(ENGLISH_INITIAL_GREETING, "en-IN", "en-IN");
      return;
    }
    const lastAgentMsg = [...messages].reverse().find((m) => m.role === "agent");
    if (lastAgentMsg) {
      speakText(lastAgentMsg.text, selectedLang.code, selectedLang.ttsLang);
    }
  };

  const startMockInterview = (roleTitle: string) => {
    setInterviewRole(roleTitle);
    setInterviewMode(true);
    setLatestFeedback(null);
    sendMessage(`Start my camera mock interview for the role of ${roleTitle}`);
  };

  const toggleWidgetWithVoice = async (
    label: string,
    currentState: boolean,
    setter: (val: boolean) => void
  ) => {
    const next = !currentState;
    setter(next);
    const statusEng = next ? `${label} opened.` : `${label} closed.`;
    const locMsg = await localizeStepMessage(statusEng, selectedLang);
    setLiveSummary(locMsg.primary);
    speakText(locMsg.primary, selectedLang.code, selectedLang.ttsLang);
  };

  const prevLangCodeRef = useRef<string>(selectedLang.code);
  const prevLocationRef = useRef<string>(location);

  useEffect(() => {
    const langChanged = prevLangCodeRef.current !== selectedLang.code;
    const locChanged = prevLocationRef.current.trim().toLowerCase() !== location.trim().toLowerCase();

    if (!langChanged && !locChanged) return;

    const prevLang = prevLangCodeRef.current;
    prevLangCodeRef.current = selectedLang.code;
    prevLocationRef.current = location;

    // Only auto-readjust mid-interaction (after initial welcome)
    if (messages.length <= 1 && onboardingStep === "language" && !locChanged) return;

    voiceEngine.setLanguageConfig(selectedLang.code, selectedLang.ttsLang);

    const runReadjust = async () => {
      const noticeEng =
        langChanged && locChanged
          ? `Language updated to ${selectedLang.shortName} and location updated to ${location}. Readjusting guidance and voice output.`
          : langChanged
          ? `Language updated to ${selectedLang.shortName}. Readjusting audio and responses to ${selectedLang.shortName}.`
          : `Location updated to ${location}. Readjusting regional guidance and local options for ${location}.`;

      const localized = await localizeStepMessage(noticeEng, selectedLang);
      setLiveSummary(localized.primary);
      speakText(localized.primary, selectedLang.code, selectedLang.ttsLang);

      // If language changed mid-conversation, translate the latest agent message to the new language too
      if (langChanged && prevLang !== selectedLang.code && messages.length > 1) {
        const lastAgentIdx = [...messages]
          .map((m, idx) => ({ m, idx }))
          .reverse()
          .find((item) => item.m.role === "agent")?.idx;

        if (typeof lastAgentIdx === "number") {
          const targetMsg = messages[lastAgentIdx];
          const sourceForTranslation = targetMsg.englishText || targetMsg.text;
          const reTranslated = await localizeStepMessage(sourceForTranslation, selectedLang);
          setMessages((prev) =>
            prev.map((item, idx) =>
              idx === lastAgentIdx
                ? {
                    ...item,
                    text: reTranslated.primary,
                    englishText:
                      selectedLang.code === "en-IN"
                        ? undefined
                        : targetMsg.englishText || sourceForTranslation,
                    langCode: selectedLang.code,
                  }
                : item
            )
          );
        }
      }
    };

    runReadjust();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedLang.code, location]);

  const allContext = messages.slice(1).map((m) => `${m.text} ${m.englishText || ""}`).join(" ").toLowerCase();

  return {
    onboardingStep,
    selectedLang,
    messages,
    detectedGeo,
    ageYears,
    ageGroup,
    setAgeGroup,
    classifiedCohort,
    userAccount,
    location,
    setLocation,
    gender,
    setGender,
    healthNotes,
    setHealthNotes,
    societalStatus,
    setSocietalStatus,
    showAppearanceCoach,
    setShowAppearanceCoach,
    showRegionalNews,
    setShowRegionalNews,
    showEntertainment,
    setShowEntertainment,
    showPoseCapture,
    setShowPoseCapture,
    showDailyPlanner,
    setShowDailyPlanner,
    showAuspiciousCalendar,
    setShowAuspiciousCalendar,
    showFinancialAssessment,
    setShowFinancialAssessment,
    showPsychHealthObserver,
    setShowPsychHealthObserver,
    showSportsFitness,
    setShowSportsFitness,
    showKidsDashboard,
    setShowKidsDashboard,
    healthAssessments,
    setHealthAssessments,
    liveSummary,
    input,
    setInput,
    selectedFile,
    setSelectedFile,
    loading,
    interviewMode,
    setInterviewMode,
    interviewRole,
    latestFeedback,
    isListening,
    voiceOutputEnabled,
    isSpeaking,
    completedSteps,
    motionTelemetry,
    allContext,
    speakText,
    handleToggleVoiceOutput,
    handleVaultLogin,
    handleVaultLogout,
    toggleStep,
    toggleListening,
    sendMessage,
    handleSelectLanguage,
    handleConfirmAge,
    handleSubmitStudentDetails,
    handleSubmitAdultDetails,
    handleResetToLanguageStep,
    replayCurrentStepAudio,
    startMockInterview,
    toggleWidgetWithVoice,
  };
}
