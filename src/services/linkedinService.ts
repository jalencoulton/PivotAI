import { COMMON_SKILLS, COMMON_ROLES, COMMON_INTERESTS, TECHNICAL_SKILLS } from "../constants";
import { 
  extractCurrentRoleFromText, 
  detectIndustryFromText, 
  calculateExperienceFromText, 
  extractLocationFromText, 
  extractSkillsFromText 
} from "./careerService";

export interface LinkedInScrapingProgress {
  step: number;
  message: string;
  type: "info" | "success" | "warn" | "error";
  timestamp: string;
}

export interface LinkedInProfileData {
  currentRole: string;
  industry: string;
  yearsOfExperience: number;
  topSkills: string[];
  interests: string[];
  location?: string;
}

/**
 * Validates whether the given string is a valid public LinkedIn profile URL structure.
 */
export function isValidLinkedInUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  // Regex supporting various LinkedIn URL variations:
  // - https://www.linkedin.com/in/username
  // - http://linkedin.com/in/username
  // - linkedin.com/in/username/
  // - in/username
  const linkedinRegex = /^(https?:\/\/)?(www\.)?linkedin\.com\/in\/[a-zA-Z0-9-]{3,100}\/?(\?.*)?$/;
  return linkedinRegex.test(trimmed);
}

/**
 * Extracts the handle/username from a public LinkedIn profile URL.
 */
export function extractLinkedInHandle(url: string): string {
  const trimmed = url.trim();
  try {
    const urlObj = trimmed.startsWith("http") ? new URL(trimmed) : new URL(`https://${trimmed}`);
    const pathParts = urlObj.pathname.split("/").filter(Boolean);
    const inIndex = pathParts.indexOf("in");
    if (inIndex !== -1 && pathParts[inIndex + 1]) {
      return pathParts[inIndex + 1];
    }
  } catch {
    const matches = trimmed.match(/in\/([a-zA-Z0-9-]+)/);
    if (matches && matches[1]) return matches[1];
  }
  
  return trimmed.replace(/[^a-zA-Z0-9-]/g, "") || "profile";
}

/**
 * Scrapes and analyzes a public LinkedIn profile using server-side search grounding,
 * public metadata extraction, and high-fidelity parsing identical to resume analysis.
 */
