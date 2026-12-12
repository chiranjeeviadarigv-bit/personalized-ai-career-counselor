import { NextRequest, NextResponse } from "next/server";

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

function resolveLangKey(language: string): string {
  const low = (language || "English").toLowerCase();
  if (low.includes("telugu")) return "telugu";
  if (low.includes("hindi")) return "hindi";
  if (low.includes("tamil")) return "tamil";
  if (low.includes("marathi")) return "marathi";
  if (low.includes("punjabi")) return "punjabi";
  if (low.includes("urdu")) return "urdu";
  return "english";
}

function getMultilingualStories(langKey: string, topic: string): {
  story_title: string;
  scenes: AnimatedStoryScene[];
} {
  const t = topic.toLowerCase();
  const isSpace = t.includes("space") || t.includes("moon") || t.includes("star") || t.includes("rocket");

  if (langKey === "telugu") {
    if (isSpace) {
      return {
        story_title: "చిన్ని తార మరియు చంద్రయాన్ సాహస యాత్ర (Little Star & Moon Adventure)",
        scenes: [
          {
            scene_title: "దృశ్యం 1: రాత్రి ఆకాశంలో కల",
            animation_emoji: "🚀🌙✨",
            bg_gradient: "from-indigo-900 via-purple-900 to-slate-900",
            narration_text: "అనగనగా విశాఖపట్నం తీరంలో ఆరుష్ అనే చిన్నారి ప్రతిరోజూ ఆకాశంలోని చంద్రుడిని చూస్తూ ఆశ్చర్యపోయేవాడు. ఒకరోజు ఒక మెరిసే రాకెట్ అతని కిటికీ దగ్గరికి వచ్చింది!",
            moral_takeaway: "ఆసక్తి మరియు ప్రశ్నించే తత్వం కొత్త ఆవిష్కరణలకు దారితీస్తాయి.",
          },
          {
            scene_title: "దృశ్యం 2: నక్షత్రాల మధ్య ప్రయాణం",
            animation_emoji: "🛰️🪐🌟",
            bg_gradient: "from-blue-900 via-cyan-900 to-slate-900",
            narration_text: "రాకెట్‌తో కలిసి ఆరుష్ మేఘాలను దాటి అంతరిక్షంలోకి ఎగిరాడు. అక్కడ గ్రహాలు, నక్షత్రాలు నవ్వుతూ అతనికి స్వాగతం పలికాయి.",
            moral_takeaway: "కష్టపడి చదివితే మనమూ గొప్ప శాస్త్రవేత్తలం కావచ్చు.",
          },
          {
            scene_title: "దృశ్యం 3: భూమికి తిరిగి రాక",
            animation_emoji: "🌍🏆💫",
            bg_gradient: "from-emerald-900 via-teal-900 to-slate-900",
            narration_text: "చంద్రునిపై త్రివర్ణ పతాకాన్ని చూసి ఆరుష్ ఎంతో గర్వపడ్డాడు. తిరిగి ఇంటికి వచ్చి తన స్నేహితులందరికీ అంతరిక్ష కథలు చెప్పాడు.",
            moral_takeaway: "కలలు కనండి, వాటిని నిజం చేసుకోవడానికి ఆనందంగా నేర్చుకోండి!",
          },
        ],
      };
    }
    return {
      story_title: "తెలివైన కుందేలు మరియు అడవి స్నేహితులు (The Clever Rabbit & Forest Friends)",
      scenes: [
        {
          scene_title: "దృశ్యం 1: ఆనందమైన అడవి",
          animation_emoji: "🐰🌳🦋",
          bg_gradient: "from-emerald-900 via-green-900 to-slate-900",
          narration_text: "పచ్చని అడవిలో చింటూ అనే చిన్న కుందేలు తన స్నేహితులు నెమలి, ఉడుతతో కలిసి ఎంతో సంతోషంగా ఆడుకునేది.",
          moral_takeaway: "స్నేహం మరియు ఐకమత్యం ఎంతో బలమైనవి.",
        },
        {
          scene_title: "దృశ్యం 2: తెలివైన ఆలోచన",
          animation_emoji: "🦁💡🌈",
          bg_gradient: "from-amber-900 via-orange-900 to-slate-900",
          narration_text: "ఒకరోజు అడవిలో నీటి కొరత ఏర్పడినప్పుడు, చింటూ అందరినీ కలుపుకుని కొండ వాగు నుండి చిన్న కాలువ తవ్వే ఉపాయం చెప్పింది.",
          moral_takeaway: "సమస్య వచ్చినప్పుడు భయపడకుండా తెలివిగా ఆలోచించాలి.",
        },
        {
          scene_title: "దృశ్యం 3: పండుగ వాతావరణం",
          animation_emoji: "💧🌻🎉",
          bg_gradient: "from-sky-900 via-indigo-900 to-slate-900",
          narration_text: "స్వచ్ఛమైన నీరు అడవిలోకి రాగానే చెట్లు, పూలు, పక్షులన్నీ ఆనందంతో పాటలు పాడాయి. అందరూ చింటూను మెచ్చుకున్నారు!",
          moral_takeaway: "మంచి ఆలోచన మరియు సహాయం అందరికీ ఆనందాన్ని ఇస్తాయి.",
        },
      ],
    };
  }

  if (langKey === "hindi") {
    if (isSpace) {
      return {
        story_title: "नन्हा रॉकेट और चाँद की सैर (Little Rocket & Moon Adventure)",
        scenes: [
          {
            scene_title: "दृश्य 1: तारों भरा आसमान",
            animation_emoji: "🚀🌙✨",
            bg_gradient: "from-indigo-900 via-purple-900 to-slate-900",
            narration_text: "एक छोटे से गाँव में आरव नाम का बच्चा हर रात चमकते चाँद और तारों को देखता था। एक रात एक प्यारा सा नन्हा रॉकेट उसकी खिड़की पर आया!",
            moral_takeaway: "जिज्ञासा और सीखने की चाह हमें आगे बढ़ाती है।",
          },
          {
            scene_title: "दृश्य 2: अंतरिक्ष की यात्रा",
            animation_emoji: "🛰️🪐🌟",
            bg_gradient: "from-blue-900 via-cyan-900 to-slate-900",
            narration_text: "आरव ने रॉकेट के साथ बादलों के ऊपर उड़ान भरी। ग्रहों और तारों ने मुस्कुराकर उसका स्वागत किया।",
            moral_takeaway: "मेहनत और विज्ञान से हर सपना पूरा हो सकता है।",
          },
          {
            scene_title: "दृश्य 3: धरती पर वापसी",
            animation_emoji: "🌍🏆💫",
            bg_gradient: "from-emerald-900 via-teal-900 to-slate-900",
            narration_text: "चाँद की सैर करके आरव खुशी-खुशी घर लौटा और अपने सभी दोस्तों को अंतरिक्ष की मजेदार बातें बताईं।",
            moral_takeaway: "बड़े सपने देखें और रोज़ कुछ नया सीखें!",
          },
        ],
      };
    }
    return {
      story_title: "चतुर खरगोश और जंगल के दोस्त (Clever Rabbit & Forest Friends)",
      scenes: [
        {
          scene_title: "दृश्य 1: हरा-भरा जंगल",
          animation_emoji: "🐰🌳🦋",
          bg_gradient: "from-emerald-900 via-green-900 to-slate-900",
          narration_text: "एक सुंदर हरे-भरे जंगल में चीकू खरगोश अपने दोस्तों गिलहरी और मोर के साथ मिलजुल कर रहता था।",
          moral_takeaway: "मिलजुल कर रहने से हर काम आसान हो जाता है।",
        },
        {
          scene_title: "दृश्य 2: समझदारी भरा उपाय",
          animation_emoji: "🦁💡🌈",
          bg_gradient: "from-amber-900 via-orange-900 to-slate-900",
          narration_text: "गर्मी में जब तालाब का पानी कम होने लगा, तो चीकू ने सब दोस्तों के साथ मिलकर झरने से पानी लाने की योजना बनाई।",
          moral_takeaway: "मुश्किल समय में घबराने के बजाय बुद्धि से काम लेना चाहिए।",
        },
        {
          scene_title: "दृश्य 3: खुशियों की बहार",
          animation_emoji: "💧🌻🎉",
          bg_gradient: "from-sky-900 via-indigo-900 to-slate-900",
          narration_text: "तालाब फिर से साफ पानी से भर गया और पूरा जंगल खुशी से झूम उठा। सभी ने चीकू की समझदारी की तारीफ की!",
          moral_takeaway: "सच्ची मित्रता और सहयोग सबसे बड़ी शक्ति है।",
        },
      ],
    };
  }

  if (langKey === "tamil") {
    return {
      story_title: "புத்திசாலி முயலும் காட்டு நண்பர்களும் (Clever Rabbit & Forest Friends)",
      scenes: [
        {
          scene_title: "காட்சி 1: அழகான பசுமைக் காடு",
          animation_emoji: "🐰🌳🦋",
          bg_gradient: "from-emerald-900 via-green-900 to-slate-900",
          narration_text: "பசுமையான காட்டில் சின்னு என்ற குட்டி முயல் தன் நண்பர்களான மயில் மற்றும் அணிலுடன் மகிழ்ச்சியாக விளையாடியது.",
          moral_takeaway: "நட்பும் ஒற்றுமையும் எப்போதும் பலம் தரும்.",
        },
        {
          scene_title: "காட்சி 2: நல்ல யோசனை",
          animation_emoji: "🦁💡🌈",
          bg_gradient: "from-amber-900 via-orange-900 to-slate-900",
          narration_text: "குளத்தில் தண்ணீர் குறைந்தபோது, சின்னு தன் நண்பர்களுடன் சேர்ந்து மலை ஓடையிலிருந்து சிறிய கால்வாய் அமைத்தது.",
          moral_takeaway: "பிரச்சனை வரும்போது புத்திசாலித்தனமாக சிந்திக்க வேண்டும்.",
        },
        {
          scene_title: "காட்சி 3: மகிழ்ச்சிக் கொண்டாட்டம்",
          animation_emoji: "💧🌻🎉",
          bg_gradient: "from-sky-900 via-indigo-900 to-slate-900",
          narration_text: "தெளிந்த நீர் குளத்தில் நிரம்பியதும் காடே மகிழ்ச்சியில் ஆடிப் பாடியது!",
          moral_takeaway: "உதவும் மனப்பான்மை அனைவருக்கும் மகிழ்ச்சியைத் தரும்.",
        },
      ],
    };
  }

  if (langKey === "marathi") {
    return {
      story_title: "हुशार ससा आणि जंगलातील मित्र (Clever Rabbit & Forest Friends)",
      scenes: [
        {
          scene_title: "दृश्य १: हिरवेगार जंगल",
          animation_emoji: "🐰🌳🦋",
          bg_gradient: "from-emerald-900 via-green-900 to-slate-900",
          narration_text: "एका सुंदर जंगलात चिंटू ससा आपल्या मित्रांसोबत—मोर आणि खारूताईसोबत आनंदाने खेळत असे.",
          moral_takeaway: "मैत्री आणि एकोपा नेहमी यश देतो.",
        },
        {
          scene_title: "दृश्य २: युक्तीची कल्पना",
          animation_emoji: "🦁💡🌈",
          bg_gradient: "from-amber-900 via-orange-900 to-slate-900",
          narration_text: "उन्हाळ्यात तळ्याचे पाणी कमी झाल्यावर चिंटूने सर्वांच्या मदतीने झऱ्यापासून छोटा पाट तयार केला.",
          moral_takeaway: "संकटाच्या वेळी शांतपणे आणि हुशारीने मार्ग काढावा.",
        },
        {
          scene_title: "दृश्य ३: आनंदाचा उत्सव",
          animation_emoji: "💧🌻🎉",
          bg_gradient: "from-sky-900 via-indigo-900 to-slate-900",
          narration_text: "तळे पुन्हा स्वच्छ पाण्याने भरले आणि सर्व प्राणी-पक्षी आनंदाने नाचू लागले!",
          moral_takeaway: "चांगले विचार आणि सहकार्य सर्वांना आनंद देतात.",
        },
      ],
    };
  }

  // English (default)
  if (isSpace) {
    return {
      story_title: "Leo the Little Rocket & The Moon Mission",
      scenes: [
        {
          scene_title: "Scene 1: A Dream Under the Stars",
          animation_emoji: "🚀🌙✨",
          bg_gradient: "from-indigo-900 via-purple-900 to-slate-900",
          narration_text: "Every night by the sea, young Tara looked up at the glowing Moon and wondered how rockets fly through space. Suddenly, a friendly sparkling rocket landed softly in her garden!",
          moral_takeaway: "Curiosity is the first step toward every great discovery.",
        },
        {
          scene_title: "Scene 2: Dancing Past Planets",
          animation_emoji: "🛰️🪐🌟",
          bg_gradient: "from-blue-900 via-cyan-900 to-slate-900",
          narration_text: "Whoosh! Tara and Leo the Rocket zoomed past fluffy clouds, waving at Saturn's golden rings and twinkling constellations along the Milky Way.",
          moral_takeaway: "Science and teamwork help us reach the stars.",
        },
        {
          scene_title: "Scene 3: Safe Landing & Big Dreams",
          animation_emoji: "🌍🏆💫",
          bg_gradient: "from-emerald-900 via-teal-900 to-slate-900",
          narration_text: "After orbiting the Moon, Tara returned safely home and shared her space adventure with her classmates, inspiring everyone to love science!",
          moral_takeaway: "Dream big, ask questions, and enjoy learning every day!",
        },
      ],
    };
  }

  return {
    story_title: "Pip the Clever Rabbit & The Forest Stream",
    scenes: [
      {
        scene_title: "Scene 1: Sunny Morning in Green Valley",
        animation_emoji: "🐰🌳🦋",
        bg_gradient: "from-emerald-900 via-green-900 to-slate-900",
        narration_text: "In a bright green forest, Pip the playful rabbit loved hopping beside the sparkling pond with his friends Mira the Peacock and Sammy the Squirrel.",
        moral_takeaway: "Kindness and friendship make every day brighter.",
      },
      {
        scene_title: "Scene 2: A Clever Team Idea",
        animation_emoji: "🦁💡🌈",
        bg_gradient: "from-amber-900 via-orange-900 to-slate-900",
        narration_text: "When a big fallen branch blocked the forest stream, Pip gathered all the forest friends together to build a safe wooden bridge and clear the water path.",
        moral_takeaway: "Working together solves big problems easily.",
      },
      {
        scene_title: "Scene 3: Forest Festival Celebration",
        animation_emoji: "💧🌻🎉",
        bg_gradient: "from-sky-900 via-indigo-900 to-slate-900",
        narration_text: "Cool, fresh water flowed back into the pond! Flowers bloomed, birds sang cheerful songs, and everyone celebrated their teamwork.",
        moral_takeaway: "Helpful ideas and teamwork bring joy to everyone.",
      },
    ],
  };
}

