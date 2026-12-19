import { COMMON_SKILLS, COMMON_ROLES, COMMON_INTERESTS, TECHNICAL_SKILLS } from "../constants";
import { 
  extractCurrentRoleFromText, 
  detectIndustryFromText, 
  calculateExperienceFromText, 
  extractLocationFromText, 
  extractSkillsFromText 
} from "./careerService";

export interface LinkedInProfileData {
  currentRole: string;
  industry: string;
  yearsOfExperience: number;
  topSkills: string[];
  interests: string[];
  location?: string;
}

/**
 * Parses raw copy-pasted LinkedIn profile text using Claude or high-fidelity local parsing
 * strictly extracting ONLY information explicitly provided by the user.
 */
export async function parseLinkedInRawText(
  rawText: string
): Promise<LinkedInProfileData> {
  if (!rawText || !rawText.trim()) {
    throw new Error("Pasted text is empty. Please paste some content copied from your LinkedIn profile.");
  }
  
  try {
    const res = await fetch("/api/ai/parse-resume", {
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
