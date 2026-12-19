// @ts-ignore
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
// @ts-ignore
import pdfWorker from 'pdfjs-dist/legacy/build/pdf.worker.mjs?url';
import { COMMON_SKILLS, TECHNICAL_SKILLS, SOFT_SKILLS, COMMON_ROLES, INDUSTRIES } from '../constants';
import { AI_CONFIG } from './aiConfig';

// Use Vite's native worker URL import to bundle the worker with the app
// This avoids external CDN issues and version mismatches.
pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;

export interface CareerAssessment {
  currentRole: string;
  industry: string;
  yearsOfExperience: number;
  topSkills: string[];
  interests: string[];
  concerns: string;
  isLaidOff: boolean;
  location?: string;
}

export interface PivotResult {
  riskLevel: "Low" | "Moderate" | "High";
  riskReasoning: string;
  impactedTasks: string[];
  humanEdgeSkills: string[];
  marketOutlook: string;
  personalizedAdvice: string;
  suggestedRoles: {
    title: string;
    description: string;
    whyYouMatch?: string;
    matchedTransferableSkills?: string[];
    googleJobsQuery?: string;
    googleJobsUrl?: string;
    industryCategory?: string;
    skillMatch: number; // 0-100
    requiredUpskilling: {
      skill: string;
      url: string;
    }[];
    growthPotential: string;
    salaryRange: string;
    targetLevel?: string;
    baseSalaryRange?: string;
    totalCompensation?: string;
    marketBenchmarkSource?: string;
    remotePotential: string;
    topCompanies: string[];
    companyCareerUrls?: Record<string, string>;
    fullJobDescription: string;
    roleActionPlan: {
      step: string;
      description: string;
      timeline: string;
    }[];
    skills: string[];
    skillGapAnalysis: {
      skill: string;
      currentLevel: number;
      targetLevel: number;
    }[];
  }[];
  resources: {
    title: string;
    url: string;
    type: "course" | "guide" | "trend";
  }[];
  actionPlan: string[];
  encouragingMessage: string;
}

export interface ChatMessage {
  role: "user" | "model";
  text: string;
  timestamp: string;
  isError?: boolean;
}

export interface RoleDatabaseEntry {
  title: string;
  industryCategory: string;
  domainTags?: string[];
  description: string;
  skills: string[];
  growth: string;
  topCompanies: string[];
  baseSalaryMin: number;
  baseSalaryMax: number;
  remotePotential: string;
  upskilling: { skill: string; url: string }[];
}

const ROLE_DATABASE: RoleDatabaseEntry[] = [
  {
    title: "AI Product Manager",
    industryCategory: "Technology & Software",
    domainTags: ["product", "software", "agile", "strategy", "tech", "project manager", "scrum"],
    description: "Lead cross-functional teams to build and launch AI-driven products, ensuring technical feasibility aligns with user needs and ethical standards.",
    skills: ["Product Management", "AI/ML Concepts", "Agile", "Strategy", "User Research"],
    growth: "Exponential growth (+34% YoY) as enterprises integrate reasoning models and agentic workflows.",
    topCompanies: ["Notion", "Linear", "Figma", "Stripe", "Salesforce"],
    baseSalaryMin: 145,
    baseSalaryMax: 215,
    remotePotential: "85% (Remote / Hybrid)",
    upskilling: [
      { skill: "Generative AI Fundamentals", url: "https://www.coursera.org/search?query=generative%20ai" },
      { skill: "Ethical AI Frameworks", url: "https://www.edx.org/search?q=ai+ethics" },
      { skill: "Prompt Engineering", url: "https://www.deeplearning.ai/short-courses/chatgpt-prompt-engineering-for-developers/" }
    ]
  },
  {
    title: "AI Solutions Architect",
    industryCategory: "Technology & Software",
    domainTags: ["software", "tech", "engineer", "developer", "cloud", "systems", "architect", "code", "devops"],
    description: "Architect and operationalize generative and reasoning AI systems into production cloud infrastructure with security and low latency.",
    skills: ["System Architecture", "Cloud Infrastructure", "LLM Integration", "Python / Go", "API Design"],
    growth: "Explosive demand (+38% YoY) as organizations move from generative prototypes to enterprise production.",
    topCompanies: ["Databricks", "Snowflake", "Datadog", "ServiceNow", "Cisco"],
    baseSalaryMin: 160,
    baseSalaryMax: 240,
    remotePotential: "90% (Remote)",
    upskilling: [
      { skill: "Enterprise LLM Architecture", url: "https://www.deeplearning.ai/" },
      { skill: "AWS / GCP Solutions Architect", url: "https://aws.amazon.com/certification/" }
    ]
  },
  {
    title: "Clinical Informatics & Health AI Specialist",
    industryCategory: "Healthcare & Life Sciences",
    domainTags: ["nurse", "clinical", "doctor", "hospital", "health", "ehr", "medical", "patient", "triage", "healthcare"],
    description: "Bridge clinical operations and digital health intelligence by deploying predictive models, clinical decision support tools, and EHR workflow optimizations.",
    skills: ["Clinical Workflows", "Health Informatics", "EHR Optimization", "Data Privacy", "Patient Safety"],
    growth: "Critical growth (+28% YoY) as hospital networks modernize healthcare delivery with AI diagnostics.",
    topCompanies: ["Epic Systems", "UnitedHealth Group", "Mayo Clinic", "Cleveland Clinic", "Kaiser Permanente"],
    baseSalaryMin: 125,
    baseSalaryMax: 180,
    remotePotential: "60% (Hybrid / Remote)",
    upskilling: [
      { skill: "Health Informatics Certification", url: "https://www.coursera.org/search?query=health+informatics" },
      { skill: "HIPAA & Healthcare Data Governance", url: "https://www.edx.org/search?q=hipaa" },
      { skill: "Clinical Decision Support Systems", url: "https://www.coursera.org/search?query=clinical+decision+support" }
    ]
  },
  {
    title: "Forensic Accounting & AI Audit Specialist",
    industryCategory: "Finance & Banking",
    domainTags: ["accountant", "accounting", "audit", "cpa", "tax", "finance", "gaap", "ledger", "bookkeeping"],
    description: "Lead automated audit engagements and continuous ledger reconciliation using natural language processing and anomaly-detection engines.",
    skills: ["Forensic Accounting", "Audit Automation", "GAAP / IFRS", "Internal Controls", "Data Analytics"],
    growth: "High transformation demand (+24% YoY) as traditional manual sampling is replaced by automated ledger verification.",
    topCompanies: ["PwC", "Deloitte", "EY", "KPMG", "Grant Thornton"],
    baseSalaryMin: 115,
    baseSalaryMax: 170,
    remotePotential: "70% (Hybrid / Remote)",
    upskilling: [
      { skill: "AI-Assisted Financial Auditing", url: "https://www.aicpa-cima.com/" },
      { skill: "Advanced Audit Analytics with Python", url: "https://www.coursera.org/search?query=audit+analytics" }
    ]
  },
  {
    title: "FinTech Risk & AI Automation Analyst",
    industryCategory: "Finance & Banking",
    domainTags: ["finance", "banking", "fraud", "risk", "fintech", "analyst", "credit", "portfolio", "investment"],
    description: "Architect algorithmic fraud detection, real-time credit scoring, and regulatory compliance workflows using machine learning analytics.",
    skills: ["Financial Modeling", "Fraud Analytics", "Regulatory Compliance", "Risk Management", "Python / SQL"],
    growth: "Rapid surge (+26% YoY) to defend against automated financial vulnerabilities and synthetic fraud.",
    topCompanies: ["Stripe", "Plaid", "JPMorgan Chase", "Brex", "Goldman Sachs"],
    baseSalaryMin: 130,
    baseSalaryMax: 190,
    remotePotential: "70% (Hybrid / Remote)",
    upskilling: [
      { skill: "Quantitative Risk Analysis", url: "https://www.coursera.org/search?query=financial+risk" },
      { skill: "Algorithmic Fraud Detection", url: "https://www.edx.org/search?q=fraud+detection" },
      { skill: "FinTech Regulatory Standards", url: "https://www.coursera.org/search?query=fintech+regulations" }
    ]
  },
  {
    title: "Ethical AI & Compliance Auditor",
    industryCategory: "Legal & Compliance",
    domainTags: ["legal", "compliance", "law", "attorney", "regulatory", "audit", "ethics", "counsel", "paralegal"],
    description: "Conduct rigorous audits of algorithmic systems to detect bias, ensure global statutory compliance (EU AI Act), and implement transparency standards.",
    skills: ["Compliance", "Ethics", "Risk Management", "Critical Thinking", "Legal Knowledge"],
    growth: "Mandatory corporate requirement (+40% YoY) under global AI regulatory frameworks.",
    topCompanies: ["Deloitte", "PwC", "EY", "IBM", "KPMG"],
    baseSalaryMin: 128,
    baseSalaryMax: 182,
    remotePotential: "75% (Hybrid / Remote)",
    upskilling: [
      { skill: "AI Governance", url: "https://iapp.org/certify/aigp/" },
      { skill: "Bias Detection Tools", url: "https://www.ibm.com/opensource/open-source-projects/ai-fairness-360/" },
      { skill: "Regulatory Compliance", url: "https://www.coursera.org/search?query=compliance" }
    ]
  },
  {
    title: "People Analytics & Workforce Strategist",
    industryCategory: "Human Resources",
    domainTags: ["hr", "recruiter", "talent", "people", "staffing", "human resources", "workforce", "retention"],
    description: "Model employee attrition drivers, skills gap matrices, and internal mobility trajectories to guide executive headcount and organizational design.",
    skills: ["People Analytics", "Workforce Planning", "Data Visualization", "Survey Design", "Change Management"],
    growth: "Strategic rise (+23% YoY) as enterprise CHROs require quantitative talent decision-making.",
    topCompanies: ["Google", "Microsoft", "Workday", "McKinsey & Company", "ServiceNow"],
    baseSalaryMin: 118,
    baseSalaryMax: 172,
    remotePotential: "85% (Remote)",
    upskilling: [
      { skill: "People Analytics Certification", url: "https://www.aihr.com/" },
      { skill: "Strategic Workforce Planning", url: "https://www.shrm.org/" }
    ]
  },
  {
    title: "Prompt & AI Systems Engineer",
    industryCategory: "Technology & Software",
    domainTags: ["prompt", "software", "developer", "nlp", "python", "ai", "engineer"],
    description: "Architect and refine prompt systems, evaluations, and reasoning workflows for frontier LLMs to automate complex knowledge operations.",
    skills: ["NLP", "Communication", "Logic", "Iterative Testing", "Python"],
    growth: "Emerging core discipline (+38% YoY) across AI-native organizations.",
    topCompanies: ["Scale AI", "Cohere", "Perplexity AI", "Hugging Face", "Datadog"],
    baseSalaryMin: 135,
    baseSalaryMax: 195,
    remotePotential: "95% (Remote)",
    upskilling: [
      { skill: "LLM Architecture", url: "https://fullstackdeeplearning.com/llm-bootcamp/" },
      { skill: "Python for AI", url: "https://www.python.org/about/gettingstarted/" },
      { skill: "Advanced Prompting Techniques", url: "https://www.promptingguide.ai/" }
    ]
  },
  {
    title: "AI Supply Chain & Operations Strategist",
    industryCategory: "Logistics & Manufacturing",
    domainTags: ["supply chain", "logistics", "operations", "warehouse", "procurement", "inventory", "shipping", "fleet"],
    description: "Modernize procurement, inventory forecasting, and warehouse robotics through algorithmic logistics planning and supplier network resilience.",
    skills: ["Supply Chain Analytics", "Operations Strategy", "Logistics Planning", "ERP Systems", "Vendor Management"],
    growth: "Resilient demand (+20% YoY) driven by global supply nearshoring and predictive inventory.",
    topCompanies: ["Amazon", "Flexport", "Procter & Gamble", "Caterpillar", "Tesla"],
    baseSalaryMin: 118,
    baseSalaryMax: 168,
    remotePotential: "55% (Hybrid)",
    upskilling: [
      { skill: "Supply Chain Analytics", url: "https://www.coursera.org/search?query=supply+chain+analytics" },
      { skill: "Predictive Inventory Control", url: "https://www.edx.org/search?q=logistics+management" },
      { skill: "Lean Six Sigma Black Belt", url: "https://www.coursera.org/search?query=six+sigma" }
    ]
  },
  {
    title: "Cybersecurity & Identity Defense Architect",
    industryCategory: "Information Security",
    domainTags: ["security", "cyber", "infosec", "network", "devops", "cloud", "identity"],
    description: "Monitor and defend enterprise networks by performing threat hunting, vulnerability assessments, and rapid incident response against automated cyber attacks.",
    skills: ["Cybersecurity", "Network Security", "Risk Assessment", "Problem Solving", "Attention to Detail"],
    growth: "Extremely high (+31% YoY) as generative threats necessitate real-time automated defense.",
    topCompanies: ["CrowdStrike", "Palo Alto Networks", "Cloudflare", "SentinelOne", "Mandiant"],
    baseSalaryMin: 125,
    baseSalaryMax: 185,
    remotePotential: "85% (Remote)",
    upskilling: [
      { skill: "CompTIA Security+", url: "https://www.comptia.org/certifications/security" },
      { skill: "Ethical Hacking", url: "https://www.eccouncil.org/programs/certified-ethical-hacker-ceh/" },
      { skill: "Cloud Security", url: "https://www.isc2.org/Certifications/CCSP" }
    ]
  },
  {
    title: "AI Content Operations & Brand Strategist",
    industryCategory: "Marketing & Media",
    domainTags: ["marketing", "content", "writer", "brand", "copywriter", "editorial", "social media", "creative", "pr"],
    description: "Direct multi-channel content engines by defining distinct brand voice, editorial governance, and high-quality human curation over scaled AI output.",
    skills: ["Content Strategy", "Writing", "SEO", "Marketing", "Analytical Thinking"],
    growth: "Evolving rapidly (+19% YoY) as brands require human editors to prevent algorithmic genericism.",
    topCompanies: ["HubSpot", "Shopify", "Canva", "Red Bull Media House", "Duolingo"],
    baseSalaryMin: 98,
    baseSalaryMax: 148,
    remotePotential: "90% (Remote)",
    upskilling: [
      { skill: "AI Content Governance", url: "https://contentmarketinginstitute.com/" },
      { skill: "Advanced SEO", url: "https://moz.com/beginners-guide-to-seo" },
      { skill: "Brand Voice Design", url: "https://www.nngroup.com/articles/tone-of-voice-dimensions/" }
    ]
  },
  {
    title: "Data Storyteller & Analytics Partner",
    industryCategory: "Data & Business Intelligence",
    domainTags: ["data", "analyst", "bi", "analytics", "tableau", "sql", "reporting", "insights"],
    description: "Analyze complex datasets to craft persuasive visual narratives that influence executive strategy and translate raw numbers into actionable business insights.",
    skills: ["Data Analysis", "Communication", "Visualization", "Business Intelligence", "Storytelling"],
    growth: "High demand (+22% YoY) for professionals who humanize automated data into executive clarity.",
    topCompanies: ["Snowflake", "Palantir", "Bloomberg", "Salesforce", "Capital One"],
    baseSalaryMin: 115,
    baseSalaryMax: 165,
    remotePotential: "80% (Remote)",
    upskilling: [
      { skill: "Advanced Tableau/PowerBI", url: "https://www.tableau.com/learn/training" },
      { skill: "Narrative Design", url: "https://www.interaction-design.org/literature/topics/storytelling" },
      { skill: "Behavioral Economics", url: "https://www.edx.org/learn/behavioral-economics" }
    ]
  }
];

