// Server-side live RSS, National/Regional Newspapers, TV Channels & Local Happenings helpers

export interface RssNewsItem {
  source: string;
  headline: string;
  summary: string;
  published_at: string;
  url: string;
  category?: "National" | "Regional" | "TV & Broadcast" | "Local Happenings";
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&#8217;|&#8216;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

export async function parseRssUrl(
  url: string,
  fallbackSource: string,
  limit = 4,
  category?: RssNewsItem["category"]
): Promise<RssNewsItem[]> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7500);
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        Accept: "application/rss+xml, application/xml, text/xml, */*",
      },
      redirect: "follow",
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timer);
    if (!res.ok) return [];
    const xml = await res.text();

    const items: RssNewsItem[] = [];
    const itemMatches = xml.match(/<(item|entry)[\s\S]*?<\/(item|entry)>/gi) || [];
    for (const block of itemMatches.slice(0, limit)) {
      const titleMatch = block.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      const linkTagMatch = block.match(/<link[^>]*>([\s\S]*?)<\/link>/i);
      const linkHrefMatch = block.match(/<link[^>]+href=["']([^"']+)["']/i);
      const descMatch = block.match(/<(description|summary|content)[^>]*>([\s\S]*?)<\/(description|summary|content)>/i);
      const dateMatch = block.match(/<(pubDate|published|updated)[^>]*>([\s\S]*?)<\/(pubDate|published|updated)>/i);
      const sourceMatch = block.match(/<source[^>]*>([\s\S]*?)<\/source>/i);

      const headline = titleMatch ? decodeXmlEntities(titleMatch[1]) : "";
      const rawUrl = linkTagMatch ? decodeXmlEntities(linkTagMatch[1]) : "";
      const urlStr = rawUrl || (linkHrefMatch ? linkHrefMatch[1].trim() : "");
      const summary = descMatch ? decodeXmlEntities(descMatch[2]).slice(0, 180) : "";
      const pubDate = dateMatch ? decodeXmlEntities(dateMatch[2]).slice(0, 25) : "Live";
      const source = sourceMatch ? decodeXmlEntities(sourceMatch[1]) : fallbackSource;

      if (headline && urlStr && urlStr.startsWith("http")) {
        items.push({
          source: source || fallbackSource,
          headline,
          summary: summary || "Click to read full live coverage on the news portal.",
          published_at: pubDate,
          url: urlStr,
          category,
        });
      }
    }
    return items;
  } catch {
    return [];
  }
}

export interface StateEduPortalInfo {
  name: string;
  boardName: string;
  url: string;
  textbookUrl: string;
  exam: string;
  qualification: string;
}

