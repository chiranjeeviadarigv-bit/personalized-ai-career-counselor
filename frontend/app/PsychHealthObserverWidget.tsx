"use client";
import { useEffect, useRef, useState } from "react";
import {
  HeartPulse,
  ShieldCheck,
  Camera,
  Mic,
  MapPin,
  CheckCircle2,
  Leaf,
  Pill,
  Stethoscope,
  ExternalLink,
  Volume2,
  XCircle,
  RefreshCw,
  HelpCircle,
  UserCheck,
} from "lucide-react";

interface PsychHealthReport {
  estimated_age_years: number;
  estimated_age_range: string;
  observed_facial_mood: string;
  voice_cue_summary: string;
  wellbeing_score: number;
  confirmed_location: string;
  follow_up_questions: string[];
  natural_remedies: string[];
  non_addictive_mood_support: string[];
  physical_illness_detected: boolean;
  clinic_advisory: string;
  nearby_clinics_url: string;
  spoken_summary: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export default function PsychHealthObserverWidget({
  location,
  detectedIp,
  language,
  onLocationChange,
  onSpeak,
  onClose,
}: {
  location: string;
  detectedIp?: string;
  language: string;
  onLocationChange?: (newLoc: string) => void;
  onSpeak?: (text: string) => void;
  onClose: () => void;
}) {
  const [optInGranted, setOptInGranted] = useState(false);
  const [locationConfirmed, setLocationConfirmed] = useState(false);
  const [locationDraft, setLocationDraft] = useState(location || "Visakhapatnam, Andhra Pradesh");

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [sensorReady, setSensorReady] = useState(false);
  const [sensorError, setSensorError] = useState("");
  const [voiceEnergyLevel, setVoiceEnergyLevel] = useState<string>("Steady & Calm");
  const [detectedMoodHint, setDetectedMoodHint] = useState<string>("Slightly Dull / Tired");
  const [estimatedAgeHint, setEstimatedAgeHint] = useState<number>(36);

  // Visitor interactive check-in responses (when dull/moody or opting for deeper guidance)
  const [currentUpset, setCurrentUpset] = useState("");
  const [dailyRoutine, setDailyRoutine] = useState("");
  const [eatingHabits, setEatingHabits] = useState("");
  const [ongoingMedication, setOngoingMedication] = useState("");
  const [physicalSymptoms, setPhysicalSymptoms] = useState("");

  const [analyzing, setAnalyzing] = useState(false);
  const [report, setReport] = useState<PsychHealthReport | null>(null);

  useEffect(() => {
    if (location && location.trim() && location !== locationDraft) {
      setLocationDraft(location);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  // Start Camera + Mic ONLY AFTER visitor explicitly clicks Opt-In permission button
  useEffect(() => {
    if (!optInGranted) return;
    let active = true;
    let audioCtx: AudioContext | null = null;
    let intervalId: number | null = null;

    async function startOptInSensors() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: "user" },
          audio: true,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }

        // Lightweight Web Audio API voice-energy sampler
        try {
          audioCtx = new AudioContext();
          const source = audioCtx.createMediaStreamSource(stream);
          const analyser = audioCtx.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);
          const dataArray = new Uint8Array(analyser.frequencyBinCount);

          intervalId = window.setInterval(() => {
            analyser.getByteFrequencyData(dataArray);
            const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
            if (avg < 8) {
              setVoiceEnergyLevel("Quiet / Soft Voice Tone");
            } else if (avg < 28) {
              setVoiceEnergyLevel("Steady & Calm Voice Tone");
            } else {
              setVoiceEnergyLevel("Expressive / Active Voice Tone");
            }
          }, 1200);
        } catch {
          // Keep default voice tone cue if AudioContext is restricted
        }

        setSensorReady(true);
      } catch {
        setSensorError(
          "Camera or microphone permission was blocked by the browser. You can still answer the wellness questions below."
        );
      }
    }

    startOptInSensors();

    return () => {
      active = false;
      if (intervalId) window.clearInterval(intervalId);
      if (audioCtx) audioCtx.close().catch(() => {});
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [optInGranted]);

  const handleConfirmOrSaveLocation = () => {
    const clean = locationDraft.trim() || "Visakhapatnam, Andhra Pradesh";
    setLocationDraft(clean);
    onLocationChange?.(clean);
    setLocationConfirmed(true);
    onSpeak?.(`Location confirmed as ${clean}.`);
  };

  const runPsychHealthAssessment = async () => {
    setAnalyzing(true);
    let dataUrl = "";
    let computedMood = detectedMoodHint;
    let computedAge = estimatedAgeHint;

    if (videoRef.current && canvasRef.current && sensorReady) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        dataUrl = canvas.toDataURL("image/jpeg", 0.85);

        // Estimate facial brightness/contrast & age-range cue from center face region
        const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let lumSum = 0;
        let edgeSum = 0;
        let count = 0;
        for (let y = Math.floor(canvas.height * 0.25); y < canvas.height * 0.65; y += 3) {
          for (let x = Math.floor(canvas.width * 0.35); x < canvas.width * 0.65; x += 3) {
            const idx = (y * canvas.width + x) * 4;
            const lum = 0.299 * img[idx] + 0.587 * img[idx + 1] + 0.114 * img[idx + 2];
            const rightIdx = (y * canvas.width + (x + 2)) * 4;
            const rLum =
              0.299 * img[rightIdx] + 0.587 * img[rightIdx + 1] + 0.114 * img[rightIdx + 2];
            lumSum += lum;
            edgeSum += Math.abs(lum - rLum);
            count++;
          }
        }
        const avgLum = lumSum / Math.max(count, 1);
        const textureScore = edgeSum / Math.max(count, 1);
        computedMood =
          avgLum < 95 || voiceEnergyLevel.includes("Quiet")
            ? "Dull / Moody / Low Energy"
            : "Calm & Attentive";
        computedAge = Math.min(68, Math.max(20, Math.round(24 + textureScore * 1.4)));
        setDetectedMoodHint(computedMood);
        setEstimatedAgeHint(computedAge);
      }
    }

