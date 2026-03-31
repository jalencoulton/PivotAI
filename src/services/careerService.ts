import * as pdfjs from 'pdfjs-dist';
// @ts-ignore
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';
import { GoogleGenAI, Type } from "@google/genai";
import { COMMON_SKILLS, TECHNICAL_SKILLS, SOFT_SKILLS, COMMON_ROLES } from '../constants';

// Use Vite's native worker URL import to bundle the worker with the app
// This avoids external CDN issues and version mismatches.
pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;

export interface CareerAssessment {
  currentRole: string;
  yearsOfExperience: number;
  topSkills: string[];
  interests: string[];
  concerns: string;
  isLaidOff: boolean;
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
    skillMatch: number; // 0-100
    requiredUpskilling: {
      skill: string;
      url: string;
    }[];
    growthPotential: string;
  }[];
  resources: {
    title: string;
    url: string;
    type: "course" | "guide" | "trend";
  }[];
  actionPlan: string[];
  encouragingMessage: string;
}

const ROLE_DATABASE = [
  {
    title: "AI Product Manager",
    description: "Lead cross-functional teams to build and launch AI-driven products, ensuring technical feasibility aligns with user needs and ethical standards.",
    skills: ["Product Management", "AI/ML Concepts", "Agile", "Strategy", "User Research"],
    growth: "Exponential growth as companies integrate AI into every product.",
    upskilling: [
      { skill: "Generative AI Fundamentals", url: "https://www.coursera.org/search?query=generative%20ai" },
      { skill: "Ethical AI Frameworks", url: "https://www.edx.org/search?q=ai+ethics" },
      { skill: "Prompt Engineering", url: "https://www.deeplearning.ai/short-courses/chatgpt-prompt-engineering-for-developers/" }
    ]
  },
  {
    title: "Data Storyteller",
    description: "Analyze complex datasets to craft persuasive visual narratives that influence executive strategy and translate raw numbers into actionable business insights.",
    skills: ["Data Analysis", "Communication", "Visualization", "Business Intelligence", "Storytelling"],
    growth: "High demand for roles that can humanize data in an automated world.",
    upskilling: [
      { skill: "Advanced Tableau/PowerBI", url: "https://www.tableau.com/learn/training" },
      { skill: "Narrative Design", url: "https://www.interaction-design.org/literature/topics/storytelling" },
      { skill: "Behavioral Economics", url: "https://www.edx.org/learn/behavioral-economics" }
    ]
  },
  {
    title: "Ethical AI Auditor",
    description: "Conduct rigorous audits of AI algorithms to detect bias, ensure regulatory compliance, and implement transparency frameworks for responsible automation.",
    skills: ["Compliance", "Ethics", "Risk Management", "Critical Thinking", "Legal Knowledge"],
    growth: "Critical role as AI regulations (like EU AI Act) become mainstream.",
    upskilling: [
      { skill: "AI Governance", url: "https://iapp.org/certify/aigp/" },
      { skill: "Bias Detection Tools", url: "https://www.ibm.com/opensource/open-source-projects/ai-fairness-360/" },
      { skill: "Regulatory Compliance", url: "https://www.coursera.org/search?query=compliance" }
    ]
  },
  {
    title: "Customer Success Architect",
    description: "Engineer end-to-end customer journeys for enterprise clients, proactively identifying expansion opportunities and driving product adoption through data-led strategies.",
    skills: ["Customer Success", "Relationship Management", "Strategy", "Problem Solving", "Empathy"],
    growth: "Stable growth as companies prioritize retention over acquisition.",
    upskilling: [
      { skill: "Strategic Account Planning", url: "https://www.gainsight.com/blog/strategic-account-planning-guide/" },
      { skill: "Change Management", url: "https://www.prosci.com/resources/articles/what-is-change-management" },
      { skill: "Advanced CRM", url: "https://trailhead.salesforce.com/" }
    ]
  },
  {
    title: "Prompt Engineer",
    description: "Architect and refine sophisticated prompt libraries for LLMs to automate complex workflows, improve response accuracy, and reduce model hallucination.",
    skills: ["NLP", "Communication", "Logic", "Iterative Testing", "Creative Writing"],
    growth: "Emerging field with high immediate demand.",
    upskilling: [
      { skill: "LLM Architecture", url: "https://fullstackdeeplearning.com/llm-bootcamp/" },
      { skill: "Python", url: "https://www.python.org/about/gettingstarted/" },
      { skill: "Advanced Prompting Techniques", url: "https://www.promptingguide.ai/" }
    ]
  },
  {
    title: "Digital Transformation Consultant",
    description: "Execute large-scale technology migrations and change management programs to modernize legacy operations and integrate cloud-native solutions.",
    skills: ["Consulting", "Strategy", "Change Management", "Technology Trends", "Leadership"],
    growth: "High as traditional industries struggle to modernize.",
    upskilling: [
      { skill: "Cloud Computing", url: "https://aws.amazon.com/training/" },
      { skill: "Digital Strategy", url: "https://www.hbs.edu/executive-education/programs/digital-strategy/Pages/default.aspx" },
      { skill: "Agile Transformation", url: "https://www.scrumalliance.org/" }
    ]
  },
  {
    title: "Sustainability Consultant",
    description: "Develop and implement ESG strategies to minimize carbon footprints, optimize resource efficiency, and ensure compliance with global environmental reporting standards.",
    skills: ["Sustainability", "Environmental Science", "Reporting", "Strategy", "Project Management"],
    growth: "Rapid growth due to global climate goals and ESG reporting requirements.",
    upskilling: [
      { skill: "ESG Reporting Standards", url: "https://www.sasb.org/" },
      { skill: "Carbon Accounting", url: "https://ghgprotocol.org/" },
      { skill: "Circular Economy", url: "https://www.ellenmacarthurfoundation.org/" }
    ]
  },
  {
    title: "Cybersecurity Analyst",
    description: "Monitor and defend enterprise networks by performing threat hunting, vulnerability assessments, and rapid incident response to neutralize sophisticated cyber threats.",
    skills: ["Cybersecurity", "Network Security", "Risk Assessment", "Problem Solving", "Attention to Detail"],
    growth: "Very high as cyber threats become more sophisticated.",
    upskilling: [
      { skill: "CompTIA Security+", url: "https://www.comptia.org/certifications/security" },
      { skill: "Ethical Hacking", url: "https://www.eccouncil.org/programs/certified-ethical-hacker-ceh/" },
      { skill: "Cloud Security", url: "https://www.isc2.org/Certifications/CCSP" }
    ]
  },
  {
    title: "User Experience (UX) Researcher",
    description: "Design and execute multi-method research studies to uncover deep user motivations, validate product concepts, and optimize interface usability through data-driven testing.",
    skills: ["User Research", "Empathy", "Data Analysis", "Communication", "Design Thinking"],
    growth: "Steady growth as user-centricity remains a top priority.",
    upskilling: [
      { skill: "Advanced Research Methodologies", url: "https://www.nngroup.com/articles/which-ux-research-methods/" },
      { skill: "Accessibility Standards", url: "https://www.w3.org/WAI/standards-guidelines/wcag/" },
      { skill: "Prototyping", url: "https://www.figma.com/resource-library/prototyping-guide/" }
    ]
  },
  {
    title: "Content Strategist",
    description: "Orchestrate multi-channel content lifecycles by defining brand voice, optimizing for search intent, and leveraging AI tools to scale high-quality production.",
    skills: ["Content Strategy", "Writing", "SEO", "Marketing", "Analytical Thinking"],
    growth: "Evolving role as AI-generated content requires human oversight and strategy.",
    upskilling: [
      { skill: "AI Content Governance", url: "https://contentmarketinginstitute.com/" },
      { skill: "Advanced SEO", url: "https://moz.com/beginners-guide-to-seo" },
      { skill: "Brand Voice Design", url: "https://www.nngroup.com/articles/tone-of-voice-dimensions/" }
    ]
  }
];