export const STATE_EDU_PORTALS: Record<string, StateEduPortalInfo> = {
  "andhra pradesh": {
    name: "SCERT Andhra Pradesh & BSEAP Portal",
    boardName: "Board of Secondary Education, Andhra Pradesh (BSEAP)",
    url: "https://scert.ap.gov.in",
    textbookUrl: "https://cse.ap.gov.in",
    exam: "AP NMMS, APRJC CET, AP POLYCET & EAPCET Foundation",
    qualification: "Class 8 (NMMS) / Class 10 Appearing or Passed (APRJC & POLYCET)",
  },
  visakhapatnam: {
    name: "SCERT Andhra Pradesh & BSEAP Portal",
    boardName: "Board of Secondary Education, Andhra Pradesh (BSEAP)",
    url: "https://scert.ap.gov.in",
    textbookUrl: "https://cse.ap.gov.in",
    exam: "AP NMMS, APRJC CET, AP POLYCET & EAPCET Foundation",
    qualification: "Class 8 (NMMS) / Class 10 Appearing or Passed (APRJC & POLYCET)",
  },
  vijayawada: {
    name: "SCERT Andhra Pradesh & BSEAP Portal",
    boardName: "Board of Secondary Education, Andhra Pradesh (BSEAP)",
    url: "https://scert.ap.gov.in",
    textbookUrl: "https://cse.ap.gov.in",
    exam: "AP NMMS, APRJC CET, AP POLYCET & EAPCET Foundation",
    qualification: "Class 8 (NMMS) / Class 10 Appearing or Passed (APRJC & POLYCET)",
  },
  telangana: {
    name: "SCERT Telangana & BSETG Portal",
    boardName: "Board of Secondary Education, Telangana (BSETG)",
    url: "https://scert.telangana.gov.in",
    textbookUrl: "https://bse.telangana.gov.in",
    exam: "TS NMMS, TSRJC CET, TS POLYCET & TG EAPCET Foundation",
    qualification: "Class 8 (TS NMMS) / Class 10 Appearing or Passed (TSRJC & POLYCET)",
  },
  hyderabad: {
    name: "SCERT Telangana & BSETG Portal",
    boardName: "Board of Secondary Education, Telangana (BSETG)",
    url: "https://scert.telangana.gov.in",
    textbookUrl: "https://bse.telangana.gov.in",
    exam: "TS NMMS, TSRJC CET, TS POLYCET & TG EAPCET Foundation",
    qualification: "Class 8 (TS NMMS) / Class 10 Appearing or Passed (TSRJC & POLYCET)",
  },
  maharashtra: {
    name: "Maharashtra Balbharati & MSBSHSE Portal",
    boardName: "Maharashtra State Board (MSBSHSE) & Balbharati",
    url: "https://books.ebalbharati.in",
    textbookUrl: "https://mahahsscboard.in",
    exam: "Maharashtra Pre-Upper Primary / Secondary Scholarship, NMMS & MHT-CET Foundation",
    qualification: "Class 5 & Class 8 (State Scholarship) / Class 10 (Foundation)",
  },
  "tamil nadu": {
    name: "TN SCERT & Samacheer Kalvi Portal",
    boardName: "Tamil Nadu State Board (DGE TN / Samacheer Kalvi)",
    url: "https://tnschools.gov.in",
    textbookUrl: "https://www.tntextbooks.in",
    exam: "TN NMMS, Tamil Nadu Rural Students Talent Search (TRUST) & NEET/JEE Foundation",
    qualification: "Class 8 (NMMS) / Class 9 Rural Schools (TRUST)",
  },
  karnataka: {
    name: "KTBS Karnataka Textbooks & KSEAB Portal",
    boardName: "Karnataka School Examination and Assessment Board (KSEAB)",
    url: "https://ktbs.kar.nic.in",
    textbookUrl: "https://kseab.karnataka.gov.in",
    exam: "Karnataka NMMS, Morarji Desai / Kittur Rani Chennamma Entrance & KCET Foundation",
    qualification: "Class 5–8 (Residential & NMMS) / Class 10 (KCET Foundation)",
  },
  "madhya pradesh": {
    name: "MPBSE & Rajya Shiksha Kendra Portal",
    boardName: "Madhya Pradesh Board of Secondary Education (MPBSE)",
    url: "https://mpbse.nic.in",
    textbookUrl: "https://educationportal.mp.gov.in",
    exam: "MP NMMS, Super 100 Exam & Excellence School Entrance",
    qualification: "Class 8 (NMMS) / Class 10 Passed (MP Super 100)",
  },
  delhi: {
    name: "DoE Delhi & SCERT Delhi Academic Portal",
    boardName: "Directorate of Education (DoE) Delhi & CBSE",
    url: "https://edudel.nic.in",
    textbookUrl: "https://scert.delhi.gov.in",
    exam: "Mukhyamantri Vigyan Pratibha Pariksha (MVPP), NMMS & CBSE Olympiads",
    qualification: "Class 8 (NMMS) / Class 9 (MVPP Delhi)",
  },
};

export function resolveStateEduPortal(locationStr: string) {
  const lower = locationStr.toLowerCase();
  for (const [key, info] of Object.entries(STATE_EDU_PORTALS)) {
    if (lower.includes(key)) return info;
  }
  return {
    name: "State SCERT & Samagra Shiksha Open Portal",
    boardName: "State Education Board & NCERT Aligned Curriculum",
    url: "https://diksha.gov.in",
    textbookUrl: "https://ncert.nic.in/textbook.php",
    exam: "State Talent Search, NMMS & National Olympiads",
    qualification: "Classes 6 to 10 (School Students)",
  };
}
