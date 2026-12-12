"use client";
import { useEffect, useState } from "react";
import {
  Baby,
  Play,
  Pause,
  SkipForward,
  Volume2,
  Tv,
  BookOpen,
  ExternalLink,
  Sparkles,
  XCircle,
  Rocket,
  Trees,
} from "lucide-react";

interface AnimatedStoryScene {
  scene_title: string;
  animation_emoji: string;
  bg_gradient: string;
  narration_text: string;
  moral_takeaway: string;
}

interface CartoonMovieItem {
  title: string;
  platform: string;
  language_tag: string;
  description: string;
  watch_url: string;
}

interface KidsLearningPortal {
  title: string;
  category: string;
  description: string;
  url: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export default function KidsDashboardWidget({
  language,
  location,
  onSpeak,
  onClose,
}: {
  language: string;
  location: string;
  onSpeak?: (text: string) => void;
  onClose: () => void;
}) {
  const [storyTopic, setStoryTopic] = useState("Forest Friendship & Moral Tale");
  const [storyTitle, setStoryTitle] = useState("");
  const [scenes, setScenes] = useState<AnimatedStoryScene[]>([]);
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [isPlayingAnimation, setIsPlayingAnimation] = useState(false);

  const [cartoonMovies, setCartoonMovies] = useState<CartoonMovieItem[]>([]);
  const [kidsPortals, setKidsPortals] = useState<KidsLearningPortal[]>([]);
  const [loading, setLoading] = useState(false);

  const loadKidsHub = async (topicOverride?: string) => {
    const activeTopic = topicOverride ?? storyTopic;
    if (topicOverride) setStoryTopic(topicOverride);
    setLoading(true);
    setIsPlayingAnimation(false);
    setActiveSceneIdx(0);

    const endpoints = ["/api/kids-hub"];
    if (API_URL) endpoints.push(`${API_URL}/api/kids-hub`);

    for (const ep of endpoints) {
      try {
        const fd = new FormData();
        fd.append("language", language);
        fd.append("story_topic", activeTopic);
        fd.append("location", location || "Visakhapatnam, Andhra Pradesh");

        const res = await fetch(ep, { method: "POST", body: fd });
        if (!res.ok) continue;
        const data = await res.json();
        if (Array.isArray(data.scenes) && data.scenes.length > 0) {
          setStoryTitle(data.story_title || "");
          setScenes(data.scenes);
          setCartoonMovies(Array.isArray(data.cartoon_movies) ? data.cartoon_movies : []);
          setKidsPortals(Array.isArray(data.kids_learning_portals) ? data.kids_learning_portals : []);
          break;
        }
      } catch {
        // Try next endpoint
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    loadKidsHub(storyTopic);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, location]);

  // Auto-advance animated scenes when Play is active
  useEffect(() => {
    if (!isPlayingAnimation || scenes.length === 0) return;
    const current = scenes[activeSceneIdx];
    if (current) {
      onSpeak?.(`${current.scene_title}. ${current.narration_text}`);
    }

    const timer = window.setTimeout(() => {
      if (activeSceneIdx < scenes.length - 1) {
        setActiveSceneIdx((prev) => prev + 1);
      } else {
        setIsPlayingAnimation(false);
      }
    }, 7500);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlayingAnimation, activeSceneIdx, scenes]);

  const currentScene = scenes[activeSceneIdx];
  const shortLang = language.split(" ")[0] || "English";

  return (
    <div className="w-full bg-slate-900/95 border border-pink-500/40 rounded-2xl p-4 shadow-xl space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Baby className="w-5 h-5 text-pink-400" />
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-white">
              Kids Animated Stories, Cartoon Movies &amp; Fun Learning Hub ({shortLang})
            </h3>
            <p className="text-[11px] text-slate-400">
              Interactive Animated Stories with Voice Narration • Cartoon Movies • Safe Kids Knowledge Portals
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsPlayingAnimation(false);
            onClose();
          }}
          className="text-xs text-slate-400 hover:text-rose-400 flex items-center gap-1"
        >
          <XCircle className="w-4 h-4" /> Close
        </button>
      </div>

      {/* Story Theme Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-pink-300 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> Choose Animated Story ({shortLang}):
          </span>
          <button
            type="button"
            onClick={() => loadKidsHub("Forest Friendship & Moral Tale")}
            className={
              "text-xs px-3 py-1.5 rounded-xl border flex items-center gap-1.5 transition " +
              (storyTopic.includes("Forest")
                ? "bg-emerald-500/25 text-emerald-200 border-emerald-400 font-semibold"
                : "bg-slate-950 text-slate-300 border-slate-700 hover:border-emerald-400")
            }
          >
            <Trees className="w-3.5 h-3.5" /> Forest Friendship Tale
          </button>

          <button
            type="button"
            onClick={() => loadKidsHub("Space & Moon Rocket Adventure")}
            className={
              "text-xs px-3 py-1.5 rounded-xl border flex items-center gap-1.5 transition " +
              (storyTopic.includes("Space")
                ? "bg-indigo-500/25 text-indigo-200 border-indigo-400 font-semibold"
                : "bg-slate-950 text-slate-300 border-slate-700 hover:border-indigo-400")
            }
          >
            <Rocket className="w-3.5 h-3.5" /> Space &amp; Moon Adventure
          </button>
        </div>

        {loading && <span className="text-xs text-pink-300 animate-pulse">Loading Kids Hub...</span>}
      </div>

      {/* Interactive Animated Story Theater */}
      {currentScene && (
        <div
          className={`bg-linear-to-r ${currentScene.bg_gradient} border border-pink-400/40 rounded-2xl p-4 space-y-3 shadow-inner`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-pink-200 font-bold">
                Animated Story Theater • Scene {activeSceneIdx + 1} of {scenes.length}
              </span>
              <h4 className="text-sm font-bold text-white">{storyTitle}</h4>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlayingAnimation(!isPlayingAnimation)}
                className="bg-pink-500 hover:bg-pink-400 text-slate-950 font-bold text-xs px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5 transition"
              >
                {isPlayingAnimation ? (
                  <>
                    <Pause className="w-3.5 h-3.5" /> Pause Animation
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" /> Play Animated Story ({shortLang})
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  onSpeak?.(`${currentScene.scene_title}. ${currentScene.narration_text}`)
                }
                className="bg-slate-950/70 hover:bg-slate-900 text-indigo-200 border border-indigo-400/40 text-xs px-3 py-1.5 rounded-xl inline-flex items-center gap-1 transition"
              >
                <Volume2 className="w-3.5 h-3.5" /> Narrate Scene
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPlayingAnimation(false);
                  setActiveSceneIdx((prev) => (prev + 1) % scenes.length);
                }}
                className="bg-slate-950/70 hover:bg-slate-900 text-slate-200 border border-slate-600 text-xs px-2.5 py-1.5 rounded-xl inline-flex items-center gap-1 transition"
              >
                <SkipForward className="w-3.5 h-3.5" /> Next Scene
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-slate-950/50 rounded-xl p-3.5">
            <div className="md:col-span-4 flex flex-col items-center justify-center py-3 bg-slate-950/60 rounded-xl border border-white/10">
              <div className="text-4xl sm:text-5xl animate-bounce select-none mb-2">
                {currentScene.animation_emoji}
              </div>
              <span className="text-[11px] font-semibold text-amber-200 text-center px-2">
                {currentScene.scene_title}
              </span>
            </div>

            <div className="md:col-span-8 space-y-2">
              <p className="text-xs sm:text-sm text-white leading-relaxed">
                {currentScene.narration_text}
              </p>
              <p className="text-xs text-emerald-300 font-medium">
                ✨ Moral: {currentScene.moral_takeaway}
              </p>
            </div>
          </div>

          {/* Scene Dots */}
          <div className="flex items-center justify-center gap-2">
            {scenes.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setIsPlayingAnimation(false);
                  setActiveSceneIdx(idx);
                }}
                className={
                  "h-2 rounded-full transition-all " +
                  (idx === activeSceneIdx ? "w-8 bg-pink-400" : "w-2.5 bg-white/30 hover:bg-white/60")
                }
                aria-label={`Scene ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Cartoon Movies & Safe Kids Channels */}
      <div>
        <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <Tv className="w-4 h-4" /> Cartoon Movies &amp; Animated Series ({shortLang})
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {cartoonMovies.map((cm, idx) => (
            <a
              key={idx}
              href={cm.watch_url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-slate-950/90 hover:bg-slate-800/90 border border-slate-800 hover:border-amber-400/50 rounded-xl p-3 flex flex-col justify-between gap-2 transition group"
            >
              <div>
                <span className="text-[10px] font-bold uppercase text-amber-400 block mb-1">
                  {cm.platform} • {cm.language_tag}
                </span>
                <p className="text-xs font-bold text-white mb-1 group-hover:text-amber-200">
                  {cm.title}
                </p>
                <p className="text-[11px] text-slate-400">{cm.description}</p>
              </div>
              <div className="flex items-center justify-between text-[11px] text-emerald-300 pt-2 border-t border-slate-900">
                <span>Watch Cartoons</span>
                <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-amber-300" />
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* Kids Online Picture Books, Space Games, Coding & Parks */}
      <div>
        <h4 className="text-xs font-bold text-sky-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <BookOpen className="w-4 h-4" /> Kids Picture Books, Fun Science, Coding &amp; Local Outings
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {kidsPortals.map((kp, idx) => (
            <a
              key={idx}
              href={kp.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-slate-950/90 hover:bg-slate-800/90 border border-slate-800 hover:border-sky-400/50 rounded-xl p-3 flex items-start justify-between gap-2 transition group"
            >
              <div>
                <span className="text-[10px] font-bold uppercase text-sky-400 block mb-0.5">
                  {kp.category}
                </span>
                <p className="text-xs font-bold text-white group-hover:text-sky-200">{kp.title}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">{kp.description}</p>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-300 shrink-0 mt-0.5" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