export async function analyzeCareerPivot(assessment: CareerAssessment): Promise<PivotResult> {
  // Try Gemini for high-quality analysis if API key is available
  if (process.env.GEMINI_API_KEY) {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Analyze the career pivot potential for the following individual in the context of AI disruption. 
        Use Google Search to find the absolute "best fit" career paths for their specific profile. 
        The goal is to find roles that leverage their existing strengths while being highly resilient to AI automation (roles that AI cannot easily replace).
        Don't just suggest AI-specific roles; look for any high-growth, future-proof positions in their industry or adjacent fields that align with their interests and experience.
        Ensure all links provided are verified and active.

        User Profile:
        - Current Role: ${assessment.currentRole}
        - Years of Experience: ${assessment.yearsOfExperience}
        - Top Skills: ${assessment.topSkills.join(", ")}
        - Interests: ${assessment.interests.join(", ")}
        - Specific Concerns/Goals: ${assessment.concerns}
        - Status: ${assessment.isLaidOff ? "Recently Laid Off" : "Currently Employed"}

        Provide a detailed, personalized analysis in JSON format with the following structure:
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
                { "skill": "Skill Name", "url": "https://www.coursera.org/search?query=Skill+Name" }
              ],
              "growthPotential": "Specific data-backed growth outlook for this role."
            }
          ],
          "resources": [
            { "title": "Future of Jobs Report", "url": "https://www.weforum.org/publications/the-future-of-jobs-report-2023/", "type": "trend" },
            { "title": "AI Learning Path", "url": "https://www.coursera.org/courses?query=ai", "type": "course" },
            { "title": "Career Transition Guide", "url": "https://www.indeed.com/career-advice/finding-a-job/how-to-change-careers", "type": "guide" }
          ],
          "actionPlan": ["Step 1", "Step 2", "Step 3", "Step 4", "Step 5"],
          "encouragingMessage": "A supportive closing statement."
        }`,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              riskLevel: { type: Type.STRING, enum: ["Low", "Moderate", "High"] },
              riskReasoning: { type: Type.STRING },
              impactedTasks: { type: Type.ARRAY, items: { type: Type.STRING } },
              humanEdgeSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
              marketOutlook: { type: Type.STRING },
              personalizedAdvice: { type: Type.STRING },
              suggestedRoles: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    skillMatch: { type: Type.INTEGER },
                    requiredUpskilling: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          skill: { type: Type.STRING },
                          url: { type: Type.STRING }
                        },
                        required: ["skill", "url"]
                      }
                    },
                    growthPotential: { type: Type.STRING }
                  },
                  required: ["title", "description", "skillMatch", "requiredUpskilling", "growthPotential"]
                }
              },
              resources: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    url: { type: Type.STRING },
                    type: { type: Type.STRING, enum: ["course", "guide", "trend"] }
                  },
                  required: ["title", "url", "type"]
                }
              },
              actionPlan: { type: Type.ARRAY, items: { type: Type.STRING } },
              encouragingMessage: { type: Type.STRING }
            },
            required: ["riskLevel", "riskReasoning", "impactedTasks", "humanEdgeSkills", "marketOutlook", "personalizedAdvice", "suggestedRoles", "resources", "actionPlan", "encouragingMessage"]
          }
        }
      });

      const result = JSON.parse(response.text || "{}");
      return result as PivotResult;
    } catch (error) {
      console.error("Gemini analysis failed, falling back to local:", error);
    }
  }

  // Local Fallback (Heuristic-based)
  await new Promise(resolve => setTimeout(resolve, 1500));

  const userSkills = assessment.topSkills.map(s => s.toLowerCase());
  
  const suggestedRoles = ROLE_DATABASE.map(role => {
    const matchingSkills = role.skills.filter(s => 
      userSkills.some(us => us.includes(s.toLowerCase()) || s.toLowerCase().includes(us))
    );
    
    // Base match from skills
    const skillMatch = Math.min(Math.round((matchingSkills.length / role.skills.length) * 100) + 20, 95);
    
    return {
      title: role.title,
      description: role.description,
      skillMatch,
      requiredUpskilling: [
        ...role.skills.map(s => ({ 
          skill: s, 
          url: `https://www.google.com/search?q=coursera+${encodeURIComponent(s)}+course` 
        })),
        ...role.upskilling.map(u => ({
          ...u,
          url: u.url || `https://www.google.com/search?q=coursera+${encodeURIComponent(u.skill)}+course`
        }))
      ],
      growthPotential: role.growth
    };
  }).sort((a, b) => b.skillMatch - a.skillMatch);

  // Determine risk level based on role and experience
  let riskLevel: "Low" | "Moderate" | "High" = "Moderate";
  let riskReasoning = "Your current role faces moderate disruption from AI automation. While your core skills are valuable, adapting to AI-enhanced workflows is essential.";

  const highRiskKeywords = ["entry", "data entry", "clerk", "accounting", "writing", "translation", "administrative"];
  const isHighRiskRole = highRiskKeywords.some(kw => assessment.currentRole.toLowerCase().includes(kw));
  
  if (isHighRiskRole) {
    riskLevel = "High";
    riskReasoning = "Your current role is in a high-risk category for AI automation. Many tasks are being rapidly automated, making a strategic pivot critical for long-term career stability.";
  } else if (assessment.yearsOfExperience > 10) {
    riskLevel = "Low";
    riskReasoning = "Your deep experience provides a strong buffer against AI disruption. Your pivot should focus on leveraging your leadership and domain expertise.";
  }

  return {
    riskLevel,
    riskReasoning,
    impactedTasks: ["Repetitive data processing", "Basic content generation", "Routine administrative scheduling"],
    humanEdgeSkills: ["Strategic empathy", "Complex problem solving", "Cross-functional leadership"],
    marketOutlook: "The market is shifting towards 'AI-augmented' roles where human oversight is the primary value add.",
    personalizedAdvice: assessment.concerns || "Focus on building 'AI-adjacent' skills that complement your existing domain expertise.",
    suggestedRoles: suggestedRoles.slice(0, 3),
    resources: [
      { title: "Future of Jobs Report", url: "https://www.weforum.org/publications/the-future-of-jobs-report-2023/", type: "trend" },
      { title: "AI Learning Path", url: "https://www.coursera.org/courses?query=ai", type: "course" },
      { title: "Career Transition Guide", url: "https://www.indeed.com/career-advice/finding-a-job/how-to-change-careers", type: "guide" }
    ],
    actionPlan: [
      "Identify 2-3 target roles from the suggestions above.",
      "Complete one foundational course in your chosen upskilling area within 30 days.",
      "Update your LinkedIn profile to highlight transferable skills and your new direction.",
      "Network with at least 3 professionals currently in your target roles.",
      "Build a small portfolio project demonstrating your new skills."
    ],
    encouragingMessage: assessment.isLaidOff 
      ? "This transition is a powerful opportunity to reinvent yourself. Your foundation is strong, and the next chapter will be even more rewarding."
      : "Proactively planning your pivot is the smartest move you can make. You're ahead of the curve and well-positioned for success."
  };
}