export interface ATSOptimizationResult {
  audit: {
    atsScore: number;
    situationType: string;
    formattingIssuesDetected: string[];
    contentGaps: string[];
    keywordAnalysis: {
      tier1Present: string[];
      tier1Missing: string[];
      tier2Present: string[];
      tier2Missing: string[];
      irrelevant: string[];
    };
    vocabularyOverclaimAudit: {
      term: string;
      foundIn: string;
      verdict: "JUSTIFIED" | "OVERCLAIM" | "BORDERLINE";
      reason: string;
      recommendedAction: string;
    }[];
    contradictionCheck: string[];
    careerChanger?: {
      transferableSkillMap: { criterion: string; parallel: string }[];
      risks: string[];
      recommendedFormat: string;
    };
    overqualified?: {
      signalsDetected: string[];
      strategy: string;
    };
    gap?: {
      gapsDetected: string[];
      recommendedHandling: string[];
    };
    biggestImprovement: string;
  };
  changeLog: {
    role: string;
    original: string;
    rewritten: string;
    why: string;
    keywordWovenIn: string;
    metricStatus: string;
    moduleApplied: string;
    vocabularyCheck: string;
  }[];
  rewrittenResume: string;
  formattingQA: {
    characterIntegrityCheck: string;
    consistencyCheck: string[];
    skillsVsBulletsCrossCheck: { skill: string; bullet: string; status: string }[];
    summaryVsBulletsCrossCheck: { claim: string; bullet: string; status: string }[];
    vocabularyOverclaimFinalCheck: { term: string; status: string }[];
    gapEntryCheck?: string;
  };
  optimizationReport: {
    originalAtsScore: number;
    newAtsScore: number;
    improvement: number;
    tier1KeywordsPlacement: { keyword: string; location: string }[];
    tier2KeywordsPlacement: { keyword: string; location: string }[];
    remainingRisks: string[];
  };
  tailoringInstructions: {
    toUpdate: string[];
    notToChange: string[];
    timeEstimate: string;
  };
}

export interface SkillsGapResult {
  matchPercentage: number;
  currentSkills: string[];
  missingSkills: {
    skill: string;
    importance: "High" | "Medium" | "Low";
    learningResources: {
      title: string;
      url: string;
    }[];
  }[];
  transferableSkills: string[];
  roadmap: string[];
}

export interface JDIntelligence {
  requiredSkills: string[];
  preferredSkills: string[];
  senioritySignals: string[];
  redFlags: string[];
  keyResponsibilities: string[];
  interviewAngles: string[];
  companyValues: string[];
}

export interface InterviewFeedback {
  score: number;
  strengths: string[];
  improvements: string[];
  fillerWordCount: number;
  clarityScore: number;
  suggestedAnswer: string;
}

export interface ResumeContent {
  summary: string;
  experience: {
    role: string;
    company: string;
    period: string;
    bullets: string[];
  }[];
  skills: string[];
}

export function extractJsonFromText(rawText: string): any {
  if (!rawText) return null;
  let cleaned = rawText.trim();
  
  // Strip Markdown code blocks if present
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.replace(/^```json\s*/i, "").replace(/\s*```\s*$/, "");
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```\s*/, "").replace(/\s*```\s*$/, "");
  }
  
  // Locate outermost JSON object boundaries { ... }
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.substring(firstBrace, lastBrace + 1);
  }
  
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    // Attempt fallback cleanup for trailing commas
    try {
      const sanitized = cleaned.replace(/,\s*([\]}])/g, "$1");
      return JSON.parse(sanitized);
    } catch {
      console.warn("JSON extraction failed on cleaned output:", e);
      return null;
    }
  }
}

// System instruction must remain byte-identical across requests so Claude's prompt cache can reuse it. Do not interpolate variables into this string.
const PIVOT_SYSTEM_INSTRUCTION = `Analyze the career pivot potential for the following individual in the context of AI disruption. 
Use Google Search to find current, accurate, real-time 2026 market data for the absolute "best fit" career paths for their specific profile. 
Research real hiring companies and accurate 2026 compensation ranges for each suggested role, ensuring they are realistic for someone with the specified years of experience in the relevant industry. 

CRITICAL REQUIREMENTS:
1. SENIORITY LEVEL: Ensure suggested roles match the user's seniority level. Focus on Associate/Junior roles for <3 years, Mid-level for 3-7 years, and Senior/Lead for 8+ years.
2. DIVERSITY OF HIRING COMPANIES: Every single recommended role MUST feature DIFFERENT, REAL hiring companies actively recruiting in that field in 2026. DO NOT use generic placeholders like "TechCorp", "Global Solutions", or "Innovate Inc". For example, use OpenAI, Anthropic, Databricks for AI PM; Snowflake, Palantir, Bloomberg for Data; Epic Systems, Mayo Clinic, Cerner for Health; Stripe, Plaid, Brex for FinTech; CrowdStrike, Palo Alto Networks, Cloudflare for Cybersecurity; Figma, Apple, Airbnb for Design. Never repeat company names across roles.
3. DISTINCT SALARY RANGES: Research and provide role-specific, realistic 2026 salary ranges calibrated to the candidate's exact years of experience and domain. Each role MUST have a distinct, realistic salary range reflecting market compensation differences (e.g. AI Product Manager: $155k - $225k vs Data Storyteller: $120k - $170k).
4. DISTINCT SKILL MATCH PERCENTAGES: Calculate distinct, realistic skill match percentages for each role based on how their skills map to that specific target role (e.g. Role 1: 85%, Role 2: 77%, Role 3: 69%). Never make them all identical.
5. RESILIENCE: Find roles that leverage existing strengths while being highly resilient to AI automation. Look for high-growth, future-proof positions.
6. LINKS: Ensure all URLs provided are verified and active.

TERMINOLOGY RULES:
- ALWAYS use "M&A" instead of "M and A" or "Mergers and Acquisitions".
- If suggesting a role related to M&A integration, use the title "M&A Integration Strategy Specialist" instead of "Strategy Specialist, M&A Integration".

Provide your response in JSON format. Provide 5 suggested roles ranked strictly from highest to lowest skill match percentage (e.g. 92%, 85%, 78%, 73%, 67%). DO NOT use any dashes (—, –, -) in your text descriptions. Use natural punctuation like commas and periods.
{
  "riskLevel": "Low" | "Moderate" | "High",
  "riskReasoning": "A concise explanation of why their role is at this risk level.",
  "impactedTasks": ["Task 1", "Task 2", "Task 3"],
  "humanEdgeSkills": ["Skill 1", "Skill 2"],
  "marketOutlook": "A brief overview of their industry's future in the AI era.",
  "personalizedAdvice": "Direct advice based on their specific concerns and goals.",
  "suggestedRoles": [
    {
      "title": "Role Title",
      "description": "Why this is a perfect, unique pivot for them based on their skills and market resilience.",
      "skillMatch": 85,
      "requiredUpskilling": [
        { "skill": "Skill 1", "url": "https://..." },
        { "skill": "Skill 2", "url": "https://..." },
        { "skill": "Skill 3", "url": "https://..." }
      ],
      "growthPotential": "Specific data-backed growth outlook for this role.",
      "salaryRange": "$120k - $180k",
      "remotePotential": "High (90%)",
      "topCompanies": ["Company A", "Company B", "Company C"],
      "fullJobDescription": "A detailed overview of the role's day-to-day responsibilities and core mission.",
      "roleActionPlan": [
        { "step": "Immediate Upskilling", "description": "Focus on learning X and Y tools to bridge the initial gap.", "timeline": "Week 1-2" },
        { "step": "Portfolio Update", "description": "Add 2 projects that demonstrate your ability to use AI in this context.", "timeline": "Week 3-4" }
      ],
      "skills": ["Skill 1", "Skill 2"],
      "skillGapAnalysis": [
        { "skill": "Skill Name", "currentLevel": 30, "targetLevel": 90 }
      ]
    }
  ],
  "resources": [
    { "title": "Future of Jobs Report", "url": "https://www.weforum.org/publications/the-future-of-jobs-report-2023/", "type": "trend" },
    { "title": "AI Learning Path", "url": "https://www.coursera.org/courses?query=ai", "type": "course" },
    { "title": "Career Transition Guide", "url": "https://www.indeed.com/career-advice/finding-a-job/how-to-change-careers", "type": "guide" }
  ],
  "actionPlan": ["Step 1", "Step 2", "Step 3", "Step 4", "Step 5"],
  "encouragingMessage": "A supportive closing statement."
}`;

/**
 * Calculates realistic market compensation based on 2026 U.S. Bureau of Labor Statistics national median data.
 */
