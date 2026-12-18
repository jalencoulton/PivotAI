export interface FeatureConfig {
  model: string;
  tier_required: "free" | "pro" | "coach_plus";
  usage_cap: number | null;
}

export interface AIConfig {
  features: {
    resume_builder: FeatureConfig;
    interview_coach: FeatureConfig;
    career_coach_chat: FeatureConfig;
    disruption_analysis: FeatureConfig;
    skills_gap_analyzer: FeatureConfig;
    transition_paths: FeatureConfig;
  };
  globalSettings: {
    allowAddOnSessions: boolean; // configurable flag for additional sessions purchase A/B testing
    addOnSessionPrice: number; // e.g., 1.5 for $1.50
    sessionCapLimit: number; // 10 mock sessions
  };
}

export const AI_CONFIG: AIConfig = {
  features: {
    resume_builder: {
      model: "gemini-4-hydrogen",
      tier_required: "pro",
      usage_cap: null,
    },
    interview_coach: {
      model: "gemini-4-hydrogen",
      tier_required: "coach_plus",
      usage_cap: 10,
    },
    career_coach_chat: {
      model: "gemini-3.1-flash-lite",
      tier_required: "coach_plus",
      usage_cap: null,
    },
    disruption_analysis: {
      model: "gemini-4-hydrogen",
      tier_required: "free",
      usage_cap: null,
    },
    skills_gap_analyzer: {
      model: "gemini-4-hydrogen",
      tier_required: "pro",
      usage_cap: null,
    },
    transition_paths: {
      model: "gemini-4-hydrogen",
      tier_required: "free",
      usage_cap: null,
    },
  },
  globalSettings: {
    allowAddOnSessions: true, // If true, allows purchasing add-on session. If false, block outright.
    addOnSessionPrice: 1.99, // price per extra interview session
    sessionCapLimit: 10,
  }
};
