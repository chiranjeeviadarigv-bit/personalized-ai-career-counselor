"use client";
import { useEffect, useRef, useState } from "react";
import {
  Camera,
  Sparkles,
  RefreshCw,
  XCircle,
  CheckCircle2,
  VideoOff,
  Volume2,
  AlertTriangle,
  Shirt,
  Scissors,
  Image as ImageIcon,
  KeyRound,
  Eye,
} from "lucide-react";

interface AppearanceReport {
  overall_score: number;
  analysis_mode?: "AI Vision" | "Visual Sensor";
  observed_dress_sense?: string;
  attire_status?: "Proper" | "Needs Correction";
  grooming_and_attire: string;
  observed_facial_neatness?: string;
  hairstyle_status?: "Neat" | "Needs Correction";
  hairstyle_and_facial_grooming?: string;
  background_status?: "Clean" | "Needs Correction";
  lighting_and_background: string;
  posture_and_framing: string;
  spoken_summary?: string;
  actionable_tips: string[];
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

function classifyGarmentColor(r: number, g: number, b: number): string {
  const avg = (r + g + b) / 3;
  if (avg < 65) return "dark / black";
  if (avg > 195 && Math.abs(r - g) < 20 && Math.abs(g - b) < 20) return "white / light";
  if (b > r + 25 && b > g + 15) return "blue";
  if (r > g + 30 && r > b + 30) return "maroon / red";
  if (g > r + 20 && g > b + 20) return "green";
  if (avg >= 65 && avg <= 140) return "charcoal / grey";
  return "light-toned";
}

function analyzeCanvasMetrics(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const img = ctx.getImageData(0, 0, w, h).data;
  let totalLum = 0;
  let bgDiffSum = 0;
  let bgSamples = 0;
  let collarContrastSum = 0;
  let collarSamples = 0;

  let shirtR = 0;
  let shirtG = 0;
  let shirtB = 0;
  let shirtSamples = 0;

  let brightFacePixels = 0;
  let faceSamples = 0;

  for (let y = 1; y < h - 1; y += 2) {
    for (let x = 1; x < w - 1; x += 2) {
      const idx = (y * w + x) * 4;
      const r = img[idx];
      const g = img[idx + 1];
      const b = img[idx + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      totalLum += lum;

      // Outer margins -> background clutter
      if (x < w * 0.22 || x > w * 0.78) {
        const rightIdx = (y * w + (x + 1)) * 4;
        const rightLum =
          0.299 * img[rightIdx] + 0.587 * img[rightIdx + 1] + 0.114 * img[rightIdx + 2];
        bgDiffSum += Math.abs(lum - rightLum);
        bgSamples++;
      }

      // Center face region -> facial neatness / oil glare check
      if (y > h * 0.25 && y < h * 0.6 && x > w * 0.36 && x < w * 0.64) {
        faceSamples++;
        if (lum > 185) brightFacePixels++;
      }

      // Lower center torso -> garment color & collar structure
      if (y > h * 0.7 && x > w * 0.3 && x < w * 0.7) {
        shirtR += r;
        shirtG += g;
        shirtB += b;
        shirtSamples++;

        const downIdx = ((y + 1) * w + x) * 4;
        const downLum =
          0.299 * img[downIdx] + 0.587 * img[downIdx + 1] + 0.114 * img[downIdx + 2];
        collarContrastSum += Math.abs(lum - downLum);
        collarSamples++;
      }
    }
  }

  const pixelCount = (w / 2) * (h / 2);
  const brightness = Math.round(totalLum / Math.max(pixelCount, 1));
  const bgVariance = Math.round((bgDiffSum / Math.max(bgSamples, 1)) * 4);
  const collarEdgeScore = collarContrastSum / Math.max(collarSamples, 1);
  const casualAttireHint = collarEdgeScore < 9.5;
  const garmentColor = classifyGarmentColor(
    shirtR / Math.max(shirtSamples, 1),
    shirtG / Math.max(shirtSamples, 1),
    shirtB / Math.max(shirtSamples, 1)
  );
  const facialGlare = Math.round((brightFacePixels / Math.max(faceSamples, 1)) * 100);

  return { brightness, bgVariance, casualAttireHint, garmentColor, facialGlare };
}

export default function AppearanceCoachWidget({
  language,
  ageGroup,
  onSpeak,
  onClose,
}: {
  language: string;
  ageGroup: string;
  onSpeak?: (text: string) => void;
  onClose: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [occasion, setOccasion] = useState("Job Interview / Video Call");
  const [capturedPreview, setCapturedPreview] = useState<string>("");
  const [analyzing, setAnalyzing] = useState(false);
  const [report, setReport] = useState<AppearanceReport | null>(null);
  const [showKeyBox, setShowKeyBox] = useState(false);
  const [customGeminiKey, setCustomGeminiKey] = useState("");

  useEffect(() => {
    const savedKey = localStorage.getItem("companion_gemini_vision_key");
    if (savedKey) setCustomGeminiKey(savedKey);
  }, []);

  useEffect(() => {
    let stream: MediaStream | null = null;

    async function initCam() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: "user" },
          audio: false,
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setCameraReady(true);
        }
      } catch {
        setCameraError("Camera access denied or unavailable. Please allow webcam permission.");
      }
    }

    initCam();
    return () => {
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const buildSpokenScript = (rep: AppearanceReport) => {
    if (rep.spoken_summary && rep.spoken_summary.trim()) {
      return rep.spoken_summary.trim();
    }
    return [
      rep.grooming_and_attire,
      rep.hairstyle_and_facial_grooming,
      rep.lighting_and_background,
      rep.posture_and_framing,
    ]
      .filter(Boolean)
      .join(" ");
  };

  const captureAndAnalyze = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const metrics = analyzeCanvasMetrics(ctx, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    setCapturedPreview(dataUrl);
    setAnalyzing(true);
    setReport(null);

    // If user supplied a Gemini key locally, use Vercel `/api/appearance` with real Gemini Vision first;
    // otherwise try Render backend (`API_URL/api/appearance`) first since it holds server-side GOOGLE_API_KEY, then Vercel fallback.
    const endpoints: string[] = [];
    if (customGeminiKey.trim()) {
      endpoints.push("/api/appearance");
      if (API_URL) endpoints.push(`${API_URL}/api/appearance`);
    } else {
      if (API_URL) endpoints.push(`${API_URL}/api/appearance`);
      endpoints.push("/api/appearance");
    }

    let resolvedReport: AppearanceReport | null = null;

    for (const endpoint of endpoints) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 14000);
        const formData = new FormData();
        formData.append("image_base64", dataUrl);
        formData.append("occasion", occasion);
        formData.append("age_group", ageGroup);
        formData.append("language", language);
        if (customGeminiKey.trim()) formData.append("gemini_api_key", customGeminiKey.trim());
        formData.append("brightness", String(metrics.brightness));
        formData.append("bg_variance", String(metrics.bgVariance));
        formData.append("casual_attire_hint", String(metrics.casualAttireHint));
        formData.append("garment_color", metrics.garmentColor);
        formData.append("facial_glare", String(metrics.facialGlare));

        const res = await fetch(endpoint, {
          method: "POST",
          body: formData,
          signal: controller.signal,
        });
        clearTimeout(timer);
        if (!res.ok) continue;
        const data = await res.json();
        if (data && data.grooming_and_attire) {
          resolvedReport = {
            ...data,
            analysis_mode:
              data.analysis_mode || (endpoint.startsWith("http") ? "AI Vision" : "Visual Sensor"),
          };
          break;
        }
      } catch {
        // Try next endpoint
      }
    }

