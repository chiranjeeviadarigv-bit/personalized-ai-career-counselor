import { NextRequest, NextResponse } from "next/server";
import {
  buildCareerJobsGuideResponse,
  buildSeniorGuideResponse,
  buildStudentGuideResponse,
} from "../_lib/cohortHandlers";
import {
  normalizeQueryToEnglish,
  resolveTranslateCode,
  translateText,
} from "../_lib/translator";

async function attachBilingualFields(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  payload: Record<string, any>,
  targetLangCode: string
) {
  const englishReply = String(payload.reply_message || "").trim();
  if (!englishReply || targetLangCode === "en") {
    return payload;
  }

  const translatedReply = await translateText(englishReply, targetLangCode);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const out: Record<string, any> = {
    ...payload,
    reply_message: translatedReply,
    english_reply: englishReply,
  };

  if (out.mental_ability && out.mental_ability.cognitive_summary) {
    const cogTr = await translateText(out.mental_ability.cognitive_summary, targetLangCode);
    out.mental_ability = {
      ...out.mental_ability,
      cognitive_summary: `${cogTr} (${out.mental_ability.cognitive_summary})`,
    };
  }

  return out;
}

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const rawMessage = String(formData.get("message") || "");
  const mode = String(formData.get("mode") || "counseling");
  const targetRole = String(formData.get("target_role") || "");
  const ageYearsRaw = String(formData.get("age_years") || "").trim();
  const ageGroup = String(formData.get("age_group") || "");
  const language = String(formData.get("language") || "English");
  const location = String(formData.get("location") || "Visakhapatnam, Andhra Pradesh").trim();
  const healthNotes = String(formData.get("health_notes") || "").trim();
  const societalStatus = String(formData.get("societal_status") || "").trim();

  const targetLangCode = resolveTranslateCode(language);

  if (mode === "translate_step") {
    const translated = await translateText(rawMessage, targetLangCode);
    return NextResponse.json({
      reply_message: translated,
      english_reply: rawMessage,
    });
  }

  const normalizedEnglishMessage = await normalizeQueryToEnglish(rawMessage);

  let uploadedCvSummary = "";
  const uploadedFile = formData.get("file");
  if (uploadedFile && typeof uploadedFile === "object" && "name" in uploadedFile) {
    const fileObj = uploadedFile as File;
    const fName = fileObj.name || "Resume";
    try {
      const rawText = await fileObj.text();
      const printable = rawText.replace(/[^\x20-\x7E\n\r]/g, " ").replace(/\s+/g, " ").trim();
      uploadedCvSummary = ` [Uploaded CV/Resume: ${fName}${
        printable.length > 30 ? ` — Extracted highlights: ${printable.slice(0, 600)}` : ""
      }]`;
    } catch {
      uploadedCvSummary = ` [Uploaded CV/Resume: ${fName}]`;
    }
  }

  const enrichedMessage = `${normalizedEnglishMessage}${uploadedCvSummary}`;
  const ageNum = ageYearsRaw ? parseInt(ageYearsRaw, 10) : NaN;
  const trimmedMsg = normalizedEnglishMessage.trim();
  const isAgeOnlyInput = /^\d{1,3}$/.test(trimmedMsg) && !uploadedCvSummary;

  if (isAgeOnlyInput) {
    const engMsg = `Age ${trimmedMsg} noted for ${location}. Since no CV/resume was attached and no specific interest or goal was shared yet, please tell me what you would like help with—such as your interest, target role, study topic, or attach your CV/resume.`;
    return NextResponse.json(await attachBilingualFields({ reply_message: engMsg }, targetLangCode));
  }

  const lowerMsg = enrichedMessage.toLowerCase();

  if (mode === "interview") {
    const role = targetRole || "Professional Role";
    const engMsg = `Camera Mock Interview for ${role}: Thank you for your response. Maintain steady eye contact with the camera, structure your answer using Situation-Task-Action-Result (STAR), and share one measurable project outcome for your next question.`;
    return NextResponse.json(
      await attachBilingualFields(
        {
          reply_message: engMsg,
          interview_feedback: {
            interviewer_reply: `Good structure for ${role}. Ready for the next question.`,
            communication_score: 86,
            technical_depth_score: 84,
            confidence_tip:
              "Keep your shoulders relaxed, sit centered at eye level, and pause briefly before key metrics.",
          },
        },
        targetLangCode
      )
    );
  }

  const asksStudent =
    (!isNaN(ageNum) && ageNum <= 16) ||
    ageGroup.includes("16") ||
    /\b(ncert|diksha|swayam|study material|syllabus|olympiad|exam prep|school student|textbook)\b/i.test(
      lowerMsg
    );

  const asksSenior =
    (!isNaN(ageNum) && ageNum >= 61) ||
    ageGroup.includes("61") ||
    /\b(devotional|temple|bhajan|meditation|peace|rest|spiritual|senior citizen|old age|pranayama|pension|bank)\b/i.test(
      lowerMsg
    );

  if (asksStudent && !asksSenior) {
    const payload = await buildStudentGuideResponse(
      location,
      language,
      enrichedMessage,
      !isNaN(ageNum) ? ageNum : 14
    );
    return NextResponse.json(await attachBilingualFields(payload, targetLangCode));
  }

  if (asksSenior) {
    const payload = await buildSeniorGuideResponse(
      location,
      language,
      healthNotes,
      enrichedMessage
    );
    return NextResponse.json(await attachBilingualFields(payload, targetLangCode));
  }

  const payload = await buildCareerJobsGuideResponse({
    message: enrichedMessage,
    ageNum,
    location,
    language,
    healthNotes,
    societalStatus,
  });
  return NextResponse.json(await attachBilingualFields(payload, targetLangCode));
}