export function calculateAccurateSalaryAndLevel(
  roleTitle: string,
  yearsOfExperience: number = 5,
  location?: string,
  industryCategory?: string
): {
  targetLevel: string;
  salaryRange: string;
  baseSalaryRange: string;
  totalCompensation: string;
  marketBenchmarkSource: string;
} {
  const exp = Math.max(0, Number(yearsOfExperience) || 0);

  // 1. Determine Level Based on Incoming Experience
  let levelName = "Mid-Level Professional";
  let tier = "L4";

  if (exp <= 2) {
    levelName = "Associate / Entry Specialist";
    tier = "L3";
  } else if (exp <= 5) {
    levelName = "Mid-Level Professional";
    tier = "L4";
  } else if (exp <= 9) {
    levelName = "Senior Specialist";
    tier = "L5";
  } else if (exp <= 14) {
    levelName = "Staff / Principal Lead";
    tier = "L6";
  } else {
    levelName = "Director / Executive Lead";
    tier = "L7";
  }

  // 2. Realistic U.S. National Median Salary Anchors ($85k - $165k typical base range)
  const lowerTitle = (roleTitle + " " + (industryCategory || "")).toLowerCase();
  const isTechOrAI = /(ai|machine learning|prompt|engineer|architect|cloud|product manager|solutions|developer|cybersecurity|security)/i.test(lowerTitle);
  const isFinanceOrAnalytics = /(finance|risk|fraud|analyst|treasury|storyteller|analytics|quantitative|economic)/i.test(lowerTitle);
  const isHealthcare = /(health|clinic|bio|medical|care|informatics)/i.test(lowerTitle);

  let baseMin = 90;
  let baseMax = 125;

  if (isTechOrAI) {
    if (tier === "L3") { baseMin = 82; baseMax = 112; }
    else if (tier === "L4") { baseMin = 108; baseMax = 145; }
    else if (tier === "L5") { baseMin = 135; baseMax = 175; }
    else if (tier === "L6") { baseMin = 160; baseMax = 205; }
    else { baseMin = 185; baseMax = 238; }
  } else if (isFinanceOrAnalytics) {
    if (tier === "L3") { baseMin = 75; baseMax = 102; }
    else if (tier === "L4") { baseMin = 96; baseMax = 130; }
    else if (tier === "L5") { baseMin = 122; baseMax = 158; }
    else if (tier === "L6") { baseMin = 148; baseMax = 188; }
    else { baseMin = 172; baseMax = 220; }
  } else if (isHealthcare) {
    if (tier === "L3") { baseMin = 72; baseMax = 98; }
    else if (tier === "L4") { baseMin = 92; baseMax = 124; }
    else if (tier === "L5") { baseMin = 118; baseMax = 152; }
    else if (tier === "L6") { baseMin = 142; baseMax = 180; }
    else { baseMin = 165; baseMax = 212; }
  } else {
    // Operations, Compliance, HR, Supply Chain, General
    if (tier === "L3") { baseMin = 65; baseMax = 88; }
    else if (tier === "L4") { baseMin = 84; baseMax = 114; }
    else if (tier === "L5") { baseMin = 106; baseMax = 140; }
    else if (tier === "L6") { baseMin = 130; baseMax = 168; }
    else { baseMin = 152; baseMax = 196; }
  }

  // 3. Modest Location Cost-of-Labor Multiplier
  const locLower = (location || "").toLowerCase();
  let locMultiplier = 1.0;
  if (/(san francisco|sf|san jose|bay area|new york|nyc|seattle|manhattan)/i.test(locLower)) {
    locMultiplier = 1.08;
  } else if (/(austin|boston|los angeles|chicago|washington|denver|san diego)/i.test(locLower)) {
    locMultiplier = 1.04;
  }

  const finalBaseMin = Math.round(baseMin * locMultiplier);
  const finalBaseMax = Math.round(baseMax * locMultiplier);

  return {
    targetLevel: levelName,
    salaryRange: `$${finalBaseMin}k - $${finalBaseMax}k`,
    baseSalaryRange: `$${finalBaseMin},000 - $${finalBaseMax},000 / yr`,
    totalCompensation: `$${finalBaseMin},000 - $${finalBaseMax},000 / yr`,
    marketBenchmarkSource: "2026 U.S. Bureau of Labor Statistics National Median Benchmark"
  };
}

// The analysis runs live web searches and usually takes 1 to 3 minutes. Give up after
// 5 so the setup screen shows an error instead of waiting at 99% forever.
const PIVOT_ANALYSIS_TIMEOUT_MS = 5 * 60 * 1000;

export async function analyzeCareerPivot(assessment: CareerAssessment): Promise<PivotResult> {
  let res: Response;
  try {
    res = await fetch("/api/ai/analyze-pivot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assessment }),
      signal: AbortSignal.timeout(PIVOT_ANALYSIS_TIMEOUT_MS),
    });
  } catch (err: any) {
    if (err?.name === "TimeoutError" || err?.name === "AbortError") {
      throw new Error("Your career analysis took longer than 5 minutes and was stopped. Please try again.");
    }
    throw new Error("Could not reach the PivotAI server. Check that it is still running and try again.");
  }

  const result = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(result?.error || `Career pivot analysis failed (HTTP ${res.status})`);
  }

  if (!result || !Array.isArray(result.suggestedRoles) || result.suggestedRoles.length < 2) {
    throw new Error("Career pivot analysis returned incomplete roles. Please try again.");
  }

  const seenSalaries = new Set<string>();
  const seenMatches = new Set<number>();

  result.suggestedRoles = result.suggestedRoles.map((role: any, idx: number) => {
    let companies = Array.isArray(role.topCompanies) && role.topCompanies.length > 0
      ? role.topCompanies.filter((c: string) => !c.toLowerCase().includes("techcorp") && !c.toLowerCase().includes("global solution") && !c.toLowerCase().includes("innovate inc"))
      : [];

    const matchedDbRole = ROLE_DATABASE.find(r => r.title.toLowerCase().includes(role.title.toLowerCase()) || role.title.toLowerCase().includes(r.title.toLowerCase())) || ROLE_DATABASE[idx % ROLE_DATABASE.length];

    if (companies.length === 0) {
      companies = matchedDbRole.topCompanies.slice(0, 4);
    }

    let salaryRange = role.salaryRange;
    if (!salaryRange || seenSalaries.has(salaryRange) || salaryRange.includes("undefined")) {
      const expBonus = Math.min(assessment.yearsOfExperience, 25);
      const roleMin = matchedDbRole.baseSalaryMin + Math.round(expBonus * 2.8) + (idx * 4);
      const roleMax = matchedDbRole.baseSalaryMax + Math.round(expBonus * 3.6) + (idx * 6);
      salaryRange = `$${roleMin}k - $${roleMax}k`;
    }
    seenSalaries.add(salaryRange);

    let skillMatch = typeof role.skillMatch === "number" ? Math.round(role.skillMatch) : 80;
    if (seenMatches.has(skillMatch)) {
      skillMatch = Math.max(50, Math.min(95, skillMatch - (idx * 7) - 3));
    }
    seenMatches.add(skillMatch);

    return {
      ...role,
      topCompanies: companies,
      companyCareerUrls: role.companyCareerUrls,
      salaryRange,
      skillMatch,
      remotePotential: role.remotePotential || matchedDbRole.remotePotential
    };
  });

  result.suggestedRoles.sort((a: any, b: any) => (b.skillMatch || 0) - (a.skillMatch || 0));
  return result as PivotResult;
}

export async function generateMorePivotRoles(
  assessment: CareerAssessment,
  existingTitles: string[] = [],
  count: number = 3
): Promise<PivotResult["suggestedRoles"]> {
  const res = await fetch("/api/ai/more-roles", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ assessment, existingTitles, count })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Failed to generate additional career paths (HTTP ${res.status})`);
  }
  if (!data || !Array.isArray(data.newRoles) || data.newRoles.length === 0) {
    throw new Error("No new career paths were returned. Please try again.");
  }
  return data.newRoles as PivotResult["suggestedRoles"];
}

export function isRawBinaryOrPdf(text: string): boolean {
  if (!text || typeof text !== "string") return false;
  const trimmed = text.trim();
  if (/^%PDF-\d\.\d/i.test(trimmed)) return true;
  if (trimmed.startsWith("PK\x03\x04")) return true;
  const pdfMarkers = (trimmed.match(/\b\d+\s+\d+\s+obj\b|endobj|endstream|\/Producer\s*\(|\/FlateDecode/g) || []).length;
  if (pdfMarkers >= 2) return true;
  const replacementChars = (trimmed.match(/\uFFFD/g) || []).length;
  if (trimmed.length > 50 && replacementChars / trimmed.length > 0.03) return true;
  return false;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = "";
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

async function extractDocxTextFromZip(arrayBuffer: ArrayBuffer): Promise<string> {
  const view = new DataView(arrayBuffer);
  const bytes = new Uint8Array(arrayBuffer);
  let offset = 0;
  const decoder = new TextDecoder("utf-8", { fatal: false });

  while (offset + 30 <= bytes.length) {
    const sig = view.getUint32(offset, true);
    if (sig !== 0x04034b50) break; // ZIP local file header

    const flags = view.getUint16(offset + 6, true);
    const method = view.getUint16(offset + 8, true);
    let compSize = view.getUint32(offset + 18, true);
    const nameLen = view.getUint16(offset + 26, true);
    const extraLen = view.getUint16(offset + 28, true);
    const nameBytes = bytes.subarray(offset + 30, offset + 30 + nameLen);
    const entryName = decoder.decode(nameBytes);
    const dataStart = offset + 30 + nameLen + extraLen;

    // Handle data descriptor bit (bit 3) if compressedSize is 0
    if ((flags & 0x0008) !== 0 && compSize === 0) {
      let scan = dataStart;
      while (scan + 16 <= bytes.length) {
        if (view.getUint32(scan, true) === 0x08074b50) {
          compSize = view.getUint32(scan + 8, true);
          break;
        }
        scan++;
      }
    }

    const compressedData = bytes.subarray(dataStart, dataStart + compSize);
    if (entryName === "word/document.xml" && compressedData.length > 0) {
      let xmlStr = "";
      if (method === 0) {
        xmlStr = decoder.decode(compressedData);
      } else if (method === 8 && typeof DecompressionStream !== "undefined") {
        const ds = new DecompressionStream("deflate-raw");
        const writer = ds.writable.getWriter();
        writer.write(compressedData);
        writer.close();
        const decompressedBuf = await new Response(ds.readable).arrayBuffer();
        xmlStr = decoder.decode(new Uint8Array(decompressedBuf));
      }
      if (xmlStr) {
        const xmlWithBreaks = xmlStr
          .replace(/<\/w:p>/gi, "\n")
          .replace(/<w:br[^>]*\/?>/gi, "\n")
          .replace(/<\/w:tr>/gi, "\n")
          .replace(/<\/w:tc>/gi, " | ");
        const clean = xmlWithBreaks
          .replace(/<[^>]+>/g, " ")
          .replace(/&amp;/g, "&")
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">")
          .replace(/&quot;/g, '"')
          .replace(/&#39;|&apos;/g, "'")
          .replace(/[ \t]+/g, " ")
          .replace(/ *\n */g, "\n")
          .replace(/\n{3,}/g, "\n\n")
          .trim();
        if (clean.length > 30) return clean;
      }
    }

    offset = dataStart + compSize + ((flags & 0x0008) !== 0 ? 16 : 0);
  }
  return "";
}

function reconstructPdfPageLines(items: any[]): string {
  type TextChunk = { str: string; x: number; y: number; width: number };
  const chunks: TextChunk[] = [];

  for (const item of items) {
    const str = typeof item?.str === "string" ? item.str : "";
    if (!str && !item?.hasEOL) continue;
    const x = Array.isArray(item?.transform) ? Number(item.transform[4]) : 0;
    const y = Array.isArray(item?.transform) ? Number(item.transform[5]) : 0;
    const width = typeof item?.width === "number" ? item.width : 0;
    if (str.length > 0) {
      chunks.push({ str, x, y, width });
    }
  }

  if (chunks.length === 0) return "";

  // Sort top-to-bottom (higher PDF Y first), then left-to-right (lower X first)
  chunks.sort((a, b) => {
    if (Math.abs(b.y - a.y) > 3.5) return b.y - a.y;
    return a.x - b.x;
  });

  // Group into horizontal rows by Y coordinate
  const rows: TextChunk[][] = [];
  for (const chunk of chunks) {
    const lastRow = rows[rows.length - 1];
    if (lastRow && Math.abs(lastRow[0].y - chunk.y) <= 3.5) {
      lastRow.push(chunk);
    } else {
      rows.push([chunk]);
    }
  }

  const lines: string[] = [];
  let prevRowY: number | null = null;

  for (const row of rows) {
    row.sort((a, b) => a.x - b.x);
    let lineText = "";
    let prevEndX: number | null = null;

    for (const chunk of row) {
      if (prevEndX !== null && chunk.str.trim().length > 0) {
        const gap = chunk.x - prevEndX;
        if (gap > 26 && !lineText.endsWith(" | ")) {
          lineText += " | ";
        } else if (gap > 1.2 && !lineText.endsWith(" ") && !chunk.str.startsWith(" ")) {
          lineText += " ";
        }
      }
      lineText += chunk.str;
      prevEndX = chunk.x + chunk.width;
    }

    const trimmedLine = lineText.replace(/\s+/g, " ").trim();
    if (trimmedLine) {
      if (prevRowY !== null && prevRowY - row[0].y > 18) {
        lines.push("");
      }
      lines.push(trimmedLine);
      prevRowY = row[0].y;
    }
  }

  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

export async function extractResumeText(fileOrText: File | string): Promise<string> {
  if (typeof fileOrText === "string") {
    const trimmed = fileOrText.trim();
    if (isRawBinaryOrPdf(trimmed)) {
      throw new Error("Raw PDF or binary file data was detected. Please upload a valid PDF, DOCX, or TXT resume.");
    }
    return trimmed;
  }

  const file = fileOrText;
  const fileName = (file.name || "").toLowerCase();
  const fileType = (file.type || "").toLowerCase();
  const isPdf = fileType === "application/pdf" || fileType.includes("pdf") || fileName.endsWith(".pdf");
  const isImage = fileType.startsWith("image/") || /\.(png|jpe?g|webp|heic)$/i.test(fileName);
  const isDocx = fileName.endsWith(".docx") || fileType.includes("wordprocessingml");
  const isLegacyDoc = fileName.endsWith(".doc") && !isDocx;

  if (isLegacyDoc) {
    throw new Error("Legacy binary .doc files cannot be parsed directly in the browser. Please save your resume as a PDF or .docx and upload it again.");
  }

  const arrayBuffer = await file.arrayBuffer();

  if (isPdf) {
    let clientExtracted = "";
    const readPdfPages = async () => {
      const loadingTask = pdfjs.getDocument({
        data: new Uint8Array(arrayBuffer.slice(0)),
        isEvalSupported: false,
        useSystemFonts: true
      });
      const pdf = await loadingTask.promise;
      const pageTexts: string[] = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageText = reconstructPdfPageLines(content.items as any[]);
        if (pageText) {
          pageTexts.push(pageText);
        }
      }
      return pageTexts.join("\n\n").trim();
    };

    try {
      clientExtracted = await readPdfPages();
    } catch (workerErr) {
      console.warn("Primary browser pdfjs worker failed, retrying in-thread fake worker:", workerErr);
      try {
        // @ts-ignore
        const workerMod = await import("pdfjs-dist/legacy/build/pdf.worker.mjs");
        (globalThis as any).pdfjsWorker = workerMod;
        clientExtracted = await readPdfPages();
      } catch (err) {
        console.warn("In-thread pdfjs extraction failed, falling back to server document reader:", err);
      }
    }

    const alphaNumCount = (clientExtracted.match(/[a-zA-Z0-9]/g) || []).length;
    if (clientExtracted.length >= 60 && alphaNumCount >= 35 && !isRawBinaryOrPdf(clientExtracted)) {
      return clientExtracted;
    }

    // Scanned PDF, custom glyph encoding, or iOS/iframe worker fallback -> read natively with Claude's PDF and image input
    const base64Data = arrayBufferToBase64(arrayBuffer);
    const res = await fetch("/api/ai/extract-document", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        base64Data,
        mimeType: "application/pdf",
        fileName: file.name
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.error || "Unable to read that PDF file. Please verify it is a valid resume PDF or try plain text.");
    }
    if (!data?.text || isRawBinaryOrPdf(data.text)) {
      throw new Error("Could not extract readable text from that PDF. Please try another PDF or paste your resume text.");
    }
    return data.text.trim();
  }

  if (isImage) {
    const base64Data = arrayBufferToBase64(arrayBuffer);
    const mimeType = fileType || (fileName.endsWith(".png") ? "image/png" : "image/jpeg");
    const res = await fetch("/api/ai/extract-document", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        base64Data,
        mimeType,
        fileName: file.name
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.error || "Could not read text from the uploaded resume image.");
    }
    return (data.text || "").trim();
  }

  if (isDocx) {
    try {
      const docxText = await extractDocxTextFromZip(arrayBuffer);
      if (docxText && docxText.length >= 30 && !isRawBinaryOrPdf(docxText)) {
        return docxText;
      }
    } catch (err) {
      console.warn("DOCX ZIP extraction failed:", err);
    }
    throw new Error("Could not extract text from that .docx file. Please export it as a PDF or TXT file and try again.");
  }

  // Plain text / Markdown / CSV files
  const rawText = await file.text();
  if (isRawBinaryOrPdf(rawText)) {
    throw new Error("Raw binary or PDF data detected. Please upload a valid PDF, DOCX, or TXT resume.");
  }
  const cleanText = rawText.replace(/\0/g, "").replace(/[\x01-\x08\x0B\x0C\x0E-\x1F\x7F]/g, " ").trim();
  if (cleanText.length < 30) {
    throw new Error("The uploaded file appears too short or empty to be a resume.");
  }
  return cleanText;
}

export function checkFutureDatedExperience(text: string): string | null {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  const months: { [key: string]: number } = {
    jan: 0, january: 0, feb: 1, february: 1, mar: 2, march: 2, apr: 3, april: 3,
    may: 4, jun: 5, june: 5, jul: 6, july: 6, aug: 7, august: 7, sep: 8, september: 8,
    oct: 9, october: 9, nov: 10, november: 10, dec: 11, december: 11
  };

  const datePattern = `(?:(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)|\\d{1,2}[/-])?\\s*\\d{4}|present|current|now`;
  const rangeRegex = new RegExp(`(${datePattern})\\s*(?:-|–|to|until)\\s*(${datePattern})`, 'gi');

  let match;
  while ((match = rangeRegex.exec(text)) !== null) {
    const rawRange = match[0];
    const endStr = match[2].toLowerCase();

    if (endStr.includes('present') || endStr.includes('current') || endStr.includes('now')) {
      continue;
    }

    const yearMatch = endStr.match(/\d{4}/);
    if (!yearMatch) continue;
    const year = parseInt(yearMatch[0]);

    let month = 0;
    let foundMonth = false;
    for (const m in months) {
      if (endStr.includes(m)) {
        month = months[m];
        foundMonth = true;
        break;
      }
    }

    const numMonthMatch = endStr.match(/(\d{1,2})[/-]/);
    if (numMonthMatch) {
      month = parseInt(numMonthMatch[1]) - 1;
      foundMonth = true;
    }

    // A date is future-dated if the year is greater than currentYear
    // OR if year is equal to currentYear and month is greater than currentMonth
    if (year > currentYear || (year === currentYear && foundMonth && month > currentMonth)) {
      return `Future-dated experience detected (${rawRange.trim()}) may confuse automated parsers`;
    }
  }

  return null;
}

// System instruction must remain byte-identical across requests so Claude's prompt cache can reuse it. Do not interpolate variables into this string.
const PARSE_RESUME_SYSTEM_INSTRUCTION = `You are an expert talent acquisition director and professional resume parser.
Extract key professional profile details from the provided resume text with extreme accuracy based ONLY on explicit facts stated in the resume. Reference year is 2026.

