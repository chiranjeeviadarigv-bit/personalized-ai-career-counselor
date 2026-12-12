"use client";
import { ExternalLink } from "lucide-react";
import { LiveJobListing } from "../../types";

export function JobAggregatorCard({
  msgId,
  jobs,
  selectedPortal,
  onSelectPortal,
}: {
  msgId: string;
  jobs: LiveJobListing[];
  selectedPortal: string;
  onSelectPortal: (portal: string) => void;
}) {
  // Dynamically derive filter pills from the returned portals so academic portals (FacultyPlus, FacultyTick, Indeed) or MSME/Govt portals appear automatically
  const dynamicPortals = Array.from(
    new Set(
      jobs.map((j) => {
        const name = j.portal_name || "";
        if (name.includes("FacultyPlus")) return "FacultyPlus";
        if (name.includes("FacultyTick")) return "FacultyTick";
        if (name.includes("Indeed")) return "Indeed";
        if (name.includes("LinkedIn")) return "LinkedIn";
        if (name.includes("Naukri")) return "Naukri";
        if (name.includes("Glassdoor")) return "Glassdoor";
        if (name.includes("Live")) return "Live Notices";
        return name.split("(")[0].split("•")[0].trim();
      })
    )
  ).filter(Boolean);

  const filterTabs = ["All", ...dynamicPortals];

  return (
    <div className="w-full mt-3 bg-slate-900/90 border border-emerald-500/30 rounded-xl p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <p className="text-xs font-bold text-emerald-300">
          Matched Portals, Local Classifieds &amp; Live Market Links
        </p>
        <div className="flex flex-wrap gap-1.5">
          {filterTabs.map((portal) => (
            <button
              key={portal}
              type="button"
              onClick={() => onSelectPortal(portal)}
              className={
                "text-[11px] px-2.5 py-0.5 rounded-full border transition " +
                (selectedPortal === portal
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-400"
                  : "bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-600")
              }
            >
              {portal}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {jobs
          .filter((job) => {
            if (selectedPortal === "All") return true;
            if (selectedPortal === "Live Notices") {
              return job.portal_name?.toLowerCase().includes("live");
            }
            return job.portal_name?.toLowerCase().includes(selectedPortal.toLowerCase());
          })
          .map((job, jIdx) => (
            <a
              key={`${msgId}-job-${jIdx}`}
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block bg-slate-950/90 hover:bg-slate-800/90 border border-slate-800 hover:border-emerald-500/40 rounded-xl p-3 transition group"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                  {job.portal_name}
                </span>
                <span className="text-[11px] font-semibold text-emerald-400">
                  {job.relevancy_score}% Match
                </span>
              </div>
              <div className="flex items-center justify-between text-xs font-bold text-white group-hover:text-indigo-300 mb-1">
                <span className="truncate">{job.role_title}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0 ml-1.5 text-slate-400 group-hover:text-emerald-400" />
              </div>
              <p className="text-[11px] text-amber-300/90 mb-1">{job.salary_or_insight}</p>
              <p className="text-[11px] text-slate-400">{job.match_reason}</p>
            </a>
          ))}
      </div>
    </div>
  );
}
