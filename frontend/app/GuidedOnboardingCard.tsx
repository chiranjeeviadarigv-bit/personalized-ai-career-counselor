"use client";
import { useState } from "react";
import {
  Globe,
  MapPin,
  UserCheck,
  Volume2,
  VolumeX,
  Sparkles,
  CheckCircle2,
  ArrowLeft,
  BookOpen,
  Briefcase,
} from "lucide-react";
import { LANGUAGES, LanguageOption, AgeClassification, ENGLISH_INITIAL_GREETING } from "./types";

const AGE_GROUP_CARDS = [
  {
    label: "School Student (≤ 16 yrs)",
    subtitle: "Pocket Reference: NCERT, State Portals & Live Exams",
    sampleAge: 15,
    dropdownValue: "Under 16 (Student)",
  },
  {
    label: "Youth / College (17–30 yrs)",
    subtitle: "Higher Studies, Competitive Exams & Career Launch",
    sampleAge: 20,
    dropdownValue: "17-30 (Student / Youth)",
  },
  {
    label: "Working / Adult (31–60 yrs)",
    subtitle: "Sector-Aware Career, Job Portals, Local Classifieds & Growth",
    sampleAge: 40,
    dropdownValue: "31-60 (Educator / Employed)",
  },
  {
    label: "Senior Citizen (61+ yrs)",
    subtitle: "Spiritual, Entertainment, Rest & Health Care",
    sampleAge: 65,
    dropdownValue: "61+ (Senior Citizen)",
  },
];

const SCHOOL_CLASSES = [
  "Class 6 / 7 (Middle School)",
  "Class 8 (NMMS Scholarship Stage)",
  "Class 9 (Foundation & YUVIKA Stage)",
  "Class 10 (Secondary Board Exam)",
  "Class 11 / 12 (Intermediate / +2)",
];

const COLLEGE_STREAMS = [
  "Intermediate / +2 (MPC / BiPC / CEC / MEC)",
  "B.Tech / B.E. (Engineering & Technology)",
  "B.Sc / B.Com / B.A. (Degree)",
  "Diploma / Polytechnic / ITI",
  "Postgraduate (M.Tech / M.Sc / MBA / MCA)",
];

const BOARDS_LIST = [
  "State Board (SCERT / Regional)",
  "CBSE (NCERT Curriculum)",
  "ICSE / ISC",
  "State University / Autonomous College",
];

const INTEREST_OPTIONS = [
  "Mathematics & Olympiads",
  "Science & Space (ISRO)",
  "Coding, AI & Robotics",
  "Medicine & NEET",
  "Engineering & JEE / GATE",
  "Govt Exams & Scholarships",
  "Arts, Commerce & Civics",
];

const ADULT_OCCUPATION_SECTORS = [
  "Private Teacher / Educator / Faculty",
  "Private Sector Employee (IT / Corporate / Industry)",
  "Government Sector Employee",
  "Entrepreneur / Business Owner",
  "Unorganized Sector / Skilled Trade / Freelancer",
  "Unemployed / Job Seeker / Career Transition",
];

const ADULT_QUALIFICATIONS = [
  "B.Tech / M.Tech / Engineering",
  "B.Ed / M.Sc / M.A. / Ph.D (Academic / Teaching)",
  "MBA / B.Com / Finance & Management",
  "B.Sc / B.A. / General Graduate",
  "Diploma / ITI / Technical Trade",
  "10th / 12th / Vocational Skill",
];

const ADULT_GOALS = [
  "Job Change / Better Salary",
  "Promotion / Leadership Role",
  "Nearby Schools & Colleges Openings",
  "Business Expansion & MSME Grants",
  "Skill Certification & Remote Work",
  "Departmental / Govt Exam Prep",
];