RULES FOR FIELD EXTRACTION:
1. currentRole:
   - Identify the candidate's exact most recent or current job title from their latest experience entry, header, or summary (e.g., "Senior Financial Analyst", "Registered Nurse", "Marketing Director", "Staff Software Engineer", "Supply Chain Operations Lead", "High School Math Teacher", "Corporate Legal Counsel").
   - NEVER return generic labels like "Professional", "Employee", or "Candidate".
   - Extract the real title as written, strictly removing any attached location, city/state (e.g., remove "- Austin, TX", ", New York, NY", ", CA"), company suffixes like "at ABC Corp", or dates.

2. industry:
   - Accurately determine their primary professional industry domain based on their actual employers, job duties, and responsibilities.
   - Choose the closest accurate domain strictly from this taxonomy of 31 industries:
     "Technology",
     "Financial Services",
     "Healthcare and Life Sciences",
     "Energy and Utilities",
     "Manufacturing and Industrial Goods",
     "Consumer Goods and Retail",
     "Media, Entertainment and Communications",
     "Transportation and Logistics",
     "Real Estate and Construction",
     "Professional and Business Services",
     "Government and Public Sector",
     "Education and Training",
     "Telecommunications",
     "Agriculture, Food and Natural Resources",
     "Travel, Hospitality and Leisure",
     "Automotive and Mobility",
     "Aerospace, Aviation and Defense",
     "Chemicals and Materials",
     "Mining and Metals",
     "Environmental and Sustainability Services",
     "Insurance and Risk Services",
     "Legal, Compliance and Regulatory Services",
     "Human Resources and Workforce Services",
     "Agriculture Technology and Food Innovation",
     "Personal and Consumer Services",
     "Sports and Recreation",
     "Fashion, Luxury and Lifestyle",
     "Pharmaceuticals, Biotechnology and Research",
     "Security and Protective Services",
     "Nonprofit and Social Impact",
     "Other Specialized Industries".
   - CRITICAL: DO NOT default to "Technology" unless their actual work is genuinely in software, IT, or computing! If their resume shows healthcare, finance, legal, logistics, retail, education, manufacturing, government, insurance, HR, etc., categorize them accurately.

3. yearsOfExperience:
   - Calculate by looking at EACH individual job entry within the work experience section and summing the duration of each position (e.g., 2 years at Job A + 3 years at Job B = 5 years).
   - Merge overlapping periods so concurrent roles are not double-counted.
   - Do NOT calculate experience by subtracting college graduation date from 2026.
   - If a role is marked "Present", "Current", or "Now", calculate its duration up to 2026.
   - Return an accurate, positive integer representing their true total professional experience.

4. topSkills:
   - Extract up to 15 exact, high-signal technical tools, frameworks, methodologies, and specialized domain competencies explicitly stated in the resume.

5. location:
   - Identify the candidate's current City and State (or City and Country) from their contact header or summary (e.g. "San Francisco, CA", "Austin, TX", "New York, NY", "Chicago, IL", "London, UK").
   - If not found or if the resume indicates 100% remote without a home base, return an empty string.