export async function POST(req: NextRequest) {
  let language = "English";
  let storyTopic = "Forest Friendship & Moral Tale";
  let location = "Visakhapatnam, Andhra Pradesh";

  try {
    const fd = await req.formData();
    language = String(fd.get("language") || language).trim();
    storyTopic = String(fd.get("story_topic") || storyTopic).trim();
    location = String(fd.get("location") || location).trim();
  } catch {
    // Use defaults
  }

  const langKey = resolveLangKey(language);
  const shortLang = language.split(" ")[0] || "English";
  const story = getMultilingualStories(langKey, storyTopic);

  const cartoonMovies: CartoonMovieItem[] = [
    {
      title: `Waves OTT Kids & Chhota Bheem / Motu Patlu (${shortLang})`,
      platform: "Prasar Bharati Waves OTT",
      language_tag: `${shortLang} & Indian Languages`,
      description: "Family-friendly Indian animated series, classic folk tales, and kid-safe cartoons on Waves OTT.",
      watch_url: "https://wavespb.com",
    },
    {
      title: `Amar Chitra Katha & Panchatantra Animated Stories (${shortLang})`,
      platform: "YouTube Kids / Curated Safe Search",
      language_tag: shortLang,
      description: `Moral stories, Panchatantra fables, and Indian heritage animated movies in ${shortLang}.`,
      watch_url: `https://www.youtube.com/results?search_query=${encodeURIComponent(
        `Panchatantra moral animated stories for kids in ${shortLang}`
      )}`,
    },
    {
      title: `Animated Cartoon Movies & Bedtime Tales (${shortLang})`,
      platform: "Kid-Safe Animated Cinema",
      language_tag: shortLang,
      description: `Full-length kid-friendly animated adventures, animal tales, and moral cartoons in ${shortLang}.`,
      watch_url: `https://www.youtube.com/results?search_query=${encodeURIComponent(
        `animated cartoon movies for kids in ${shortLang}`
      )}`,
    },
    {
      title: "PBS Kids & Science Cartoons (STEM & Curiosity)",
      platform: "PBS Kids Official",
      language_tag: "Interactive Educational Cartoons",
      description: "Award-winning educational cartoons teaching nature, math, space, and kindness.",
      watch_url: "https://pbskids.org/videos",
    },
  ];

  const kidsPortals: KidsLearningPortal[] = [
    {
      title: `StoryWeaver by Pratham Books (${shortLang} Illustrated Stories)`,
      category: "Multilingual Picture Books",
      description: `Read and listen to thousands of free illustrated children's stories in ${shortLang} and 300+ languages.`,
      url: "https://storyweaver.org.in",
    },
    {
      title: "NCERT Barkhaa Series & ePathshala Junior",
      category: "Early Reading & Picture Cards",
      description: "Official NCERT graded reading series and playful picture stories for young learners.",
      url: "https://ncert.nic.in/textbook.php",
    },
    {
      title: "NASA Space Place (Kids Space & Science Games)",
      category: "Space, Planets & Fun Facts",
      description: "Explore planets, rockets, interactive space puzzles, and kid-friendly astronomy facts.",
      url: "https://spaceplace.nasa.gov",
    },
    {
      title: "National Geographic Kids (Animals, Nature & Quizzes)",
      category: "Wildlife & Planet Discovery",
      description: "Amazing animal facts, geography quizzes, and fun science experiments for kids.",
      url: "https://kids.nationalgeographic.com",
    },
    {
      title: "ScratchJr & Code.org Kids Creative Coding",
      category: "Kids Animation & Game Maker",
      description: "Create your own animated stories and interactive cartoon games using visual blocks.",
      url: "https://www.scratchjr.org",
    },
    {
      title: `Kids Parks, Science Museums & Zoos in ${location.split(",")[0].trim()}`,
      category: "Local Kids Outings",
      description: `Find nearby children's parks, planetariums, aquariums, and zoos around ${location}.`,
      url: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `kids park science museum zoo in ${location}`
      )}`,
    },
  ];

  return NextResponse.json({
    language_label: language,
    story_title: story.story_title,
    scenes: story.scenes,
    cartoon_movies: cartoonMovies,
    kids_learning_portals: kidsPortals,
  });
}