    const savedKey =
      typeof window !== "undefined" ? localStorage.getItem("companion_gemini_vision_key") || "" : "";

    const endpoints = ["/api/psych-health"];
    if (API_URL) endpoints.push(`${API_URL}/api/psych-health`);

    for (const ep of endpoints) {
      try {
        const fd = new FormData();
        fd.append("consent_granted", "true");
        fd.append("mood_observation", computedMood);
        fd.append("voice_tone_observation", voiceEnergyLevel);
        fd.append("estimated_age", String(computedAge));
        fd.append("location", locationDraft);
        fd.append("language", language);
        fd.append("current_upset", currentUpset);
        fd.append("daily_routine", dailyRoutine);
        fd.append("eating_habits", eatingHabits);
        fd.append("ongoing_medication", ongoingMedication);
        fd.append("physical_symptoms", physicalSymptoms);
        if (dataUrl) fd.append("image_base64", dataUrl);
        if (savedKey) fd.append("gemini_api_key", savedKey);

        const res = await fetch(ep, { method: "POST", body: fd });
        if (!res.ok) continue;
        const json = await res.json();
        if (json && json.spoken_summary) {
          setReport(json);
          onSpeak?.(json.spoken_summary);
          break;
        }
      } catch {
        // Try next endpoint
      }
    }

