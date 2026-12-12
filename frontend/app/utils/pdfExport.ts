import { CareerOption } from "../types";
export function exportRoadmapPdf(careers: CareerOption[]) {
  if (typeof window === "undefined") return;
  const text = careers.map((c) => `${c.title} (${c.match_score}%) - ${c.avg_salary_inr}`).join("\n");
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "career-roadmap.txt";
  a.click();
  URL.revokeObjectURL(url);
}
