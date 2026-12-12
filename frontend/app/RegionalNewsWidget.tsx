"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Newspaper, RefreshCw, ExternalLink, MapPin, Tv, Globe2, Calendar } from "lucide-react";

interface NewsArticle {
  source: string;
  headline: string;
  summary: string;
  published_at: string;
  url: string;
  category?: "National" | "Regional" | "TV & Broadcast" | "Local Happenings";
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

const CATEGORY_TABS = ["All", "Regional", "National", "TV & Broadcast", "Local Happenings"] as const;

function stripHtmlTags(raw: string): string {
  return raw
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function buildFallbackPortals(regionLabel: string): NewsArticle[] {
  const parts = regionLabel.split(",").map((p) => p.trim()).filter(Boolean);
  const cityName = parts[0] || "Visakhapatnam";
  const stateName = parts[1] || "Andhra Pradesh";
  const nowLabel = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const citySlug = cityName.toLowerCase() === "vizag" ? "Visakhapatnam" : cityName;

  return [
    {
      source: `The Hindu — ${cityName}`,
      headline: `${cityName} Live Regional News, Civic Updates & District Headlines`,
      summary: `Direct live feed from The Hindu ${cityName} bureau and ${stateName} news desk.`,
      published_at: nowLabel,
      url: `https://www.thehindu.com/news/cities/${encodeURIComponent(citySlug)}/`,
      category: "Regional",
    },
    {
      source: `${cityName} & ${stateName} Local Press`,
      headline: `${cityName} Regional Newspaper Editions & Local Updates`,
      summary: `Daily district editions, local civic notices, and regional news coverage for ${cityName}.`,
      published_at: nowLabel,
      url: `https://news.google.com/search?q=${encodeURIComponent(`${cityName} ${stateName} news`)}&hl=en-IN&gl=IN&ceid=IN:en`,
      category: "Regional",
    },
    {
      source: "DD News & Waves OTT Live TV",
      headline: "DD News 24x7 National & Regional Live Television Bulletins",
      summary: "Watch live Prasar Bharati DD News, regional broadcasts, and current affairs.",
      published_at: "Live TV",
      url: "https://wavespb.com",
      category: "TV & Broadcast",
    },
    {
      source: "NDTV & Live News Channels",
      headline: `Breaking TV News & Live Broadcasts — ${cityName} & India`,
      summary: "Live television news coverage, breaking updates, and video bulletins.",
      published_at: "Live Broadcast",
      url: `https://www.ndtv.com/search?searchtext=${encodeURIComponent(cityName)}`,
      category: "TV & Broadcast",
    },
    {
      source: "The Hindu & Hindustan Times (National)",
      headline: "India National Breaking Headlines: Economy, Education, Science & Policy",
      summary: "Top verified national stories across India from leading national newspapers.",
      published_at: nowLabel,
      url: "https://www.thehindu.com/news/national/",
      category: "National",
    },
    {
      source: `${cityName} Local Happenings & Events`,
      headline: `Cultural Programs, Weather Alerts, Seminars & Community Happenings in ${cityName}`,
      summary: `Explore live civic announcements, cultural events, and local updates around ${cityName}.`,
      published_at: nowLabel,
      url: `https://news.google.com/search?q=${encodeURIComponent(`${cityName} events happenings today`)}&hl=en-IN&gl=IN&ceid=IN:en`,
      category: "Local Happenings",
    },
  ];
}

export default function RegionalNewsWidget({
  location,
  language,
  onLocationChange,
  onClose,
}: {
  location: string;
  language: string;
  onLocationChange?: (newLocation: string) => void;
  onClose: () => void;
}) {
  const [regionInput, setRegionInput] = useState(location || "Visakhapatnam, Andhra Pradesh");
  const [activeRegion, setActiveRegion] = useState(location || "Visakhapatnam, Andhra Pradesh");
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [sourceFilter, setSourceFilter] = useState<string>("All");
  const [loading, setLoading] = useState(false);

  const lastFetchedQueryRef = useRef<string>("");

  // Sync when the sidebar Location input changes externally
  useEffect(() => {
    const trimmed = location.trim();
    if (trimmed && trimmed !== regionInput) {
      setRegionInput(trimmed);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  const fetchNews = useCallback(
    async (targetCity: string, force = false) => {
      const city = targetCity.trim() || "Visakhapatnam, Andhra Pradesh";
      const queryKey = `${city.toLowerCase()}::${language.toLowerCase()}`;
      if (!force && lastFetchedQueryRef.current === queryKey) return;
      lastFetchedQueryRef.current = queryKey;

      setLoading(true);
      const endpoints = ["/api/regional-news"];
      if (API_URL) endpoints.push(`${API_URL}/api/regional-news`);

      let loadedArticles: NewsArticle[] = [];
      let resolvedRegion = city;

      for (const endpoint of endpoints) {
        try {
          const formData = new FormData();
          formData.append("location", city);
          formData.append("language", language);

          const res = await fetch(endpoint, {
            method: "POST",
            body: formData,
          });
          if (!res.ok) continue;
          const data = await res.json();
          if (data.region_label) resolvedRegion = data.region_label;
          if (Array.isArray(data.articles) && data.articles.length > 0) {
            loadedArticles = data.articles.map((item: NewsArticle) => ({
              ...item,
              headline: stripHtmlTags(item.headline || ""),
              summary: stripHtmlTags(item.summary || "") || "Click to read full coverage on the news portal.",
            }));
            break;
          }
        } catch {
          // Try next endpoint
        }
      }

      const fallbacks = buildFallbackPortals(resolvedRegion);
      const merged = [...loadedArticles];
      for (const fb of fallbacks) {
        if (!merged.some((item) => item.category === fb.category)) {
          merged.push(fb);
        }
      }
      setActiveRegion(resolvedRegion);
      setArticles(merged);
      setLoading(false);
    },
    [language]
  );

  // Automatic debounced live fetch whenever the visitor types a new city/region (650ms pause)
  useEffect(() => {
    const trimmed = regionInput.trim();
    if (trimmed.length < 2) return;

    const timer = window.setTimeout(() => {
      fetchNews(trimmed, false);
    }, 650);

    return () => window.clearTimeout(timer);
  }, [regionInput, fetchNews]);

  const handleCityInputChange = (val: string) => {
    setRegionInput(val);
    if (onLocationChange && val.trim().length >= 2) {
      onLocationChange(val);
    }
  };

  const filteredArticles = articles.filter((a) => {
    if (sourceFilter === "All") return true;
    if (a.category) return a.category === sourceFilter;
    const src = a.source.toLowerCase();
    if (sourceFilter === "National") return src.includes("national") || src.includes("india");
    if (sourceFilter === "TV & Broadcast") return src.includes("tv") || src.includes("dd news");
    if (sourceFilter === "Local Happenings") return src.includes("happenings") || src.includes("local");
    return true;
  });

  return (
    <div className="w-full bg-slate-900/95 border border-sky-500/40 rounded-2xl p-4 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Newspaper className="w-4 h-4 text-sky-400" />
          <h3 className="text-xs sm:text-sm font-bold text-white">
            Live National, Regional &amp; TV News Hub:{" "}
            <span className="text-sky-300 font-normal">{activeRegion}</span>
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-700 focus-within:border-sky-400 rounded-lg px-2.5 py-1 transition">
            <MapPin className="w-3 h-3 text-sky-400 shrink-0" />
            <input
              type="text"
              value={regionInput}
              onChange={(e) => handleCityInputChange(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && fetchNews(regionInput, true)}
              placeholder="Type any city or state..."
              aria-label="Type city or region for automatic live news"
              className="bg-transparent text-xs text-white w-44 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => fetchNews(regionInput, true)}
            disabled={loading}
            className="text-[11px] bg-sky-600 hover:bg-sky-500 text-white px-2.5 py-1 rounded-lg flex items-center gap-1 transition"
          >
            <RefreshCw className={"w-3 h-3 " + (loading ? "animate-spin" : "")} /> Refresh
          </button>

          <button
            type="button"
            onClick={onClose}
            className="text-xs text-slate-400 hover:text-white px-1.5"
          >
            ✕
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setSourceFilter(tab)}
              className={
                "text-[11px] px-2.5 py-1 rounded-full border transition " +
                (sourceFilter === tab
                  ? "bg-sky-500/20 text-sky-300 border-sky-400"
                  : "bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-600")
              }
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-[11px]">
          <a
            href="https://wavespb.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-amber-300 hover:underline"
          >
            <Tv className="w-3 h-3" /> DD News / Waves Live
          </a>
          <span className="text-slate-600">•</span>
          <a
            href={`https://www.thehindu.com/news/cities/${encodeURIComponent(
              activeRegion.split(",")[0].trim().toLowerCase() === "vizag"
                ? "Visakhapatnam"
                : activeRegion.split(",")[0].trim()
            )}/`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sky-300 hover:underline"
          >
            <Globe2 className="w-3 h-3" /> Local ePaper Desk
          </a>
        </div>
      </div>

      {loading ? (
        <div className="text-xs text-sky-300 py-4 animate-pulse">
          Auto-updating National, Regional, TV Channel &amp; Local Happenings for{" "}
          <strong>{regionInput}</strong>...
        </div>
      ) : filteredArticles.length === 0 ? (
        <p className="text-xs text-slate-400 py-3">
          No articles matched this category right now. Switch to <strong>All</strong> or click{" "}
          <strong>Refresh</strong>.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 max-h-80 overflow-y-auto pr-1">
          {filteredArticles.map((item, idx) => (
            <a
              key={`${item.source}-${idx}`}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-slate-950/90 hover:bg-slate-800/90 border border-slate-800 hover:border-sky-400/50 rounded-xl p-3 flex flex-col justify-between gap-2 transition group"
            >
              <div>
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400 truncate">
                    {item.source}
                  </span>
                  {item.category && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 shrink-0">
                      {item.category}
                    </span>
                  )}
                </div>
                <p className="text-xs font-semibold text-white line-clamp-2 mb-1 group-hover:text-sky-200">
                  {item.headline}
                </p>
                <p className="text-[11px] text-slate-400 line-clamp-2">{item.summary}</p>
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-900">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-2.5 h-2.5" /> {item.published_at}
                </span>
                <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-sky-300 shrink-0" />
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
