export interface CareerOption {
  title: string;
  match_score: number;
  avg_salary_inr: string;
  city_name?: string;
  latitude?: number;
  longitude?: number;
  work_mode_and_fit?: string;
  societal_support_schemes?: string[];
  entrance_exams: string[];
  key_skills: string[];
  next_steps: string[];
}

export interface MentalAbilityReport {
  dominant_aptitude: string;
  logical_reasoning_score: number;
  emotional_resilience_score: number;
  learning_agility_score: number;
  cognitive_summary: string;
}

export interface OpenEdTechResource {
  portal_name: string;
  course_title: string;
  subject_area: string;
  description: string;
  url: string;
}

export interface CompetitiveExamNotification {
  exam_name: string;
  conducting_body: string;
  qualification_eligibility: string;
  notification_status: string;
  url: string;
}

export interface StudentUnder16Plan {
  student_class_or_stage?: string;
  board_name?: string;
  interests_matched?: string[];
  enquiry_questions?: string[];
  competitive_exams: string[];
  live_exam_notifications?: CompetitiveExamNotification[];
  future_guidelines: string[];
}

export interface SeniorCareItem {
  category: string;
  title: string;
  details: string;
  action_link?: string;
  portal_label?: string;
}

export interface LiveJobListing {
  portal_name: string;
  role_title: string;
  relevancy_score: number;
  match_reason: string;
  salary_or_insight: string;
  url: string;
}

export interface HealthAssessment {
  wellness_score: number;
  assessment_summary: string;
  action_items: string[];
  timestamp: string;
}

export interface Message {
  id: string;
  role: "user" | "agent";
  text: string; // Primary selected language output
  englishText?: string; // Companion English output (shown alongside selected Indian language)
  timestamp?: string;
  langCode?: string;
  fileName?: string;
  careers?: CareerOption[];
  mental_ability?: MentalAbilityReport;
  live_jobs?: LiveJobListing[];
  edtech_resources?: OpenEdTechResource[];
  student_plan?: StudentUnder16Plan;
  senior_plan?: SeniorCareItem[];
}

export interface LanguageOption {
  label: string;
  shortName: string;
  code: string;
  ttsLang: string; // Google/Web TTS code for guaranteed audio synthesis
  scriptRegex?: RegExp;
  languageSelectedPrompt: string;
  askAgePrompt: string;
  welcome: string;
}

export const ENGLISH_INITIAL_GREETING =
  "Welcome to Personal Career and Life Companion! Please select your preferred language (English or any of the 22 Official Languages of India) to proceed. Voice guidance is active throughout your visit.";