    setAnalyzing(false);
  };

  return (
    <div className="w-full bg-slate-900/95 border border-rose-500/40 rounded-2xl p-4 shadow-xl space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <HeartPulse className="w-5 h-5 text-rose-400" />
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-white">
              Opt-In Psychological &amp; Health Observer (Camera + Voice + Geo-Clinic Care)
            </h3>
            <p className="text-[11px] text-slate-400">
              Activates strictly with your explicit permission • Estimates age, checks mood/voice cues, and suggests natural &amp; clinical care
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="text-xs text-slate-400 hover:text-rose-400 flex items-center gap-1"
        >
          <XCircle className="w-4 h-4" /> Close
        </button>
      </div>

      {/* Location Confirmation / Update Bar (IP / Geolocation) */}
      <div className="bg-slate-950/90 border border-emerald-500/30 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-emerald-300">
          <MapPin className="w-4 h-4 shrink-0" />
          <span>
            Detected Location {detectedIp ? `(IP: ${detectedIp})` : "(IP / Geo Sensor)"}:{" "}
            <strong>{locationDraft}</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={locationDraft}
            onChange={(e) => {
              setLocationDraft(e.target.value);
              setLocationConfirmed(false);
            }}
            placeholder="Confirm or enter new city/town..."
            className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-white w-52 focus:outline-none focus:border-emerald-400"
          />
          <button
            type="button"
            onClick={handleConfirmOrSaveLocation}
            className={
              "px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition " +
              (locationConfirmed
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                : "bg-emerald-600 hover:bg-emerald-500 text-white")
            }
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{locationConfirmed ? "Location Confirmed" : "Confirm / Update Location"}</span>
          </button>
        </div>
      </div>

      {/* STEP 1: Visitor Permission Gate */}
      {!optInGranted ? (
        <div className="bg-slate-950/95 border border-rose-500/30 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-1.5 text-xs font-bold text-rose-300">
              <ShieldCheck className="w-4 h-4" />
              <span>Visitor Permission Required (Privacy-First Opt-In)</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Would you like to opt in for a personalized psychological and health check-in? When
              enabled, the assistant observes facial mood, voice tone, and estimated age, asks
              gentle questions if you seem dull or stressed (present upset, daily routine, eating
              habits, ongoing medication), suggests natural remedies and non-addictive short-term
              mood support, and directs you to nearby clinics if you have physical symptoms.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setOptInGranted(true);
              onSpeak?.(
                "Thank you for opting in. Camera and voice wellness observation is now active."
              );
            }}
            className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition shrink-0"
          >
            <ShieldCheck className="w-4 h-4" /> I Opt In • Start Assessment
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left Column: Live Camera + Voice Observation + Gentle Check-In Questions */}
          <div className="lg:col-span-5 space-y-3">
            <div className="relative bg-slate-950 rounded-xl overflow-hidden border border-slate-800 aspect-video flex items-center justify-center">
              {sensorError ? (
                <p className="p-4 text-center text-xs text-slate-400">{sensorError}</p>
              ) : (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover scale-x-[-1]"
                />
              )}
              <canvas ref={canvasRef} className="hidden" />
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-950 border border-slate-800 rounded-xl p-2.5">
              <div className="flex items-center gap-1.5 text-sky-300">
                <Camera className="w-3.5 h-3.5 shrink-0" />
                <span>Mood: {detectedMoodHint}</span>
              </div>
              <div className="flex items-center gap-1.5 text-amber-300">
                <Mic className="w-3.5 h-3.5 shrink-0" />
                <span>{voiceEnergyLevel}</span>
              </div>
            </div>

            {/* Gentle Follow-Up Questions Form */}
            <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3 space-y-2.5 text-xs">
              <p className="text-[11px] font-bold text-rose-300 flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5" /> Gentle Wellness Check-In (Optional Answers)
              </p>

              <input
                type="text"
                value={currentUpset}
                onChange={(e) => setCurrentUpset(e.target.value)}
                placeholder="1. Any present upset, worry, or stress on your mind?"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-rose-400"
              />
              <input
                type="text"
                value={dailyRoutine}
                onChange={(e) => setDailyRoutine(e.target.value)}
                placeholder="2. Daily routine & sleep hours (e.g., 6 hrs sleep, late work)"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-rose-400"
              />
              <input
                type="text"
                value={eatingHabits}
                onChange={(e) => setEatingHabits(e.target.value)}
                placeholder="3. Eating habits & hydration (e.g., skipped lunch, low water)"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-rose-400"
              />
              <input
                type="text"
                value={ongoingMedication}
                onChange={(e) => setOngoingMedication(e.target.value)}
                placeholder="4. Any ongoing medication or supplements?"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-rose-400"
              />
              <input
                type="text"
                value={physicalSymptoms}
                onChange={(e) => setPhysicalSymptoms(e.target.value)}
                placeholder="5. Any physical illness or symptoms? (e.g., fever, body ache, none)"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-rose-400"
              />

              <button
                type="button"
                onClick={runPsychHealthAssessment}
                disabled={analyzing}
                className="w-full py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition"
              >
                {analyzing ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Assessing Camera, Voice &amp; Inputs...
                  </>
                ) : (
                  <>
                    <HeartPulse className="w-3.5 h-3.5" /> Assess Mood, Age &amp; Health Guidance
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Column: Estimated Age, Questions, Natural Remedies, Non-Addictive Support & Clinic Link */}
          <div className="lg:col-span-7 bg-slate-950/90 border border-slate-800 rounded-xl p-4 space-y-3 text-xs">
            {report ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 bg-indigo-500/20 text-indigo-200 border border-indigo-500/40 px-2.5 py-1 rounded-full font-bold">
                      <UserCheck className="w-3.5 h-3.5" /> Estimated Age: ~{report.estimated_age_years} yrs ({report.estimated_age_range})
                    </span>
                    <span className="bg-rose-500/20 text-rose-200 border border-rose-500/40 px-2.5 py-1 rounded-full font-semibold">
                      Mood: {report.observed_facial_mood}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSpeak?.(report.spoken_summary)}
                    className="inline-flex items-center gap-1 text-[11px] bg-indigo-500/25 hover:bg-indigo-500/40 text-indigo-200 border border-indigo-500/40 px-2.5 py-1 rounded-full transition"
                  >
                    <Volume2 className="w-3 h-3" /> Hear ({language.split(" ")[0]})
                  </button>
                </div>

                {/* Reflective Questions */}
                <div className="bg-slate-900/90 border border-amber-500/30 rounded-xl p-3 space-y-1">
                  <p className="font-bold text-amber-300">Reflective Check-In Questions:</p>
                  <ul className="space-y-1 text-slate-200">
                    {report.follow_up_questions.map((q, i) => (
                      <li key={i}>• {q}</li>
                    ))}
                  </ul>
                </div>

                {/* Natural Remedies */}
                <div className="bg-slate-900/90 border border-emerald-500/30 rounded-xl p-3 space-y-1">
                  <p className="font-bold text-emerald-300 flex items-center gap-1.5">
                    <Leaf className="w-3.5 h-3.5" /> Natural Daily Remedies &amp; Mood Lift
                  </p>
                  <ul className="space-y-1 text-slate-200">
                    {report.natural_remedies.map((rem, i) => (
                      <li key={i}>• {rem}</li>
                    ))}
                  </ul>
                </div>

                {/* Non-Addictive Short-Term Mood Support */}
                <div className="bg-slate-900/90 border border-sky-500/30 rounded-xl p-3 space-y-1">
                  <p className="font-bold text-sky-300 flex items-center gap-1.5">
                    <Pill className="w-3.5 h-3.5" /> Non-Addictive Short-Term Mood &amp; Stress Support
                  </p>
                  <ul className="space-y-1 text-slate-200">
                    {report.non_addictive_mood_support.map((sup, i) => (
                      <li key={i}>• {sup}</li>
                    ))}
                  </ul>
                </div>

                {/* Physical Illness -> Nearby Clinic / Doctor Referral */}
                <div
                  className={
                    "rounded-xl p-3 border flex flex-wrap items-center justify-between gap-2 " +
                    (report.physical_illness_detected
                      ? "bg-rose-950/60 border-rose-500/50 text-rose-100"
                      : "bg-slate-900/90 border-slate-700 text-slate-300")
                  }
                >
                  <div className="flex items-start gap-2 max-w-lg">
                    <Stethoscope className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <p>{report.clinic_advisory}</p>
                  </div>
                  <a
                    href={report.nearby_clinics_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 bg-rose-600 hover:bg-rose-500 text-white font-semibold px-3 py-1.5 rounded-lg transition shrink-0"
                  >
                    <span>Find Nearby Clinics &amp; Doctors</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </>
            ) : (
              <p className="text-slate-400 leading-relaxed">
                Your opt-in camera and voice sensors are ready. Fill in any optional wellness details
                on the left (such as present upset, routine, eating habits, medication, or physical
                symptoms) and click{" "}
                <strong className="text-slate-200">Assess Mood, Age &amp; Health Guidance</strong>.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