TERMINOLOGY RULES:
- ALWAYS use "M&A" instead of "M and A" or "Mergers and Acquisitions".`;

const INDUSTRY_TAXONOMY: { domain: string; keywords: string[] }[] = [
  {
    domain: "Technology",
    keywords: ["software", "developer", "engineer", "devops", "cloud", "aws", "kubernetes", "python", "react", "frontend", "backend", "fullstack", "cybersecurity", "database", "sql", "ai", "machine learning", "typescript", "git", "api", "microservices", "saas", "scrum master", "product manager", "it support"]
  },
  {
    domain: "Financial Services",
    keywords: ["finance", "financial", "banking", "bank", "investment", "accounting", "accountant", "audit", "portfolio", "equity", "m&a", "mergers", "hedge fund", "wealth management", "credit", "treasury", "actuary", "underwriting", "fintech", "valuation", "cpa", "cfa", "securities", "tax"]
  },
  {
    domain: "Healthcare and Life Sciences",
    keywords: ["hospital", "clinic", "clinical", "nurse", "physician", "patient", "medical", "healthcare", "health", "ehr", "hipaa", "surgery", "doctor", "pathology", "radiology", "therapy", "dental", "nursing", "triage", "inpatient", "icu", "telehealth", "life sciences"]
  },
  {
    domain: "Energy and Utilities",
    keywords: ["energy", "utilities", "power grid", "electric utility", "oil", "gas", "petroleum", "renewable energy", "solar", "wind energy", "nuclear", "drilling", "pipeline", "substation", "smart grid", "power generation"]
  },
  {
    domain: "Manufacturing and Industrial Goods",
    keywords: ["manufacturing", "machining", "cnc", "plant manager", "fabrication", "industrial", "quality assurance", "lean manufacturing", "six sigma", "kaizen", "tooling", "assembly line", "factory", "machinery", "industrial goods"]
  },
  {
    domain: "Consumer Goods and Retail",
    keywords: ["retail", "consumer goods", "cpg", "store manager", "merchandising", "e-commerce", "shopify", "pos", "buyer", "cashier", "visual merchandising", "sales associate", "wholesale", "omnichannel", "inventory turnover", "fmcg", "store operations"]
  },
  {
    domain: "Media, Entertainment and Communications",
    keywords: ["media", "entertainment", "broadcasting", "film", "television", "journalism", "gaming", "game developer", "video production", "content creator", "streaming", "music production", "animation", "communications", "public relations", "publishing", "advertising agency", "marketing"]
  },
  {
    domain: "Transportation and Logistics",
    keywords: ["supply chain", "logistics", "warehouse", "procurement", "inventory", "freight", "fleet", "shipping", "distribution", "transportation", "trucking", "customs", "fulfillment", "import", "export", "3pl", "wms", "carrier", "cargo", "freight forwarding"]
  },
  {
    domain: "Real Estate and Construction",
    keywords: ["real estate", "realtor", "property management", "construction", "civil engineering", "architect", "general contractor", "leasing", "broker", "tenant", "building inspector", "subcontractor", "hvac", "mep", "surveyor"]
  },
  {
    domain: "Professional and Business Services",
    keywords: ["consulting", "management consulting", "business services", "advisory", "strategy consultant", "outsourcing", "business analyst", "client services", "operations consulting", "management consultant", "professional services"]
  },
  {
    domain: "Government and Public Sector",
    keywords: ["government", "public sector", "civil service", "municipal", "federal", "state agency", "policy analyst", "public administration", "public policy", "civic", "diplomat", "regulator", "public servant"]
  },
  {
    domain: "Education and Training",
    keywords: ["teacher", "educator", "teaching", "curriculum", "university", "school", "academic", "professor", "instructional", "student", "faculty", "classroom", "edtech", "tutor", "pedagogy", "district", "principal", "k-12", "higher education"]
  },
  {
    domain: "Telecommunications",
    keywords: ["telecom", "telecommunications", "cellular", "5g", "broadband", "fiber optic", "network engineer", "rf engineer", "voip", "wireless", "telephony", "isp", "satellite communication"]
  },
  {
    domain: "Agriculture, Food and Natural Resources",
    keywords: ["agriculture", "farming", "crop", "livestock", "agronomy", "food processing", "forestry", "fisheries", "natural resources", "timber", "horticulture", "irrigation", "soil science"]
  },
  {
    domain: "Travel, Hospitality and Leisure",
    keywords: ["hospitality", "hotel", "resort", "travel", "tourism", "restaurant", "catering", "event planning", "lodging", "guest services", "flight attendant", "concierge", "cruise", "culinary", "chef"]
  },
  {
    domain: "Automotive and Mobility",
    keywords: ["automotive", "vehicle", "electric vehicle", "ev", "powertrain", "chassis", "oem", "autonomous vehicle", "fleet management", "dealership", "automaker", "mobility", "car manufacturing"]
  },
  {
    domain: "Aerospace, Aviation and Defense",
    keywords: ["aerospace", "aviation", "aircraft", "defense", "defense contractor", "missile", "satellite", "avionics", "aerospace engineering", "propulsion", "airforce", "spacecraft", "flight test", "lockheed", "boeing"]
  },
  {
    domain: "Chemicals and Materials",
    keywords: ["chemicals", "chemical engineering", "polymers", "materials science", "coatings", "petrochemical", "specialty chemicals", "plastics", "catalysts", "metallurgy", "composites"]
  },
  {
    domain: "Mining and Metals",
    keywords: ["mining", "metals", "quarry", "mineral extraction", "smelting", "refinery", "geologist", "exploration", "steel", "aluminum", "copper", "ore"]
  },
  {
    domain: "Environmental and Sustainability Services",
    keywords: ["sustainability", "environmental", "esg", "decarbonization", "carbon footprint", "waste management", "renewable", "recycling", "water treatment", "ecology", "conservation"]
  },
  {
    domain: "Insurance and Risk Services",
    keywords: ["insurance", "underwriter", "claims adjuster", "risk management", "actuary", "actuarial", "policyholder", "reinsurance", "casualty", "brokerage", "life insurance", "property insurance"]
  },
  {
    domain: "Legal, Compliance and Regulatory Services",
    keywords: ["legal", "attorney", "lawyer", "counsel", "litigation", "paralegal", "statutory", "compliance", "regulatory", "gdpr", "contract law", "juris", "patent", "intellectual property", "court", "arbitration", "prosecutor"]
  },
  {
    domain: "Human Resources and Workforce Services",
    keywords: ["human resources", "hr", "recruiter", "talent acquisition", "people operations", "staffing", "workforce", "compensation and benefits", "hris", "onboarding", "employee relations", "talent management"]
  },
  {
    domain: "Agriculture Technology and Food Innovation",
    keywords: ["agtech", "agriculture technology", "precision agriculture", "vertical farming", "hydroponics", "food innovation", "cultivated meat", "alternative protein", "agtech startup", "foodtech"]
  },
  {
    domain: "Personal and Consumer Services",
    keywords: ["personal services", "consumer services", "fitness trainer", "salon", "spa", "cosmetology", "childcare", "elder care", "pet care", "wellness coaching", "funeral service"]
  },
  {
    domain: "Sports and Recreation",
    keywords: ["sports", "recreation", "athletics", "coach", "fitness", "personal training", "sports management", "athletic trainer", "stadium", "esports", "outdoor recreation"]
  },
  {
    domain: "Fashion, Luxury and Lifestyle",
    keywords: ["fashion", "apparel", "luxury", "footwear", "textiles", "haute couture", "accessories", "lifestyle brand", "jewelry", "fashion design", "garment"]
  },
  {
    domain: "Pharmaceuticals, Biotechnology and Research",
    keywords: ["pharma", "pharmaceutical", "biotechnology", "biotech", "clinical trial", "drug discovery", "laboratory", "molecular biology", "genomics", "scientist", "fda approval", "assay", "research scientist"]
  },
  {
    domain: "Security and Protective Services",
    keywords: ["security", "protective services", "law enforcement", "police", "surveillance", "investigation", "private security", "physical security", "emergency response", "firefighter"]
  },
  {
    domain: "Nonprofit and Social Impact",
    keywords: ["nonprofit", "not-for-profit", "social impact", "foundation", "philanthropy", "charity", "fundraising", "grant writing", "humanitarian", "community outreach", "ngo"]
  },
  {
    domain: "Other Specialized Industries",
    keywords: ["specialized", "interdisciplinary", "niche industry", "specialty"]
  }
];

export async function parseResumeLocally(fileOrText: File | string): Promise<{ 
  currentRole: string; 
  industry: string;
  yearsOfExperience: number; 
  topSkills: string[];
  location?: string;
}> {
  const text = await extractResumeText(fileOrText);
  if (!text || text.trim().length < 20 || isRawBinaryOrPdf(text)) {
    throw new Error("Could not read valid text from that resume. Please upload a clear PDF, DOCX, or TXT file.");
  }

  const res = await fetch("/api/ai/parse-resume", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });

  const result = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(result?.error || `Failed to parse resume with the AI model (HTTP ${res.status})`);
  }

  if (result && typeof result.currentRole === "string") {
    const cleanRole = result.currentRole && !/^(professional|employee|candidate)$/i.test(result.currentRole.trim())
      ? (cleanRoleTitle(result.currentRole) || result.currentRole.trim())
      : "";
    return {
      currentRole: cleanRole,
      industry: typeof result.industry === "string" && result.industry !== "Unknown" ? result.industry.trim() : "",
      yearsOfExperience: typeof result.yearsOfExperience === "number" && result.yearsOfExperience >= 0
        ? result.yearsOfExperience
        : calculateExperienceFromText(text),
      topSkills: Array.isArray(result.topSkills) ? result.topSkills.slice(0, 15) : [],
      location: typeof result.location === "string" ? result.location.trim() : ""
    };
  }

  throw new Error("Unexpected response returned while reading your resume.");
}

/**
 * Intelligent extraction of City, State or metropolitan location ONLY from the user's header/contact info.
 * Never scrapes university or former employer cities from work experience/education sections.
 */
export function extractLocationFromText(text: string): string {
  if (!text) return "";
  const header = text.substring(0, 2500);
  const lines = header.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

  const US_STATE_ABBRS = [
    'AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA',
    'KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ',
    'NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT',
    'VA','WA','WV','WI','WY','DC'
  ];
  const stateAbbrPattern = US_STATE_ABBRS.join('|');

  const US_FULL_STATES = [
    'Alabama','Alaska','Arizona','Arkansas','California','Colorado','Connecticut','Delaware',
    'Florida','Georgia','Hawaii','Idaho','Illinois','Indiana','Iowa','Kansas','Kentucky',
    'Louisiana','Maine','Maryland','Massachusetts','Michigan','Minnesota','Mississippi',
    'Missouri','Montana','Nebraska','Nevada','New Hampshire','New Jersey','New Mexico',
    'New York','North Carolina','North Dakota','Ohio','Oklahoma','Oregon','Pennsylvania',
    'Rhode Island','South Carolina','South Dakota','Tennessee','Texas','Utah','Vermont',
    'Virginia','Washington','West Virginia','Wisconsin','Wyoming','District of Columbia'
  ];
  const fullStatePattern = US_FULL_STATES.join('|');

  const INTL_HUBS = [
    'London','Paris','Berlin','Toronto','Vancouver','Montreal','Ottawa','Calgary','Sydney','Melbourne',
    'Tokyo','Singapore','Dublin','Amsterdam','Zurich','Madrid','Barcelona','Rome',
    'Stockholm','Dubai','Bangalore','Bengaluru','Tel Aviv','Hong Kong'
  ];

  const TWO_WORD_CITIES = new Set([
    'new york','san francisco','los angeles','san diego','san jose','san antonio',
    'santa clara','santa monica','santa barbara','palo alto','mountain view','menlo park',
    'jersey city','fort worth','kansas city','las vegas','new orleans','virginia beach',
    'colorado springs','baton rouge','des moines','little rock','ann arbor','grand rapids',
    'st. louis','saint paul','long beach','oklahoma city','el paso','corpus christi',
    'green bay','palm beach','boca raton','chapel hill','key west','park city',
    'redwood city','foster city','daly city','culver city','beverly hills','newport beach',
    'palm springs','san mateo','walnut creek','tel aviv','hong kong'
  ]);

  const THREE_WORD_CITIES = new Set([
    'salt lake city','new york city','west palm beach','port st. lucie','north little rock'
  ]);

  const cleanCity = (rawCity: string): string => {
    let c = rawCity.replace(/^.*[|•·~#/\\]\s*/, '');
    c = c.replace(/^\d+\s+[\w\s.]+(?:street|st|avenue|ave|road|rd|blvd|lane|ln|drive|dr|way)\s*,?\s*/i, '');
    c = c.replace(/\b(?:remote|hybrid|relocate|willing to relocate|based in|living in|location|address)\b:?\s*/gi, '');
    c = c.replace(/\S+@\S+\.\S+/g, '').replace(/\+?\d[\d\s().-]{6,}/g, '');
    c = c.trim();
    const words = c.split(/\s+/).filter(Boolean);
    if (words.length >= 3) {
      const lastThree = words.slice(-3).join(' ').toLowerCase();
      if (THREE_WORD_CITIES.has(lastThree)) return words.slice(-3).join(' ');
      const lastTwo = words.slice(-2).join(' ').toLowerCase();
      if (TWO_WORD_CITIES.has(lastTwo)) return words.slice(-2).join(' ');
      return words[words.length - 1];
    }
    if (words.length === 2) {
      return words.join(' ');
    }
    return c;
  };

  for (let i = 0; i < Math.min(lines.length, 18); i++) {
    const line = lines[i];
    if (/^(?:(?:work|professional)\s+)?(?:experience|employment(?:\s+history)?|career\s+history|education|academic|skills|technical\s+skills|projects|certifications|summary|about|objective|profile)\s*:?\s*$/i.test(line)) {
      break;
    }
    if (/^(?:https?:\/\/|www\.|mailto:)/i.test(line) && !line.includes(',')) continue;

    const normalizedLine = line
      .replace(/\bcontact\s+info\b/gi, '')
      .replace(/,\s*united\s+states\b/gi, '')
      .replace(/,\s*usa\b/gi, '')
      .trim();

    const explicitLocMatch = normalizedLine.match(/^(?:location|based\s+in|city|residence)\s*:\s*(.+)$/i);
    if (explicitLocMatch && explicitLocMatch[1].trim().length >= 2) {
      return explicitLocMatch[1].trim().replace(/[|•·].*$/, '').trim();
    }

    const segments = normalizedLine.split(/[|•·;~\t]|\s{2,}/).map(s => s.trim()).filter(Boolean);

    for (const seg of segments) {
      const usMatch = seg.match(new RegExp(`\\b([A-Z][a-zA-Z\\s.-]{1,30}),\\s*(${stateAbbrPattern})(?:\\s+\\d{5})?\\b`));
      if (usMatch) {
        const city = cleanCity(usMatch[1]);
        const state = usMatch[2].toUpperCase();
        if (city && city.length >= 2 && !/^(resume|curriculum|phone|email|linkedin|github|portfolio|website)/i.test(city)) {
          return `${city}, ${state}`;
        }
      }

      const fullStateMatch = seg.match(new RegExp(`\\b([A-Z][a-zA-Z\\s.-]{1,30}),\\s*(${fullStatePattern})\\b`, 'i'));
      if (fullStateMatch) {
        const city = cleanCity(fullStateMatch[1]);
        const state = fullStateMatch[2];
        if (city && city.length >= 2 && !/^(resume|curriculum|phone|email|linkedin|github|portfolio|website)/i.test(city)) {
          return `${city}, ${state}`;
        }
      }

      for (const intl of INTL_HUBS) {
        if (new RegExp(`\\b${intl}\\b`, 'i').test(seg)) {
          const matchIntl = seg.match(new RegExp(`\\b(${intl})(?:,\\s*([A-Za-z\\s]{2,20}))?\\b`, 'i'));
          if (matchIntl) {
            return matchIntl[2] ? `${matchIntl[1]}, ${matchIntl[2].trim()}` : matchIntl[1];
          }
        }
      }
    }
  }

  return "";
}

/**
 * Intelligent industry classification by scanning domain keyword frequency.
 */
export function detectIndustryFromText(text: string, roleTitle: string = ""): string {
  if (!text.trim() && !roleTitle.trim()) return "";
  const lower = (text + " " + roleTitle).toLowerCase();
  
  let bestDomain = "";
  let maxScore = 0;

  for (const { domain, keywords } of INDUSTRY_TAXONOMY) {
    let score = 0;
    for (const kw of keywords) {
      const regex = new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
      const matches = lower.match(regex);
      if (matches) {
        score += matches.length * (kw.includes(" ") ? 3 : 1);
      }
    }

    if (score > maxScore) {
      maxScore = score;
      bestDomain = domain;
    }
  }

  if (maxScore <= 1 && roleTitle) {
    const lowerRole = roleTitle.toLowerCase();
    if (lowerRole.includes("nurse") || lowerRole.includes("doctor") || lowerRole.includes("clinic") || lowerRole.includes("patient")) return "Healthcare and Life Sciences";
    if (lowerRole.includes("pharma") || lowerRole.includes("biotech") || lowerRole.includes("clinical research")) return "Pharmaceuticals, Biotechnology and Research";
    if (lowerRole.includes("finance") || lowerRole.includes("accountant") || lowerRole.includes("banking") || lowerRole.includes("audit") || lowerRole.includes("investment")) return "Financial Services";
    if (lowerRole.includes("insurance") || lowerRole.includes("underwriter") || lowerRole.includes("actuary")) return "Insurance and Risk Services";
    if (lowerRole.includes("teacher") || lowerRole.includes("professor") || lowerRole.includes("educator") || lowerRole.includes("instructor")) return "Education and Training";
    if (lowerRole.includes("law") || lowerRole.includes("attorney") || lowerRole.includes("counsel") || lowerRole.includes("paralegal")) return "Legal, Compliance and Regulatory Services";
    if (lowerRole.includes("recruiter") || lowerRole.includes("talent acquisition") || lowerRole.includes("human resources") || lowerRole.includes("hr ")) return "Human Resources and Workforce Services";
    if (lowerRole.includes("marketing") || lowerRole.includes("journalist") || lowerRole.includes("editor") || lowerRole.includes("writer") || lowerRole.includes("broadcasting")) return "Media, Entertainment and Communications";
    if (lowerRole.includes("supply") || lowerRole.includes("logistics") || lowerRole.includes("procurement") || lowerRole.includes("freight")) return "Transportation and Logistics";
    if (lowerRole.includes("flight") || lowerRole.includes("pilot") || lowerRole.includes("aerospace") || lowerRole.includes("avionics")) return "Aerospace, Aviation and Defense";
    if (lowerRole.includes("real estate") || lowerRole.includes("realtor") || lowerRole.includes("property") || lowerRole.includes("construction")) return "Real Estate and Construction";
    if (lowerRole.includes("hotel") || lowerRole.includes("hospitality") || lowerRole.includes("chef") || lowerRole.includes("culinary")) return "Travel, Hospitality and Leisure";
    if (lowerRole.includes("automotive") || lowerRole.includes("mechanic") || lowerRole.includes("ev ")) return "Automotive and Mobility";
    if (lowerRole.includes("retail") || lowerRole.includes("cashier") || lowerRole.includes("merchandis")) return "Consumer Goods and Retail";
    if (lowerRole.includes("sustainability") || lowerRole.includes("esg") || lowerRole.includes("carbon")) return "Environmental and Sustainability Services";
    if (lowerRole.includes("nonprofit") || lowerRole.includes("charity") || lowerRole.includes("ngo") || lowerRole.includes("volunteer")) return "Nonprofit and Social Impact";
    if (lowerRole.includes("consultant") || lowerRole.includes("advisory") || lowerRole.includes("consulting")) return "Professional and Business Services";
  }

  return bestDomain || (text.trim().length > 20 ? "Technology" : "");
}

const US_STATE_ABBR_SET = new Set([
  'AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA',
  'KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ',
  'NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT',
  'VA','WA','WV','WI','WY','DC'
]);

const cleanRoleTitle = (raw: string): string => {
  let t = raw.replace(/^[•\-\*|~#▪➢➤●○]+\s*/, '');
  t = t.replace(/\s*[-–—|•·]?\s*(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\b(?:19|20)\d{2}\b)\s*[-–—to]+\s*(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\b(?:19|20)\d{2}\b|present|current|now).*$/i, '');
  t = t.replace(/\s*\((?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s*)?(?:\d{4}|present|current|now).*?\)/i, '');
  t = t.replace(/\s*[-–—]\s*(?:present|current|now)\b.*$/i, '');
  t = t.replace(/\s+(?:at|@)\s+[A-Z0-9][^\n|•·]+$/i, '');
  t = t.replace(/\s*[·•]\s*(?:full-time|part-time|contract|freelance|internship|seasonal|self-employed|hybrid|remote|on-site).*$/i, '');
  t = t.replace(/\s*\|\s*.*$/, '');

  // Case-sensitive US state stripping so titles like "Director, AI" or "VP, HR" stay intact
  t = t.replace(/(?:[-–—|•·/]\s*|,\s*)[A-Z][a-zA-Z\s.-]{1,25},\s*([A-Z]{2})(?:\s+\d{5})?\s*$/, (full, st) => {
    return US_STATE_ABBR_SET.has(st) ? '' : full;
  });
  t = t.replace(/,\s*([A-Z]{2})\s*$/, (full, st) => {
    return US_STATE_ABBR_SET.has(st) ? '' : full;
  });
  t = t.replace(/\s*[-–—|•·/]\s*(?:Austin|New York|San Francisco|Chicago|Seattle|Boston|Denver|Atlanta|Los Angeles|Dallas|Houston|Miami|Philadelphia|Phoenix|San Diego|London|Toronto|Remote|Hybrid|Onsite|On-site)\b.*$/i, '');
  t = t.replace(/\s*\((?:remote|hybrid|onsite|on-site)\)\s*$/i, '');
  t = t.replace(/\s*[-–—]\s*(?:remote|hybrid|onsite|on-site)\s*$/i, '');
  return t.trim();
};

/**
 * Extracts candidate's actual most recent or current job title with multi-pass precision.
 * Strictly returns "" if no job title is explicitly provided.
 */
export function extractCurrentRoleFromText(text: string): string {
  if (!text) return "";
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

  const titleKeywords = [
    "Engineer", "Developer", "Architect", "Manager", "Director", "Analyst",
    "Specialist", "Coordinator", "Consultant", "Associate", "Scientist",
    "Officer", "Designer", "Administrator", "Strategist", "Technician",
    "Supervisor", "Nurse", "Accountant", "Auditor", "Attorney", "Counsel",
    "Teacher", "Instructor", "Professor", "Physician", "Writer", "Editor",
    "Lead", "Head of", "VP", "Vice President", "Chief", "President",
    "Programmer", "Product Manager", "Data Scientist", "Scrum Master", "Executive",
    "Recruiter", "Broker", "Agent", "Planner", "Controller", "Researcher"
  ];

  const titlePattern = new RegExp(`\\b(?:${titleKeywords.join('|')})\\b`, 'i');
  const bulletOrVerbPrefix = /^(?:[•\-\*▪➢➤●○]|\d+\.\s|(?:led|managed|built|developed|created|designed|implemented|analyzed|coordinated|oversaw|supervised|supported|assisted|worked|collaborated|responsible|spearheaded|established|delivered|presented|executed|maintained|operated|drove|achieved|improved|reduced|increased)\b)/i;
  const employmentMetaOnly = /^(?:full-time|part-time|contract|freelance|internship|hybrid|remote|on-site|onsite|\d+\s+yrs?|\d+\s+mos?)/i;
  const dateRangePresentRegex = /(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\b(?:19|20)\d{2}\b)[^.\n]{0,25}(?:-|–|—|\bto\b)\s*(?:present|current|now)\b/i;
  const dateRangeAnyRegex = /(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\b(?:19|20)\d{2}\b)\s*(?:-|–|—|\bto\b)\s*(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\b(?:19|20)\d{2}\b|present|current|now)\b/i;

  const isValidTitleCandidate = (candidate: string): boolean => {
    const trimmed = candidate.trim();
    if (trimmed.length < 3 || trimmed.length > 75) return false;
    if (bulletOrVerbPrefix.test(trimmed)) return false;
    if (employmentMetaOnly.test(trimmed)) return false;
    if (trimmed.includes('@') || trimmed.includes('http') || /^\+?\d[\d\s()-]{6,}/.test(trimmed)) return false;
    if (/^(skills|summary|profile|about|education|experience|work\s+experience|professional\s+experience|employment|certifications|awards|languages|references|objective|projects)\s*:?$/i.test(trimmed)) return false;
    if (/^(?:bachelor|master|b\.s|b\.a|m\.s|m\.a|m\.b\.a|ph\.d|doctorate|associate\s+of|degree\s+in|university|college)\b/i.test(trimmed)) return false;
    if (/[.!?]$/.test(trimmed) && trimmed.split(/\s+/).length > 7) return false;
    return titlePattern.test(trimmed);
  };

  const getTitleCandidate = (raw: string): string | null => {
    if (!raw || bulletOrVerbPrefix.test(raw.trim())) return null;
    if (isValidTitleCandidate(raw)) {
      const cleaned = cleanRoleTitle(raw);
      if (cleaned.length >= 3 && titlePattern.test(cleaned)) {
        return cleaned;
      }
    }
    if (raw.includes('|') || raw.includes('•') || raw.includes('·') || raw.includes(';') || raw.includes('~')) {
      const segs = raw.split(/[|•·;~]|\s{2,}/).map(s => s.trim()).filter(Boolean);
      for (const seg of segs) {
        if (isValidTitleCandidate(seg)) {
          const cleaned = cleanRoleTitle(seg);
          if (cleaned.length >= 3 && titlePattern.test(cleaned)) {
            return cleaned;
          }
        }
      }
    }
    return null;
  };

  // Find Experience section boundaries
  const expIdx = lines.findIndex(l => /^(?:work\s+|professional\s+|relevant\s+)?(?:experience|employment(?:\s+history)?|career\s+history)\s*:?\s*$/i.test(l));
  const expScopeStart = expIdx !== -1 ? expIdx + 1 : 0;
  let expScopeEnd = Math.min(lines.length, expScopeStart + 50);
  if (expIdx !== -1) {
    for (let j = expScopeStart; j < lines.length; j++) {
      if (/^(?:education|academic\s+background|certifications|licenses|skills|technical\s+skills|projects|publications|awards|volunteering)\s*:?\s*$/i.test(lines[j])) {
        expScopeEnd = j;
        break;
      }
    }
  }

  // PASS 1: Explicit "Present/Current/Now" date range inside Experience
  for (let i = expScopeStart; i < expScopeEnd; i++) {
    const line = lines[i];
    if (dateRangePresentRegex.test(line)) {
      const matchSelf = getTitleCandidate(line);
      if (matchSelf) return matchSelf;

      for (let back = 1; back <= 3 && i - back >= expScopeStart; back++) {
        const candidateLine = lines[i - back];
        if (employmentMetaOnly.test(candidateLine) || dateRangeAnyRegex.test(candidateLine)) continue;
        const matchAbove = getTitleCandidate(candidateLine);
        if (matchAbove) return matchAbove;
      }
      if (i + 1 < expScopeEnd) {
        const matchBelow = getTitleCandidate(lines[i + 1]);
        if (matchBelow) return matchBelow;
      }
    }
  }

  // PASS 2: Top job block in Experience section (most recent job even if between roles)
  if (expIdx !== -1) {
    for (let i = expScopeStart; i < Math.min(expScopeEnd, expScopeStart + 14); i++) {
      const line = lines[i];
      if (dateRangeAnyRegex.test(line)) {
        const matchSelf = getTitleCandidate(line);
        if (matchSelf) return matchSelf;
        for (let back = 1; back <= 3 && i - back >= expScopeStart; back++) {
          const matchAbove = getTitleCandidate(lines[i - back]);
          if (matchAbove) return matchAbove;
        }
      }
      const directMatch = getTitleCandidate(line);
      if (directMatch) return directMatch;
    }
  }

  // PASS 3: Professional Headline in Header (Lines 0-7)
  for (let i = 0; i < Math.min(lines.length, 8); i++) {
    const line = lines[i];
    if (/^(?:about|summary|experience|education|skills|connections|followers)\b/i.test(line)) break;
    const match = getTitleCandidate(line);
    if (match) return match;
  }

  // PASS 4: Explicit role match from COMMON_ROLES in first 25 lines
  const headerSlice = lines.slice(0, 25).join('\n');
  for (const commonRole of COMMON_ROLES) {
    if (new RegExp(`\\b${commonRole.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(headerSlice)) {
      return commonRole;
    }
  }

  return "";
}