export const LANGUAGES: LanguageOption[] = [
  {
    label: "English (India)",
    shortName: "English",
    code: "en-IN",
    ttsLang: "en-IN",
    languageSelectedPrompt:
      "Confirmed: English is selected. Audio guidance will speak in English at every step.",
    askAgePrompt:
      "Please enter your exact age in years or select an age group below to continue.",
    welcome:
      "Hello! I am your Personal Companion. Enter your goal in any language or explore any dashboard.",
  },
  {
    label: "हिन्दी (Hindi)",
    shortName: "Hindi",
    code: "hi-IN",
    ttsLang: "hi",
    scriptRegex: /[ऀ-ॿ]/,
    languageSelectedPrompt:
      "पुष्टि की गई: अब हिन्दी भाषा चुनी गई है। आगे प्रत्येक चरण में आपको हिन्दी में ऑडियो मार्गदर्शन और द्विभाषी उत्तर मिलेंगे।",
    askAgePrompt:
      "आगे बढ़ने के लिए कृपया अपनी आयु दर्ज करें या नीचे दिया गया आयु वर्ग चुनें।",
    welcome:
      "नमस्ते! मैं आपका पर्सनल कम्पेनियन हूँ। आप किसी भी भाषा में अपना प्रश्न पूछ सकते हैं।",
  },
  {
    label: "తెలుగు (Telugu)",
    shortName: "Telugu",
    code: "te-IN",
    ttsLang: "te",
    scriptRegex: /[ఀ-౿]/,
    languageSelectedPrompt:
      "నిర్ధారించబడింది: ఇప్పుడు తెలుగు భాష ఎంచుకోబడింది. ఇకపై ప్రతి దశలో తెలుగులో ఆడియో మార్గదర్శనం మరియు ఆంగ్లంతో పాటు సమాధానాలు అందుబాటులో ఉంటాయి.",
    askAgePrompt:
      "తదుపరి, కొనసాగడానికి దయచేసి మీ వయస్సును నమోదు చేయండి లేదా క్రింది వయస్సు విభాగాన్ని ఎంచుకోండి.",
    welcome:
      "నమస్కారం! నేను మీ పర్సనల్ కంపానియన్. మీరు ఏ భాషలోనైనా మీ అవసరాలను అడగవచ్చు.",
  },
  {
    label: "தமிழ் (Tamil)",
    shortName: "Tamil",
    code: "ta-IN",
    ttsLang: "ta",
    scriptRegex: /[஀-௿]/,
    languageSelectedPrompt:
      "உறுதி செய்யப்பட்டது: இப்போது தமிழ் மொழி தேர்ந்தெடுக்கப்பட்டுள்ளது. இனி ஒவ்வொரு கட்டத்திலும் தமிழில் குரல் வழிகாட்டுதலும் ஆங்கிலத்துடன் பதில்களும் கிடைக்கும்.",
    askAgePrompt:
      "தொடர, தயவுசெய்து உங்கள் வயதை உள்ளிடவும் அல்லது கீழே உள்ள வயதுப் பிரிவைத் தேர்ந்தெடுக்கவும்.",
    welcome:
      "வணக்கம்! நான் உங்கள் பர்சனல் கம்பேனியன். எந்த மொழியிலும் உங்கள் கேள்விகளைக் கேட்கலாம்.",
  },
  {
    label: "বাংলা (Bengali)",
    shortName: "Bengali",
    code: "bn-IN",
    ttsLang: "bn",
    scriptRegex: /[ঀ-৿]/,
    languageSelectedPrompt:
      "নিশ্চিত করা হয়েছে: এখন বাংলা ভাষা নির্বাচিত হয়েছে। এরপর থেকে প্রতিটি ধাপে বাংলায় অডিও নির্দেশনা এবং ইংরেজিসহ উত্তর পাওয়া যাবে।",
    askAgePrompt:
      "এগিয়ে যেতে অনুগ্রহ করে আপনার বয়স লিখুন অথবা নিচের বয়স বিভাগটি নির্বাচন করুন।",
    welcome:
      "নমস্কার! আমি আপনার পার্সোনাল কম্প্যানিয়ন। আপনি যেকোনো ভাষায় প্রশ্ন করতে পারেন।",
  },
  {
    label: "मराठी (Marathi)",
    shortName: "Marathi",
    code: "mr-IN",
    ttsLang: "mr",
    languageSelectedPrompt:
      "पुष्टी झाली: आता मराठी भाषा निवडली आहे. यापुढे प्रत्येक टप्प्यावर मराठीत ऑडिओ मार्गदर्शन आणि इंग्रजीसह उत्तरे मिळतील.",
    askAgePrompt:
      "पुढे जाण्यासाठी कृपया तुमचे वय प्रविष्ट करा किंवा खालील वयोगट निवडा.",
    welcome:
      "नमस्कार! मी तुमचा पर्सनल कम्पॅनियन आहे. तुम्ही कोणत्याही भाषेत प्रश्न विचारू शकता.",
  },
  {
    label: "ગુજરાતી (Gujarati)",
    shortName: "Gujarati",
    code: "gu-IN",
    ttsLang: "gu",
    scriptRegex: /[઀-૿]/,
    languageSelectedPrompt:
      "પુષ્ટિ થઈ: હવે ગુજરાતી ભાષા પસંદ કરવામાં આવી છે. હવેથી દરેક પગલે ગુજરાતીમાં ઓડિયો માર્ગદર્શન અને અંગ્રેજી સાથે જવાબો મળશે.",
    askAgePrompt:
      "આગળ વધવા માટે કૃપા કરીને તમારી ઉંમર દાખલ કરો અથવા નીચેનો વય જૂથ પસંદ કરો.",
    welcome:
      "નમસ્તે! હું તમારો પર્સનલ કમ્પેનિયન છું. તમે કોઈપણ ભાષામાં પ્રશ્ન પૂછી શકો છો.",
  },
  {
    label: "ಕನ್ನಡ (Kannada)",
    shortName: "Kannada",
    code: "kn-IN",
    ttsLang: "kn",
    scriptRegex: /[ಀ-೿]/,
    languageSelectedPrompt:
      "ದೃಢಪಡಿಸಲಾಗಿದೆ: ಈಗ ಕನ್ನಡ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಲಾಗಿದೆ. ಇನ್ನು ಮುಂದೆ ಪ್ರತಿ ಹಂತದಲ್ಲೂ ಕನ್ನಡದಲ್ಲಿ ಆಡಿಯೋ ಮಾರ್ಗದರ್ಶನ ಮತ್ತು ಇಂಗ್ಲಿಷ್ ಜೊತೆಗೆ ಉತ್ತರಗಳು ಲಭ್ಯವಿರುತ್ತವೆ.",
    askAgePrompt:
      "ಮುಂದುವರಿಯಲು ದಯವಿಟ್ಟು ನಿಮ್ಮ ವಯಸ್ಸನ್ನು ನಮೂದಿಸಿ ಅಥವಾ ಕೆಳಗಿನ ವಯೋಮಾನವನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    welcome:
      "ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಪರ್ಸನಲ್ ಕಂಪ್ಯಾನಿಯನ್. ನೀವು ಯಾವುದೇ ಭಾಷೆಯಲ್ಲಿ ಪ್ರಶ್ನೆ ಕೇಳಬಹುದು.",
  },
  {
    label: "മലയാളം (Malayalam)",
    shortName: "Malayalam",
    code: "ml-IN",
    ttsLang: "ml",
    scriptRegex: /[ഀ-ൿ]/,
    languageSelectedPrompt:
      "സ്ഥിരീകരിച്ചു: ഇപ്പോൾ മലയാളം ഭാഷ തിരഞ്ഞെടുത്തിരിക്കുന്നു. ഇനി ഓരോ ഘട്ടത്തിലും മലയാളത്തിൽ ശബ്ദ നിർദ്ദേശവും ഇംഗ്ലീഷിനൊപ്പം ഉത്തരങ്ങളും ലഭ്യമാകും.",
    askAgePrompt:
      "തുടരുന്നതിന് ദയവായി നിങ്ങളുടെ പ്രായം നൽകുക അല്ലെങ്കിൽ താഴെയുള്ള പ്രായവിഭാഗം തിരഞ്ഞെടുക്കുക.",
    welcome:
      "നമസ്കാരം! ഞാൻ നിങ്ങളുടെ പേഴ്സണൽ കമ്പാനിയൻ ആണ്. ഏത് ഭാഷയിലും നിങ്ങൾക്ക് ചോദ്യങ്ങൾ ചോദിക്കാം.",
  },
  {
    label: "ଓଡ଼ିଆ (Odia)",
    shortName: "Odia",
    code: "or-IN",
    ttsLang: "or",
    scriptRegex: /[଀-୿]/,
    languageSelectedPrompt:
      "ନିଶ୍ଚିତ କରାଯାଇଛି: ବର୍ତ୍ତମାନ ଓଡ଼ିଆ ଭାଷା ଚୟନ କରାଯାଇଛି। ଏହାପରେ ପ୍ରତ୍ୟେକ ପଦକ୍ଷେପରେ ଓଡ଼ିଆରେ ଅଡିଓ ମାର୍ଗଦର୍ଶନ ଏବଂ ଇଂରାଜୀ ସହିତ ଉତ୍ତର ମିଳିବ।",
    askAgePrompt:
      "ଆଗକୁ ବଢ଼ିବା ପାଇଁ ଦୟାକରି ଆପଣଙ୍କ ବୟସ ଦିଅନ୍ତୁ କିମ୍ବା ତଳେ ଥିବା ବୟସ ବର୍ଗ ବାଛନ୍ତୁ।",
    welcome:
      "ନମସ୍କାର! ମୁଁ ଆପଣଙ୍କ ପର୍ସନାଲ କମ୍ପାନିଅନ୍। ଆପଣ ଯେକୌଣସି ଭାଷାରେ ପ୍ରଶ୍ନ ପଚାରିପାରିବେ।",
  },
  {
    label: "ਪੰਜਾਬੀ (Punjabi)",
    shortName: "Punjabi",
    code: "pa-IN",
    ttsLang: "pa",
    scriptRegex: /[਀-੿]/,
    languageSelectedPrompt:
      "ਪੁਸ਼ਟੀ ਹੋਈ: ਹੁਣ ਪੰਜਾਬੀ ਭਾਸ਼ਾ ਚੁਣੀ ਗਈ ਹੈ। ਇਸ ਤੋਂ ਬਾਅਦ ਹਰ ਕਦਮ ਤੇ ਪੰਜਾਬੀ ਵਿੱਚ ਆਡੀਓ ਮਾਰਗਦਰਸ਼ਨ ਅਤੇ ਅੰਗਰੇਜ਼ੀ ਸਮੇਤ ਜਵਾਬ ਮਿਲਣਗੇ।",
    askAgePrompt:
      "ਅੱਗੇ ਵਧਣ ਲਈ ਕਿਰਪਾ ਕਰਕੇ ਆਪਣੀ ਉਮਰ ਦਰਜ ਕਰੋ ਜਾਂ ਹੇਠਾਂ ਦਿੱਤੇ ਉਮਰ ਵਰਗ ਦੀ ਚੋਣ ਕਰੋ।",
    welcome:
      "ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਡਾ ਪਰਸਨਲ ਕੰਪੈਨੀਅਨ ਹਾਂ। ਤੁਸੀਂ ਕਿਸੇ ਵੀ ਭਾਸ਼ਾ ਵਿੱਚ ਸਵਾਲ ਪੁੱਛ ਸਕਦੇ ਹੋ।",
  },
  {
    label: "অসমীয়া (Assamese)",
    shortName: "Assamese",
    code: "as-IN",
    ttsLang: "bn",
    languageSelectedPrompt:
      "নিশ্চিত কৰা হৈছে: এতিয়া অসমীয়া ভাষা নিৰ্বাচন কৰা হৈছে। এতিয়াৰ পৰা প্ৰতিটো পদক্ষেপত অসমীয়াত অডিঅ' নিৰ্দেশনা আৰু ইংৰাজীৰ সৈতে উত্তৰ উপলব্ধ হ'ব।",
    askAgePrompt:
      "আগবাঢ়িবলৈ অনুগ্ৰহ কৰি আপোনাৰ বয়স লিখক বা তলৰ বয়সৰ গোটটো বাছনি কৰক।",
    welcome:
      "নমস্কাৰ! মই আপোনাৰ পাৰ্চনেল কম্পেনিয়ন। আপুনি যিকোনো ভাষাত প্ৰশ্ন সুধিব পাৰে।",
  },
  {
    label: "اردو (Urdu)",
    shortName: "Urdu",
    code: "ur-IN",
    ttsLang: "ur",
    scriptRegex: /[؀-ۿ]/,
    languageSelectedPrompt:
      "تصدیق ہو گئی: اب اردو زبان منتخب کی گئی ہے۔ اس کے بعد ہر مرحلے پر اردو میں صوتی رہنمائی اور انگریزی کے ساتھ جوابات دستیاب ہوں گے۔",
    askAgePrompt:
      "آگے بڑھنے کے لیے براہ کرم اپنی عمر درج کریں یا نیچے دیے گئے عمر کے گروپ کا انتخاب کریں۔",
    welcome:
      "السلام علیکم! میں آپ کا پرسنل کمپینین ہوں۔ آپ کسی بھی زبان میں اپنا سوال پوچھ سکتے ہیں۔",
  },
  {
    label: "संस्कृतम् (Sanskrit)",
    shortName: "Sanskrit",
    code: "sa-IN",
    ttsLang: "hi",
    languageSelectedPrompt:
      "निश्चितम्: इदानीं संस्कृतभाषा चिता अस्ति। इतः परं प्रतिपदं संस्कृतेन ध्वनिमार्गदर्शनम् आङ्ग्लभाषया सह उत्तराणि च लप्स्यन्ते।",
    askAgePrompt:
      "अग्रे गन्तुं कृपया स्ववयः लिखन्तु अथवा अधः दत्तं वयोवर्गं चिनुत।",
    welcome:
      "नमस्ते! अहं भवतः वैयक्तिकः सहायकः अस्मि। भवान् कस्यापि भाषायां प्रश्नं प्रष्टुं शक्नोति।",
  },
  {
    label: "कोंकणी (Konkani)",
    shortName: "Konkani",
    code: "kok-IN",
    ttsLang: "mr",
    languageSelectedPrompt:
      "खात्री जाली: आतां कोंकणी भास निवडल्या. हाचे फुडें दर पावलाक कोंकणींत ऑडिओ मार्गदर्शन आनी इंग्लीशी सयत जापो मेळटल्यो.",
    askAgePrompt:
      "फुडें वचपाक उपकार करून तुमची पिराय घालात वा सकयलो पिरायेचो गट निवडात.",
    welcome:
      "नमस्कार! हांव तुमचो पर्सनल कम्पॅनियन. तुमी खंयच्याय भाशेंत प्रस्न विचारूं येता.",
  },
  {
    label: "मैथिली (Maithili)",
    shortName: "Maithili",
    code: "mai-IN",
    ttsLang: "hi",
    languageSelectedPrompt:
      "पुष्टि भेल: आब मैथिली भाषा चुनल गेल अछि। आब सँ प्रत्येक चरण मे मैथिली मे ऑडियो मार्गदर्शन आ अंग्रेजी सहित उत्तर भेटत।",
    askAgePrompt:
      "आगाँ बढ़बाक लेल कृपया अपन उम्र लिखू अथवा नीचाँ देल उम्र वर्ग चुनू।",
    welcome:
      "प्रणाम! हम अहाँक पर्सनल कम्पेनियन छी। अहाँ कोनो भाषा मे प्रश्न पूछि सकैत छी।",
  },
  {
    label: "नेपाली (Nepali)",
    shortName: "Nepali",
    code: "ne-IN",
    ttsLang: "ne",
    languageSelectedPrompt:
      "पुष्टि भयो: अब नेपाली भाषा छनोट गरिएको छ। अबदेखि प्रत्येक चरणमा नेपालीमा अडियो मार्गदर्शन र अंग्रेजीसहित उत्तर उपलब्ध हुनेछ।",
    askAgePrompt:
      "अगाडि बढ्न कृपया आफ्नो उमेर लेख्नुहोस् वा तलको उमेर समूह छान्नुहोस्।",
    welcome:
      "नमस्ते! म तपाईंको पर्सनल कम्प्यानियन हुँ। तपाईं जुनसुकै भाषामा प्रश्न सोध्न सक्नुहुन्छ।",
  },
  {
    label: "डोगरी (Dogri)",
    shortName: "Dogri",
    code: "doi-IN",
    ttsLang: "hi",
    languageSelectedPrompt:
      "पुष्टि होई गेई ऐ: हून डोगरी भाशा चुनी गेई ऐ। अग्गें हर कदम पर डोगरी च ऑडियो मार्गदर्शन ते अंग्रेजी कन्नै जवाब मिलङन।",
    askAgePrompt:
      "अग्गें बधने लेई किरपा करियै अपनी उमर लिखो जां हेठ दित्ते उमर वर्ग गी चुनो।",
    welcome:
      "नमस्ते! में तुंदा पर्सनल कम्पेनियन आं। तुस कुसै बी भाशा च सवाल पुच्छी सकदे ओ।",
  },
  {
    label: "बोड़ो (Bodo)",
    shortName: "Bodo",
    code: "brx-IN",
    ttsLang: "hi",
    languageSelectedPrompt:
      "थार होबाय: दा बर' रावखौ सायख'नाय जाबाय। दा निफ्राय मोनफ्रोमबो आगानआव बर' रावाव अडिअ' दैदेननाय आरो इंराजिजों लोगोसे फिननाय मोनगोन।",
    askAgePrompt:
      "सिगांङाव थांनो अननानै नोंथांनि बैसोखौ लिर एबा गाहायाव होनाय बैसोनि बाहागोखौ सायख'।",
    welcome:
      "खुलुमबाय! आं नोंथांनि पर्सनेल कम्पेनियन। नोंथाङा जायखिजाया रावाव सोंलु सोंनो हागोन।",
  },
  {
    label: "মৈতৈলোন্ (Manipuri)",
    shortName: "Manipuri",
    code: "mni-IN",
    ttsLang: "bn",
    scriptRegex: /[ꯀ-꯿]/,
    languageSelectedPrompt:
      "চেৎশিল্লে: হৌজিক মৈতৈলোন্ খল্লে। মখা তারকপদা খোঙথাং খুদিংদা মৈতৈলোন্দা ওদিও লমজিং অমসুং ইংলিশকা লোয়ননা পাউখুম ফংগনি।",
    askAgePrompt:
      "মখা চত্থনবা চানবিদুনা অদোমগী চহি ইবীয়ু নত্ত্রগা মখাগী চহিগী কাংলুপ অসি খনবীয়ু।",
    welcome:
      "খুরুমজরি! ঐহাক অদোমগী পার্সনেল কম্পেনিয়ননি। অদোম্না লোন অমহেক্তদা ৱাহং হংবা য়াগনি।",
  },
  {
    label: "سنڌي (Sindhi)",
    shortName: "Sindhi",
    code: "sd-IN",
    ttsLang: "ur",
    languageSelectedPrompt:
      "تصديق ٿي وئي: هاڻي سنڌي ٻولي چونڊي وئي آهي. هاڻي کان هر قدم تي سنڌي ۾ آڊيو رهنمائي ۽ انگريزي سان گڏ جواب ملندا.",
    askAgePrompt:
      "اڳتي وڌڻ لاءِ مهرباني ڪري پنهنجي عمر لکو يا هيٺ ڏنل عمر جو گروپ چونڊيو.",
    welcome:
      "اسلام عليڪم! مان توهان جو پرسنل ڪمپينين آهيان. توهان ڪنهن به ٻولي ۾ سوال پڇي سگهو ٿا.",
  },
  {
    label: "کٲشُر (Kashmiri)",
    shortName: "Kashmiri",
    code: "ks-IN",
    ttsLang: "ur",
    languageSelectedPrompt:
      "تصدیق گوٚو: وۄنؠ چھِ کٲشُر زَبان ژارنہٕ آمٕژ۔ اَمہِ پتہٕ میلہِ ہر قدمس پؠٹھ کٲشرِس منٛز آڈیو رہنمٲیی تہٕ انگریٖزی سۭتؠ جواب۔",
    askAgePrompt:
      "برونٛہہ پکنہٕ خٲطرٕ لؠکھو پنٕنؠ عٲمر یا ژٲرو بۄنہٕ کنہِ دِنہٕ آمُت عٲمر گروپ۔",
    welcome:
      "اسلام علیکم! بہٕ چھُس تُہُنٛد پرسنل کمپینین۔ تُہؠ ہؠکِو کُنہِ تہِ زَبانہِ منٛز سوال پُژھِتھ۔",
  },
  {
    label: "संताली (Santali)",
    shortName: "Santali",
    code: "sat-IN",
    ttsLang: "hi",
    scriptRegex: /[᱐-᱿]/,
    languageSelectedPrompt:
      "गोटा येना: नितोक् संताली पारसी बाछाव येना। निखोन जाव धাপ रे संताली ते ऑडियो दिशानिर्देश आर अंग्रेजी सालाक् तेला ञामोआ।",
    askAgePrompt:
      "लाहा सेनोक लागित् दया काते आमाक् उमेर ओल मे बाङखान लातार रे एम आकान उमेर गोट बाछाव मे।",
    welcome:
      "जोहार! इञ आमाक् पर्सनल कम्पेनियन कानाञ। आम जाहाँ पारसी ते कुकली कुली दाड़ेयाक् आ।",
  },
];

