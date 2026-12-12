import { NextRequest, NextResponse } from "next/server";
import { resolveTranslateCode, translateText } from "../_lib/translator";

function classifyEconomicTier(
  monthlyIncome: number,
  monthlyLoans: number,
  monthlyObligations: number,
  totalAssets: number,
  totalLiabilities: number,
  residenceStatus: string
) {
  const netWorth = totalAssets - totalLiabilities;
  const monthlySurplus = monthlyIncome - monthlyLoans - monthlyObligations;
  const annualIncome = monthlyIncome * 12;

  let tier = "Middle Class";
  if (annualIncome <= 150000 && totalAssets < 300000) {
    tier = "Below Poverty Line";
  } else if (annualIncome <= 450000) {
    tier = "Low Income Range";
  } else if (annualIncome <= 1500000) {
    tier = "Middle Class";
  } else if (annualIncome <= 3500000 || netWorth >= 15000000) {
    tier = "Sounds Rich";
  } else {
    tier = "Luxurious & Premium Class";
  }

  let score = 68;
  if (monthlySurplus > 0) score += 14;
  else score -= 18;
  if (netWorth > 0) score += 10;
  else score -= 12;
  if ("owned" === residenceStatus.toLowerCase()) score += 5;

  return {
    economic_tier: tier,
    financial_health_score: Math.max(15, Math.min(98, score)),
    net_worth_inr: netWorth,
    monthly_surplus_inr: monthlySurplus,
  };
}

export async function POST(req: NextRequest) {
  let incomeSource = "";
  let monthlyIncome = 0;
  let monthlyLoans = 0;
  let monthlyObligations = 0;
  let residenceStatus = "Rented";
  let totalAssets = 0;
  let totalLiabilities = 0;
  let language = "English";

  try {
    const fd = await req.formData();
    incomeSource = String(fd.get("income_source") || "").trim();
    monthlyIncome = Number(fd.get("monthly_income") ?? 0);
    monthlyLoans = Number(fd.get("monthlyLoans") ?? 0);
    monthlyObligations = Number(fd.get("monthlyObligations") ?? 0);
    residenceStatus = String(fd.get("residence_status") || "Rented").trim();
    totalAssets = Number(fd.get("total_assets") ?? 0);
    totalLiabilities = Number(fd.get("total_liabilities") ?? 0);
    language = String(fd.get("language") || "English").trim();
  } catch {
    // Use defaults
  }

  const metrics = classifyEconomicTier(
    monthlyIncome,
    monthlyLoans,
    monthlyObligations,
    totalAssets,
    totalLiabilities,
    residenceStatus
  );

  const lowLang = language.toLowerCase();
  const summary = lowLang.includes("telugu")
    ? `మీ ఆదాయ వివరాల ఆధారంగా ఆర్థిక స్థితి "${metrics.economic_tier}" గా అంచనా వేయబడింది. నెలవారీ మిగులు/లోటు: ₹${metrics.monthly_surplus_inr.toLocaleString("en-IN")}, నికర ఆస్తులు (Net Worth): ₹${metrics.net_worth_inr.toLocaleString("en-IN")}.`
    : `Based on your income source (${incomeSource || "General"}), monthly inflow of ₹${monthlyIncome.toLocaleString(
        "en-IN"
      )}, loans/EMIs of ₹${monthlyLoans.toLocaleString(
        "en-IN"
      )}, domestic obligations of ₹${monthlyObligations.toLocaleString(
        "en-IN"
      )}, and ${residenceStatus} housing, your economic indicator is classified as "${
        metrics.economic_tier
      }" (Net Worth: ₹${metrics.net_worth_inr.toLocaleString(
        "en-IN"
      )} • Monthly Surplus: ₹${metrics.monthly_surplus_inr.toLocaleString("en-IN")}).`;

  const recommendations = [
    metrics.monthly_surplus_inr >= 0
      ? `Maintain a monthly surplus of ₹${metrics.monthly_surplus_inr.toLocaleString("en-IN")} by allocating 20–30% to emergency savings and diversified investments.`
      : `Your monthly obligations and loans exceed income by ₹${Math.abs(
          metrics.monthly_surplus_inr
        ).toLocaleString("en-IN")}. Prioritize high-interest debt reduction and trim non-essential expenses.`,
    residenceStatus.toLowerCase() === "rented"
      ? "Compare rent vs. long-term housing goals against your monthly surplus and 6-month emergency fund."
      : "With an owned residence, review property maintenance reserves, insurance coverage, and liquid investments.",
    metrics.net_worth_inr >= 0
      ? `Positive net worth of ₹${metrics.net_worth_inr.toLocaleString("en-IN")} — review asset allocation and tax-efficient instruments annually.`
      : "Focus on reducing liabilities relative to total assets to build positive net worth.",
  ];

  const tCode = resolveTranslateCode(language);
  const finalSummary = tCode === "en" ? summary : `${await translateText(summary, tCode)} (${summary})`;

  return NextResponse.json({
    ...metrics,
    assessment_summary: finalSummary,
    action_recommendations: recommendations,
  });
}