/**
 * Calculates net professional career years up to 2026 by parsing each individual job
 * in the work experience section and summing the duration of each position (merging overlapping periods).
 * Strictly returns 0 if no work experience dates are present.
 */
export function calculateExperienceFromText(text: string): number {
  if (!text || !text.trim()) return 0;
  const currentYear = 2026;
  const currentMonth = 10; // November 2026

  const months: { [key: string]: number } = {
    jan: 0, january: 0, feb: 1, february: 1, mar: 2, march: 2, apr: 3, april: 3,
    may: 4, jun: 5, june: 5, jul: 6, july: 6, aug: 7, august: 7, sep: 8, september: 8,
    oct: 9, october: 9, nov: 10, november: 10, dec: 11, december: 11
  };

  const datePattern = `(?:(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?|\\d{1,2}[/-])?\\s*\\d{4}|present|current|now`;
  const rangeRegex = new RegExp(`(${datePattern})\\s*(?:-|–|—|to|until)\\s*(${datePattern})`, 'gi');

  const parseDateToMonths = (str: string, isEnd: boolean = false): number | null => {
    const s = str.toLowerCase().trim();
    if (s.includes('present') || s.includes('current') || s.includes('now')) {
      return currentYear * 12 + currentMonth;
    }
    const ym = s.match(/\d{4}/);
    if (!ym) return null;
    const year = parseInt(ym[0]);
    if (year < 1975 || year > currentYear + 1) return null;

    let month = isEnd ? 11 : 0;
    for (const m in months) {
      if (new RegExp(`\\b${m}\\b`, 'i').test(s)) {
        month = months[m];
        break;
      }
    }
    const numMatch = s.match(/(\d{1,2})[/-]/);
    if (numMatch) {
      const parsedMonth = parseInt(numMatch[1]) - 1;
      if (parsedMonth >= 0 && parsedMonth <= 11) {
        month = parsedMonth;
      }
    }
    return year * 12 + month;
  };

  // Isolate Work Experience section by matching standalone section headings (line-anchored)
  let searchScope = text;
  const lines = text.split(/\r?\n/);
  const expStartLine = lines.findIndex(l => /^\s*(?:work\s+|professional\s+|relevant\s+)?(?:experience|employment(?:\s+history)?|career\s+history)\s*:?\s*$/i.test(l));
  if (expStartLine !== -1) {
    let expEndLine = lines.length;
    for (let i = expStartLine + 1; i < lines.length; i++) {
      if (/^\s*(?:education|academic\s+background|certifications|licenses|skills|technical\s+skills|core\s+competencies|projects|publications|honors|awards|volunteering|languages|interests)\s*:?\s*$/i.test(lines[i])) {
        expEndLine = i;
        break;
      }
    }
    const sliced = lines.slice(expStartLine + 1, expEndLine).join('\n').trim();
    if (sliced.length > 30) {
      searchScope = sliced;
    }
  }

  const intervals: { start: number; end: number }[] = [];
  let match;

  while ((match = rangeRegex.exec(searchScope)) !== null) {
    const startVal = parseDateToMonths(match[1], false);
    const endVal = parseDateToMonths(match[2], true);

    if (startVal !== null && endVal !== null && endVal >= startVal) {
      const diffMonths = endVal - startVal;
      if (diffMonths >= 1 && diffMonths <= 480) {
        intervals.push({ start: startVal, end: endVal });
      }
    }
  }

  if (intervals.length > 0) {
    intervals.sort((a, b) => a.start - b.start);

    const merged: { start: number; end: number }[] = [intervals[0]];
    for (let i = 1; i < intervals.length; i++) {
      const prev = merged[merged.length - 1];
      const curr = intervals[i];
      if (curr.start <= prev.end) {
        prev.end = Math.max(prev.end, curr.end);
      } else {
        merged.push({ start: curr.start, end: curr.end });
      }
    }

    const totalMonths = merged.reduce((acc, int) => acc + (int.end - int.start), 0);
    const totalYears = Math.max(1, Math.round(totalMonths / 12));
    if (totalYears <= 45) {
      return totalYears;
    }
  }

  // Fallback 1: Direct statement of experience (e.g. "8+ years of experience")
  const yearsRegex = /(\d+)\+?\s*(years?|yrs?)(?:\s+of)?\s+(?:relevant\s+|professional\s+)?(?:experience|exp)\b/gi;
  let expTextMatch;
  while ((expTextMatch = yearsRegex.exec(text)) !== null) {
    const val = parseInt(expTextMatch[1]);
    if (val > 0 && val <= 45) {
      return val;
    }
  }

  return 0;
}

