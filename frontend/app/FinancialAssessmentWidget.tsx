"use client";
import { useState } from "react";
import {
  Wallet,
  Sparkles,
  Volume2,
  XCircle,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";

interface FinancialResult {
  economic_tier: string;
  financial_health_score: number;
  net_worth_inr: number;
  monthly_surplus_inr: number;
  assessment_summary: string;
  action_recommendations: string[];
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export default function FinancialAssessmentWidget({
  language,
  onSpeak,
  onClose,
}: {
  language: string;
  onSpeak?: (text: string) => void;
  onClose: () => void;
}) {
  const [started, setStarted] = useState(false);
  const [incomeSource, setIncomeSource] = useState("");
  const [monthlyIncome, setMonthlyIncome] = useState("");
  const [monthlyLoans, setMonthlyLoans] = useState("");
  const [monthlyObligations, setMonthlyObligations] = useState("");
  const [residenceStatus, setResidenceStatus] = useState("Rented");
  const [totalAssets, setTotalAssets] = useState("");
  const [totalLiabilities, setTotalLiabilities] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FinancialResult | null>(null);

  const runAssessment = async () => {
    const incNum = parseFloat(monthlyIncome || "0") || 0;
    const loanNum = parseFloat(monthlyLoans || "0") || 0;
    const oblNum = parseFloat(monthlyObligations || "0") || 0;
    const assetNum = parseFloat(totalAssets || "0") || 0;
    const liabNum = parseFloat(totalLiabilities || "0") || 0;

    setLoading(true);
    const endpoints = ["/api/financial-assess"];
    if (API_URL) endpoints.push(`${API_URL}/api/financial-assess`);

    for (const ep of endpoints) {
      try {
        const fd = new FormData();
        fd.append("income_source", incomeSource || "Salary / Income");
        fd.append("monthly_income", String(incNum));
        fd.append("monthly_loans", String(loanNum));
        fd.append("monthly_obligations", String(oblNum));
        fd.append("residence_status", residenceStatus);
        fd.append("total_assets", String(assetNum));
        fd.append("total_liabilities", String(liabNum));
        fd.append("language", language);

        const res = await fetch(ep, { method: "POST", body: fd });
        if (!res.ok) continue;
        const data = await res.json();
        if (data && data.economic_tier) {
          setResult(data);
          if (data.assessment_summary) {
            onSpeak?.(`${data.economic_tier}. ${data.assessment_summary}`);
          }
          break;
        }
      } catch {
        // Try next endpoint
      }
    }
    setLoading(false);
  };

  return (
    <div className="w-full bg-slate-900/95 border border-emerald-500/40 rounded-2xl p-4 shadow-xl space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Wallet className="w-5 h-5 text-emerald-400" />
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-white">
              Personal Financial &amp; Economic Indicator Dashboard
            </h3>
            <p className="text-[11px] text-slate-400">
              Income Source, Loans, Domestic Obligations, Residence (Owned/Rented), Assets &amp; Liabilities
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

      {!started && !result ? (
        <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1 max-w-xl">
            <p className="text-xs font-bold text-emerald-300">
              Ready to Get Started With Your Financial Assessment?
            </p>
            <p className="text-xs text-slate-300">
              Share your income source/salary, running loans, domestic obligations, residence status
              (Owned or Rented), and assets &amp; liabilities to receive a practical economic
              indicator (Below Poverty Line, Low Income Range, Middle Class, Sounds Rich, or
              Luxurious &amp; Premium Class).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setStarted(true)}
            className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition"
          >
            <Sparkles className="w-4 h-4" /> Get Started
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 bg-slate-950/90 border border-slate-800 rounded-xl p-3">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                Income Source / Occupation
              </label>
              <input
                type="text"
                value={incomeSource}
                onChange={(e) => setIncomeSource(e.target.value)}
                placeholder="e.g., Salaried, Faculty, Business, Freelance"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                Monthly Income / Salary (₹)
              </label>
              <input
                type="number"
                value={monthlyIncome}
                onChange={(e) => setMonthlyIncome(e.target.value)}
                placeholder="e.g., 65000"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                Running Loans / Monthly EMIs (₹)
              </label>
              <input
                type="number"
                value={monthlyLoans}
                onChange={(e) => setMonthlyLoans(e.target.value)}
                placeholder="e.g., 12000"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                Domestic Obligations / Monthly Spend (₹)
              </label>
              <input
                type="number"
                value={monthlyObligations}
                onChange={(e) => setMonthlyObligations(e.target.value)}
                placeholder="e.g., 22000"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                Residence Status
              </label>
              <select
                value={residenceStatus}
                onChange={(e) => setResidenceStatus(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-400"
              >
                <option value="Owned">Owned House / Flat</option>
                <option value="Rented">Rented House / Flat</option>
                <option value="Family / Ancestral">Family / Ancestral</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                Total Assets (₹)
              </label>
              <input
                type="number"
                value={totalAssets}
                onChange={(e) => setTotalAssets(e.target.value)}
                placeholder="e.g., 2500000"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-2">
              <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                Total Liabilities / Pending Debt (₹)
              </label>
              <input
                type="number"
                value={totalLiabilities}
                onChange={(e) => setTotalLiabilities(e.target.value)}
                placeholder="e.g., 500000"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={runAssessment}
                disabled={loading}
                className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-xs py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 transition"
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>{loading ? "Calculating..." : "Calculate Economic Indicator"}</span>
              </button>
            </div>
          </div>

          {result && (
            <div className="bg-slate-950/90 border border-emerald-500/30 rounded-xl p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400">
                    Economic Indicator: {result.economic_tier}
                  </span>
                  <span className="text-xs text-slate-300">
                    Health Score: <strong>{result.financial_health_score}/100</strong>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onSpeak?.(`${result.economic_tier}. ${result.assessment_summary}`)
                  }
                  className="inline-flex items-center gap-1 text-[11px] bg-indigo-500/25 hover:bg-indigo-500/40 text-indigo-200 border border-indigo-500/40 px-2.5 py-1 rounded-full transition"
                >
                  <Volume2 className="w-3 h-3" /> Hear ({language.split(" ")[0]})
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-slate-900 rounded-lg p-2">
                  <span className="text-[10px] text-slate-400 block">Monthly Surplus / Deficit</span>
                  <strong
                    className={
                      result.monthly_surplus_inr >= 0 ? "text-emerald-300" : "text-rose-400"
                    }
                  >
                    ₹{result.monthly_surplus_inr.toLocaleString("en-IN")}
                  </strong>
                </div>
                <div className="bg-slate-900 rounded-lg p-2">
                  <span className="text-[10px] text-slate-400 block">Net Worth (Assets − Liabilities)</span>
                  <strong
                    className={result.net_worth_inr >= 0 ? "text-sky-300" : "text-rose-400"}
                  >
                    ₹{result.net_worth_inr.toLocaleString("en-IN")}
                  </strong>
                </div>
              </div>

              <p className="text-xs text-slate-200 leading-relaxed">{result.assessment_summary}</p>

              <ul className="space-y-1">
                {result.action_recommendations.map((rec, i) => (
                  <li key={i} className="text-xs text-slate-300 flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
