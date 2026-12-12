import { parseRssUrl, resolveStateEduPortal } from "./liveFetchers";

const CITY_COORDS: Record<string, { lat: number; lng: number }> = {
  visakhapatnam: { lat: 17.6868, lng: 83.2185 },
  vizag: { lat: 17.6868, lng: 83.2185 },
  vijayawada: { lat: 16.5062, lng: 80.648 },
  hyderabad: { lat: 17.385, lng: 78.4867 },
  bengaluru: { lat: 12.9716, lng: 77.5946 },
  bangalore: { lat: 12.9716, lng: 77.5946 },
  chennai: { lat: 13.0827, lng: 80.2707 },
  mumbai: { lat: 19.076, lng: 72.8777 },
  delhi: { lat: 28.6139, lng: 77.209 },
  pune: { lat: 18.5204, lng: 73.8567 },
  kolkata: { lat: 22.5726, lng: 88.3639 },
};

export function getCityCoords(loc: string) {
  const key = loc.split(",")[0].trim().toLowerCase();
  return CITY_COORDS[key] || { lat: 17.6868, lng: 83.2185 };
}

export function extractRoleKeywords(message: string, ageCohort: string): string {
  const cleaned = message
    .replace(/i am \d+ years old.*?\./gi, "")
    .replace(/suggest career advancement.*?for me\.?/gi, "")
    .replace(/suggest top career paths.*?for me\.?/gi, "")
    .replace(/find|search|show|looking for|jobs|job|openings|vacancies|in|at|near/gi, " ")
    .replace(/[^a-zA-Z0-9+#.\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (cleaned.length >= 3 && cleaned.length <= 45) return cleaned;
  return ageCohort === "professional_31_60"
    ? "Senior Educator & Technical Lead"
    : "Software & Operations Specialist";
}

export async function buildStudentGuideResponse(
  location: string,
  language: string,
  userMessage: string = "",
  ageNum: number = 14
) {
  const statePortal = resolveStateEduPortal(location);
  const cityOnly = location.split(",")[0].trim() || "India";
  const lowerMsg = userMessage.toLowerCase();

  // Detect student's class/grade from message or estimate from age
  let detectedClass =
    ageNum <= 11
      ? "Classes 5–6 (Upper Primary)"
      : ageNum === 12
      ? "Class 7"
      : ageNum === 13
      ? "Class 8"
      : ageNum === 14
      ? "Class 9"
      : "Class 10 (Secondary Board)";

  const classMatch = lowerMsg.match(/class\s*(6|7|8|9|10|11|12)|(\d+)(?:th|st|nd|rd)\s*(?:class|grade|std)/i);
  if (classMatch) {
    const num = classMatch[1] || classMatch[2];
    detectedClass = `Class ${num}`;
  }

  // Detect student interests from prompt
  const interestCatalog: Array<{ keywords: string[]; label: string; portalTitle: string; portalUrl: string; desc: string }> = [
    {
      keywords: ["math", "maths", "mathematics", "olympiad", "puzzle", "imo"],
      label: "Mathematics & Olympiads",
      portalTitle: "HBCSE Mathematical Olympiad & NCERT Exemplar Math",
      portalUrl: "https://olympiads.hbcse.tifr.res.in",
      desc: "Official Indian National Mathematical Olympiad (IOQM/RMO) past papers, problem sets, and NCERT Exemplar solutions.",
    },
    {
      keywords: ["science", "physics", "chemistry", "biology", "stem", "space", "isro"],
      label: "Science, Space & STEM",
      portalTitle: "ISRO Jigyasa / YUVIKA & Vigyan Prasar STEM Portal",
      portalUrl: "https://jigyasa.iirs.gov.in",
      desc: "ISRO Young Scientist Programme (YUVIKA) resources, interactive science labs, and NCERT Science Exemplar modules.",
    },
    {
      keywords: ["coding", "computer", "ai", "robot", "programming", "python", "tech"],
      label: "Coding, Robotics & AI",
      portalTitle: "Atal Tinkering Labs (AIM) & CBSE AI/Coding Skills Portal",
      portalUrl: "https://aim.gov.in",
      desc: "Free school coding, robotics, electronics tinkering, and artificial intelligence modules for young innovators.",
    },
    {
      keywords: ["doctor", "medical", "neet", "bio", "health"],
      label: "Medicine & NEET Foundation",
      portalTitle: "NCERT Biology & NTA Abhyas Foundation Portal",
      portalUrl: "https://ncert.nic.in/textbook.php",
      desc: "Class 9–12 NCERT Biology & Chemistry core textbooks and National Testing Agency (NTA) practice modules.",
    },
    {
      keywords: ["engineer", "jee", "iit", "physics"],
      label: "Engineering & JEE Foundation",
      portalTitle: "SWAYAM / NPTEL School Bridge & IIT Pal Lectures",
      portalUrl: "https://swayam.gov.in",
      desc: "Video lectures by IIT professors simplifying Class 9–12 Physics, Chemistry, and Mathematics concepts.",
    },
    {
      keywords: ["arts", "history", "civics", "upsc", "ias", "general knowledge", "gk", "social"],
      label: "Humanities, Civics & Civil Services Foundation",
      portalTitle: "NCERT Social Science & National Digital Library of India (NDLI)",
      portalUrl: "https://ndl.iitkgp.ac.in",
      desc: "Free digital books, historical archives, constitution primers, and quiz repositories from IIT Kharagpur NDLI.",
    },
  ];

  const matchedInterests = interestCatalog.filter((item) =>
    item.keywords.some((kw) => lowerMsg.includes(kw))
  );

  // Fetch live regional competitive exam & scholarship notifications via Google News RSS
  const liveExamNews = await parseRssUrl(
    `https://news.google.com/rss/search?q=${encodeURIComponent(
      `${location} NMMS OR Olympiad OR scholarship OR polytechnic OR entrance exam notification school students`
    )}&hl=en-IN&gl=IN&ceid=IN:en`,
    `${cityOnly} Exam & Scholarship Desk`,
    4
  );

  const liveExamNotifications = [
    {
      exam_name: statePortal.exam,
      conducting_body: statePortal.boardName,
      qualification_eligibility: statePortal.qualification,
      notification_status: `Active Regional Portal • Check Latest Schedule (${cityOnly})`,
      url: statePortal.url,
    },
    {
      exam_name: "National Means-cum-Merit Scholarship (NMMS)",
      conducting_body: "Ministry of Education & State SCERT",
      qualification_eligibility: "Class 8 students (min. 55% in Class 7; family income < ₹3.5 Lakh/yr)",
      notification_status: "Annual State-Level Selection • ₹12,000/yr Scholarship (Classes 9–12)",
      url: "https://scholarships.gov.in",
    },
    {
      exam_name: "ISRO YUVIKA (Young Scientist Programme)",
      conducting_body: "Indian Space Research Organisation (ISRO)",
      qualification_eligibility: "Students studying in Class 9 across India",
      notification_status: "National Residential Space Science Camp • Check Portal",
      url: "https://jigyasa.iirs.gov.in/yuvika",
    },
    {
      exam_name: "SOF National Science, Math & Cyber Olympiads (NSO / IMO / NCO)",
      conducting_body: "Science Olympiad Foundation & HBCSE",
      qualification_eligibility: "Students from Classes 1 to 12 (School or Individual Registration)",
      notification_status: "2026–27 Academic Cycle Open",
      url: "https://sofworld.org",
    },
    ...liveExamNews.map((item) => ({
      exam_name: item.headline,
      conducting_body: item.source,
      qualification_eligibility: "School Students (Classes 6–10) • See Official Notice",
      notification_status: `Live Update (${item.published_at})`,
      url: item.url,
    })),
  ];

  const resources = [
    {
      portal_name: "NCERT Official Textbook Portal (e-Books)",
      course_title: `NCERT Digital Textbooks, Solutions & Exemplar (${detectedClass})`,
      subject_area: "National Reference • Math, Science, Social Studies, English & Hindi",
      description: "Download official chapter-wise NCERT PDF textbooks, audio books, and Exemplar practice problems free.",
      url: "https://ncert.nic.in/textbook.php",
    },
    {
      portal_name: statePortal.name,
      course_title: `${statePortal.boardName} — State Textbooks, Model Papers & Blueprints`,
      subject_area: `State Board Reference (${location})`,
      description: `Official state-level textbooks, bilingual study guides, and board exam schedules for ${location}.`,
      url: statePortal.url,
    },
    {
      portal_name: "DIKSHA (One Nation, One Digital Platform)",
      course_title: "Interactive Video Lessons, QR-Code Chapters & Practice Quizzes",
      subject_area: "NCERT & State Board Syllabus Aligned",
      description: "Free interactive lessons and self-assessment tests in English, Telugu, Hindi, Tamil & regional languages.",
      url: "https://diksha.gov.in",
    },
    {
      portal_name: "SWAYAM & National Digital Library (NDLI)",
      course_title: "School Bridge Courses, Foundation STEM & Reference Library",
      subject_area: "Open-Standard Reference & Skill Building",
      description: "Free Government of India open courses and millions of student reference books.",
      url: "https://swayam.gov.in",
    },
    ...matchedInterests.map((m) => ({
      portal_name: `Interest Track • ${m.label}`,
      course_title: m.portalTitle,
      subject_area: m.label,
      description: m.desc,
      url: m.portalUrl,
    })),
  ];

  const enquiryQuestions = [
    "Which class/grade are you currently studying in (e.g., Class 8, Class 9, or Class 10)?",
    `Which education board do you follow (${statePortal.boardName}, CBSE, or ICSE)?`,
    "Which subjects or activities excite you most (Mathematics, Science/Space, Coding/AI, Medicine, or Arts/Civics)?",
  ];

  const hasSpecificInterests = matchedInterests.length > 0;
  const replyText = hasSpecificInterests
    ? `Here is your personalized Student Pocket Reference Guide for ${detectedClass} in ${location} (${language}), tailored to ${matchedInterests.map((m) => m.label).join(", ")}—with direct NCERT portals, ${statePortal.name}, and running competitive exam notifications.`
    : `Welcome! Before we narrow down your study roadmap, tell me your current class/grade, board (${statePortal.boardName} or CBSE), and favorite subjects—or tap an interest pill below! Meanwhile, here is your Student Pocket Reference Guide for ${location} with live NCERT portals, State Board resources, and competitive exam notifications.`;

  return {
    reply_message: replyText,
    student_plan: {
      student_class_or_stage: detectedClass,
      board_name: statePortal.boardName,
      interests_matched: matchedInterests.map((m) => m.label),
      enquiry_questions: enquiryQuestions,
      competitive_exams: [
        statePortal.exam,
        "National Means-cum-Merit Scholarship (NMMS - Class 8)",
        "ISRO YUVIKA Young Scientist Programme (Class 9)",
        "HBCSE / SOF Science & Math Olympiads (Classes 6–10)",
      ],
      live_exam_notifications: liveExamNotifications,
      future_guidelines: [
        "Master NCERT & State Board core chapters first before solving competitive mock papers.",
        "Use DIKSHA QR-coded video lessons for visual clarity on tricky Science & Math concepts.",
        "Explore 1 interest track (Coding, Olympiads, Space, or Civics) weekly to discover your ideal Class 11–12 stream.",
      ],
    },
    edtech_resources: resources,
  };
}

export async function buildSeniorGuideResponse(
  location: string,
  language: string,
  healthNotes: string,
  userMessage: string = ""
) {
  const cityOnly = location.split(",")[0].trim() || "India";
  const lowerMsg = (userMessage || "").toLowerCase();

  const liveLocalHappenings = await parseRssUrl(
    `https://news.google.com/rss/search?q=${encodeURIComponent(
      `${location} senior citizen pension OR health camp OR festival`
    )}&hl=en-IN&gl=IN&ceid=IN:en`,
    `${cityOnly} Senior Updates`,
    2
  );

  const seniorPillars = [
    {
      category: "Govt of India Pension Schemes (NSAP / MyScheme)",
      title: `National Social Assistance Programme (NSAP) & Pension Info (${cityOnly})`,
      details: `Check Indira Gandhi National Old Age Pension Scheme (IGNOAPS) and state senior pension eligibility & regional disbursement rules via official Government of India portals.`,
      action_link: "https://nsap.nic.in",
      portal_label: "nsap.nic.in (Govt of India)",
    },
    {
      category: "Banking & Senior Savings (RBI / India.gov.in)",
      title: "Senior Citizen Savings Scheme (SCSS), Bank Facilities & RBI Grievance Desk",
      details: "Official Government of India & Reserve Bank of India guidance on senior citizen bank interest benefits, doorstep banking, and banking ombudsman services.",
      action_link: "https://www.rbi.org.in",
      portal_label: "rbi.org.in (Reserve Bank of India)",
    },
    {
      category: "Government of India Schemes & Services",
      title: "National Portal of India & myScheme Senior Citizen Benefits",
      details: `Discover central and ${location} senior citizen schemes, travel/concession rules, and social justice portals (${healthNotes ? `noting health context: ${healthNotes}` : "all senior categories"}).`,
      action_link: "https://www.myscheme.gov.in",
      portal_label: "myscheme.gov.in (Govt of India)",
    },
    {
      category: "Health & Ayushman Bharat (Govt of India)",
      title: "Ayushman Bharat / National Health Portal & Nearby Clinics",
      details: `Official Government of India health coverage and wellness guidance, plus nearby clinics in ${cityOnly}.`,
      action_link: "https://nhp.gov.in",
      portal_label: "nhp.gov.in (National Health Portal)",
    },
    {
      category: "Devotional, Peace & Waves OTT",
      title: "Waves OTT & Prasar Bharati Spiritual / Cultural Streams",
      details: "Calm devotional programs, classical music, and cultural broadcasts on official Prasar Bharati Waves OTT.",
      action_link: "https://wavespb.com",
      portal_label: "wavespb.com (Prasar Bharati)",
    },
    ...liveLocalHappenings.map((ev) => ({
      category: `Regional Update • ${cityOnly}`,
      title: ev.headline,
      details: `${ev.summary} (${ev.published_at})`,
      action_link: ev.url,
      portal_label: ev.source,
    })),
  ];

  const focusNote = lowerMsg.includes("pension")
    ? "Pension & Government Schemes"
    : lowerMsg.includes("bank")
    ? "Banking & Senior Savings"
    : lowerMsg.includes("health")
    ? "Health & Medical Support"
    : "Pension, Banking, Government Schemes & Daily Care";

  return {
    reply_message: `Namaste! What kind of assistance would you like to be offered? I have gathered official Government of India portals and senior citizen resources for ${focusNote} in ${location} (${language}). Select any assistance option below or ask a specific question.`,
    senior_plan: seniorPillars,
  };
}

export async function buildCareerJobsGuideResponse(params: {
  message: string;
  ageNum: number;
  location: string;
  language: string;
  healthNotes: string;
  societalStatus: string;
}) {
  const { message, ageNum, location, language, healthNotes, societalStatus } = params;
  const lowerMsg = message.toLowerCase();
  const cityOnly = location.split(",")[0].trim() || "Visakhapatnam";
  const stateOnly = location.split(",")[1]?.trim() || "India";

  // Extract structured fields if present from Step 3 form or free-text prompt
  const sectorMatch = message.match(/Occupation\/Sector:\s*([^.]+)\./i);
  const qualMatch = message.match(/Qualification:\s*([^.]+)\./i);
  const roleMatch = message.match(/Specific role\/subject\/interest:\s*([^.]+)\./i);
  const goalMatch = message.match(/Goals:\s*([^.]+)\./i);

  const sectorRaw = (sectorMatch?.[1] || message).toLowerCase();
  const qualification = (qualMatch?.[1] || "").trim();
  const specificRole = (roleMatch?.[1] || "").trim();
  const goals = (goalMatch?.[1] || "").trim();

  // Classify visitor sector with practical human sense
  const isPrivateTeacher =
    /teacher|faculty|professor|lecturer|educator|school|college|principal|hod/i.test(sectorRaw) ||
    /teacher|faculty|professor|lecturer/i.test(specificRole);
  const isGovtEmployee = /government|govt|psu|civil servant|public sector/i.test(sectorRaw);
  const isEntrepreneur = /entrepreneur|business|startup|founder|shop|msme|self-employed/i.test(sectorRaw);
  const isUnorganized = /unorganized|trade|freelancer|artisan|driver|technician|daily wage|worker/i.test(sectorRaw);
  const isUnemployed = /unemployed|job seeker|transition|fresher|break/i.test(sectorRaw);

  const effectiveRole =
    specificRole ||
    (isPrivateTeacher
      ? `${qualification || "Subject"} Teacher & Faculty`
      : isGovtEmployee
      ? `${qualification || "Departmental"} Officer / Senior Specialist`
      : isEntrepreneur
      ? `${qualification || "MSME"} Business Founder`
      : isUnorganized
      ? `${qualification || "Skilled"} Trade & Service Specialist`
      : extractRoleKeywords(message, !isNaN(ageNum) && ageNum >= 31 ? "professional_31_60" : "youth_17_30"));

  const encodedRole = encodeURIComponent(effectiveRole);
  const encodedCity = encodeURIComponent(cityOnly);
  const slugRole = encodeURIComponent(effectiveRole.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
  const slugCity = encodeURIComponent(cityOnly.toLowerCase().replace(/[^a-z0-9]+/g, "-"));

  // Fetch live sector-specific regional opportunities / classifieds via Google News RSS
  const rssQuery = isPrivateTeacher
    ? `${cityOnly} ${stateOnly} school teacher OR college faculty OR assistant professor recruitment`
    : isGovtEmployee
    ? `${stateOnly} OR India government departmental promotion OR deputation OR PSC notification`
    : isEntrepreneur
    ? `${stateOnly} OR India MSME grant OR startup scheme OR business tender ${cityOnly}`
    : isUnorganized
    ? `${cityOnly} ${stateOnly} skill india OR PM Vishwakarma OR local technician jobs`
    : `${effectiveRole} jobs recruitment ${cityOnly} ${stateOnly}`;

  const liveRegionalHits = await parseRssUrl(
    `https://news.google.com/rss/search?q=${encodeURIComponent(rssQuery)}&hl=en-IN&gl=IN&ceid=IN:en`,
    `${cityOnly} Live Classifieds & Notices`,
    3
  );

  const hasLiveMatches = liveRegionalHits.length > 0;
  const coords = getCityCoords(location);

  // Build sector-tailored portal links & practical guidance
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let liveJobs: any[] = [];
  let replyMessage = "";
  let recommendedCareers = [];

  if (isPrivateTeacher) {
    liveJobs = [
      {
        portal_name: "FacultyPlus (Academic & College Classifieds)",
        role_title: `${effectiveRole} — Latest College & University Faculty Openings`,
        relevancy_score: 97,
        match_reason: `Dedicated Indian academic job portal for Assistant Professor, Associate Professor, HOD, and Principal roles near ${location}.`,
        salary_or_insight: "AICTE / UGC Scale & Private Institution Openings",
        url: `https://www.facultyplus.com/?s=${encodedRole}`,
      },
      {
        portal_name: "FacultyTick (Teaching & School/College Jobs)",
        role_title: `School & College Teaching Classifieds in ${cityOnly} & ${stateOnly}`,
        relevancy_score: 96,
        match_reason: `Verified CBSE/State school PGT/TGT and engineering/degree college faculty notifications in ${stateOnly}.`,
        salary_or_insight: "Direct Principal / HR Walk-In & Email Applications",
        url: `https://www.facultytick.com/?s=${encodedRole}`,
      },
      {
        portal_name: "Indeed India (Schools & Colleges)",
        role_title: `${effectiveRole} Openings in Nearby Schools & Colleges (${cityOnly})`,
        relevancy_score: 94,
        match_reason: `Hyperlocal school, junior college, and degree college vacancies in ${cityOnly}.`,
        salary_or_insight: "₹3.6 LPA – ₹12.0 LPA • Quick Apply & School Reviews",
        url: `https://in.indeed.com/jobs?q=${encodedRole}&l=${encodedCity}`,
      },
      {
        portal_name: "LinkedIn Academic Network",
        role_title: `${effectiveRole} & Academic Leadership Roles in ${cityOnly}`,
        relevancy_score: 92,
        match_reason: `Connect directly with Principals, Deans, and Academic Directors in ${location}.`,
        salary_or_insight: "Institution Network & Direct Recruiter Outreach",
        url: `https://www.linkedin.com/jobs/search/?keywords=${encodedRole}&location=${encodedCity}`,
      },
      {
        portal_name: "Naukri Education & Teaching",
        role_title: `Private School, EdTech & College Faculty Jobs in ${cityOnly}`,
        relevancy_score: 90,
        match_reason: `Active educational institution listings matching ${qualification || "your teaching profile"}.`,
        salary_or_insight: "Verified Institutional Recruiters",
        url: `https://www.naukri.com/${slugRole}-jobs-in-${slugCity}`,
      },
      ...liveRegionalHits.map((h) => ({
        portal_name: `Live Regional Notice • ${h.source}`,
        role_title: h.headline,
        relevancy_score: 89,
        match_reason: h.summary,
        salary_or_insight: `Published ${h.published_at}`,
        url: h.url,
      })),
    ];

    replyMessage = hasLiveMatches
      ? `Based on your background as a Private Teacher / Faculty (${qualification || "Educator"}) in ${location}, I have gathered live regional academic notices along with dedicated teaching portals (FacultyPlus, FacultyTick, Indeed, LinkedIn, and Naukri) in ${language} to support your job change or promotion.`
      : `I checked live regional school and college recruitment feeds for "${effectiveRole}" in ${cityOnly}. Exact local newspaper notices are currently quiet today, so I have prepared direct search links on FacultyPlus, FacultyTick, Indeed, LinkedIn, and Naukri for nearby schools and colleges in ${location} (${language}).`;

    recommendedCareers = [
      {
        title: `Senior ${effectiveRole} / Academic Coordinator / HOD`,
        match_score: 95,
        avg_salary_inr: "₹4.8 LPA – ₹14.5 LPA (Institution & Cadre Dependent)",
        city_name: location,
        latitude: coords.lat,
        longitude: coords.lng,
        work_mode_and_fit: healthNotes
          ? `Adapted for: ${healthNotes} • Day-Shift Academic Schedule`
          : "On-Campus Day Shift / Autonomous College & Reputed School Track",
        societal_support_schemes: [
          "UGC-NET / SET / Ph.D. Career Advancement Scheme (CAS)",
          "NPTEL / SWAYAM Faculty Development Programs (FDP)",
          "AICTE ATAL Academy Leadership & Research Grants",
        ],
        entrance_exams: ["UGC-NET / CSIR-NET / State SET", "CTET / State TET (For School PGT/TGT)"],
        key_skills: [effectiveRole, "Outcome-Based Education (OBE) & NAAC/NBA", "AI-Assisted Teaching", "Academic Leadership"],
        next_steps: [
          `Check daily faculty classifieds on FacultyPlus, FacultyTick, and Indeed for ${cityOnly} schools/colleges above.`,
          "Highlight NAAC/NBA accreditation work, student pass percentages, or publications on your 2-page academic CV.",
          "Shortlist 5 reputed autonomous colleges or CBSE schools in your locality for direct Principal/HR outreach.",
        ],
      },
    ];
  } else if (isGovtEmployee) {
    liveJobs = [
      {
        portal_name: "National Career Service (NCS) & Govt Deputation",
        role_title: `Central & ${stateOnly} Deputation / Departmental Openings`,
        relevancy_score: 94,
        match_reason: `Official Government of India portal for lateral/deputation vacancies and departmental circulars.`,
        salary_or_insight: "7th CPC Pay Matrix & Deputation Allowance",
        url: "https://www.ncs.gov.in",
      },
      {
        portal_name: "iGOT Karmayogi Bharat (Civil Services Upskilling)",
        role_title: "Departmental Leadership, Finance & Digital Governance Courses",
        relevancy_score: 93,
        match_reason: `Official Government of India training portal supporting ACR/APAR appraisal and departmental promotions.`,
        salary_or_insight: "Certified Govt Competency Modules",
        url: "https://igotkarmayogi.gov.in",
      },
      {
        portal_name: "UPSC / State PSC Departmental & Lateral Notices",
        role_title: `Departmental Exams & Lateral Entry Notifications (${stateOnly})`,
        relevancy_score: 90,
        match_reason: `Track promotion-linked departmental tests and inter-departmental transfers.`,
        salary_or_insight: "Cadre Promotion & Gazetted Officer Track",
        url: "https://upsc.gov.in",
      },
      ...liveRegionalHits.map((h) => ({
        portal_name: `Live Govt Circular • ${h.source}`,
        role_title: h.headline,
        relevancy_score: 88,
        match_reason: h.summary,
        salary_or_insight: `Published ${h.published_at}`,
        url: h.url,
      })),
    ];

    replyMessage = `As a Government Sector Employee (${qualification || "Public Service"}) in ${location}, external private job boards are secondary to your service progression. Here is a practical roadmap in ${language} covering departmental promotion exams, deputation portals, and iGOT Karmayogi leadership certifications.`;

    recommendedCareers = [
      {
        title: `Departmental Promotion & Deputation Track (${effectiveRole})`,
        match_score: 93,
        avg_salary_inr: "Pay Level Upgrade + Deputation Benefits",
        city_name: location,
        latitude: coords.lat,
        longitude: coords.lng,
        work_mode_and_fit: "Government Service Rules • Departmental Promotion / Deputation",
        societal_support_schemes: [
          "iGOT Karmayogi Bharat Training Credits",
          "Central / State Deputation & Vigilance Clearance Guidelines",
          "NPS / GPF & Departmental Welfare Schemes",
        ],
        entrance_exams: ["Departmental Accounts / Promotion Test", "UPSC / State PSC Limited Departmental Exam"],
        key_skills: ["e-Office & Digital Governance", "Public Policy & File Management", "Team Supervision", "RTI & Service Rules"],
        next_steps: [
          "Verify your seniority list and APAR/ACR grading readiness for the next DPC (Departmental Promotion Committee) cycle.",
          "Complete 2 certified governance/leadership modules on iGOT Karmayogi Bharat.",
          "Monitor NCS and State PSC circulars for relevant inter-departmental deputation postings.",
        ],
      },
    ];
  } else if (isEntrepreneur) {
    liveJobs = [
      {
        portal_name: "Udyam Registration & MSME Champions Portal",
        role_title: `MSME Subsidies, Credit Guarantee & Registration (${stateOnly})`,
        relevancy_score: 96,
        match_reason: `Official Govt of India portal for MSME Udyam certificate, CGTMSE collateral-free loans, and state industrial incentives.`,
        salary_or_insight: "Collateral-Free Credit & Capital Subsidy Support",
        url: "https://udyamregistration.gov.in",
      },
      {
        portal_name: "Government e-Marketplace (GeM Seller Portal)",
        role_title: `Supply Products & Services Directly to Govt Departments in ${cityOnly}`,
        relevancy_score: 94,
        match_reason: `Register as a verified seller to bid on local municipal, PSU, and state procurement tenders.`,
        salary_or_insight: "Direct B2G Tenders & MSME Purchase Preference",
        url: "https://gem.gov.in",
      },
      {
        portal_name: "Startup India & Seed Fund Scheme",
        role_title: "DPIIT Recognition, Tax Exemptions & Seed Funding",
        relevancy_score: 91,
        match_reason: `Access incubator mentorship and seed grants for scalable business models.`,
        salary_or_insight: "Up to ₹20L–₹50L Seed Fund & State Innovation Grants",
        url: "https://www.startupindia.gov.in",
      },
      ...liveRegionalHits.map((h) => ({
        portal_name: `Live Business & Tender Notice • ${h.source}`,
        role_title: h.headline,
        relevancy_score: 88,
        match_reason: h.summary,
        salary_or_insight: `Published ${h.published_at}`,
        url: h.url,
      })),
    ];

    replyMessage = `Since you are an Entrepreneur / Business Owner in ${location}, instead of employee job portals, I have curated practical business growth, GeM tender procurement, and MSME funding portals in ${language} tailored to ${effectiveRole}.`;

    recommendedCareers = [
      {
        title: `Business Expansion & Govt/B2B Procurement (${effectiveRole})`,
        match_score: 95,
        avg_salary_inr: "Revenue Growth + MSME Credit & Tender Access",
        city_name: location,
        latitude: coords.lat,
        longitude: coords.lng,
        work_mode_and_fit: "Independent Enterprise • Local + Digital B2B/B2G Reach",
        societal_support_schemes: [
          "PM MUDRA Yojana (Shishu / Kishore / Tarun Business Loans)",
          "PMEGP (Prime Minister's Employment Generation Programme Subsidy)",
          `${stateOnly} State Industrial & MSME Development Policy`,
        ],
        entrance_exams: ["Udyam MSME Registration", "GeM Seller & GST Compliance"],
        key_skills: ["Unit Economics & Cash Flow", "B2G Tender Bidding (GeM)", "Digital Marketing & WhatsApp Commerce", "Vendor Management"],
        next_steps: [
          "Ensure Udyam MSME registration is active to unlock priority bank lending and tender fee exemptions.",
          `Onboard your catalog or service onto GeM (gem.gov.in) to bid for ${cityOnly} and ${stateOnly} contracts.`,
          "Review PMEGP / CGTMSE subsidy eligibility at your District Industries Centre (DIC).",
        ],
      },
    ];
  } else if (isUnorganized) {
    liveJobs = [
      {
        portal_name: "e-Shram & PM Vishwakarma National Portal",
        role_title: "Skill Toolkit Grant, Low-Interest Loan & Social Security Benefits",
        relevancy_score: 96,
        match_reason: `Official Govt of India support for skilled trades, artisans, technicians, and unorganized sector workers.`,
        salary_or_insight: "₹15,000 Toolkit Grant + ₹1L–₹3L Collateral-Free Loan",
        url: "https://pmvishwakarma.gov.in",
      },
      {
        portal_name: "Apna Local Jobs & Skilled Trades",
        role_title: `Immediate Local Openings for ${effectiveRole} in ${cityOnly}`,
        relevancy_score: 93,
        match_reason: `Direct HR/owner phone calls for skilled technicians, supervisors, drivers, and service roles in ${cityOnly}.`,
        salary_or_insight: "Direct Phone Contact • No Resume Required",
        url: `https://apna.co/jobs?search=${encodedRole}&location=${encodedCity}`,
      },
      {
        portal_name: "Quikr & OLX Local Classifieds",
        role_title: `${cityOnly} Neighborhood Classifieds & Service Contracts`,
        relevancy_score: 90,
        match_reason: `Hyperlocal shops, workshops, and residential service opportunities in ${location}.`,
        salary_or_insight: "Daily/Monthly Payouts & Local Contracts",
        url: `https://www.quikr.com/jobs/${slugRole}+${slugCity}`,
      },
      ...liveRegionalHits.map((h) => ({
        portal_name: `Live Local Notice • ${h.source}`,
        role_title: h.headline,
        relevancy_score: 88,
        match_reason: h.summary,
        salary_or_insight: `Published ${h.published_at}`,
        url: h.url,
      })),
    ];

    replyMessage = `Here is a practical, ground-level action plan in ${language} for your work in ${location}, combining immediate local classifieds (Apna, Quikr/OLX) with PM Vishwakarma / e-Shram financial and skill-certification benefits.`;

    recommendedCareers = [
      {
        title: `Certified Skilled Specialist & Local Contractor (${effectiveRole})`,
        match_score: 92,
        avg_salary_inr: "₹2.4 LPA – ₹6.0 LPA + Independent Service Income",
        city_name: location,
        latitude: coords.lat,
        longitude: coords.lng,
        work_mode_and_fit: "Local Field / Workshop / Self-Employed Service",
        societal_support_schemes: [
          "PM Vishwakarma Scheme (Toolkit + Skill Stipend + 5% Loan)",
          "e-Shram Card Accidental Insurance & Pension (PM-SYM)",
          "Skill India Digital (PMKVY Recognition of Prior Learning Certificate)",
        ],
        entrance_exams: ["PMKVY Recognition of Prior Learning (RPL) Certificate"],
        key_skills: [effectiveRole, "Digital UPI & Customer Billing", "Safety & Quality Standards", "Local Network Building"],
        next_steps: [
          "Register on e-Shram / PM Vishwakarma via your nearest CSC (Common Service Centre) for toolkit and loan benefits.",
          `Browse immediate local openings in ${cityOnly} on Apna and Quikr Classifieds above.`,
          "Get an RPL skill certificate through Skill India Digital to qualify for higher-paying corporate/municipal contracts.",
        ],
      },
    ];
  } else {
    // Private Sector Employee OR Unemployed / Job Seeker
    liveJobs = [
      {
        portal_name: "LinkedIn",
        role_title: `${effectiveRole} — Verified Openings in ${cityOnly}`,
        relevancy_score: 95,
        match_reason: `Direct employer listings and hiring manager connections in ${location}.`,
        salary_or_insight: "₹6.0 LPA – ₹20.0 LPA • Direct Apply & Recruiter Messaging",
        url: `https://www.linkedin.com/jobs/search/?keywords=${encodedRole}&location=${encodedCity}`,
      },
      {
        portal_name: "Naukri",
        role_title: `${effectiveRole} Jobs in ${cityOnly} & Nearby Hubs`,
        relevancy_score: 94,
        match_reason: `Active corporate and industry openings matching ${qualification || effectiveRole}.`,
        salary_or_insight: "₹5.0 LPA – ₹18.0 LPA • Fast-Track HR Shortlisting",
        url: `https://www.naukri.com/${slugRole}-jobs-in-${slugCity}`,
      },
      {
        portal_name: "Glassdoor",
        role_title: `${effectiveRole} Salary Benchmarks & Company Reviews`,
        relevancy_score: 91,
        match_reason: `Compare compensation, interview questions, and workplace culture before switching roles.`,
        salary_or_insight: "Verified Salary Insights & Interview Prep",
        url: `https://www.glassdoor.co.in/Job/jobs.htm?sc.keyword=${encodedRole}&locT=C&locKeyword=${encodedCity}`,
      },
      {
        portal_name: "Indeed India",
        role_title: `${effectiveRole} Local & Hybrid Openings in ${cityOnly}`,
        relevancy_score: 90,
        match_reason: `Broad aggregation of company career pages and regional recruiters in ${location}.`,
        salary_or_insight: "Direct Company Career Page Links",
        url: `https://in.indeed.com/jobs?q=${encodedRole}&l=${encodedCity}`,
      },
      {
        portal_name: isUnemployed ? "National Career Service (NCS)" : "AmbitionBox",
        role_title: isUnemployed
          ? `Govt-Verified Job Fairs & Openings in ${stateOnly}`
          : `${effectiveRole} Promotion & Pay-Scale Insights`,
        relevancy_score: 89,
        match_reason: isUnemployed
          ? "Official Ministry of Labour portal with free placement drives and career counseling."
          : "Benchmark your current package against industry peers for promotion/switch negotiation.",
        salary_or_insight: isUnemployed ? "Free Govt Placement Drives" : "Department & Role Pay Comparison",
        url: isUnemployed ? "https://www.ncs.gov.in" : `https://www.ambitionbox.com/jobs/${slugRole}-jobs`,
      },
      ...liveRegionalHits.map((h) => ({
        portal_name: `Live Regional Notice • ${h.source}`,
        role_title: h.headline,
        relevancy_score: 88,
        match_reason: h.summary,
        salary_or_insight: `Published ${h.published_at}`,
        url: h.url,
      })),
    ];

    const personaIntro = isUnemployed
      ? `for your job search and career re-entry (${qualification || "Graduate"})`
      : `for your private-sector career growth, job switch, or promotion (${qualification || "Professional"})`;

    replyMessage = hasLiveMatches
      ? `Here is a practical market analysis in ${language} ${personaIntro} in ${location}, featuring live regional notices alongside direct searches on LinkedIn, Naukri, Glassdoor, and Indeed.`
      : `I checked live regional news feeds for "${effectiveRole}" in ${cityOnly}. While few newspaper notices appeared today, active listings are available on LinkedIn, Naukri, Glassdoor, and Indeed—use the tailored portal links below in ${language} ${personaIntro}.`;

    recommendedCareers = [
      {
        title: `${effectiveRole} (${goals || "Career Advancement & Role Switch"})`,
        match_score: 94,
        avg_salary_inr: "₹6.5 LPA – ₹22.0 LPA",
        city_name: location,
        latitude: coords.lat,
        longitude: coords.lng,
        work_mode_and_fit: healthNotes
          ? `Adapted for: ${healthNotes} • Hybrid / Flexible`
          : "Hybrid / On-Site & Remote Roles Available",
        societal_support_schemes: [
          societalStatus || "National Career Service (NCS) Portal",
          "Skill India Digital & FutureSkills Prime",
          `${stateOnly} IT & Industrial Employment Promotion`,
        ],
        entrance_exams: ["Cloud / AI / Domain Global Certifications", "PMP / Six Sigma / Leadership Credentials"],
        key_skills: [effectiveRole, "Stakeholder & Project Delivery", "Applied AI & Automation", "Negotiation & Leadership"],
        next_steps: [
          `Filter and apply to top "${effectiveRole}" roles across LinkedIn, Naukri, Glassdoor, and Indeed above.`,
          "Upload your latest CV here to match your exact experience against live job descriptions.",
          "Practice a 5-minute Camera Mock Interview tailored to your target role before HR rounds.",
        ],
      },
    ];
  }

  return {
    reply_message: replyMessage,
    mental_ability: {
      dominant_aptitude: isEntrepreneur
        ? "Commercial & Strategic Execution"
        : isPrivateTeacher
        ? "Academic Mentoring & Subject Mastery"
        : "Practical Problem Solving & Domain Adaptability",
      logical_reasoning_score: 89,
      emotional_resilience_score: 91,
      learning_agility_score: 92,
      cognitive_summary: `Tailored assessment for ${effectiveRole} in ${location}, aligned with your stated sector, qualification, and practical market pathways.`,
    },
    live_jobs: liveJobs,
    recommended_careers: recommendedCareers,
  };
}