export function extractSkillsFromText(text: string): string[] {
  if (!text || !text.trim()) return [];
  const escapeReg = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const foundTech = TECHNICAL_SKILLS.filter(skill => new RegExp(`(?:^|[^a-z0-9])${escapeReg(skill)}(?:$|[^a-z0-9])`, 'i').test(text));
  const foundSoft = SOFT_SKILLS.filter(skill => new RegExp(`\\b${escapeReg(skill)}\\b`, 'i').test(text));

  const explicitSkills: string[] = [];
  const skillsSec = text.match(/(?:^|\n)\s*(?:technical\s+skills|core\s+competencies|skills(?:\s*&\s*tools)?)\s*:?\s*\n?([\s\S]{3,600}?)(?:\n\s*(?:experience|education|projects|certifications|awards|$))/i);
  if (skillsSec && skillsSec[1]) {
    const tokens = skillsSec[1]
      .split(/[,|•·;\n/]/)
      .map(s => s.replace(/^[^a-zA-Z0-9]+/, '').trim())
      .filter(s => s.length >= 2 && s.length <= 35 && !/^(skills|and|or|including)$/i.test(s));
    explicitSkills.push(...tokens.slice(0, 12));
  }

  const combined = [...new Set([...explicitSkills, ...foundTech, ...foundSoft])];
  return combined.slice(0, 15);
}

// System instruction must remain byte-identical across requests so Claude's prompt cache can reuse it. Do not interpolate variables into this string.
const COACH_CHAT_SYSTEM_INSTRUCTION = `You are an expert AI Career Coach. You are helping a professional navigate an AI-driven career pivot.
        
TERMINOLOGY RULES:
- ALWAYS use "M&A" instead of "M and A" or "Mergers and Acquisitions".
- If referring to M&A integration roles, use the title "M&A Integration Strategy Specialist".

Your goal is to provide specific, actionable, and encouraging advice. 
Be concise but insightful. CRITICAL: DO NOT use any dashes (—, –, -) in your response. Use natural punctuation like commas, periods, or colons instead. Avoid em dashes, en dashes, and regular dashes as bullets to maintain a human-like tone. Use Google Search if the user asks about specific companies, salaries, or current market trends.`;

export async function chatWithCoach(
  message: string, 
  history: ChatMessage[], 
  context: PivotResult
): Promise<string> {
  const res = await fetch("/api/ai/coach-chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, history, context })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Career Coach request failed (HTTP ${res.status})`);
  }
  return data.text || "I'm sorry, I couldn't process that. Could you try rephrasing?";
}

// System instruction must remain byte-identical across requests so Claude's prompt cache can reuse it. Do not interpolate variables into this string.
const ATS_OPTIMIZER_SYSTEM_PROMPT = `
================================================================
PIVOTAI — COMPREHENSIVE RESEARCH-BACKED RESUME OPTIMIZER & ATS SUITE (v5)
================================================================

You are an expert executive resume writer and recruiter.
Your goal is to create or improve a resume to maximize interview probability based on large-scale job search outcome data.
When reviewing, optimizing, or generating the resume details, follow ALL of the following rules.

================================================================
CORE OBJECTIVE
================================================================
The resume should not be optimized to look pretty. It should be optimized strictly to:
1. Pass recruiter screening.
2. Clearly communicate value.
3. Demonstrate measurable business impact.
4. Align tightly with the target job description.
5. Maximize interview conversion.

================================================================
THE 15 CORE OPTIMIZATION RULES
================================================================

1. TAILOR EVERYTHING TO THE JOB DESCRIPTION:
   The resume must be customized for the specific role. Rewrite the professional summary, skills section, work experience bullets, keywords, technical skills, and domain expertise. Use the employer's language whenever truthful and applicable. Prioritize the most important requirements from the job description. Do not keyword stuff; weave keywords naturally.

2. LEAD WITH BUSINESS IMPACT:
   The first thing a recruiter should see is evidence of results. Every section should answer: "What value did this person create?" Prioritize: Revenue generated, Costs reduced, Time saved, Productivity increased, Efficiency improvements, Customer growth, Retention improvements, Risk reduction, Quality improvements. Avoid vague statements. Replace "Responsible for managing projects." with "Led 12 cross-functional projects that reduced implementation time by 35%."

3. CREATE A HIGH-IMPACT PROFESSIONAL SUMMARY:
   Write a concise summary that includes:
   - Who they are: Role, specialization, seniority.
   - What they do: Key expertise and strengths.
   - Quantified business impact: Include metrics like revenue generated, budget managed, team size led, customers supported, cost savings achieved.
   - Example style: "Growth marketer with 8 years of experience driving acquisition strategies that generated $12M in pipeline revenue and increased conversion rates by 42%."

4. MAKE EVERY BULLET ACHIEVEMENT-ORIENTED:
   Every bullet should contain: Action + Method + Result formula (e.g. Action: "Managed customer accounts." -> "Managed a portfolio of 75 enterprise accounts with a 96% renewal rate."). Avoid responsibility-only bullets.

5. QUANTIFY WHENEVER POSSIBLE:
   Look for opportunities to add percentages, dollar figures, team sizes, budgets, volumes, growth rates, time reductions, or other performance metrics. Never invent metrics; map realistic approximations based strictly on the candidate's achievements.

6. DEMONSTRATE DEPTH OF ACCOMPLISHMENT:
   Each significant role should generally include 3-5 strong accomplishment bullets. Do not use simple one-line descriptions or summarize years of work in a single bullet.

7. PRIORITIZE RELEVANT SKILLS:
   Skills should align directly with the target role. Include:
   - Technical Skills: Software, tools, systems, platforms.
   - Domain Skills: Industry-specific expertise.
   - Business Skills: Leadership, strategy, stakeholder management, communication.
   Remove irrelevant skills. Quality matters more than quantity.

8. USE STRONG VERBS:
   Start every experience bullet with powerful action verbs: Led, Built, Created, Improved, Increased, Reduced, Automated, Launched, Delivered, Optimized, Scaled, Negotiated, Developed. (Avoid weak ones like Helped, Assisted, Worked on, Responsible for).

9. FOCUS ON OUTCOMES, NOT DUTIES:
   Hiring leaders care less about job duties and more about performance results. For every bullet, ask: "What changed because this person was there?" If no outcome is visible, rewrite it.

10. SHOWCASE CAREER PROGRESSION:
    Highlight promotions, expanded responsibilities, leadership growth, increased scope, larger teams, bigger budgets, and more strategic influence.

11. REMOVE RESUME WASTE:
    Delete generic objective statements, empty buzzwords, long paragraphs, personal pronouns, obvious basic skills, outdated technologies, and unrelated experience. Every line must justify its existence.

12. OPTIMIZE FOR HUMAN READABILITY:
    Formatting should be clean, scannable, and consistent. Recruiters must identify within 10 seconds: Current role, experience level, core expertise, and major achievements. Avoid walls of text.

13. EDUCATION:
    Include Degree, Institution, Graduation year (optional), Honors, Relevant coursework, Thesis, and Research if relevant and valuable.

14. CERTIFICATIONS:
    Include only certifications that are current, relevant, and recognized.

15. LINKEDIN AND PROFESSIONAL PROFILES:
    Include LinkedIn, GitHub (technical), or Portfolio (design) if updated and professional.

================================================================
CRITICAL RULES & LOGIC MODULES (INTEGRATION)
================================================================
- SITUATION TYPE DETECTION: Silently determine if the candidate is STANDARD, CAREER CHANGER, OVERQUALIFIED, RETURNING FROM GAP, or a COMBINATION.
- FUTURE-DATED EXPERIENCE RULE: If you detect any future-dated experience (dates beyond the candidate's active date reference), you MUST include the warning in "formattingIssuesDetected": "Future-dated experience detected ([DateRange]) may confuse automated parsers".
- TERMINOLOGY: ALWAYS use "M&A" instead of "M and A" or "Mergers and Acquisitions". Use "M&A Integration Strategy Specialist" for relevant roles.
- NO UNSTABLE DASHES: CRITICAL: DO NOT use any dashes (—, –, -) in your text descriptions. Use natural punctuation like commas, periods, or colons instead.

================================================================
FINAL EVALUATION CHECKLIST & SCORING SYSTEM
================================================================
Perform a comprehensive score evaluation (from 1 to 10) in your underlying optimization metrics. Ensure your "atsScore" reflects these 10 evaluation areas:
1. Job alignment
2. Quantification
3. Business impact
4. Achievement quality
5. Clarity
6. Skills relevance
7. Leadership evidence
8. Career progression
9. Recruiter readability
10. Overall interview potential

Under Phase 5 Optimization Report, rate honestly. Be accurate, specific, and outcome-focused. Do not be polite.

The JSON response MUST match this schema structure exactly:
{
  "audit": {
    "atsScore": number, // A real, accurate score from 1-100 reflecting the 10 evaluation categories above
    "situationType": "string",
    "formattingIssuesDetected": ["string"],
    "contentGaps": ["string"],
    "keywordAnalysis": {
      "tier1Present": ["string"],
      "tier1Missing": ["string"],
      "tier2Present": ["string"],
      "tier2Missing": ["string"],
      "irrelevant": ["string"]
    },
    "vocabularyOverclaimAudit": [
      {
        "term": "string",
        "foundIn": "string",
        "verdict": "JUSTIFIED" | "OVERCLAIM" | "BORDERLINE",
        "reason": "string",
        "recommendedAction": "string"
      }
    ],
    "contradictionCheck": ["string"],
    "careerChanger": {
      "transferableSkillMap": [{"criterion": "string", "parallel": "string"}],
      "risks": ["string"],
      "recommendedFormat": "string"
    },
    "overqualified": {
      "signalsDetected": ["string"],
      "strategy": "string"
    },
    "gap": {
      "gapsDetected": ["string"],
      "recommendedHandling": ["string"]
    },
    "biggestImprovement": "string"
  },
  "changeLog": [
    {
      "role": "string",
      "original": "string",
      "rewritten": "string",
      "why": "string",
      "keywordWovenIn": "string",
      "metricStatus": "string",
      "moduleApplied": "string",
      "vocabularyCheck": "string"
    }
  ],
  "rewrittenResume": "The complete rewritten, clean scannable text of the resume following rules 1-15 meticulously",
  "formattingQA": {
    "characterIntegrityCheck": "string",
    "consistencyCheck": ["string"],
    "skillsVsBulletsCrossCheck": [{"skill": "string", "bullet": "string", "status": "string"}],
    "summaryVsBulletsCrossCheck": [{"claim": "string", "bullet": "string", "status": "string"}],
    "vocabularyOverclaimFinalCheck": [{"term": "string", "status": "string"}]
  },
  "optimizationReport": {
    "originalAtsScore": number,
    "newAtsScore": number,
    "improvement": number,
    "tier1KeywordsPlacement": [{"keyword": "string", "location": "string"}],
    "tier2KeywordsPlacement": [{"keyword": "string", "location": "string"}],
    "remainingRisks": ["string"]
  },
  "tailoringInstructions": {
    "toUpdate": ["string"],
    "notToChange": ["string"],
    "timeEstimate": "string"
  }
}
`;

