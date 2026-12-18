import { CareerAssessment, PivotResult, calculateAccurateSalaryAndLevel } from '../services/careerService';

export interface DemoPersona {
  id: string;
  name: string;
  headline: string;
  experienceLevel: string;
  avatarColor: string;
  badge: string;
  assessment: CareerAssessment;
  precomputedResult: PivotResult;
}

const BASE_DEMO_PERSONAS: DemoPersona[] = [
  {
    id: "tech-lead",
    name: "Alex Rivera",
    headline: "Lead Full-Stack Software Engineer",
    experienceLevel: "6 Years Experience · Austin, TX",
    avatarColor: "from-blue-600 to-indigo-600",
    badge: "Engineering Pivot",
    assessment: {
      currentRole: "Lead Full-Stack Software Engineer",
      industry: "Technology",
      yearsOfExperience: 6,
      topSkills: ["TypeScript", "React", "Python", "System Architecture", "Cloud Infrastructure", "GraphQL", "Agile Leadership"],
      interests: ["AI Product Development", "Agentic Systems", "Technical Strategy"],
      concerns: "Routine code generation is being automated by reasoning models. Want to move into high-leverage product orchestration.",
      isLaidOff: false,
      location: "Austin, TX"
    },
    precomputedResult: {
      riskLevel: "Moderate",
      riskReasoning: "Standard boilerplate scaffolding, CRUD endpoints, and routine unit tests are undergoing severe automation from frontier coding agents. Your deep engineering instincts give you immense leverage as an AI Product Manager bridging technical feasibility and business strategy.",
      impactedTasks: [
        "Repetitive frontend and backend boilerplate coding",
        "Routine API documentation and schema synchronization",
        "Basic triage and syntax bug fixing"
      ],
      humanEdgeSkills: [
        "Cross-functional technical empathy & product prioritization",
        "High-stakes architectural trade-off evaluations",
        "Complex user problem framing and ethical constraint enforcement"
      ],
      marketOutlook: "The 2026 talent market prizes technical professionals who transition from writing raw syntax to orchestrating autonomous agentic workflows and leading AI-driven product ecosystems.",
      personalizedAdvice: "Focus your narrative on how your engineering foundation enables you to evaluate LLM latency, cost trade-offs, and reliability metrics better than traditional non-technical managers.",
      suggestedRoles: [
        {
          title: "AI Product Manager",
          description: "Lead cross-functional engineering and design pods to build and launch AI-driven products, ensuring technical feasibility aligns with user needs and safety standards.",
          industryCategory: "Technology",
          skillMatch: 92,
          whyYouMatch: "Your 6 years of full-stack engineering and system architecture give you the technical authority to evaluate model trade-offs, agent latency, and API contracts far better than traditional non-technical product managers.",
          matchedTransferableSkills: ["System Architecture", "Cloud Infrastructure", "Agile Leadership", "TypeScript"],
          googleJobsQuery: "AI Product Manager",
          googleJobsUrl: "https://www.google.com/search?q=AI%20Product%20Manager&ibp=htl;jobs",
          skills: ["Product Strategy", "AI/ML Concepts", "Agile Execution", "Technical Evaluation", "User Research"],
          growthPotential: "Exponential growth (+34% YoY) as enterprises integrate reasoning models and agentic workflows.",
          salaryRange: "$160k - $236k",
          remotePotential: "85% (Remote / Hybrid)",
          topCompanies: ["OpenAI", "Anthropic", "Google DeepMind", "Microsoft", "Databricks"],
          fullJobDescription: "As an AI Product Manager, you will define the roadmap for next-generation intelligence features, balancing model capabilities with practical UX. You will work side-by-side with research engineers and stakeholders to ship dependable, impactful capabilities.",
          roleActionPlan: [
            { step: "Immediate Upskilling", description: "Master prompt evaluation harnesses and practical agentic workflow design.", timeline: "Weeks 1-2" },
            { step: "Portfolio Case Study", description: "Build a production-grade prototype demonstrating an automated retrieval-augmented decision flow.", timeline: "Weeks 3-4" },
            { step: "Targeted Outreach", description: "Connect with engineering and product leaders at OpenAI, Anthropic, and Databricks.", timeline: "Weeks 5-6" }
          ],
          skillGapAnalysis: [
            { skill: "Product Strategy", currentLevel: 45, targetLevel: 85 },
            { skill: "AI/ML Concepts", currentLevel: 65, targetLevel: 85 },
            { skill: "Modern AI Augmentation", currentLevel: 50, targetLevel: 90 }
          ],
          requiredUpskilling: [
            { skill: "Generative AI Product Management", url: "https://www.coursera.org/search?query=ai+product+management" },
            { skill: "Prompt Engineering & Evaluation", url: "https://www.deeplearning.ai/" }
          ]
        },
        {
          title: "Data Storyteller & Analytics Partner",
          description: "Analyze complex product telemetry to craft persuasive visual narratives that guide executive engineering investments and optimize agent benchmarks.",
          industryCategory: "Professional and Business Services",
          skillMatch: 85,
          whyYouMatch: "Your background in telemetry, backend systems, and distributed databases lets you translate complex architectural metrics into clear executive value that leadership trusts.",
          matchedTransferableSkills: ["System Architecture", "Python", "Cloud Infrastructure"],
          googleJobsQuery: "Data Storyteller & Analytics Partner",
          googleJobsUrl: "https://www.google.com/search?q=Data%20Storyteller%20%26%20Analytics%20Partner&ibp=htl;jobs",
          skills: ["Data Analysis", "Communication", "Visualization", "Business Intelligence", "Storytelling"],
          growthPotential: "High demand (+22% YoY) for professionals who humanize automated data into executive clarity.",
          salaryRange: "$134k - $192k",
          remotePotential: "80% (Remote)",
          topCompanies: ["Snowflake", "Palantir", "Bloomberg", "Salesforce", "Capital One"],
          fullJobDescription: "Bridge quantitative engineering benchmarks with strategic decision-makers. You will synthesize telemetry across models to give leadership actionable confidence.",
          roleActionPlan: [
            { step: "Immediate Upskilling", description: "Learn advanced executive visual narrative frameworks and metric storytelling.", timeline: "Weeks 1-2" },
            { step: "Portfolio Case Study", description: "Transform raw distributed system logs into an interactive executive dashboard.", timeline: "Weeks 3-4" },
            { step: "Targeted Outreach", description: "Engage with analytics directors at Snowflake and Palantir.", timeline: "Weeks 5-6" }
          ],
          skillGapAnalysis: [
            { skill: "Executive Presentation", currentLevel: 40, targetLevel: 85 },
            { skill: "Data Storytelling", currentLevel: 45, targetLevel: 80 },
            { skill: "Business Intelligence", currentLevel: 55, targetLevel: 85 }
          ],
          requiredUpskilling: [
            { skill: "Executive Data Storytelling", url: "https://www.coursera.org/search?query=data+storytelling" },
            { skill: "Advanced Tableau & PowerBI", url: "https://www.tableau.com/learn/training" }
          ]
        },
        {
          title: "Clinical Informatics & Health AI Specialist",
          description: "Deploy predictive diagnostic software and secure health workflows, safeguarding patient privacy while accelerating clinical care throughput.",
          industryCategory: "Healthcare and Life Sciences",
          skillMatch: 78,
          whyYouMatch: "Your rigorous coding and cloud security foundation translates directly into high-reliability, HIPAA-compliant health systems requiring zero-downtime microservices.",
          matchedTransferableSkills: ["System Architecture", "Cloud Infrastructure", "TypeScript"],
          googleJobsQuery: "Clinical Informatics & Health AI Specialist",
          googleJobsUrl: "https://www.google.com/search?q=Clinical%20Informatics%20%26%20Health%20AI%20Specialist&ibp=htl;jobs",
          skills: ["Health Informatics", "Data Privacy", "Clinical Workflows", "HIPAA Compliance", "System Integration"],
          growthPotential: "Critical growth (+28% YoY) as hospital networks modernize healthcare delivery with AI diagnostics.",
          salaryRange: "$148k - $213k",
          remotePotential: "60% (Hybrid / Remote)",
          topCompanies: ["Epic Systems", "UnitedHealth Group", "Mayo Clinic", "Verily Life Sciences", "Cerner Oracle"],
          fullJobDescription: "Integrate modern reasoning systems into clinical hospital workflows, ensuring strict HIPAA compliance, clinical decision safety, and seamless interoperability.",
          roleActionPlan: [
            { step: "Immediate Upskilling", description: "Acquire health informatics data interoperability standards (HL7/FHIR).", timeline: "Weeks 1-2" },
            { step: "Portfolio Case Study", description: "Design a simulated patient intake workflow that prevents diagnostic hallucination.", timeline: "Weeks 3-4" },
            { step: "Targeted Outreach", description: "Connect with digital health engineering recruiters at Epic and Mayo Clinic.", timeline: "Weeks 5-6" }
          ],
          skillGapAnalysis: [
            { skill: "Clinical Standards (FHIR)", currentLevel: 25, targetLevel: 85 },
            { skill: "Health Informatics", currentLevel: 30, targetLevel: 80 },
            { skill: "Data Privacy", currentLevel: 60, targetLevel: 90 }
          ],
          requiredUpskilling: [
            { skill: "Health Informatics Specialization", url: "https://www.coursera.org/search?query=health+informatics" }
          ]
        },
        {
          title: "FinTech Risk & AI Automation Analyst",
          description: "Architect algorithmic fraud detection, real-time credit scoring, and regulatory compliance workflows using machine learning analytics.",
          industryCategory: "Financial Services",
          skillMatch: 73,
          whyYouMatch: "Your backend API expertise and transactional system understanding allow you to design adversarial defense perimeters and automated fraud mitigation pipelines.",
          matchedTransferableSkills: ["Python", "System Architecture", "Cloud Infrastructure"],
          googleJobsQuery: "FinTech Risk & AI Automation Analyst",
          googleJobsUrl: "https://www.google.com/search?q=FinTech%20Risk%20%26%20AI%20Automation%20Analyst&ibp=htl;jobs",
          skills: ["Financial Modeling", "Fraud Analytics", "Regulatory Compliance", "Risk Management", "Python / SQL"],
          growthPotential: "Rapid surge (+26% YoY) to defend against automated financial vulnerabilities and synthetic fraud.",
          salaryRange: "$157k - $229k",
          remotePotential: "75% (Remote)",
          topCompanies: ["Stripe", "Plaid", "JPMorgan Chase", "Brex", "Goldman Sachs"],
          fullJobDescription: "Design adversarial defenses and algorithmic compliance models to protect transactional ecosystems against automated fraud vectors.",
          roleActionPlan: [
            { step: "Immediate Upskilling", description: "Learn real-time payments anomaly detection algorithms and modern AML regulations.", timeline: "Weeks 1-2" },
            { step: "Portfolio Case Study", description: "Build an algorithmic fraud scoring model using synthetic transaction datasets.", timeline: "Weeks 3-4" },
            { step: "Targeted Outreach", description: "Reach out to risk engineering leads at Stripe and Plaid.", timeline: "Weeks 5-6" }
          ],
          skillGapAnalysis: [
            { skill: "Financial Modeling", currentLevel: 35, targetLevel: 85 },
            { skill: "Fraud Detection", currentLevel: 45, targetLevel: 80 },
            { skill: "Regulatory Frameworks", currentLevel: 30, targetLevel: 80 }
          ],
          requiredUpskilling: [
            { skill: "FinTech Risk Analytics", url: "https://www.coursera.org/search?query=fintech+risk" }
          ]
        },
        {
          title: "Cybersecurity & Identity Defense Architect",
          description: "Architect zero-trust security postures and autonomous identity validation models against adversarial generative attacks.",
          industryCategory: "Technology",
          skillMatch: 67,
          whyYouMatch: "Having engineered distributed web services, you understand authentication tokens, identity boundaries, and how agentic systems introduce novel attack surfaces.",
          matchedTransferableSkills: ["Cloud Infrastructure", "System Architecture", "TypeScript"],
          googleJobsQuery: "Cybersecurity & Identity Defense Architect",
          googleJobsUrl: "https://www.google.com/search?q=Cybersecurity%20%26%20Identity%20Defense%20Architect&ibp=htl;jobs",
          skills: ["Zero Trust", "Threat Modeling", "Cloud Security", "Identity Governance", "Incident Response"],
          growthPotential: "Severe talent shortage (+31% YoY) prioritizing real-time automated perimeter defense.",
          salaryRange: "$171k - $255k",
          remotePotential: "90% (Remote)",
          topCompanies: ["CrowdStrike", "Palo Alto Networks", "Cloudflare", "Zscaler", "Mandiant"],
          fullJobDescription: "Safeguard cloud infrastructure and autonomous microservices against generative prompt injection, identity spoofing, and privilege escalation.",
          roleActionPlan: [
            { step: "Immediate Upskilling", description: "Master Zero Trust cloud architectures and autonomous threat intelligence tooling.", timeline: "Weeks 1-2" },
            { step: "Portfolio Case Study", description: "Architect a proof-of-concept identity boundary with automated token rotation.", timeline: "Weeks 3-4" },
            { step: "Targeted Outreach", description: "Connect with security engineering directors at CrowdStrike and Cloudflare.", timeline: "Weeks 5-6" }
          ],
          skillGapAnalysis: [
            { skill: "Zero Trust Architecture", currentLevel: 45, targetLevel: 85 },
            { skill: "Identity Governance", currentLevel: 40, targetLevel: 85 },
            { skill: "Threat Modeling", currentLevel: 50, targetLevel: 85 }
          ],
          requiredUpskilling: [
            { skill: "CCSP Cloud Security", url: "https://www.isc2.org/certifications/ccsp" }
          ]
        }
      ],
      resources: [
        { title: "WEF Future of Jobs Report 2026", url: "https://www.weforum.org/", type: "trend" },
        { title: "Generative AI Career Transition Guide", url: "https://www.coursera.org/", type: "course" }
      ],
      actionPlan: [
        "Target high-growth pivot path: AI Product Manager.",
        "Engage in a 30-day applied tools sprint building an agent orchestration pipeline.",
        "Update your LinkedIn headline to emphasize technical product leadership.",
        "Connect with engineering managers at OpenAI, Anthropic, and Databricks."
      ],
      encouragingMessage: "Your background in engineering logic provides an exceptional springboard to lead the next generation of AI-augmented software products."
    }
  },
  {
    id: "finance-analyst",
    name: "Marcus Vance",
    headline: "Senior Financial & Risk Analyst",
    experienceLevel: "7 Years Experience · New York, NY",
    avatarColor: "from-emerald-600 to-teal-600",
    badge: "Finance Pivot",
    assessment: {
      currentRole: "Senior Financial Analyst",
      industry: "Financial Services",
      yearsOfExperience: 7,
      topSkills: ["Financial Modeling", "Risk Analysis", "Excel/VBA", "SQL", "Forecasting", "Variance Analysis", "Stakeholder Presentation"],
      interests: ["Algorithmic Finance", "FinTech Innovation", "Automated Risk Engines"],
      concerns: "Basic financial modeling and variance tables are being automated. Seeking to lead automated risk strategy.",
      isLaidOff: false,
      location: "New York, NY"
    },
    precomputedResult: {
      riskLevel: "Moderate",
      riskReasoning: "Traditional spreadsheet modeling, historical reconciliation, and repetitive quarterly variance slides are rapidly automated by quantitative AI agents. Your deep understanding of market risk, cash flow dynamics, and capital compliance positions you perfectly for high-impact FinTech risk automation.",
      impactedTasks: [
        "Manual balance sheet reconciliation and spreadsheet copying",
        "Routine quarterly variance and budget deck generation",
        "Standard ratio calculations and regulatory data entry"
      ],
      humanEdgeSkills: [
        "Nuanced liquidity judgment during macroeconomic shocks",
        "Executive capital allocation and board-level fiduciary alignment",
        "Ethical risk boundary calibration across complex lending portfolios"
      ],
      marketOutlook: "The 2026 financial ecosystem demands quantitative strategists who deploy real-time algorithmic fraud detection and dynamic capital risk modeling rather than static periodic spreadsheets.",
      personalizedAdvice: "Reposition your finance expertise from reactive reporting to proactive predictive modeling and automated risk architecture.",
      suggestedRoles: [
        {
          title: "FinTech Risk & AI Automation Analyst",
          description: "Architect algorithmic fraud detection, real-time credit scoring, and regulatory compliance workflows using machine learning analytics.",
          industryCategory: "Financial Services",
          skillMatch: 94,
          whyYouMatch: "Your 7 years of quantitative financial modeling and portfolio risk analysis make you the exact expert needed to supervise machine-learned credit and fraud engines.",
          matchedTransferableSkills: ["Financial Modeling", "Risk Analysis", "SQL", "Forecasting"],
          googleJobsQuery: "FinTech Risk & AI Automation Analyst",
          googleJobsUrl: "https://www.google.com/search?q=FinTech%20Risk%20%26%20AI%20Automation%20Analyst&ibp=htl;jobs",
          skills: ["Financial Modeling", "Fraud Analytics", "Regulatory Compliance", "Risk Management", "Python / SQL"],
          growthPotential: "Rapid surge (+26% YoY) to defend against automated financial vulnerabilities and synthetic fraud.",
          salaryRange: "$162k - $235k",
          remotePotential: "75% (Remote / Hybrid)",
          topCompanies: ["Stripe", "Plaid", "JPMorgan Chase", "Brex", "Goldman Sachs"],
          fullJobDescription: "Spearhead continuous risk surveillance frameworks for next-generation payment systems, identifying behavioral deviations and mitigating exposure in milliseconds.",
          roleActionPlan: [
            { step: "Immediate Upskilling", description: "Learn Python-based financial telemetry modeling and modern credit decision engines.", timeline: "Weeks 1-2" },
            { step: "Portfolio Case Study", description: "Build a real-time risk scoring simulator on credit card transaction streams.", timeline: "Weeks 3-4" },
            { step: "Targeted Outreach", description: "Network with quantitative risk leaders at Stripe and Brex.", timeline: "Weeks 5-6" }
          ],
          skillGapAnalysis: [
            { skill: "Python for Finance", currentLevel: 50, targetLevel: 85 },
            { skill: "Fraud Detection Algorithms", currentLevel: 45, targetLevel: 85 },
            { skill: "Regulatory Automation", currentLevel: 60, targetLevel: 90 }
          ],
          requiredUpskilling: [
            { skill: "FinTech Risk Analytics", url: "https://www.coursera.org/search?query=fintech+risk" },
            { skill: "Algorithmic Fraud Detection", url: "https://www.edx.org/search?q=fraud+detection" }
          ]
        },
        {
          title: "Data Storyteller & Analytics Partner",
          description: "Transform complex portfolio analytics into clear visual narratives that drive investment committee decisions and stakeholder transparency.",
          industryCategory: "Professional and Business Services",
          skillMatch: 87,
          whyYouMatch: "You already turn complex numeric spreadsheets into board-ready presentations; moving into data storytelling gives you higher strategic leverage across leadership teams.",
          matchedTransferableSkills: ["Stakeholder Presentation", "Financial Modeling", "SQL"],
          googleJobsQuery: "Data Storyteller & Analytics Partner",
          googleJobsUrl: "https://www.google.com/search?q=Data%20Storyteller%20%26%20Analytics%20Partner&ibp=htl;jobs",
          skills: ["Data Analysis", "Communication", "Visualization", "Business Intelligence", "Storytelling"],
          growthPotential: "High demand (+22% YoY) for professionals who humanize automated data into executive clarity.",
          salaryRange: "$138k - $196k",
          remotePotential: "80% (Remote)",
          topCompanies: ["Snowflake", "Palantir", "Bloomberg", "Salesforce", "Capital One"],
          fullJobDescription: "Translate complex financial anomalies and growth projections into clear, interactive executive visual dashboards that guide portfolio capital allocations.",
          roleActionPlan: [
            { step: "Immediate Upskilling", description: "Master modern BI dashboard frameworks and interactive narrative visualizations.", timeline: "Weeks 1-2" },
            { step: "Portfolio Case Study", description: "Design a real-time capital liquidity visualizer for executive leadership.", timeline: "Weeks 3-4" },
            { step: "Targeted Outreach", description: "Connect with enterprise analytics leaders at Bloomberg and Capital One.", timeline: "Weeks 5-6" }
          ],
          skillGapAnalysis: [
            { skill: "Modern BI Tools", currentLevel: 55, targetLevel: 85 },
            { skill: "Executive Narrative", currentLevel: 60, targetLevel: 90 },
            { skill: "Visual Analytics", currentLevel: 50, targetLevel: 85 }
          ],
          requiredUpskilling: [
            { skill: "Advanced Tableau/PowerBI", url: "https://www.tableau.com/learn/training" }
          ]
        },
        {
          title: "AI Product Manager",
          description: "Guide engineering teams building next-generation algorithmic trading, wealth management, and automated accounting enterprise products.",
          industryCategory: "Technology",
          skillMatch: 80,
          whyYouMatch: "Enterprise FinTech SaaS urgently needs product leads with authentic domain fluency who know what CFOs, treasurers, and risk officers require.",
          matchedTransferableSkills: ["Financial Modeling", "Risk Analysis", "Stakeholder Presentation"],
          googleJobsQuery: "AI Product Manager",
          googleJobsUrl: "https://www.google.com/search?q=AI%20Product%20Manager&ibp=htl;jobs",
          skills: ["Product Strategy", "Financial Domain Knowledge", "Agile Execution", "Compliance", "User Research"],
          growthPotential: "Exponential growth (+34% YoY) as enterprises integrate reasoning models into enterprise finance tools.",
          salaryRange: "$158k - $228k",
          remotePotential: "85% (Remote / Hybrid)",
          topCompanies: ["Intuit", "Ramp", "Bill.com", "Carta", "Robinhood"],
          fullJobDescription: "Define product specifications for autonomous financial operations, expense automation, and algorithmic treasury tools.",
          roleActionPlan: [
            { step: "Immediate Upskilling", description: "Learn modern product roadmapping and AI UX workflows for SaaS.", timeline: "Weeks 1-2" },
            { step: "Portfolio Case Study", description: "Write an end-to-end PRD for an automated treasury reconciliation assistant.", timeline: "Weeks 3-4" },
            { step: "Targeted Outreach", description: "Engage with product hiring managers at Ramp and Carta.", timeline: "Weeks 5-6" }
          ],
          skillGapAnalysis: [
            { skill: "Product Roadmapping", currentLevel: 40, targetLevel: 85 },
            { skill: "User Experience (UX)", currentLevel: 35, targetLevel: 80 },
            { skill: "Agile Leadership", currentLevel: 50, targetLevel: 85 }
          ],
          requiredUpskilling: [
            { skill: "AI Product Management Fundamentals", url: "https://www.coursera.org/search?query=product+management" }
          ]
        },
        {
          title: "Clinical Informatics & Health AI Specialist",
          description: "Optimize healthcare network reimbursement modeling, value-based care contracts, and clinical resource allocations through predictive analytics.",
          industryCategory: "Healthcare and Life Sciences",
          skillMatch: 74,
          whyYouMatch: "Hospital systems and health plans require financial forecasting experts to model risk-sharing contracts and value-based care agreements.",
          matchedTransferableSkills: ["Financial Modeling", "Forecasting", "Variance Analysis"],
          googleJobsQuery: "Clinical Informatics & Health AI Specialist",
          googleJobsUrl: "https://www.google.com/search?q=Clinical%20Informatics%20%26%20Health%20AI%20Specialist&ibp=htl;jobs",
          skills: ["Healthcare Economics", "Data Privacy", "Reimbursement Modeling", "EHR Systems", "Forecasting"],
          growthPotential: "Critical growth (+28% YoY) as hospital networks modernize healthcare delivery with predictive financial analytics.",
          salaryRange: "$142k - $205k",
          remotePotential: "65% (Hybrid / Remote)",
          topCompanies: ["UnitedHealth Group", "Epic Systems", "Humana", "CVS Health", "Kaiser Permanente"],
          fullJobDescription: "Analyze massive health claims datasets to structure sustainable value-based care agreements and streamline hospital financial resilience.",
          roleActionPlan: [
            { step: "Immediate Upskilling", description: "Learn health insurance risk adjustment and claims billing ontologies.", timeline: "Weeks 1-2" },
            { step: "Portfolio Case Study", description: "Model an actuarial risk profile for outpatient clinical services.", timeline: "Weeks 3-4" },
            { step: "Targeted Outreach", description: "Connect with healthcare finance directors at UnitedHealth and Kaiser.", timeline: "Weeks 5-6" }
          ],
          skillGapAnalysis: [
            { skill: "Health Economics", currentLevel: 35, targetLevel: 85 },
            { skill: "EHR Reimbursement", currentLevel: 30, targetLevel: 80 },
            { skill: "HIPAA Compliance", currentLevel: 40, targetLevel: 85 }
          ],
          requiredUpskilling: [
            { skill: "Health Economics and Policy", url: "https://www.coursera.org/search?query=health+economics" }
          ]
        },
        {
          title: "Cybersecurity & Identity Defense Architect",
          description: "Model fraud risk perimeters and design capital transfer authorization protocols against sophisticated synthetic identity fraud.",
          industryCategory: "Technology",
          skillMatch: 68,
          whyYouMatch: "Synthetic identity fraud and transactional wire exploits threaten capital reserves; your understanding of financial risk controls and audit trails is invaluable.",
          matchedTransferableSkills: ["Risk Analysis", "Variance Analysis", "Stakeholder Presentation"],
          googleJobsQuery: "Cybersecurity & Identity Defense Architect",
          googleJobsUrl: "https://www.google.com/search?q=Cybersecurity%20%26%20Identity%20Defense%20Architect&ibp=htl;jobs",
          skills: ["Fraud Threat Modeling", "Zero Trust", "Identity Verification", "Compliance", "Incident Governance"],
          growthPotential: "Severe talent shortage (+31% YoY) prioritizing real-time automated perimeter defense.",
          salaryRange: "$165k - $240k",
          remotePotential: "85% (Remote)",
          topCompanies: ["Socure", "JPMorgan Cyber Lab", "Palo Alto Networks", "Mastercard Cyber", "Visa Defense"],
          fullJobDescription: "Architect defense perimeters against generative voice spoofing, synthetic IDs, and high-frequency automated wire fraud.",
          roleActionPlan: [
            { step: "Immediate Upskilling", description: "Study identity fraud topology and biometric authorization frameworks.", timeline: "Weeks 1-2" },
            { step: "Portfolio Case Study", description: "Design a zero-trust multi-factor approval flow for corporate wire transfers.", timeline: "Weeks 3-4" },
            { step: "Targeted Outreach", description: "Network with security risk teams at Socure and Mastercard.", timeline: "Weeks 5-6" }
          ],
          skillGapAnalysis: [
            { skill: "Identity Verification", currentLevel: 45, targetLevel: 85 },
            { skill: "Zero Trust Architecture", currentLevel: 35, targetLevel: 85 },
            { skill: "Threat Modeling", currentLevel: 40, targetLevel: 85 }
          ],
          requiredUpskilling: [
            { skill: "Cybersecurity in Financial Services", url: "https://www.coursera.org/search?query=fintech+security" }
          ]
        }
      ],
      resources: [
        { title: "Future of Global Financial Infrastructure 2026", url: "https://www.weforum.org/", type: "trend" },
        { title: "Python for Algorithmic Finance", url: "https://www.coursera.org/", type: "course" }
      ],
      actionPlan: [
        "Target high-growth pivot path: FinTech Risk & AI Automation Analyst.",
        "Complete practical Python payments data modeling exercises.",
        "Tailor your resume to highlight predictive risk frameworks and algorithmic governance.",
        "Connect with quantitative risk directors at Stripe, Plaid, and Brex."
      ],
      encouragingMessage: "Your rigorous financial modeling skills give you the exact precision required to lead modern algorithmic risk teams."
    }
  },
  {
    id: "marketing-lead",
    name: "Elena Chen",
    headline: "Content Marketing Lead & Strategist",
    experienceLevel: "5 Years Experience · San Francisco, CA",
    avatarColor: "from-amber-500 to-rose-500",
    badge: "Marketing Pivot",
    assessment: {
      currentRole: "Content Marketing Lead",
      industry: "Professional and Business Services",
      yearsOfExperience: 5,
      topSkills: ["Content Strategy", "Copywriting", "SEO", "Editorial Leadership", "Audience Research", "Brand Narrative", "Campaign Analytics"],
      interests: ["Data-Led Storytelling", "Executive Thought Leadership", "Brand Intelligence"],
      concerns: "Basic blog posts, social captions, and SEO copy are being commoditized by generative text models. Want to transition to strategic narrative leadership.",
      isLaidOff: false,
      location: "San Francisco, CA"
    },
    precomputedResult: {
      riskLevel: "High",
      riskReasoning: "Generic copywriting, surface-level SEO articles, and repetitive social media copy face immediate, total automation from generative models. However, high-stakes brand storytelling, executive narrative design, and data-informed audience insights remain uniquely human and exceptionally valuable.",
      impactedTasks: [
        "First-draft blog post writing and top-of-funnel listicles",
        "Routine social media caption generation and scheduling",
        "Basic SEO meta tag writing and keyword re-spinning"
      ],
      humanEdgeSkills: [
        "Nuanced cultural resonance and authentic voice curation",
        "Deep customer empathy and qualitative interview synthesis",
        "Strategic narrative positioning that builds lasting enterprise trust"
      ],
      marketOutlook: "The market is eliminating low-tier copy production while aggressively hiring high-caliber Data Storytellers and Brand Intelligence Directors who turn quantitative insights into executive buy-in.",
      personalizedAdvice: "Pivot from producing raw word volume to architecting data-driven narratives and orchestrating generative tools to 10x your strategic throughput.",
      suggestedRoles: [
        {
          title: "Data Storyteller & Analytics Partner",
          description: "Analyze complex datasets to craft persuasive visual narratives that influence executive strategy and translate raw numbers into actionable business insights.",
          industryCategory: "Professional and Business Services",
          skillMatch: 91,
          whyYouMatch: "Your 5 years of editorial direction, brand narrative, and audience research give you the rare ability to make data human, compelling, and memorable for executive leadership.",
          matchedTransferableSkills: ["Content Strategy", "Brand Narrative", "Audience Research", "Campaign Analytics"],
          googleJobsQuery: "Data Storyteller & Analytics Partner",
          googleJobsUrl: "https://www.google.com/search?q=Data%20Storyteller%20%26%20Analytics%20Partner&ibp=htl;jobs",
          skills: ["Data Analysis", "Communication", "Visualization", "Business Intelligence", "Storytelling"],
          growthPotential: "High demand (+22% YoY) for professionals who humanize automated data into executive clarity.",
          salaryRange: "$128k - $182k",
          remotePotential: "85% (Remote)",
          topCompanies: ["Snowflake", "Palantir", "Bloomberg", "Salesforce", "Capital One"],
          fullJobDescription: "Transform customer behavior analytics, market signals, and telemetry into compelling visual stories that guide c-suite investment decisions.",
          roleActionPlan: [
            { step: "Immediate Upskilling", description: "Learn data visualization tools (Tableau, PowerBI) and quantitative narrative structuring.", timeline: "Weeks 1-2" },
            { step: "Portfolio Case Study", description: "Turn a complex public dataset into an interactive visual story with clear business recommendations.", timeline: "Weeks 3-4" },
            { step: "Targeted Outreach", description: "Connect with communications and strategy leads at Salesforce and Snowflake.", timeline: "Weeks 5-6" }
          ],
          skillGapAnalysis: [
            { skill: "Data Visualization Tools", currentLevel: 45, targetLevel: 85 },
            { skill: "Quantitative Synthesis", currentLevel: 50, targetLevel: 80 },
            { skill: "Executive Presentation", currentLevel: 65, targetLevel: 90 }
          ],
          requiredUpskilling: [
            { skill: "Narrative Design & Data Storytelling", url: "https://www.coursera.org/search?query=data+storytelling" },
            { skill: "Advanced Tableau", url: "https://www.tableau.com/learn/training" }
          ]
        },
        {
          title: "AI Product Manager",
          description: "Lead product development for marketing intelligence, creative tooling, and automated customer communication platforms.",
          industryCategory: "Technology",
          skillMatch: 84,
          whyYouMatch: "Modern AI products succeed or fail on prompt ergonomics, tone of voice, and user delight—areas where your editorial leadership and audience empathy excel.",
          matchedTransferableSkills: ["Audience Research", "Content Strategy", "Editorial Leadership"],
          googleJobsQuery: "AI Product Manager",
          googleJobsUrl: "https://www.google.com/search?q=AI%20Product%20Manager&ibp=htl;jobs",
          skills: ["Product Strategy", "Audience Empathy", "Prompt Architecture", "Agile Execution", "User Research"],
          growthPotential: "Exponential growth (+34% YoY) as enterprises adopt generative creative tooling.",
          salaryRange: "$152k - $220k",
          remotePotential: "80% (Remote / Hybrid)",
          topCompanies: ["Canva", "Adobe", "Jasper AI", "HubSpot", "Typeform"],
          fullJobDescription: "Design intuitive software experiences for marketers and creators, translating qualitative creative needs into technical product roadmaps.",
          roleActionPlan: [
            { step: "Immediate Upskilling", description: "Master prompt evaluation and user journey mapping for AI-assisted tools.", timeline: "Weeks 1-2" },
            { step: "Portfolio Case Study", description: "Write a comprehensive Product Requirements Document for an automated brand voice guardian.", timeline: "Weeks 3-4" },
            { step: "Targeted Outreach", description: "Reach out to product leaders at Canva and Adobe.", timeline: "Weeks 5-6" }
          ],
          skillGapAnalysis: [
            { skill: "Product Roadmapping", currentLevel: 40, targetLevel: 85 },
            { skill: "Technical Architecture", currentLevel: 30, targetLevel: 75 },
            { skill: "User Research", currentLevel: 70, targetLevel: 90 }
          ],
          requiredUpskilling: [
            { skill: "AI Product Strategy", url: "https://www.coursera.org/search?query=ai+product+strategy" }
          ]
        },
        {
          title: "Clinical Informatics & Health AI Specialist",
          description: "Design patient health communication portals and clear medical translation guides that build trust in automated diagnostic recommendations.",
          industryCategory: "Healthcare and Life Sciences",
          skillMatch: 77,
          whyYouMatch: "Patients frequently reject diagnostic advice due to confusing medical jargon; your health communication clarity can transform patient portal engagement.",
          matchedTransferableSkills: ["Content Strategy", "Brand Narrative", "Audience Research"],
          googleJobsQuery: "Clinical Informatics & Health AI Specialist",
          googleJobsUrl: "https://www.google.com/search?q=Clinical%20Informatics%20%26%20Health%20AI%20Specialist&ibp=htl;jobs",
          skills: ["Patient Communications", "Health Literacy", "Clinical Empathy", "Information Architecture", "Data Privacy"],
          growthPotential: "Critical growth (+28% YoY) as health systems deploy patient-facing AI assistants.",
          salaryRange: "$135k - $195k",
          remotePotential: "70% (Hybrid / Remote)",
          topCompanies: ["Verily", "One Medical", "Mayo Clinic", "Teladoc Health", "Omada Health"],
          fullJobDescription: "Translate complex diagnostic reports and therapeutic plans into empathetic, crystal-clear patient guidance that improves clinical adherence.",
          roleActionPlan: [
            { step: "Immediate Upskilling", description: "Study health communication ethics and patient portal accessibility requirements.", timeline: "Weeks 1-2" },
            { step: "Portfolio Case Study", description: "Redesign an incomprehensible lab report into an empowering patient guide.", timeline: "Weeks 3-4" },
            { step: "Targeted Outreach", description: "Connect with patient experience directors at One Medical and Teladoc.", timeline: "Weeks 5-6" }
          ],
          skillGapAnalysis: [
            { skill: "Health Literacy", currentLevel: 40, targetLevel: 85 },
            { skill: "Clinical Standards", currentLevel: 25, targetLevel: 75 },
            { skill: "Empathetic Communication", currentLevel: 80, targetLevel: 95 }
          ],
          requiredUpskilling: [
            { skill: "Health Communication Strategies", url: "https://www.coursera.org/search?query=health+communication" }
          ]
        },
        {
          title: "FinTech Risk & AI Automation Analyst",
          description: "Translate complex financial risk warnings and automated compliance disclosures into accessible, transparent consumer communications.",
          industryCategory: "Financial Services",
          skillMatch: 71,
          whyYouMatch: "Consumer compliance and automated lending require crystal-clear, transparent disclosure architectures that protect customers from confusion.",
          matchedTransferableSkills: ["Content Strategy", "Brand Narrative", "Audience Research"],
          googleJobsQuery: "FinTech Risk & AI Automation Analyst",
          googleJobsUrl: "https://www.google.com/search?q=FinTech%20Risk%20%26%20AI%20Automation%20Analyst&ibp=htl;jobs",
          skills: ["Consumer Compliance", "Risk Communication", "Financial Literacy", "Behavioral Design", "Content Auditing"],
          growthPotential: "Rapid surge (+26% YoY) to satisfy consumer transparency and regulatory disclosure mandates.",
          salaryRange: "$140k - $205k",
          remotePotential: "75% (Remote)",
          topCompanies: ["Robinhood", "Chime", "Stripe", "Affirm", "SoFi"],
          fullJobDescription: "Develop customer-facing risk guidance and transparency disclosures for algorithmically managed financial products.",
          roleActionPlan: [
            { step: "Immediate Upskilling", description: "Learn CFPB consumer financial protection standards and ethical disclosure practices.", timeline: "Weeks 1-2" },
            { step: "Portfolio Case Study", description: "Create an interactive disclosure flow for an automated investment robo-advisor.", timeline: "Weeks 3-4" },
            { step: "Targeted Outreach", description: "Reach out to consumer compliance leads at Affirm and Chime.", timeline: "Weeks 5-6" }
          ],
          skillGapAnalysis: [
            { skill: "Regulatory Disclosures", currentLevel: 35, targetLevel: 80 },
            { skill: "Financial Products", currentLevel: 40, targetLevel: 80 },
            { skill: "Clear Writing", currentLevel: 85, targetLevel: 95 }
          ],
          requiredUpskilling: [
            { skill: "Behavioral Economics and Financial Communication", url: "https://www.edx.org/learn/behavioral-economics" }
          ]
        },
        {
          title: "Cybersecurity & Identity Defense Architect",
          description: "Lead enterprise security awareness and train corporate workforces to detect deepfakes, synthetic voice scams, and generative social engineering.",
          industryCategory: "Technology",
          skillMatch: 65,
          whyYouMatch: "The primary cyber attack vector in 2026 is social engineering and deepfakes; human behavioral training and persuasive defense communications are crucial.",
          matchedTransferableSkills: ["Editorial Leadership", "Brand Narrative", "Audience Research"],
          googleJobsQuery: "Cybersecurity & Identity Defense Architect",
          googleJobsUrl: "https://www.google.com/search?q=Cybersecurity%20%26%20Identity%20Defense%20Architect&ibp=htl;jobs",
          skills: ["Security Awareness", "Deepfake Defense", "Behavioral Training", "Crisis Communication", "Incident Response"],
          growthPotential: "Severe talent shortage (+31% YoY) prioritizing real-time human defense training against generative attacks.",
          salaryRange: "$150k - $215k",
          remotePotential: "85% (Remote)",
          topCompanies: ["KnowBe4", "Proofpoint", "SANS Institute", "CrowdStrike", "Okta"],
          fullJobDescription: "Architect human-in-the-loop defense programs that inoculate corporate workforces against generative social engineering.",
          roleActionPlan: [
            { step: "Immediate Upskilling", description: "Master current synthetic media detection tactics and phishing simulation design.", timeline: "Weeks 1-2" },
            { step: "Portfolio Case Study", description: "Design an interactive deepfake defense curriculum for executive assistants.", timeline: "Weeks 3-4" },
            { step: "Targeted Outreach", description: "Connect with security awareness leads at KnowBe4 and Proofpoint.", timeline: "Weeks 5-6" }
          ],
          skillGapAnalysis: [
            { skill: "Deepfake Detection", currentLevel: 30, targetLevel: 80 },
            { skill: "Security Behavioral Training", currentLevel: 40, targetLevel: 85 },
            { skill: "Crisis Communications", currentLevel: 60, targetLevel: 85 }
          ],
          requiredUpskilling: [
            { skill: "Cybersecurity Awareness Leadership", url: "https://www.coursera.org/search?query=security+awareness" }
          ]
        }
      ],
      resources: [
        { title: "Generative Content Transformation Index 2026", url: "https://www.weforum.org/", type: "trend" },
        { title: "Executive Data Storytelling Mastery", url: "https://www.coursera.org/", type: "course" }
      ],
      actionPlan: [
        "Target high-growth pivot path: Data Storyteller & Analytics Partner.",
        "Master business intelligence dashboard communication.",
        "Update portfolio to highlight data-driven campaigns and executive narratives.",
        "Connect with strategy leads at Snowflake, Salesforce, and Palantir."
      ],
      encouragingMessage: "Your gift for human communication is the rarest, most prized skill in an era flooded with synthetic machine text."
    }
  }
];

// Enrich demo personas with mathematically verified 2026 accurate salaries and level placements
export const DEMO_PERSONAS: DemoPersona[] = BASE_DEMO_PERSONAS.map(p => ({
  ...p,
  precomputedResult: {
    ...p.precomputedResult,
    suggestedRoles: p.precomputedResult.suggestedRoles.map(role => {
      const comp = calculateAccurateSalaryAndLevel(
        role.title,
        p.assessment.yearsOfExperience,
        p.assessment.location,
        role.industryCategory
      );
      return {
        ...role,
        targetLevel: comp.targetLevel,
        salaryRange: comp.salaryRange,
        baseSalaryRange: comp.baseSalaryRange,
        totalCompensation: comp.totalCompensation,
        marketBenchmarkSource: comp.marketBenchmarkSource
      };
    })
  }
}));