// ... (pdfjs setup remains the same)

export async function parseResumeLocally(file: File): Promise<{ 
  currentRole: string; 
  yearsOfExperience: number; 
  topSkills: string[];
}> {
  let text = "";

  if (file.type === "application/pdf") {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      
      let fullText = "";
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const strings = content.items.map((item: any) => item.str);
        fullText += strings.join(" ") + "\n";
      }
      text = fullText;
    } catch (error) {
      console.error("PDF parsing failed:", error);
      text = file.name;
    }
  } else if (file.type === "text/plain") {
    text = await file.text();
  } else {
    text = file.name;
  }

  // Try Gemini for high-quality parsing if API key is available
  if (process.env.GEMINI_API_KEY) {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Extract the following information from this resume text in JSON format:
        - currentRole (string, the most recent job title)
        - yearsOfExperience (integer, total years of professional experience)
        - topSkills (array of strings, up to 15 technical/professional skills)

        Resume Text:
        ${text.substring(0, 8000)}`, // Limit text to avoid token limits
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              currentRole: { type: Type.STRING },
              yearsOfExperience: { type: Type.INTEGER },
              topSkills: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["currentRole", "yearsOfExperience", "topSkills"]
          }
        }
      });

      const result = JSON.parse(response.text || "{}");
      if (result.currentRole && result.topSkills) {
        return {
          currentRole: result.currentRole,
          yearsOfExperience: result.yearsOfExperience || 5,
          topSkills: result.topSkills
        };
      }
    } catch (error) {
      console.error("Gemini parsing failed, falling back to local:", error);
    }
  }

  // Local Fallback (Heuristic-based)
  const lowerText = text.toLowerCase();
  
  const foundSkills = TECHNICAL_SKILLS.filter(skill => 
    lowerText.includes(skill.toLowerCase())
  );

  const yearsRegex = /(\d+)\+?\s*(years?|yrs?|exp)/gi;
  let yearsOfExperience = 5;
  let match;
  while ((match = yearsRegex.exec(text)) !== null) {
    const val = parseInt(match[1]);
    if (val > 0 && val < 50) {
      yearsOfExperience = Math.max(yearsOfExperience, val);
    }
  }

  let currentRole = "Professional";
  const searchArea = lowerText.substring(0, 2000);
  for (const role of COMMON_ROLES) {
    const roleRegex = new RegExp(`\\b${role.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (roleRegex.test(searchArea)) {
      currentRole = role;
      break;
    }
  }

  return {
    currentRole,
    yearsOfExperience,
    topSkills: foundSkills.length > 0 ? foundSkills.slice(0, 15) : ["Software Engineering", "Project Management"]
  };
}