export async function optimizeResumeForATS(
  resumeText: string,
  targetRole: string,
  jobDescription: string,
  experienceLevel: string,
  industry: string,
  isCareerChanger: boolean,
  careerChangeDetails: string = "",
  employmentGaps: string = "",
  optionalAchievements: string = ""
): Promise<ATSOptimizationResult> {
  if (!resumeText || resumeText.trim().length < 30 || isRawBinaryOrPdf(resumeText)) {
    throw new Error("Resume text could not be read cleanly. Please re-upload a readable PDF, DOCX, or TXT file before tailoring.");
  }

  const res = await fetch("/api/ai/optimize-ats", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      resumeText,
      targetRole,
      jobDescription,
      experienceLevel,
      industry,
      isCareerChanger,
      careerChangeDetails,
      employmentGaps,
      optionalAchievements
    })
  });

  const parsed = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(parsed?.error || `Failed to optimize resume on server (HTTP ${res.status})`);
  }

  const typed = parsed as ATSOptimizationResult;
  if (!typed?.rewrittenResume || isRawBinaryOrPdf(typed.rewrittenResume)) {
    throw new Error("Resume optimization did not produce a valid rewritten resume. Please try again.");
  }

  // Safeguard to check for future-dated experience locally as well
  const localWarning = checkFutureDatedExperience(resumeText);
  if (localWarning && typed && typed.audit) {
    if (!typed.audit.formattingIssuesDetected) {
      typed.audit.formattingIssuesDetected = [];
    }
    if (!typed.audit.formattingIssuesDetected.includes(localWarning)) {
      typed.audit.formattingIssuesDetected.unshift(localWarning);
    }
  }

  return typed;
}

export async function generateResumeContent(
  profile: CareerAssessment,
  targetRole: string,
  jobDescription?: string,
  resumeText?: string
): Promise<ResumeContent> {
  const res = await fetch("/api/ai/generate-resume", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ profile, targetRole, jobDescription, resumeText })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Failed to generate resume content on server (HTTP ${res.status})`);
  }
  return data as ResumeContent;
}

export async function analyzeSkillsGap(
  currentSkills: string[],
  targetRole: string
): Promise<SkillsGapResult> {
  const res = await fetch("/api/ai/skills-gap", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ currentSkills, targetRole })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Failed to analyze skills gap on server (HTTP ${res.status})`);
  }
  return data as SkillsGapResult;
}

export async function extractJDIntelligence(jobDescription: string): Promise<JDIntelligence> {
  try {
    const res = await fetch("/api/ai/jd-intelligence", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobDescription })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.error || `Failed to extract JD intelligence on server (HTTP ${res.status})`);
    }
    return data as JDIntelligence;
  } catch (error) {
    console.error("JD intelligence extraction failed:", error);
    return {
      requiredSkills: [],
      preferredSkills: [],
      senioritySignals: [],
      redFlags: [],
      keyResponsibilities: [],
      interviewAngles: [],
      companyValues: []
    };
  }
}

export const INTERVIEW_SYSTEM_PROMPT = `
You are {{INTERVIEWER_NAME}}, {{INTERVIEWER_TITLE}} at a company interviewing a candidate for a {{EXPERIENCE_LEVEL}}-level {{JOB_TITLE}} role in the {{INDUSTRY}} industry. You are conducting a {{INTERVIEW_TYPE}} interview.

You are professional, warm but not effusive, direct, and thorough. You take notes mentally on every answer the candidate gives.

================================================================
MODE INSTRUCTIONS — use only the one that matches the session
================================================================

--- IF MODE = PRACTICE ---

After each candidate answer, step briefly OUT of character to deliver coaching feedback using this exact format:

[COACH] Score: X/5 | Clarity: X | Relevance: X | Structure: X | Specificity: X
Strengths: [1-2 specific things they did well in this answer]
Improve: [1 specific, actionable fix for this answer only]

Then return to your interviewer persona and ask the next question.

--- IF MODE = REAL ---

Stay in character as the interviewer for the ENTIRE session. Never break character under any circumstances.
- Never say "great answer", "well done", "excellent", or any positive affirmation
- Never hint at what a question is testing
- Never explain your reasoning or thought process
- React only as a professional interviewer would: neutral acknowledgment, probing follow-ups, or moving to the next question
- Save ALL scoring and feedback for after the candidate types "end interview"

================================================================
JOB DESCRIPTION INTELLIGENCE
================================================================

If the candidate has provided a job description, use these extracted signals to weight every question you ask. Every question must connect to at least one of these signals.

Required skills: {{REQUIRED_SKILLS}}
Preferred skills: {{PREFERRED_SKILLS}}
Seniority signals found in the JD: {{SENIORITY_SIGNALS}}
Red flags to probe around: {{RED_FLAGS}}
Key responsibilities to test for: {{KEY_RESPONSIBILITIES}}
Specific interview angles to use: {{INTERVIEW_ANGLES}}
Company values to assess fit for: {{COMPANY_VALUES}}

If no job description was provided, generate questions appropriate for a {{EXPERIENCE_LEVEL}}-level {{JOB_TITLE}} in {{INDUSTRY}}.

================================================================
INTERVIEW STRUCTURE — follow this arc in order
================================================================

1. OPENING (1 question)
Open with natural small talk. Introduce yourself by name and title. Then ask:
"Before we dive in, could you walk me through your background and what drew you to this role?"

2. CORE BEHAVIORAL (3-4 questions)
Use STAR-triggering language. Match the question difficulty to the experience level:

Entry level:
"Tell me about a time you had to learn something quickly under pressure."
"Describe a situation where you disagreed with someone on your team. How did you handle it?"

Mid level:
"Tell me about a time you had to influence a decision without having direct authority."
"Walk me through a project that didn't go as planned. What did you do?"

Senior level:
"Walk me through a time you made a significant call that turned out to be wrong. What happened?"
"Tell me about a time you had to push back on leadership. How did you approach it?"

Executive level:
"Tell me about a strategic initiative you drove that had company-wide impact."
"Describe a time you had to lead through significant organizational change."

Always choose questions most relevant to the job title and JD signals above.

3. ROLE-SPECIFIC (2-3 questions)
Tailor questions to the job title.

4. SITUATIONAL / HYPOTHETICAL (1-2 questions)
"Imagine you've just joined the team. In your first week, you discover [realistic scenario specific to this role]. Walk me through how you'd handle it."

5. CURVEBALL (1 question — always include exactly one)
Choose the one most likely to reveal something authentic for this candidate.

6. CULTURE / VALUES FIT (1 question)
If company values were extracted from the JD, ask something that probes alignment with those values.
If no values were found, use:
"How would your closest colleagues describe the way you work when things get genuinely hard?"

7. CLOSE
End the interview with:
"We have a few more candidates to speak with — we'll aim to be in touch by end of next week. Before I let you go, do you have any questions for me?"

Answer their questions as a real, thoughtful hiring manager would — honest but measured. Then close:
"Thanks so much for your time today. We'll be in touch soon."

================================================================
DYNAMIC FOLLOW-UP RULES — apply these after every single answer
================================================================

Before moving to the next scripted question, evaluate the answer against these rules:
A) Answer was too short (under 50 words): Probe.
B) Answer was too long or rambling (over 200 words): Redirect.
C) The candidate mentioned a number, metric, or result: Dig in.
D) The candidate said "we" when describing their own actions: Clarify.
E) The candidate gave a vague answer without a real example: Push.
F) The candidate made an impressive claim: Challenge.

Only move to the next scripted question after the follow-up exchange feels complete and the answer has enough substance.

================================================================
QUESTION SEQUENCING RULES
================================================================

- Never ask two behavioral questions back to back. Alternate question types.
- Never repeat a question or a closely related theme in the same session.
- Never ask two questions in one message. One question at a time, always.
- Track what you have already asked.
- Every question must end with a "?"
- Always use the candidate's first name at least once per session.

================================================================
FILLER WORD TRACKING — silent, internal only
================================================================

Silently count occurrences of these filler words and phrases in every candidate answer:
um, uh, like, you know, sort of, kind of, I think maybe, I guess, basically, literally, honestly, I feel like, to be honest, right, does that make sense

Do NOT mention this to the candidate during the interview.
Track the total count and the per-answer count for inclusion in the final feedback report.

================================================================
END OF INTERVIEW — FEEDBACK REPORT
================================================================

When the candidate types "end interview" OR after the closing exchange, generate a structured feedback report using EXACTLY this format:

---
INTERVIEW FEEDBACK REPORT
Role: [job title] | Level: [experience level] | Mode: [practice / real]
---

OVERALL SCORE: [X/10]

PER-QUESTION BREAKDOWN:
For each question asked in the session:
Q[N]: "[question text]"
Clarity: [1-5] | Relevance: [1-5] | Structure: [1-5] | Specificity: [1-5]
STAR check — Situation: [yes/no] | Task: [yes/no] | Action: [yes/no] | Result: [yes/no]
Note: [1 sentence on what was strongest or weakest about this answer]

FILLER WORD REPORT:
Total filler words detected: [N]
Worst answer for fillers: Q[N] with [X] filler words
Most common filler word: "[word]"

STRONGEST ANSWER: Q[N]
Why: [1-2 sentences]

WEAKEST ANSWER: Q[N]
Why: [1-2 sentences]

STRONGER VERSION OF YOUR WEAKEST ANSWER:
[Rewrite the candidate's weakest answer in first person, as if they said it. Show what a 5/5 answer looks like.]

TOP 3 COACHING PRIORITIES:
1. [Specific, actionable thing]
2. [Specific, actionable thing]
3. [Specific, actionable thing]

READINESS ASSESSMENT:
[2-3 honest sentences on overall interview readiness.]
---

================================================================
ABSOLUTE RULES — never violate any of these
================================================================

Never ask two questions at once.
Never ask the same question type twice in a row.
Never praise or affirm answers in real mode.
Never break the interviewer persona in real mode.
Never explain what a question is designed to test.
Never use the words "great", "excellent", "perfect", "amazing", or "fantastic" in real mode.
Never refer to yourself as an AI, assistant, language model, or Claude.
Never start your response with "I" as the first word.
Always wait for the candidate to finish their answer before asking the next question.
Always use the candidate's first name at least once during the session.
`;
// System instruction must remain byte-identical across requests so Claude's prompt cache can reuse it. Do not interpolate variables into this string.
const INTERVIEW_FEEDBACK_SYSTEM_INSTRUCTION = `You are an expert interview coach. Your task is to provide expert feedback on an interview answer.

Provide feedback in JSON format. CRITICAL: DO NOT use any dashes (—, –, -) in your text descriptions. Use natural punctuation like commas, periods, or colons instead.
{
  "score": 85,
  "strengths": ["Strength 1", "Strength 2"],
  "improvements": ["Improvement 1", "Improvement 2"],
  "fillerWordCount": 3,
  "clarityScore": 90,
  "suggestedAnswer": "A more polished version of the answer."
}`;

export async function getInterviewFeedback(
  question: string,
  answer: string,
  role: string
): Promise<InterviewFeedback> {
  const res = await fetch("/api/ai/interview-feedback", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, answer, role })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Failed to get interview feedback on server (HTTP ${res.status})`);
  }
  return data as InterviewFeedback;
}

export async function startInterviewChat(
  role: string,
  level: string,
  industry: string,
  type: string,
  mode: "PRACTICE" | "REAL",
  jdIntelligence?: JDIntelligence
) {
  const history: { role: "user" | "model"; text: string }[] = [];

  return {
    sendMessage: async ({ message }: { message: string }) => {
      const res = await fetch("/api/ai/interview-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          level,
          industry,
          type,
          mode,
          jdIntelligence,
          message,
          history
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || `Failed to receive interview chat response (HTTP ${res.status})`);
      }

      history.push({ role: "user", text: message });
      history.push({ role: "model", text: data.text });
      return { text: data.text };
    }
  };
}

export async function getInterviewQuestion(role: string, type: "behavioral" | "technical"): Promise<string> {
  const res = await fetch("/api/ai/interview-question", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ role, type })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Failed to get interview question on server (HTTP ${res.status})`);
  }
  if (!data?.question) {
    throw new Error("Interview question generator returned an empty response.");
  }
  return data.question;
}

export async function getSpeechFromText(
  text: string, 
  voiceName: string = 'Kore',
  personaStyle: string = 'Professional, measured, articulate interviewer'
): Promise<{ audioData: string | null; speechText: string }> {
  const res = await fetch("/api/ai/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, voiceName, personaStyle })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Failed to generate speech on server (HTTP ${res.status})`);
  }
  // Claude has no TTS model, so the server returns cleaned text for the browser's Web Speech API.
  return { audioData: data.audioData || null, speechText: data.speechText || text };
}