export interface AgeClassification {
  cohortId: "student_under_16" | "youth_17_30" | "professional_31_60" | "senior_61_plus";
  categoryLabel: string;
  ageGroupDropdownValue: string;
  defaultPrompt: string;
}

export function classifyAgeFromNumber(age: number, locationLabel: string): AgeClassification {
  const loc = locationLabel || "your state";
  if (age <= 16) {
    return {
      cohortId: "student_under_16",
      categoryLabel: "Student (Age ≤ 16 yrs • Curriculum, Competitive Exams & Future Guide)",
      ageGroupDropdownValue: "Under 16 (Student)",
      defaultPrompt: `I am a ${age}-year-old school student in ${loc}. Guide me with my curriculum, study resources, competitive exams, and future guidelines.`,
    };
  }
  if (age <= 30) {
    return {
      cohortId: "youth_17_30",
      categoryLabel: "Unemployed or Employed Student (Ages 17–30 yrs • Career & Skill Workflow)",
      ageGroupDropdownValue: "17-30 (Student / Youth)",
      defaultPrompt: `I am ${age} years old (unemployed or employed student) in ${loc}. Suggest top career paths, skills, and opportunities for me.`,
    };
  }
  if (age <= 60) {
    return {
      cohortId: "professional_31_60",
      categoryLabel: "Educator or Employed Person (Ages 31–60 yrs • Professional Workflow)",
      ageGroupDropdownValue: "31-60 (Educator / Employed)",
      defaultPrompt: `I am ${age} years old (educator or employed professional) in ${loc}. Suggest career advancement, leadership, and regional opportunities for me.`,
    };
  }
  return {
    cohortId: "senior_61_plus",
    categoryLabel: "Senior Citizen (Age 61+ yrs • Pension, Banking, Govt Schemes & Care)",
    ageGroupDropdownValue: "61+ (Senior Citizen)",
    defaultPrompt: `I am a ${age}-year-old senior citizen in ${loc}. What kind of assistance can you offer? Share pension, bank information, government schemes, and senior care facilities in ${loc}.`,
  };
}