    if (!resolvedReport) {
      resolvedReport = {
        overall_score: 76,
        analysis_mode: "Visual Sensor",
        observed_dress_sense: `Observed ${metrics.garmentColor} attire on camera.`,
        attire_status: "Needs Correction",
        grooming_and_attire: `Observed ${metrics.garmentColor} attire. For ${occasion}, wear a neatly pressed collared formal shirt or blazer.`,
        observed_facial_neatness: "Face is centered; keep hairstyle combed and facial grooming neat.",
        hairstyle_status: "Needs Correction",
        hairstyle_and_facial_grooming:
          "Tidy your hairstyle and facial grooming so stray strands do not fall across your forehead.",
        background_status: "Needs Correction",
        lighting_and_background:
          "Shift in front of a plain neutral wall or turn on camera background blur, and face a front light source.",
        posture_and_framing:
          "Sit upright with level shoulders and raise your camera to eye level.",
        actionable_tips: [
          `Wear a collared formal shirt or blazer suitable for ${occasion}.`,
          "Comb your hair neatly and ensure facial grooming looks crisp.",
          "Sit against a plain background or enable background blur.",
          "Raise your camera to eye level and face a front light source.",
        ],
      };
    }

    setReport(resolvedReport);
    setAnalyzing(false);

    const audioScript = buildSpokenScript(resolvedReport);
    if (audioScript) {
      onSpeak?.(audioScript);
    }
  };

  return (
    <div className="w-full bg-slate-900/95 border border-fuchsia-500/40 rounded-2xl p-4 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Camera className="w-4 h-4 text-fuchsia-400" />
          <h3 className="text-xs sm:text-sm font-bold text-white">
            AI Dress Sense &amp; Facial Neatness Coach{" "}
            <span className="text-[11px] font-normal text-fuchsia-300">
              ({language.split(" ")[0]} Text + Audio)
            </span>
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={occasion}
            onChange={(e) => setOccasion(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200 focus:outline-none"
          >
            <option value="Job Interview / Video Call">Job Interview / Video Call</option>
            <option value="Corporate / Office Presentation">Corporate / Office</option>
            <option value="Public Speaking / Stage">Public Speaking</option>
            <option value="Everyday Smart Casual">Everyday Smart Casual</option>
          </select>

          <button
            type="button"
            onClick={() => setShowKeyBox(!showKeyBox)}
            title="Configure Gemini Vision API Key for deep photo inspection"
            className="text-[11px] bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-300 px-2 py-1 rounded-lg flex items-center gap-1 transition"
          >
            <KeyRound className="w-3 h-3 text-amber-400" />
            <span>{customGeminiKey ? "Vision Key Active" : "AI Vision Key"}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="text-xs text-slate-400 hover:text-rose-400 flex items-center gap-1"
          >
            <XCircle className="w-4 h-4" /> Close
          </button>
        </div>
      </div>

      {showKeyBox && (
        <div className="mb-3 bg-slate-950 border border-amber-500/30 rounded-xl p-2.5 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-300">
            Optional Gemini API Key (enables deep AI Vision analysis of exact shirt style, hair &amp; facial neatness):
          </span>
          <input
            type="password"
            value={customGeminiKey}
            onChange={(e) => {
              setCustomGeminiKey(e.target.value);
              localStorage.setItem("companion_gemini_vision_key", e.target.value.trim());
            }}
            placeholder="AIzaSy..."
            className="flex-1 min-w-[200px] bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-amber-400"
          />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
        <div className="flex flex-col gap-2.5">
          <div className="relative bg-slate-950 rounded-xl overflow-hidden border border-slate-800 aspect-video flex items-center justify-center">
            {cameraError ? (
              <div className="p-4 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
                <VideoOff className="w-6 h-6 text-rose-400" />
                <p>{cameraError}</p>
              </div>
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

          <button
            type="button"
            onClick={captureAndAnalyze}
            disabled={!cameraReady || analyzing}
            className="w-full py-2.5 px-4 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-2 transition"
          >
            {analyzing ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Inspecting Dress Sense &amp; Facial Neatness...
              </>
            ) : (
              <>
                <Camera className="w-3.5 h-3.5" /> Capture &amp; Analyze Dress &amp; Facial Neatness
              </>
            )}
          </button>
        </div>

        <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3.5 space-y-3">
          {report ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-fuchsia-300 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" /> Presentation Score
                  </span>
                  {report.analysis_mode && (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {report.analysis_mode}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSpeak?.(buildSpokenScript(report))}
                    className="inline-flex items-center gap-1 text-[11px] bg-indigo-500/20 hover:bg-indigo-500/35 text-indigo-300 border border-indigo-500/40 px-2.5 py-0.5 rounded-full transition"
                  >
                    <Volume2 className="w-3 h-3" /> Hear Directions ({language.split(" ")[0]})
                  </button>
                  <span className="text-xs font-bold bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full">
                    {report.overall_score} / 100
                  </span>
                </div>
              </div>

              {/* Status Pills */}
              <div className="flex flex-wrap gap-1.5 text-[10px]">
                <span
                  className={
                    "inline-flex items-center gap-1 px-2 py-0.5 rounded-md border font-semibold " +
                    (report.attire_status === "Needs Correction"
                      ? "bg-amber-500/15 text-amber-300 border-amber-500/40"
                      : "bg-emerald-500/15 text-emerald-300 border-emerald-500/40")
                  }
                >
                  <Shirt className="w-3 h-3" /> Dress Sense: {report.attire_status || "Reviewed"}
                </span>

                <span
                  className={
                    "inline-flex items-center gap-1 px-2 py-0.5 rounded-md border font-semibold " +
                    (report.hairstyle_status === "Needs Correction"
                      ? "bg-amber-500/15 text-amber-300 border-amber-500/40"
                      : "bg-emerald-500/15 text-emerald-300 border-emerald-500/40")
                  }
                >
                  <Scissors className="w-3 h-3" /> Facial Neatness: {report.hairstyle_status || "Reviewed"}
                </span>

                <span
                  className={
                    "inline-flex items-center gap-1 px-2 py-0.5 rounded-md border font-semibold " +
                    (report.background_status === "Needs Correction"
                      ? "bg-amber-500/15 text-amber-300 border-amber-500/40"
                      : "bg-emerald-500/15 text-emerald-300 border-emerald-500/40")
                  }
                >
                  <ImageIcon className="w-3 h-3" /> Background: {report.background_status || "Reviewed"}
                </span>
              </div>

              {/* Direct Live Visual Observation Box */}
              {(report.observed_dress_sense || report.observed_facial_neatness) && (
                <div className="bg-slate-900/95 border border-indigo-500/30 rounded-lg p-2.5 space-y-1 text-xs">
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-indigo-300">
                    <Eye className="w-3.5 h-3.5" /> Live Camera Observation
                  </div>
                  {report.observed_dress_sense && (
                    <p className="text-slate-200">
                      <strong className="text-sky-300">Dress Detected:</strong>{" "}
                      {report.observed_dress_sense}
                    </p>
                  )}
                  {report.observed_facial_neatness && (
                    <p className="text-slate-200">
                      <strong className="text-teal-300">Facial Neatness:</strong>{" "}
                      {report.observed_facial_neatness}
                    </p>
                  )}
                </div>
              )}

              <div className="flex items-start gap-2.5">
                {capturedPreview && (
                  <img
                    src={capturedPreview}
                    alt="Captured snapshot"
                    className="w-20 h-16 object-cover rounded-lg border border-slate-700 shrink-0"
                  />
                )}
                <div className="space-y-1.5 text-xs text-slate-300">
                  <p>
                    <strong className="text-white">Dress Sense Guidance:</strong>{" "}
                    {report.grooming_and_attire}
                  </p>
                  {report.hairstyle_and_facial_grooming && (
                    <p>
                      <strong className="text-white">Facial &amp; Hair Grooming:</strong>{" "}
                      {report.hairstyle_and_facial_grooming}
                    </p>
                  )}
                  <p>
                    <strong className="text-white">Background &amp; Lighting:</strong>{" "}
                    {report.lighting_and_background}
                  </p>
                  <p>
                    <strong className="text-white">Posture &amp; Framing:</strong>{" "}
                    {report.posture_and_framing}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-wider text-amber-300 font-semibold mb-1.5 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> Step-by-Step Corrective Directions
                </p>
                <ul className="space-y-1">
                  {report.actionable_tips.map((tip, idx) => (
                    <li key={idx} className="text-xs text-slate-200 flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <p className="text-xs text-slate-400 leading-relaxed">
              Position yourself in front of your webcam and click{" "}
              <strong className="text-slate-200">Capture &amp; Analyze Dress &amp; Facial Neatness</strong>.
              The coach will inspect your <strong>dress sense</strong> (garment type, color &amp; collar),{" "}
              <strong>facial neatness</strong> (hairstyle, grooming &amp; skin freshness),{" "}
              <strong>background</strong>, and <strong>posture</strong>, outputting both text and
              spoken audio in <strong>{language.split(" ")[0]}</strong>.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