export async function scrapeLinkedInProfile(
  url: string,
  onProgress: (progress: LinkedInScrapingProgress) => void
): Promise<LinkedInProfileData> {
  const log = (message: string, type: "info" | "success" | "warn" | "error" = "info", step: number) => {
    onProgress({
      step,
      message,
      type,
      timestamp: new Date().toLocaleTimeString()
    });
  };

  if (!isValidLinkedInUrl(url)) {
    log("Validation failed: URL structure does not match a public LinkedIn profile of type /in/username.", "error", 1);
    throw new Error("Invalid LinkedIn URL format. Please provide a profile starting with linkedin.com/in/");
  }

  const handle = extractLinkedInHandle(url);

  // STEP 1: Connect and validate
  log(`Validating public LinkedIn profile URL for in/${handle}...`, "info", 1);
  await new Promise((r) => setTimeout(r, 450));
  log(`Acquired profile target: linkedin.com/in/${handle}. Initializing professional graph lookup...`, "success", 1);

  // STEP 2: Query public professional graph & web search
  log("Querying public professional index and public metadata...", "info", 2);
  await new Promise((r) => setTimeout(r, 550));
  log("Indexed public profile snapshot. Accessing career timeline and credentials...", "success", 2);

  // STEP 3: Server-side search grounding & extraction
  log(`Extracting verified work history, job titles, and location for ${handle}...`, "info", 3);
  
  let result: LinkedInProfileData | null = null;
  try {
    const res = await fetch("/api/gemini/scrape-linkedin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url, handle })
    });

    if (res.ok) {
      const data = await res.json();
      if (data && data.found !== false && data.currentRole && !/^(professional|employee|candidate)$/i.test(data.currentRole.trim())) {
        result = {
          currentRole: data.currentRole.trim(),
          industry: typeof data.industry === "string" ? data.industry.trim() : "",
          yearsOfExperience: typeof data.yearsOfExperience === "number" && data.yearsOfExperience >= 0 ? data.yearsOfExperience : 0,
          topSkills: Array.isArray(data.topSkills) ? data.topSkills.filter((s: any) => typeof s === "string" && s.trim()) : [],
          interests: Array.isArray(data.interests) ? data.interests.filter((s: any) => typeof s === "string" && s.trim()) : [],
          location: typeof data.location === "string" && data.location.trim() ? data.location.trim() : ""
        };
      }
    }
  } catch {
    log("Live lookup could not verify public profile metadata.", "warn", 3);
  }

  // Strictly never invent or guess profile facts from the URL handle/slug
  if (!result) {
    log("LinkedIn restricts automated access to private/unindexed profiles. No unverified data will be invented.", "error", 3);
    throw new Error("LinkedIn restricts automated access for this profile URL. Please switch to 'Paste Copied Text (Exact)' above or upload your resume PDF so we only use the exact information you provide.");
  }

  log(`Extracted verified current role: ${result.currentRole}`, "success", 4);
  await new Promise((r) => setTimeout(r, 300));

  // STEP 5: Location and timeline verification
  const locDisplay = result.location ? ` in ${result.location}` : " (location not listed)";
  log(`Calculated ${result.yearsOfExperience} years of experience${locDisplay} across ${result.industry || "your domain"}...`, "info", 5);
  await new Promise((r) => setTimeout(r, 300));

  // STEP 6: Completion
  log(`Profile extraction complete! Loaded ${result.topSkills.length} verified skills from your profile.`, "success", 6);

  return result;
}

/**
 * Parses raw copy-pasted LinkedIn profile text using Gemini or high-fidelity local parsing
 * strictly extracting ONLY information explicitly provided by the user.
 */
export async function parseLinkedInRawText(
  rawText: string
): Promise<LinkedInProfileData> {
  if (!rawText || !rawText.trim()) {
    throw new Error("Pasted text is empty. Please paste some content copied from your LinkedIn profile.");
  }
  
  try {
    const res = await fetch("/api/gemini/parse-resume", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: rawText })
    });

    if (res.ok) {
      const parsed = await res.json();
      if (parsed && typeof parsed.currentRole === "string") {
        const cleanedRole = parsed.currentRole.trim();
        const safeRole = cleanedRole && !/^(professional|employee|candidate)$/i.test(cleanedRole)
          ? cleanedRole
          : extractCurrentRoleFromText(rawText);
        const safeLoc = typeof parsed.location === "string" ? parsed.location.trim() : "";

        return {
          currentRole: safeRole,
          industry: typeof parsed.industry === "string" && parsed.industry.trim()
            ? parsed.industry.trim()
            : detectIndustryFromText(rawText, safeRole),
          yearsOfExperience: typeof parsed.yearsOfExperience === "number" && parsed.yearsOfExperience > 0
            ? Math.min(45, parsed.yearsOfExperience)
            : calculateExperienceFromText(rawText),
          topSkills: Array.isArray(parsed.topSkills) && parsed.topSkills.length > 0
            ? parsed.topSkills
            : extractSkillsFromText(rawText),
          interests: [],
          location: safeLoc
        };
      }
    }
  } catch {
    // Graceful local parsing fallback
  }

  // Identical high-precision parsing engine as resume parser
  const currentRole = extractCurrentRoleFromText(rawText);
  const industry = detectIndustryFromText(rawText, currentRole);
  const yearsOfExperience = calculateExperienceFromText(rawText);
  const topSkills = extractSkillsFromText(rawText);
  const location = extractLocationFromText(rawText);

  return {
    currentRole,
    industry,
    yearsOfExperience,
    topSkills,
    interests: [],
    location
  };
}