export default function GuidedOnboardingCard({
  onboardingStep,
  selectedLang,
  detectedGeo,
  ageInput,
  classifiedCohort,
  voiceOutputEnabled,
  isSpeaking,
  onToggleVoice,
  onSelectLanguage,
  onConfirmAge,
  onSubmitStudentDetails,
  onSubmitAdultDetails,
  onResetToLanguageStep,
  onReplayAudio,
}: {
  onboardingStep: "language" | "age" | "student_details" | "adult_details" | "complete";
  selectedLang: LanguageOption;
  detectedGeo: { ip: string; locationLabel: string; state: string };
  ageInput: string;
  classifiedCohort: AgeClassification | null;
  voiceOutputEnabled: boolean;
  isSpeaking: boolean;
  onToggleVoice: () => void;
  onSelectLanguage: (lang: LanguageOption) => void;
  onConfirmAge: (ageNumber: number, selectedGroupLabel?: string) => void;
  onSubmitStudentDetails?: (details: {
    studentClass: string;
    board: string;
    interests: string[];
    customGoal: string;
  }) => void;
  onSubmitAdultDetails?: (details: {
    occupationSector: string;
    qualification: string;
    specificRoleOrInterest: string;
    goals: string[];
  }) => void;
  onResetToLanguageStep: () => void;
  onReplayAudio: () => void;
}) {
  const [localAge, setLocalAge] = useState(ageInput);
  const [ageError, setAgeError] = useState("");

  const isUnder16 = (parseInt(ageInput || localAge || "15", 10) || 15) <= 16;
  const [studentClass, setStudentClass] = useState(
    isUnder16 ? SCHOOL_CLASSES[2] : COLLEGE_STREAMS[1]
  );
  const [board, setBoard] = useState(BOARDS_LIST[0]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([
    "Science & Space (ISRO)",
    "Coding, AI & Robotics",
  ]);
  const [customGoal, setCustomGoal] = useState("");

  // Adult (31-60) state
  const [occupationSector, setOccupationSector] = useState(ADULT_OCCUPATION_SECTORS[0]);
  const [qualification, setQualification] = useState(ADULT_QUALIFICATIONS[0]);
  const [specificRoleOrInterest, setSpecificRoleOrInterest] = useState("");
  const [selectedAdultGoals, setSelectedAdultGoals] = useState<string[]>([
    "Job Change / Better Salary",
  ]);

  const handleAgeSubmit = () => {
    const parsed = parseInt(localAge.trim(), 10);
    if (isNaN(parsed) || parsed < 4 || parsed > 115) {
      setAgeError("Please enter a valid age between 4 and 115, or click an age group button.");
      return;
    }
    setAgeError("");
    setStudentClass(parsed <= 16 ? SCHOOL_CLASSES[2] : COLLEGE_STREAMS[1]);
    onConfirmAge(parsed);
  };

  const handleAgeGroupClick = (sampleAge: number, label: string) => {
    setAgeError("");
    setLocalAge(String(sampleAge));
    setStudentClass(sampleAge <= 16 ? SCHOOL_CLASSES[2] : COLLEGE_STREAMS[1]);
    onConfirmAge(sampleAge, label);
  };

  const toggleInterest = (item: string) => {
    setSelectedInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const toggleAdultGoal = (item: string) => {
    setSelectedAdultGoals((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleStudentFormSubmit = () => {
    onSubmitStudentDetails?.({
      studentClass,
      board,
      interests: selectedInterests.length > 0 ? selectedInterests : ["Mathematics & Olympiads"],
      customGoal: customGoal.trim(),
    });
  };

  const handleAdultFormSubmit = () => {
    onSubmitAdultDetails?.({
      occupationSector,
      qualification,
      specificRoleOrInterest: specificRoleOrInterest.trim(),
      goals: selectedAdultGoals.length > 0 ? selectedAdultGoals : ["Job Change / Better Salary"],
    });
  };

  return (
    <div className="w-full mb-4 bg-linear-to-r from-indigo-950/95 via-slate-900 to-slate-900 border border-indigo-500/50 rounded-2xl p-4 shadow-xl">
      {/* Top Status Strip: IP/Geo + Default-ON Voice Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-3 border-b border-slate-800 text-xs">
        <div className="flex items-center gap-2 text-emerald-300">
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span>
            Region: <strong>{detectedGeo.locationLabel}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReplayAudio}
            className="inline-flex items-center gap-1.5 text-[11px] bg-indigo-500/25 hover:bg-indigo-500/35 text-indigo-200 border border-indigo-500/40 px-2.5 py-1 rounded-full transition"
          >
            <Volume2 className={"w-3 h-3 " + (isSpeaking ? "animate-bounce text-emerald-300" : "")} />
            <span>{isSpeaking ? "Speaking..." : "Hear Guidance"}</span>
          </button>

          <button
            type="button"
            onClick={onToggleVoice}
            className={
              "inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full border transition " +
              (voiceOutputEnabled
                ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                : "bg-slate-800 text-slate-400 border-slate-700")
            }
          >
            {voiceOutputEnabled ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
            <span>{voiceOutputEnabled ? "Voice: ON" : "Voice: OFF"}</span>
          </button>
        </div>
      </div>

      {/* STAGE 1: Standard English Welcome + Language Selection */}
      {onboardingStep === "language" && (
        <div>
          <div className="mb-3 bg-slate-950/80 border border-indigo-500/30 rounded-xl p-3">
            <p className="text-xs font-semibold text-indigo-300 mb-1">
              Welcome (Standard English)
            </p>
            <p className="text-xs text-slate-200 leading-relaxed">
              {ENGLISH_INITIAL_GREETING}
            </p>
          </div>

          <div className="flex items-center gap-1.5 text-xs font-semibold text-white mb-2">
            <Globe className="w-4 h-4 text-indigo-400" />
            <span>Step 1 of 3: Select Your Preferred Language to Proceed</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => onSelectLanguage(lang)}
                className="text-xs px-3.5 py-2 rounded-xl border bg-slate-950/95 text-slate-100 border-slate-700 hover:border-indigo-400 hover:bg-indigo-600/25 transition font-medium shadow-sm"
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* STAGE 2: Enter Age or Select Age Group */}
      {onboardingStep === "age" && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
              <UserCheck className="w-4 h-4" />
              <span>
                Step 2 of 3: Enter Age or Select Age Group ({selectedLang.shortName})
              </span>
            </div>
            <button
              type="button"
              onClick={onResetToLanguageStep}
              className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-indigo-300 transition"
            >
              <ArrowLeft className="w-3 h-3" /> Change Language
            </button>
          </div>

          <p className="text-xs text-slate-300 mb-3">{selectedLang.askAgePrompt}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
            {AGE_GROUP_CARDS.map((grp) => (
              <button
                key={grp.dropdownValue}
                type="button"
                onClick={() => handleAgeGroupClick(grp.sampleAge, grp.label)}
                className="text-left p-2.5 rounded-xl bg-slate-950/90 hover:bg-indigo-950/60 border border-slate-700 hover:border-amber-400 transition"
              >
                <div className="text-xs font-semibold text-white">{grp.label}</div>
                <div className="text-[11px] text-slate-400">{grp.subtitle}</div>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
            <input
              type="number"
              min={4}
              max={115}
              value={localAge}
              onChange={(e) => setLocalAge(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAgeSubmit()}
              placeholder="Or enter exact age (e.g., 15, 20, 40, 65)"
              className="flex-1 min-w-[200px] bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
            />
            <button
              type="button"
              onClick={handleAgeSubmit}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs px-4 py-2 rounded-xl flex items-center gap-1 transition"
            >
              <Sparkles className="w-3.5 h-3.5" /> Proceed
            </button>
          </div>
          {ageError && <p className="text-[11px] text-rose-400 mt-1.5">{ageError}</p>}
        </div>
      )}

      {/* STAGE 3A: Student Educational Inputs Enquiry (Ages <= 30) */}
      {onboardingStep === "student_details" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
              <BookOpen className="w-4 h-4" />
              <span>
                Step 3 of 3: Tell Me About Your Education &amp; Interests (Age {ageInput || localAge})
              </span>
            </div>
            <button
              type="button"
              onClick={onResetToLanguageStep}
              className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-indigo-300 transition"
            >
              <ArrowLeft className="w-3 h-3" /> Change Age / Language
            </button>
          </div>

          <p className="text-xs text-slate-300">
            Please select your current class/course, board, and favorite subjects so I can fetch matching NCERT/State reference portals, competitive exam notifications, and study resources.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                1. Current Class / Course
              </label>
              <select
                value={studentClass}
                onChange={(e) => setStudentClass(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              >
                {(isUnder16 ? SCHOOL_CLASSES : COLLEGE_STREAMS).map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                2. Education Board / University
              </label>
              <select
                value={board}
                onChange={(e) => setBoard(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              >
                {BOARDS_LIST.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
              3. Select Your Subjects &amp; Interests (Tap one or more)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {INTEREST_OPTIONS.map((item) => {
                const active = selectedInterests.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleInterest(item)}
                    className={
                      "text-[11px] px-2.5 py-1 rounded-lg border transition " +
                      (active
                        ? "bg-amber-500/20 text-amber-200 border-amber-400 font-semibold"
                        : "bg-slate-950 text-slate-300 border-slate-700 hover:border-slate-500")
                    }
                  >
                    {active ? "✓ " : "+ "}
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
            <input
              type="text"
              value={customGoal}
              onChange={(e) => setCustomGoal(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleStudentFormSubmit()}
              placeholder="Optional: specific exam, subject, or goal (e.g., NMMS, Olympiads, Coding, GATE)"
              className="flex-1 min-w-[200px] bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
            />
            <button
              type="button"
              onClick={handleStudentFormSubmit}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs px-4 py-2 rounded-xl flex items-center gap-1 transition"
            >
              <Sparkles className="w-3.5 h-3.5" /> Get Pocket Reference &amp; Exams
            </button>
          </div>
        </div>
      )}

      {/* STAGE 3B: Adult (Ages 31–60) Occupation, Qualification & Interest Enquiry */}
      {onboardingStep === "adult_details" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
              <Briefcase className="w-4 h-4" />
              <span>
                Step 3 of 3: Tell Me About Your Occupation, Qualification &amp; Interest (Age{" "}
                {ageInput || localAge})
              </span>
            </div>
            <button
              type="button"
              onClick={onResetToLanguageStep}
              className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-indigo-300 transition"
            >
              <ArrowLeft className="w-3 h-3" /> Change Age / Language
            </button>
          </div>

          <p className="text-xs text-slate-300">
            Do not assume one-size-fits-all advice—share your current sector, qualification, and role or interest so I can search live portals (LinkedIn, Naukri, Glassdoor, FacultyPlus, FacultyTick, Indeed) and local opportunities tailored to you.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                1. Current Occupation / Sector
              </label>
              <select
                value={occupationSector}
                onChange={(e) => setOccupationSector(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              >
                {ADULT_OCCUPATION_SECTORS.map((sec) => (
                  <option key={sec} value={sec}>
                    {sec}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                2. Highest Qualification / Domain
              </label>
              <select
                value={qualification}
                onChange={(e) => setQualification(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              >
                {ADULT_QUALIFICATIONS.map((q) => (
                  <option key={q} value={q}>
                    {q}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
              3. What Are You Looking For? (Select one or more)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {ADULT_GOALS.map((g) => {
                const active = selectedAdultGoals.includes(g);
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => toggleAdultGoal(g)}
                    className={
                      "text-[11px] px-2.5 py-1 rounded-lg border transition " +
                      (active
                        ? "bg-amber-500/20 text-amber-200 border-amber-400 font-semibold"
                        : "bg-slate-950 text-slate-300 border-slate-700 hover:border-slate-500")
                    }
                  >
                    {active ? "✓ " : "+ "}
                    {g}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
            <input
              type="text"
              value={specificRoleOrInterest}
              onChange={(e) => setSpecificRoleOrInterest(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAdultFormSubmit()}
              placeholder="Enter specific subject, skill, role, or business interest (e.g., Electronics Professor, Python Developer, Retail Shop)"
              className="flex-1 min-w-[200px] bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
            />
            <button
              type="button"
              onClick={handleAdultFormSubmit}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs px-4 py-2 rounded-xl flex items-center gap-1 transition"
            >
              <Sparkles className="w-3.5 h-3.5" /> Analyze &amp; Fetch Live Opportunities
            </button>
          </div>
        </div>
      )}

      {/* STAGE 4: Active Session Summary Bar with Quick Reset */}
      {onboardingStep === "complete" && classifiedCohort && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 rounded-xl px-3 py-2 text-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              <strong>{selectedLang.shortName}</strong> • Age <strong>{ageInput}</strong> •{" "}
              {classifiedCohort.categoryLabel}
            </span>
          </div>
          <button
            type="button"
            onClick={onResetToLanguageStep}
            className="text-[11px] text-indigo-300 hover:underline shrink-0"
          >
            Update Language / Age
          </button>
        </div>
      )}
    </div>
  );
}
