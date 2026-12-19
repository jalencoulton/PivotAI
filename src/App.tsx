/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ArrowRight, 
  Briefcase, 
  Cpu, 
  GraduationCap, 
  LayoutDashboard, 
  LineChart, 
  LogOut, 
  RefreshCcw, 
  ShieldAlert, 
  Sparkles, 
  TrendingUp,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Lock,
  ExternalLink,
  MessageSquare,
  Users,
  Building2,
  CreditCard,
  X,
  User,
  History,
  Bookmark,
  Trash2,
  FileText,
  Upload,
  Loader2,
  Moon,
  Sun,
  Search,
  Mic,
  Download,
  Volume2,
  Square,
  Linkedin,
  MapPin,
  Compass,
  Info,
  Menu,
  Home,
  Check,
  Copy
} from "lucide-react";
import { jsPDF } from "jspdf";
import { toPng } from "html-to-image";
import { RadarChart } from "./components/RadarChart";
import { AuthModal } from "./components/AuthModal";
import { useAsyncProgress } from "./hooks/useAsyncProgress";
import { ProgressOverlay } from "./components/ProgressOverlay";
import { DEMO_PERSONAS, DemoPersona } from "./data/demoPersonas";
import { ProductTour } from "./components/ProductTour";
import { UserProfile, signOutUser, onAuthStatusChanged, validateFirestoreConnection } from "./services/firebase";
import { 
  scrapeLinkedInProfile, 
  LinkedInScrapingProgress, 
  LinkedInProfileData,
  isValidLinkedInUrl,
  parseLinkedInRawText
} from "./services/linkedinService";
import { 
  analyzeCareerPivot, 
  generateMorePivotRoles,
  parseResumeLocally, 
  checkFutureDatedExperience,
  isRawBinaryOrPdf,
  CareerAssessment, 
  PivotResult, 
  ChatMessage, 
  chatWithCoach,
  optimizeResumeForATS,
  generateResumeContent,
  extractResumeText,
  analyzeSkillsGap,
  getInterviewQuestion,
  getInterviewFeedback,
  InterviewFeedback,
  getSpeechFromText,
  startInterviewChat,
  extractJDIntelligence,
  JDIntelligence,
  ATSOptimizationResult,
  ResumeContent,
  SkillsGapResult
} from "./services/careerService";
import { COMMON_SKILLS, COMMON_INTERESTS, INDUSTRIES } from "./constants";
import { AI_CONFIG } from "./services/aiConfig";

/**
 * Builds a LinkedIn Jobs search URL with the exact role title keywords and user's City/State location.
 */
export function getLinkedInJobsUrl(roleTitle: string, location?: string): string {
  const params = new URLSearchParams();
  params.set("keywords", roleTitle.trim());
  if (location && location.trim()) {
    params.set("location", location.trim());
  }
  return `https://www.linkedin.com/jobs/search/?${params.toString()}`;
}

/**
 * Builds a Google Jobs search URL with ONLY the job title in the search query.
 */
export function getGoogleJobsSearchUrl(roleTitle: string, _location?: string, _topSkill?: string): string {
  const query = roleTitle.trim();
  return `https://www.google.com/search?q=${encodeURIComponent(query)}&ibp=htl;jobs`;
}

/**
 * Direct mapping for top tech and enterprise employers to their official careers sites.
 * For any company not in the list, generates a direct search targeting their official careers portal.
 */
const KNOWN_COMPANY_CAREERS: Record<string, string> = {
  "google": "https://www.google.com/about/careers/applications/jobs/results/",
  "google cloud": "https://www.google.com/about/careers/applications/jobs/results/",
  "google deepmind": "https://deepmind.google/about/careers/",
  "deepmind": "https://deepmind.google/about/careers/",
  "microsoft": "https://careers.microsoft.com/us/en",
  "microsoft azure": "https://careers.microsoft.com/us/en",
  "openai": "https://openai.com/careers/search",
  "anthropic": "https://jobs.lever.co/anthropic",
  "stripe": "https://stripe.com/jobs/search",
  "databricks": "https://www.databricks.com/company/careers/open-positions",
  "snowflake": "https://careers.snowflake.com/us/en/search-results",
  "salesforce": "https://careers.salesforce.com/en/search-jobs/",
  "palantir": "https://www.palantir.com/careers/",
  "apple": "https://jobs.apple.com/en-us/search",
  "meta": "https://www.metacareers.com/jobs",
  "amazon": "https://www.amazon.jobs/en/search",
  "netflix": "https://jobs.netflix.com/search",
  "nvidia": "https://www.nvidia.com/en-us/about-nvidia/careers/",
  "uber": "https://www.uber.com/us/en/careers/list/",
  "airbnb": "https://careers.airbnb.com/positions/",
  "spotify": "https://www.lifeatspotify.com/jobs",
  "adobe": "https://careers.adobe.com/us/en/search-results",
  "canva": "https://www.lifeatcanva.com/en/jobs/",
  "figma": "https://boards.greenhouse.io/figma",
  "jpmorgan chase": "https://careers.jpmorgan.com/us/en/home",
  "goldman sachs": "https://www.goldmansachs.com/careers/",
  "bloomberg": "https://careers.bloomberg.com/job/search",
  "epic systems": "https://epic.avature.net/Careers",
  "unitedhealth group": "https://careers.unitedhealthgroup.com/job-search-results/",
  "mayo clinic": "https://jobs.mayoclinic.org/",
  "crowdstrike": "https://www.crowdstrike.com/careers/",
  "palo alto networks": "https://jobs.paloaltonetworks.com/en/jobs/",
  "cloudflare": "https://www.cloudflare.com/careers/jobs/",
  "zscaler": "https://www.zscaler.com/careers/jobs",
  "mandiant": "https://www.mandiant.com/company/careers",
  "hubspot": "https://www.hubspot.com/careers/jobs",
  "robinhood": "https://robinhood.com/us/en/careers/",
  "chime": "https://www.chime.com/careers/",
  "affirm": "https://www.affirm.com/careers/jobs",
  "plaid": "https://plaid.com/careers/openings/",
  "brex": "https://www.brex.com/careers",
  "intuit": "https://jobs.intuit.com/",
  "ramp": "https://ramp.com/careers",
  "carta": "https://carta.com/careers/",
  "bill.com": "https://www.bill.com/about-us/careers",
  "verily": "https://verily.com/careers/",
  "verily life sciences": "https://verily.com/careers/",
  "one medical": "https://www.onemedical.com/careers/",
  "teladoc health": "https://teladochealth.com/careers/",
  "humana": "https://careers.humana.com/",
  "kaiser permanente": "https://www.kaiserpermanentejobs.org/",
  "cvs health": "https://jobs.cvshealth.com/",
  "cerner oracle": "https://www.oracle.com/careers/",
  "oracle": "https://www.oracle.com/careers/",
  "socure": "https://www.socure.com/careers",
  "mastercard": "https://careers.mastercard.com/us/en",
  "visa": "https://corporate.visa.com/en/careers.html",
  "proofpoint": "https://www.proofpoint.com/us/company/careers",
  "knowbe4": "https://www.knowbe4.com/careers",
  "okta": "https://www.okta.com/company/careers/",
  "flexport": "https://www.flexport.com/careers/jobs/",
  "general electric": "https://jobs.gecareers.com/",
  "boeing": "https://jobs.boeing.com/",
  "honeywell": "https://careers.honeywell.com/us/en",
  "siemens": "https://www.siemens.com/global/en/company/jobs.html",
  "tesla": "https://www.tesla.com/careers",
  "accenture": "https://www.accenture.com/us-en/careers",
  "servicenow": "https://careers.servicenow.com/jobs/",
  "cisco": "https://jobs.cisco.com/",
  "linear": "https://linear.app/careers",
  "notion": "https://www.notion.com/careers",
  "workday": "https://www.workday.com/en-us/company/careers/open-positions.html",
  "deloitte": "https://apply.deloitte.com/careers",
  "pwc": "https://www.pwc.com/us/en/careers.html",
  "ey": "https://careers.ey.com/",
  "kpmg": "https://www.kpmg.us/careers.html",
  "ibm": "https://www.ibm.com/careers/search",
  "mckinsey & company": "https://www.mckinsey.com/careers/search-jobs",
  "shopify": "https://www.shopify.com/careers",
  "duolingo": "https://careers.duolingo.com/",
  "webflow": "https://webflow.com/careers",
  "coursera": "https://about.coursera.org/careers/",
  "khan academy": "https://www.khanacademy.org/careers",
  "guild education": "https://www.guild.com/careers",
  "stanford online": "https://careersearch.stanford.edu/",
  "cleveland clinic": "https://jobs.clevelandclinic.org/",
  "tenet healthcare": "https://jobs.tenethealth.com/",
  "hca healthcare": "https://careers.hcahealthcare.com/",
  "ascension health": "https://jobs.ascension.org/",
  "providence": "https://providence.jobs/",
  "tempus ai": "https://www.tempus.com/careers/",
  "ge healthcare": "https://jobs.gehealthcare.com/",
  "philips": "https://www.careers.philips.com/",
  "philips healthcare": "https://www.careers.philips.com/",
  "dana-farber": "https://www.dana-farber.org/about/careers-at-dana-farber",
  "boston children's": "https://jobs.bostonchildrens.org/",
  "boston children's digital health": "https://jobs.bostonchildrens.org/",
  "grant thornton": "https://www.grantthornton.com/careers",
  "blackrock": "https://careers.blackrock.com/",
  "state street": "https://careers.statestreet.com/",
  "procter & gamble": "https://www.pgcareers.com/",
  "caterpillar": "https://careers.caterpillar.com/",
  "3m": "https://www.3m.com/3M/en_US/careers-us/",
  "ironclad": "https://ironcladapp.com/about/careers/",
  "lexisnexis": "https://www.lexisnexis.com/en-us/about-us/careers.page",
  "harvey ai": "https://www.harvey.ai/company#careers",
  "latham & watkins": "https://www.lw.com/en/careers",
  "doordash": "https://careers.doordash.com/",
  "cohere": "https://cohere.com/careers",
  "perplexity ai": "https://www.perplexity.ai/hub/careers",
  "hugging face": "https://apply.workable.com/huggingface/",
  "scale ai": "https://scale.com/careers",
  "datadog": "https://careers.datadoghq.com/",
  "red bull": "https://jobs.redbull.com/",
  "red bull media house": "https://jobs.redbull.com/",
  "pentagram": "https://www.pentagram.com/contact",
  "nike": "https://jobs.nike.com/",
  "wired": "https://www.condenast.com/careers",
  "sentinelone": "https://www.sentinelone.com/jobs/",
  "schneider electric": "https://www.se.com/us/en/about-us/careers/overview.jsp",
  "sequoia capital": "https://www.sequoiacap.com/careers/",
  "droga5": "https://www.accenture.com/us-en/careers",
  "robin ai": "https://www.robinai.com/careers",
  "capital one": "https://www.capitalonecareers.com/"
};

export function getCompanyCareersUrl(
  companyName: string,
  _roleTitle?: string,
  verifiedCareersUrl?: string
): string {
  if (!companyName || !companyName.trim()) return "https://www.google.com/search?q=official+careers+page";
  const cleanName = companyName.trim();
  const lower = cleanName.toLowerCase();

  if (
    verifiedCareersUrl &&
    /^https?:\/\//i.test(verifiedCareersUrl) &&
    !verifiedCareersUrl.includes("google.com/search")
  ) {
    return verifiedCareersUrl;
  }

  const sortedEntries = Object.entries(KNOWN_COMPANY_CAREERS).sort((a, b) => b[0].length - a[0].length);
  for (const [key, directUrl] of sortedEntries) {
    if (lower === key || lower.startsWith(key) || lower.includes(key)) {
      return directUrl;
    }
  }

  return `https://www.google.com/search?q=${encodeURIComponent(`${cleanName} official careers page`)}`;
}

// --- Types ---

interface SavedResult {
  id: string;
  date: string;
  assessment: CareerAssessment;
  result: PivotResult;
}

export const incrementPivotAIStat = (key: string, amount: number = 1) => {
  const current = Number(localStorage.getItem(key) || "0");
  localStorage.setItem(key, String(current + amount));
  window.dispatchEvent(new Event("pivotai_stats_changed"));
};

// --- Components ---

type AppView = "hero" | "form" | "loading" | "results" | "pricing" | "enterprise" | "profile" | "deep-dive" | "resume" | "skills-gap" | "interview";

const Navbar = ({ 
  currentView,
  onNavigate, 
  darkMode, 
  toggleDarkMode,
  subscriptionTier,
  onOpenUpgradeModal,
  user,
  onOpenAuthModal,
  onSignOut,
  onStartTour
}: { 
  currentView: AppView,
  onNavigate: (view: AppView) => void,
  darkMode: boolean,
  toggleDarkMode: () => void,
  subscriptionTier: "free" | "pro" | "coach_plus",
  onOpenUpgradeModal: (tier?: "pro" | "coach_plus") => void,
  user: UserProfile | null,
  onOpenAuthModal: () => void,
  onSignOut: () => void,
  onStartTour?: () => void
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMobileNav = (target: AppView) => {
    onNavigate(target);
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <nav className="border-b border-gray-100 dark:border-gray-800 bg-white/90 dark:bg-black/90 backdrop-blur-md sticky top-0 z-50 transition-colors duration-300">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-12 md:h-16 flex items-center justify-between gap-2">
        <button
          type="button"
          className="flex items-center gap-2 font-semibold text-lg md:text-xl tracking-tight cursor-pointer dark:text-white min-h-[44px] pr-2"
          onClick={() => handleMobileNav("hero")}
        >
          <div className="w-7 h-7 md:w-8 md:h-8 bg-black dark:bg-white rounded-lg flex items-center justify-center text-white dark:text-black shrink-0">
            <RefreshCcw size={16} />
          </div>
          <span>PivotAI</span>
        </button>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-5 text-sm font-medium text-black dark:text-white">
          <button onClick={() => onNavigate("resume")} className={`hover:text-gray-600 dark:hover:text-gray-300 transition-colors cursor-pointer ${currentView === "resume" ? "underline underline-offset-8 decoration-2" : ""}`}>Resume AI</button>
          <button onClick={() => onNavigate("skills-gap")} className={`hover:text-gray-600 dark:hover:text-gray-300 transition-colors cursor-pointer ${currentView === "skills-gap" ? "underline underline-offset-8 decoration-2" : ""}`}>Skills Gap</button>
          <button onClick={() => onNavigate("interview")} className={`hover:text-gray-600 dark:hover:text-gray-300 transition-colors cursor-pointer ${currentView === "interview" ? "underline underline-offset-8 decoration-2" : ""}`}>Interview Coach</button>
          <button onClick={() => onNavigate("pricing")} className={`hover:text-gray-600 dark:hover:text-gray-300 transition-colors cursor-pointer ${currentView === "pricing" ? "underline underline-offset-8 decoration-2" : ""}`}>Pricing</button>
          <button onClick={() => onNavigate("enterprise")} className={`hover:text-gray-600 dark:hover:text-gray-300 transition-colors cursor-pointer ${currentView === "enterprise" ? "underline underline-offset-8 decoration-2" : ""}`}>Enterprise</button>
          {onStartTour && (
            <button 
              onClick={onStartTour}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-semibold hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors cursor-pointer border border-blue-200 dark:border-blue-800/40"
              title="Start guided tour"
            >
              <Compass size={13} />
              <span>Tour</span>
            </button>
          )}

          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button 
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-gray-900 px-3 py-1.5 rounded-full transition-all focus:outline-none"
              >
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-xs font-bold dark:text-gray-100">{user.displayName}</span>
                  <span className="text-[9px] text-gray-400 font-mono flex items-center gap-1">
                    {user.email}
                    <ChevronDown size={10} className={`transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
                  </span>
                </div>
                {user.photoURL && !user.photoURL.includes("dicebear.com") ? (
                  <img src={user.photoURL} alt={user.displayName} referrerPolicy="no-referrer" className="w-8 h-8 rounded-full border border-gray-150 dark:border-gray-800" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-black dark:bg-white text-white dark:text-black flex items-center justify-center font-bold text-xs uppercase">
                    {(user.displayName || "").charAt(0).toUpperCase() || "U"}
                  </div>
                )}
              </button>

              <AnimatePresence>
                {isDropdownOpen && (
                  <motion.div 
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-52 bg-white dark:bg-gray-950 border border-gray-150 dark:border-gray-800 rounded-2xl shadow-xl py-2 z-[100] origin-top-right overflow-hidden"
                  >
                    <div className="px-4 py-2.5 border-b border-gray-100 dark:border-gray-900 text-left">
                      <p className="text-xs font-bold text-gray-900 dark:text-white truncate">{user.displayName}</p>
                      <p className="text-[10px] text-gray-400 dark:text-gray-550 font-mono truncate mb-2">{user.email}</p>
                      
                      <div className="mt-1.5">
                        <span className="block text-center text-[9px] uppercase font-bold tracking-widest text-emerald-700 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/30 px-2.5 py-1 rounded-full">
                          👑 ALL FEATURES UNLOCKED
                        </span>
                      </div>
                    </div>
                    
                    <div className="p-1.5 space-y-1">
                      <button
                        onClick={() => {
                          onNavigate("profile");
                          setIsDropdownOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-900 rounded-xl transition-colors text-left"
                      >
                        <User size={14} className="text-gray-400" />
                        View Profile
                      </button>

                      <button
                        onClick={() => {
                          toggleDarkMode();
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-900 rounded-xl transition-colors text-left"
                      >
                        {darkMode ? (
                          <>
                            <Sun size={14} className="text-yellow-500" />
                            Light Theme
                          </>
                        ) : (
                          <>
                            <Moon size={14} className="text-indigo-500" />
                            Dark Theme
                          </>
                        )}
                      </button>
                      
                      <button
                        onClick={() => {
                          onSignOut();
                          setIsDropdownOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-colors text-left"
                      >
                        <LogOut size={14} className="text-red-500" />
                        Sign Out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <button 
                onClick={toggleDarkMode}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-all text-gray-600 dark:text-gray-300"
                aria-label="Toggle Dark Mode"
              >
                {darkMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button 
                onClick={onOpenAuthModal}
                className="bg-black dark:bg-white text-white dark:text-black px-4 py-2 rounded-full hover:bg-gray-800 dark:hover:bg-gray-200 transition-all text-xs font-semibold uppercase tracking-wider"
              >
                Sign In
              </button>
            </div>
          )}
        </div>

        {/* Mobile Compact Header Controls */}
        <div className="flex md:hidden items-center gap-1">
          <button
            type="button"
            onClick={toggleDarkMode}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 transition-colors"
            aria-label="Toggle Dark Mode"
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {user ? (
            <button
              type="button"
              onClick={() => handleMobileNav("profile")}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full"
              aria-label="Open Profile"
            >
              {user.photoURL && !user.photoURL.includes("dicebear.com") ? (
                <img src={user.photoURL} alt={user.displayName} referrerPolicy="no-referrer" className="w-7 h-7 rounded-full border border-gray-200 dark:border-gray-700" />
              ) : (
                <div className="w-7 h-7 rounded-full bg-black dark:bg-white text-white dark:text-black flex items-center justify-center font-bold text-xs uppercase">
                  {(user.displayName || "").charAt(0).toUpperCase() || "U"}
                </div>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="bg-black dark:bg-white text-white dark:text-black px-3.5 min-h-[36px] rounded-full text-[11px] font-semibold uppercase tracking-wider"
            >
              Sign In
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(prev => !prev)}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-800 dark:text-white transition-colors"
            aria-label={isMobileMenuOpen ? "Close Navigation Menu" : "Open Navigation Menu"}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 overflow-hidden shadow-lg"
          >
            <div className="px-4 py-3 space-y-1 max-h-[75dvh] overflow-y-auto">
              {[
                { id: "hero" as AppView, label: "Home & Assessment", icon: Home },
                { id: "resume" as AppView, label: "Resume AI Workspace", icon: FileText },
                { id: "skills-gap" as AppView, label: "Skills Gap Analyzer", icon: LineChart },
                { id: "interview" as AppView, label: "AI Interview Coach", icon: Mic },
                { id: "pricing" as AppView, label: "Plans & Access", icon: Sparkles },
                { id: "enterprise" as AppView, label: "Enterprise Offboarding", icon: Building2 },
                { id: "profile" as AppView, label: "Saved Roadmaps & Profile", icon: User },
              ].map((item) => {
                const Icon = item.icon;
                const active = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleMobileNav(item.id)}
                    className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center justify-between text-sm font-medium transition-colors ${
                      active
                        ? "bg-black dark:bg-white text-white dark:text-black"
                        : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-900"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon size={17} />
                      <span>{item.label}</span>
                    </span>
                    <ChevronRight size={15} className="opacity-50" />
                  </button>
                );
              })}

              {onStartTour && (
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onStartTour();
                  }}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center justify-between text-sm font-semibold text-blue-600 dark:text-blue-400 bg-blue-50/70 dark:bg-blue-950/30 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <Compass size={17} />
                    <span>Take Interactive Product Tour</span>
                  </span>
                  <ChevronRight size={15} className="opacity-60" />
                </button>
              )}

              {user && (
                <div className="pt-2 mt-2 border-t border-gray-100 dark:border-gray-800">
                  <div className="px-3 py-1.5 text-xs text-gray-500 dark:text-gray-400 truncate">
                    Signed in as <span className="font-semibold text-gray-800 dark:text-gray-200">{user.email}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      onSignOut();
                    }}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl flex items-center gap-3 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20"
                  >
                    <LogOut size={17} />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const MobileBottomNav = ({
  currentView,
  onNavigate,
  onStartAssessment
}: {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onStartAssessment: () => void;
}) => {
  const tabs = [
    {
      id: "home",
      label: "Home",
      icon: Home,
      isActive: currentView === "hero" || currentView === "results" || currentView === "deep-dive",
      onClick: () => {
        onNavigate("hero");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    {
      id: "pivot",
      label: "Pivot",
      icon: Sparkles,
      isActive: currentView === "form" || currentView === "loading",
      onClick: () => {
        onStartAssessment();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    {
      id: "resume",
      label: "Resume",
      icon: FileText,
      isActive: currentView === "resume",
      onClick: () => {
        onNavigate("resume");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    {
      id: "skills",
      label: "Skills",
      icon: LineChart,
      isActive: currentView === "skills-gap",
      onClick: () => {
        onNavigate("skills-gap");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    {
      id: "coach",
      label: "Coach",
      icon: Mic,
      isActive: currentView === "interview",
      onClick: () => {
        onNavigate("interview");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  ];

  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 pb-safe bg-white/95 dark:bg-black/95 backdrop-blur-md border-t border-gray-200 dark:border-gray-800">
      <div className="grid grid-cols-5 h-full max-w-lg mx-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={tab.onClick}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors ${
                tab.isActive
                  ? "text-black dark:text-white font-bold"
                  : "text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
            >
              <Icon size={18} strokeWidth={tab.isActive ? 2.4 : 1.8} />
              <span className="text-[10px] leading-none tracking-tight">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

const Hero = ({ 
  onStart,
  onSelectPersona,
  onStartTour
}: { 
  onStart: (mode: "pivot" | "offboard") => void;
  onSelectPersona: (persona: DemoPersona) => void;
  onStartTour: () => void;
}) => (
  <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-16 text-center">
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 mb-5 sm:mb-6">
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 dark:bg-gray-800 text-xs font-semibold uppercase tracking-wider dark:text-gray-300">
          <Sparkles size={13} className="text-blue-500" /> The Future of Work is Here
        </span>
        <button
          onClick={onStartTour}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[36px] rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-semibold hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors cursor-pointer border border-blue-200 dark:border-blue-800/50"
        >
          <Compass size={13} /> Take Interactive Tour
        </button>
      </div>

      <h1 className="text-3xl sm:text-5xl md:text-6xl font-light tracking-tight mb-5 sm:mb-6 leading-[1.12] dark:text-white">
        Navigate the <span className="font-medium italic">AI Shift</span> with Confidence.
      </h1>
      <p className="text-base sm:text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mb-8 sm:mb-10 font-light leading-relaxed">
        Whether you're looking to pivot before disruption hits or discovering your next role, 
        our AI-powered roadmap delivers verified 2026 career paths with zero friction.
      </p>

      {/* Personalized Assessment Cards: Career Pivot & Offboarding Support FIRST */}
      <div className="grid md:grid-cols-2 gap-4 sm:gap-6 max-w-3xl mx-auto mb-10 sm:mb-12">
        <button 
          onClick={() => onStart("pivot")}
          className="group p-6 sm:p-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl text-left hover:border-black dark:hover:border-white transition-all hover:shadow-xl cursor-pointer min-h-[44px]"
        >
          <div className="w-11 h-11 sm:w-12 sm:h-12 bg-gray-100 dark:bg-gray-800 rounded-2xl flex items-center justify-center mb-4 sm:mb-6 group-hover:bg-black group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-black transition-colors">
            <Cpu size={22} />
          </div>
          <h3 className="text-lg sm:text-xl font-medium mb-1.5 sm:mb-2 dark:text-white">Career Pivot</h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-5 sm:mb-6">Analyze AI disruption risk and find your next high-growth path.</p>
          <div className="flex items-center gap-2 text-sm font-semibold dark:text-white">
            Start Assessment <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </div>
        </button>

        <button 
          onClick={() => onStart("offboard")}
          className="group p-6 sm:p-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl text-left hover:border-black dark:hover:border-white transition-all hover:shadow-xl cursor-pointer min-h-[44px]"
        >
          <div className="w-11 h-11 sm:w-12 sm:h-12 bg-gray-100 dark:bg-gray-800 rounded-2xl flex items-center justify-center mb-4 sm:mb-6 group-hover:bg-black group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-black transition-colors">
            <LogOut size={22} />
          </div>
          <h3 className="text-lg sm:text-xl font-medium mb-1.5 sm:mb-2 dark:text-white">Offboarding Support</h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-5 sm:mb-6">Recently laid off? Discover roles that match your skills today.</p>
          <div className="flex items-center gap-2 text-sm font-semibold dark:text-white">
            Discover Roles <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </div>
        </button>
      </div>

      <div className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-4 sm:mb-5 text-center">
        Or Explore Instantly With Pre-Loaded Candidate Profiles
      </div>

      {/* One-Click Sample Demo Profiles UNDER Personalized Assessment */}
      <div data-tour="demo-personas" className="p-5 sm:p-8 bg-white dark:bg-gray-900/90 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-sm text-left">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-5 border-b border-gray-100 dark:border-gray-800 gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider dark:text-white">
                Instant Exploration · One-Click Demo Profiles
              </h3>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Test complete transition analysis, skill gap radars, and ranked pivot paths with zero wait time.
            </p>
          </div>
          <span className="text-[10px] font-mono font-medium text-gray-400 dark:text-gray-500 uppercase tracking-widest hidden sm:block">
            No Upload Required
          </span>
        </div>

        <div className="grid sm:grid-cols-3 gap-3.5 sm:gap-4">
          {DEMO_PERSONAS.map((persona) => (
            <button
              key={persona.id}
              onClick={() => onSelectPersona(persona)}
              className="group p-4 sm:p-5 rounded-2xl bg-gray-50 dark:bg-gray-800/60 border border-gray-150 dark:border-gray-700/60 hover:border-black dark:hover:border-white transition-all text-left flex flex-col justify-between hover:shadow-md cursor-pointer min-h-[44px]"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-tight bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-600">
                    {persona.badge}
                  </span>
                  <span className="text-[10px] font-mono font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {persona.precomputedResult.suggestedRoles[0].skillMatch}% Fit
                  </span>
                </div>
                <div className="font-semibold text-sm text-gray-900 dark:text-white mb-0.5 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {persona.name}
                </div>
                <div className="text-xs text-gray-600 dark:text-gray-300 font-medium line-clamp-1 mb-1">
                  {persona.assessment.currentRole}
                </div>
                <div className="text-[11px] text-gray-400 dark:text-gray-500 mb-3">
                  {persona.experienceLevel}
                </div>
              </div>

              <div className="pt-3 border-t border-gray-200/60 dark:border-gray-700/60 flex items-center justify-between text-xs font-semibold text-gray-900 dark:text-white">
                <span className="text-[11px] text-gray-500 dark:text-gray-400">
                  Target: {persona.precomputedResult.suggestedRoles[0].title.split(' ')[0]}...
                </span>
                <span className="flex items-center gap-1 text-blue-600 dark:text-blue-400 group-hover:translate-x-0.5 transition-transform">
                  Explore <ArrowRight size={13} />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  </div>
);

const PricingSection = ({ 
  onStart
}: { 
  onStart: () => void;
  onOpenUpgradeModal?: (tier: "pro" | "coach_plus") => void;
}) => (
  <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-20 animate-fade-in">
    <div className="text-center mb-10 sm:mb-16">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 mb-4 border border-emerald-200 dark:border-emerald-800">
        <CheckCircle2 size={14} /> Full Evaluation Access • All Features Unlocked
      </div>
      <h2 className="text-3xl sm:text-4xl font-light tracking-tight mb-4 dark:text-white">Everything Unlocked & Free To Test</h2>
      <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
        Explore complete AI career pivot roadmaps, ATS resume tailoring, skills benchmark analytics, and unlimited mock interview coaching with zero payment restrictions.
      </p>
    </div>
    <div className="grid md:grid-cols-3 gap-6 sm:gap-8">
      <div className="p-6 sm:p-8 bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 rounded-3xl sm:rounded-[35px] flex flex-col justify-between">
        <div>
          <h3 className="text-xl font-medium mb-2 dark:text-white">Career Discovery</h3>
          <div className="text-4xl font-light mb-6 dark:text-white">$0</div>
          <ul className="space-y-4 mb-8">
            <li className="flex items-center gap-2.5 text-xs text-gray-650 dark:text-gray-400"><CheckCircle2 size={15} className="text-green-500 shrink-0" /> Real-time 2026 AI Disruption Risk Analysis</li>
            <li className="flex items-center gap-2.5 text-xs text-gray-650 dark:text-gray-400"><CheckCircle2 size={15} className="text-green-500 shrink-0" /> Full Multi-Path Career Roadmap</li>
            <li className="flex items-center gap-2.5 text-xs text-gray-650 dark:text-gray-400"><CheckCircle2 size={15} className="text-green-500 shrink-0" /> 30-Day Step-by-Step Transition Plan</li>
            <li className="flex items-center gap-2.5 text-xs text-gray-650 dark:text-gray-400"><CheckCircle2 size={15} className="text-green-500 shrink-0" /> Verified Market Salary Ranges</li>
          </ul>
        </div>
        <button onClick={onStart} className="w-full py-3 min-h-[44px] border border-black dark:border-white dark:text-white rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 transition-all text-xs">Run Assessment</button>
      </div>

      <div className="p-6 sm:p-8 bg-black dark:bg-white text-white dark:text-black rounded-3xl sm:rounded-[35px] flex flex-col justify-between relative overflow-hidden">
        <div className="absolute top-4 right-4 bg-emerald-500 text-white px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-widest">Unlocked</div>
        <div>
          <h3 className="text-xl font-medium mb-2">Resume AI & Skills</h3>
          <div className="text-4xl font-light mb-6">Free<span className="text-sm opacity-60"> (Preview)</span></div>
          <ul className="space-y-4 mb-8">
            <li className="flex items-center gap-2.5 text-xs text-gray-300 dark:text-gray-700"><CheckCircle2 size={15} className="text-white dark:text-black shrink-0" /> Full ATS Optimization Engine</li>
            <li className="flex items-center gap-2.5 text-xs text-gray-300 dark:text-gray-700"><CheckCircle2 size={15} className="text-white dark:text-black shrink-0" /> Custom Tailored Resume Builder</li>
            <li className="flex items-center gap-2.5 text-xs text-gray-300 dark:text-gray-700"><CheckCircle2 size={15} className="text-white dark:text-black shrink-0" /> Deep Skills Gap Analyzer</li>
            <li className="flex items-center gap-2.5 text-xs text-gray-300 dark:text-gray-700"><CheckCircle2 size={15} className="text-white dark:text-black shrink-0" /> Target Role Competency Matrix</li>
          </ul>
        </div>
        <button onClick={onStart} className="w-full py-3 min-h-[44px] bg-white dark:bg-black text-black dark:text-white rounded-xl font-semibold hover:opacity-90 transition-all text-xs">Access Workspace</button>
      </div>

      <div className="p-6 sm:p-8 bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 rounded-3xl sm:rounded-[35px] flex flex-col justify-between">
        <div>
          <h3 className="text-xl font-medium mb-2 dark:text-white">Coach & Mock Interview</h3>
          <div className="text-4xl font-light mb-6 dark:text-white">Free<span className="text-sm text-gray-400"> (Preview)</span></div>
          <ul className="space-y-4 mb-8">
            <li className="flex items-center gap-2.5 text-xs text-gray-650 dark:text-gray-400"><CheckCircle2 size={15} className="text-green-500 shrink-0" /> 24/7 Unlimited AI Career Coach</li>
            <li className="flex items-center gap-2.5 text-xs text-gray-650 dark:text-gray-400"><CheckCircle2 size={15} className="text-green-500 shrink-0" /> Interactive Voice Mock Interview Simulation</li>
            <li className="flex items-center gap-2.5 text-xs text-gray-650 dark:text-gray-400"><CheckCircle2 size={15} className="text-green-500 shrink-0" /> STAR Feedback & Delivery Scoring</li>
            <li className="flex items-center gap-2.5 text-xs text-gray-650 dark:text-gray-400"><CheckCircle2 size={15} className="text-green-500 shrink-0" /> Unlimited Sessions with No Quota</li>
          </ul>
        </div>
        <button onClick={onStart} className="w-full py-3 min-h-[44px] border border-black dark:border-white dark:text-white rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 transition-all text-xs">Start Practicing</button>
      </div>
    </div>
  </div>
);

const EnterpriseSection = () => {
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-20">
      <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3 sm:mb-4 block">For Employers</span>
          <h2 className="text-3xl sm:text-5xl font-light tracking-tight mb-5 sm:mb-8 leading-tight dark:text-white">Compassionate <span className="italic">Offboarding</span> for the Modern Era.</h2>
          <p className="text-base sm:text-lg text-gray-500 dark:text-gray-400 mb-6 sm:mb-8 font-light leading-relaxed">
            Protect your employer brand and support your departing team members with AI-powered career transition tools. 
            We help your alumni find their next role 3x faster.
          </p>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center dark:text-white shrink-0"><Users size={20} /></div>
              <span className="font-medium dark:text-white">Bulk Licenses for Layoffs</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center dark:text-white shrink-0"><Building2 size={20} /></div>
              <span className="font-medium dark:text-white">Custom Employer Branding</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center dark:text-white shrink-0"><LineChart size={20} /></div>
              <span className="font-medium dark:text-white">Alumni Success Analytics</span>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 p-6 sm:p-10 border border-gray-200 dark:border-gray-800 rounded-3xl sm:rounded-[40px] shadow-2xl">
          <h3 className="text-xl sm:text-2xl font-medium mb-6 dark:text-white">Request a Demo</h3>
          {submitted ? (
            <div className="p-5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-emerald-800 dark:text-emerald-300 text-sm space-y-2">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 size={18} /> Request Received
              </div>
              <p className="text-xs leading-relaxed">Our enterprise partnerships team will reach out within one business day.</p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="text-xs font-semibold underline pt-1 min-h-[36px]"
              >
                Submit another request
              </button>
            </div>
          ) : (
            <form className="space-y-4" onSubmit={e => { e.preventDefault(); setSubmitted(true); }}>
              <input type="email" required placeholder="Work Email" className="w-full p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:border-black dark:focus:border-white dark:text-white text-base sm:text-sm" />
              <input type="text" required placeholder="Company Name" className="w-full p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:border-black dark:focus:border-white dark:text-white text-base sm:text-sm" />
              <select className="w-full p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:border-black dark:focus:border-white dark:text-white text-base sm:text-sm">
                <option>Company Size</option>
                <option>1-50</option>
                <option>51-500</option>
                <option>500+</option>
              </select>
              <button type="submit" className="w-full py-4 min-h-[44px] bg-black dark:bg-white text-white dark:text-black rounded-2xl font-bold hover:bg-gray-800 dark:hover:bg-gray-200 transition-all">Send Request</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

const AssessmentForm = ({
  mode,
  initialData,
  onComplete
}: {
  mode: "pivot" | "offboard";
  initialData?: CareerAssessment | null;
  onComplete: (data: CareerAssessment) => void;
}) => {
  const [step, setStep] = useState(initialData ? 3 : 0);
  const [isAnalyzingResume, setIsAnalyzingResume] = useState(false);
  const [resumeReadStatus, setResumeReadStatus] = useState("Reading full document across all pages...");
  const [parsedResumeInfo, setParsedResumeInfo] = useState<{ fileName: string; charCount: number } | null>(null);
  const [futureDateWarning, setFutureDateWarning] = useState<string | null>(null);
  const [formData, setFormData] = useState<CareerAssessment>(() => initialData || {
    currentRole: "",
    industry: "",
    yearsOfExperience: 0,
    topSkills: [],
    interests: [],
    concerns: "",
    isLaidOff: mode === "offboard",
    location: ""
  });

  const [skillInput, setSkillInput] = useState("");
  const [interestInput, setInterestInput] = useState("");
  const [skillSuggestions, setSkillSuggestions] = useState<string[]>([]);
  const [interestSuggestions, setInterestSuggestions] = useState<string[]>([]);

  // LinkedIn Integration States
  const [activeTab, setActiveTab] = useState<"resume" | "linkedin">("resume");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [linkedinRawText, setLinkedinRawText] = useState("");
  const [linkedinMethod, setLinkedinMethod] = useState<"url" | "paste">("url");
  const [isScrapingLinkedin, setIsScrapingLinkedin] = useState(false);
  const [isParsingRawText, setIsParsingRawText] = useState(false);
  const [scrapingProgress, setScrapingProgress] = useState<LinkedInScrapingProgress[]>([]);
  const [scrapingError, setScrapingError] = useState<string | null>(null);
  const [resumeUploadError, setResumeUploadError] = useState<string | null>(null);

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  const handleSkillChange = (val: string) => {
    setSkillInput(val);
    if (val.trim()) {
      const filtered = COMMON_SKILLS.filter(s => 
        s.toLowerCase().includes(val.toLowerCase()) && !formData.topSkills.includes(s)
      ).slice(0, 20);
      setSkillSuggestions(filtered);
    } else {
      setSkillSuggestions([]);
    }
  };

  const handleInterestChange = (val: string) => {
    setInterestInput(val);
    if (val.trim()) {
      const filtered = [...new Set(COMMON_INTERESTS)].filter(i => 
        i.toLowerCase().includes(val.toLowerCase()) && !formData.interests.includes(i)
      ).slice(0, 20);
      setInterestSuggestions(filtered);
    } else {
      setInterestSuggestions([]);
    }
  };

  const handleLinkedInScrape = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkedinUrl.trim()) return;
    if (!isValidLinkedInUrl(linkedinUrl)) {
      setScrapingError("Please enter a valid LinkedIn profile URL (e.g., https://www.linkedin.com/in/username).");
      return;
    }

    setIsScrapingLinkedin(true);
    setScrapingError(null);
    setScrapingProgress([]);

    try {
      const parsedData = await scrapeLinkedInProfile(linkedinUrl, (prog) => {
        setScrapingProgress(prev => [...prev, prog]);
      });

      setFormData(prev => ({
        ...prev,
        currentRole: parsedData.currentRole || "",
        industry: parsedData.industry || "",
        yearsOfExperience: typeof parsedData.yearsOfExperience === "number" ? parsedData.yearsOfExperience : 0,
        topSkills: Array.isArray(parsedData.topSkills) ? parsedData.topSkills : [],
        interests: Array.isArray(parsedData.interests) ? parsedData.interests : [],
        location: parsedData.location || ""
      }));

      // Short delay for the user to see the success state
      await new Promise(r => setTimeout(r, 1200));
      setIsScrapingLinkedin(false);
      nextStep();
    } catch (err: any) {
      console.error(err);
      setScrapingError(`${err.message || "Failed to parse LinkedIn Profile URL."}`);
      setIsScrapingLinkedin(false);
    }
  };

  const handleLinkedInRawTextParse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkedinRawText.trim()) return;

    setIsParsingRawText(true);
    setScrapingError(null);

    try {
      const parsedData = await parseLinkedInRawText(linkedinRawText);

      setFormData(prev => ({
        ...prev,
        currentRole: parsedData.currentRole || "",
        industry: parsedData.industry || "",
        yearsOfExperience: typeof parsedData.yearsOfExperience === "number" ? parsedData.yearsOfExperience : 0,
        topSkills: Array.isArray(parsedData.topSkills) ? parsedData.topSkills : [],
        interests: Array.isArray(parsedData.interests) ? parsedData.interests : [],
        location: parsedData.location || ""
      }));

      await new Promise(r => setTimeout(r, 800));
      setIsParsingRawText(false);
      nextStep();
    } catch (err: any) {
      console.error(err);
      setScrapingError(err.message || "Failed to parse index details from pasted text. Please verify formatting.");
      setIsParsingRawText(false);
    }
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzingResume(true);
    setResumeReadStatus("Reading full document across all pages...");
    setFutureDateWarning(null);
    setResumeUploadError(null);
    setParsedResumeInfo(null);
    try {
      const text = await extractResumeText(file);
      if (!text || text.trim().length < 30 || isRawBinaryOrPdf(text)) {
        throw new Error("Could not extract readable text from that resume. Please upload a clear PDF, DOCX, TXT, or high-resolution photo.");
      }
      const datesWarning = checkFutureDatedExperience(text);
      if (datesWarning) {
        setFutureDateWarning(datesWarning);
      }
      setResumeReadStatus(`Read ${text.length.toLocaleString()} characters. Extracting role, dates, and skills with AI...`);
      const analysis = await parseResumeLocally(text);

      setParsedResumeInfo({ fileName: file.name, charCount: text.length });
      setFormData(prev => ({
        ...prev,
        currentRole: analysis.currentRole || prev.currentRole,
        industry: analysis.industry || prev.industry,
        yearsOfExperience: typeof analysis.yearsOfExperience === "number" ? analysis.yearsOfExperience : prev.yearsOfExperience,
        topSkills: Array.isArray(analysis.topSkills) && analysis.topSkills.length > 0 ? analysis.topSkills : prev.topSkills,
        location: analysis.location || prev.location
      }));
      nextStep();
    } catch (error: any) {
      console.warn("Resume analysis warning:", error?.message || error);
      setResumeUploadError(error?.message || "Could not automatically read that resume file. Please try another file or enter your details manually.");
    } finally {
      setIsAnalyzingResume(false);
      e.target.value = "";
    }
  };

  const addSkill = (skill?: string) => {
    const finalSkill = skill || skillInput.trim();
    if (finalSkill && !formData.topSkills.includes(finalSkill)) {
      setFormData(prev => ({ ...prev, topSkills: [...prev.topSkills, finalSkill] }));
      setSkillInput("");
      setSkillSuggestions([]);
    }
  };

  const addInterest = (interest?: string) => {
    const finalInterest = interest || interestInput.trim();
    if (finalInterest && !formData.interests.includes(finalInterest)) {
      setFormData(prev => ({ ...prev, interests: [...prev.interests, finalInterest] }));
      setInterestInput("");
      setInterestSuggestions([]);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
      {resumeUploadError && (
        <div className="mb-6 p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 rounded-2xl flex items-start gap-3 text-rose-700 dark:text-rose-300 text-sm">
          <AlertCircle size={18} className="shrink-0 mt-0.5 text-rose-500" />
          <p className="flex-1">{resumeUploadError}</p>
          <button onClick={() => setResumeUploadError(null)} className="min-w-[32px] min-h-[32px] flex items-center justify-center">
            <X size={16} />
          </button>
        </div>
      )}
      {parsedResumeInfo && (
        <div className="mb-6 p-3.5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl flex items-center gap-3 text-emerald-800 dark:text-emerald-300 text-xs">
          <CheckCircle2 size={16} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>
            Verified resume parsed: <strong>{parsedResumeInfo.fileName}</strong> ({parsedResumeInfo.charCount.toLocaleString()} characters read)
          </span>
        </div>
      )}
      {futureDateWarning && (
        <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-2xl flex items-start gap-3 text-amber-800 dark:text-amber-300 text-sm">
          <AlertTriangle size={18} className="shrink-0 mt-0.5 text-amber-500" />
          <div className="flex-1">
            <span className="font-semibold block mb-0.5">Resume Formatting Warning</span>
            <p>{futureDateWarning}</p>
          </div>
          <button onClick={() => setFutureDateWarning(null)} className="text-amber-800 dark:text-amber-300 hover:opacity-80 min-w-[32px] min-h-[32px] flex items-center justify-center">
            <X size={16} />
          </button>
        </div>
      )}
      <div className="mb-8 sm:mb-12">
        <div className="flex gap-2 mb-4">
          {[0, 1, 2, 3].map(i => (
            <div key={i} className={`h-1 flex-1 rounded-full ${step >= i ? "bg-black dark:bg-white" : "bg-gray-100 dark:bg-gray-800"}`} />
          ))}
        </div>
        <h2 className="text-2xl sm:text-3xl font-light tracking-tight dark:text-white">
          {step === 0 && "Start with your profile"}
          {step === 1 && "Tell us about your current role"}
          {step === 2 && "What are you great at?"}
          {step === 3 && "What's on your mind?"}
        </h2>
      </div>

      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div 
            key="step0"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6 sm:space-y-8"
            data-tour="resume-upload"
          >
            {/* Tabs for Resume vs LinkedIn selection */}
            <div className="flex p-1 bg-gray-100 dark:bg-gray-800/80 rounded-2xl max-w-md mx-auto">
              <button
                type="button"
                onClick={() => {
                  if (!isScrapingLinkedin && !isAnalyzingResume) {
                    setActiveTab("resume");
                    setScrapingError(null);
                  }
                }}
                className={`flex-1 py-3 px-3 sm:px-4 min-h-[44px] rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2 ${
                  activeTab === "resume" 
                    ? "bg-white dark:bg-gray-700 text-black dark:text-white shadow-sm" 
                    : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                }`}
                disabled={isScrapingLinkedin || isAnalyzingResume}
              >
                <FileText size={15} />
                Upload Resume
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!isScrapingLinkedin && !isAnalyzingResume) {
                    setActiveTab("linkedin");
                    setScrapingError(null);
                  }
                }}
                className={`flex-1 py-3 px-3 sm:px-4 min-h-[44px] rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2 ${
                  activeTab === "linkedin" 
                    ? "bg-white dark:bg-gray-700 text-black dark:text-white shadow-sm" 
                    : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                }`}
                disabled={isScrapingLinkedin || isAnalyzingResume}
              >
                <Linkedin size={15} className={activeTab === "linkedin" ? "text-[#0077b5]" : ""} />
                LinkedIn Import
              </button>
            </div>

            {activeTab === "resume" ? (
              <div className="p-7 sm:p-12 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-3xl sm:rounded-[40px] text-center hover:border-black dark:hover:border-white transition-all group relative">
                <input 
                  type="file" 
                  accept=".pdf,.docx,.txt,image/*"
                  onChange={handleResumeUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  disabled={isAnalyzingResume}
                />
                <div className="relative z-0">
                  {isAnalyzingResume ? (
                    <div className="flex flex-col items-center">
                      <Loader2 size={44} className="text-black dark:text-white animate-spin mb-4" />
                      <p className="text-lg font-medium dark:text-white">{resumeReadStatus}</p>
                      <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Taking the time to read your full resume accurately.</p>
                    </div>
                  ) : (
                    <>
                      <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gray-50 dark:bg-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-5 sm:mb-6 group-hover:bg-black group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-black transition-colors">
                        <Upload size={28} />
                      </div>
                      <h3 className="text-lg sm:text-xl font-medium mb-2 dark:text-white">Upload your Resume</h3>
                      <p className="text-gray-500 dark:text-gray-400 text-sm mb-5 sm:mb-6">Supports PDF, DOCX, TXT, or a clear resume photo.</p>
                      <div className="inline-flex items-center gap-2 text-sm font-semibold text-black dark:text-white">
                        Select File <ArrowRight size={16} />
                      </div>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-5 sm:p-8 border border-gray-100 dark:border-gray-800 rounded-3xl sm:rounded-[32px] bg-gray-50/50 dark:bg-gray-900/50">
                {isScrapingLinkedin ? (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-4">
                      <div className="flex items-center gap-3">
                        <div className="animate-pulse w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center">
                          <Linkedin size={18} className="text-[#0077b5]" />
                        </div>
                        <div>
                          <p className="font-semibold text-sm dark:text-white">LinkedIn Crawler Active</p>
                          <p className="text-xs text-gray-400 dark:text-gray-500">Executing background extraction pipeline...</p>
                        </div>
                      </div>
                      <Loader2 size={20} className="animate-spin text-[#0077b5]" />
                    </div>

                    {/* Animated Scanning Progress Bar */}
                    <div className="h-1.5 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden relative">
                      <motion.div 
                        initial={{ x: "-100%" }}
                        animate={{ x: "100%" }}
                        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute h-full w-1/3 bg-[#0077b5] rounded-full"
                      />
                    </div>

                    {/* Scraping Terminal logs */}
                    <div className="p-4 bg-gray-900 rounded-xl font-mono text-[11px] leading-relaxed select-text shadow-inner max-h-[220px] overflow-y-auto space-y-1.5 border border-gray-800 custom-scrollbar text-gray-300">
                      {scrapingProgress.map((prog, idx) => (
                        <div key={idx} className="flex gap-2">
                          <span className="text-gray-650 shrink-0">[{prog.timestamp}]</span>
                          <span className={
                            prog.type === "success" ? "text-emerald-400" :
                            prog.type === "warn" ? "text-amber-400" :
                            prog.type === "error" ? "text-rose-400" :
                            "text-[#00c0ff]"
                          }>
                            {prog.type === "success" ? "✔" : prog.type === "warn" ? "⚠" : prog.type === "error" ? "✖" : "❯"}
                          </span>
                          <span className="flex-1 whitespace-pre-wrap">{prog.message}</span>
                        </div>
                      ))}
                      <div className="animate-pulse inline-block w-2 h-3 bg-emerald-400 ml-1" />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Method Selector Tabs */}
                    <div className="flex bg-gray-150 dark:bg-gray-800 p-1.5 rounded-2xl mb-2 max-w-sm mx-auto">
                      <button
                        type="button"
                        onClick={() => {
                          setLinkedinMethod("url");
                          setScrapingError(null);
                        }}
                        className={`flex-1 py-2.5 text-xs font-semibold rounded-xl transition-all ${
                          linkedinMethod === "url"
                            ? "bg-white dark:bg-gray-700 text-[#0077b5] dark:text-white shadow-sm"
                            : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                        }`}
                      >
                        Public Profile URL
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLinkedinMethod("paste");
                          setScrapingError(null);
                        }}
                        className={`flex-1 py-2.5 text-xs font-semibold rounded-xl transition-all ${
                          linkedinMethod === "paste"
                            ? "bg-white dark:bg-gray-700 text-[#0077b5] dark:text-white shadow-sm"
                            : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                        }`}
                      >
                        Paste Copied Text (Exact)
                      </button>
                    </div>

                    {linkedinMethod === "url" ? (
                      <form onSubmit={handleLinkedInScrape} className="space-y-6">
                        <div className="text-center max-w-md mx-auto">
                          <div className="w-12 h-12 bg-blue-50 dark:bg-blue-950/30 text-[#0077b5] rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <Linkedin size={24} />
                          </div>
                          <h4 className="text-lg font-medium dark:text-white mb-2">Import from LinkedIn URL</h4>
                          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                            Insert your public profile URL (e.g., <code className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-850 rounded font-mono text-[10px]">linkedin.com/in/username</code>). Our crawler will securely simulate scraping the experiences, keywords, and headers to auto-populate your form.
                          </p>
                        </div>

                        {scrapingError && (
                          <div className="p-3.5 bg-rose-50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/50 rounded-xl text-rose-650 dark:text-rose-450 text-xs flex items-start gap-2.5">
                            <AlertCircle size={16} className="shrink-0 mt-0.5 text-rose-500" />
                            <span className="flex-1 whitespace-pre-wrap">{scrapingError}</span>
                          </div>
                        )}

                        <div className="space-y-2">
                          <label htmlFor="linkedin-url" className="block text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Public Profile URL</label>
                          <input 
                            id="linkedin-url"
                            type="text"
                            value={linkedinUrl}
                            onChange={e => {
                              setLinkedinUrl(e.target.value);
                              if (scrapingError) setScrapingError(null);
                            }}
                            placeholder="https://www.linkedin.com/in/your-profile-slug"
                            className="w-full p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#0077b5]/15 focus:border-[#0077b5] dark:text-white text-base sm:text-sm"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={!linkedinUrl.trim()}
                          className="w-full py-4 min-h-[44px] bg-[#0077b5] hover:bg-[#005e93] text-white rounded-2xl font-semibold disabled:opacity-50 transition-all flex items-center justify-center gap-2 text-sm shadow-md shadow-[#0077b5]/10"
                        >
                          Extract Profile Details <ArrowRight size={16} />
                        </button>
                      </form>
                    ) : (
                      <form onSubmit={handleLinkedInRawTextParse} className="space-y-6">
                        <div className="text-center max-w-md mx-auto">
                          <div className="w-12 h-12 bg-blue-50 dark:bg-blue-950/30 text-[#0077b5] rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <Linkedin size={24} />
                          </div>
                          <h4 className="text-lg font-medium dark:text-white mb-2">Paste Profile Text</h4>
                          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                            Press <kbd className="px-1 py-0.5 bg-gray-100 dark:bg-gray-800 border dark:border-gray-700 rounded text-[9px] font-mono">Ctrl+A</kbd> and <kbd className="px-1 py-0.5 bg-gray-100 dark:bg-gray-800 border dark:border-gray-700 rounded text-[9px] font-mono">Ctrl+C</kbd> on your LinkedIn profile page, then paste the contents below. We will parse your exact job roles and skills with zero guesses!
                          </p>
                        </div>

                        {scrapingError && (
                          <div className="p-3.5 bg-rose-50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/50 rounded-xl text-rose-650 dark:text-rose-450 text-xs flex items-start gap-2.5">
                            <AlertCircle size={16} className="shrink-0 mt-0.5 text-rose-500" />
                            <span className="flex-1 whitespace-pre-wrap">{scrapingError}</span>
                          </div>
                        )}

                        <div className="space-y-2">
                          <label htmlFor="linkedin-raw-text" className="block text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">Pasted Profile Text</label>
                          <textarea 
                            id="linkedin-raw-text"
                            value={linkedinRawText}
                            onChange={e => {
                              setLinkedinRawText(e.target.value);
                              if (scrapingError) setScrapingError(null);
                            }}
                            rows={6}
                            placeholder="Paste your biography, experience, or whole page text here..."
                            className="w-full p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#0077b5]/15 focus:border-[#0077b5] dark:text-white text-base sm:text-sm"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={!linkedinRawText.trim() || isParsingRawText}
                          className="w-full py-4 min-h-[44px] bg-[#0077b5] hover:bg-[#005e93] text-white rounded-2xl font-semibold disabled:opacity-50 transition-all flex items-center justify-center gap-2 text-sm shadow-md shadow-[#0077b5]/10"
                        >
                          {isParsingRawText ? (
                            <>
                              <Loader2 size={16} className="animate-spin" /> Parsing Copied Text...
                            </>
                          ) : (
                            <>
                              Parse Profile Content <ArrowRight size={16} />
                            </>
                          )}
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="text-center">
              <button 
                onClick={nextStep}
                className="text-sm font-medium text-gray-400 hover:text-black dark:hover:text-white transition-colors min-h-[44px] px-4"
              >
                Skip and fill manually
              </button>
            </div>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div 
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Current or Most Recent Role <span className="text-red-500">*</span></label>
              <input 
                type="text" 
                value={formData.currentRole}
                onChange={e => setFormData(f => ({ ...f, currentRole: e.target.value }))}
                placeholder="e.g. Content Writer, Data Analyst"
                className="w-full p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black/5 dark:focus:ring-white/5 focus:border-black dark:focus:border-white dark:text-white text-base sm:text-sm"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Industry <span className="text-red-500">*</span></label>
                <span className="text-[11px] text-gray-400">Select or type</span>
              </div>
              <div className="relative">
                <input 
                  type="text" 
                  list="industry-datalist"
                  value={formData.industry}
                  onChange={e => setFormData(f => ({ ...f, industry: e.target.value }))}
                  placeholder="e.g. Technology, Financial Services, Healthcare and Life Sciences..."
                  className="w-full p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black/5 dark:focus:ring-white/5 focus:border-black dark:focus:border-white dark:text-white text-base sm:text-sm"
                />
                <datalist id="industry-datalist">
                  {INDUSTRIES.map(ind => (
                    <option key={ind} value={ind} />
                  ))}
                </datalist>
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-1 mb-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Location (City, State) <span className="text-gray-400 font-normal">(Optional)</span>
                </label>
                <span className="text-[11px] text-gray-400">Used for local LinkedIn job openings</span>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                  <MapPin size={18} />
                </div>
                <input 
                  type="text" 
                  value={formData.location || ""}
                  onChange={e => setFormData(f => ({ ...f, location: e.target.value }))}
                  placeholder="e.g. San Francisco, CA or Austin, TX"
                  className="w-full pl-11 pr-4 py-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black/5 dark:focus:ring-white/5 focus:border-black dark:focus:border-white dark:text-white text-base sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Years of Experience: {formData.yearsOfExperience} <span className="text-red-500">*</span></label>
              <input 
                type="range" 
                min="0" 
                max="30" 
                value={formData.yearsOfExperience}
                onChange={e => setFormData(f => ({ ...f, yearsOfExperience: parseInt(e.target.value) }))}
                className="w-full h-3 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-black dark:accent-white"
              />
            </div>
            <button 
              disabled={!formData.currentRole || !formData.industry}
              onClick={nextStep}
              className="w-full py-4 min-h-[44px] bg-black dark:bg-white text-white dark:text-black rounded-2xl font-semibold disabled:opacity-50 hover:bg-gray-800 dark:hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
            >
              Next <ChevronRight size={18} />
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div 
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Top Skills <span className="text-red-500">*</span></label>
              <div className="relative mb-4">
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={skillInput}
                    onChange={e => handleSkillChange(e.target.value)}
                    onKeyPress={e => e.key === "Enter" && addSkill()}
                    placeholder="Add a skill..."
                    className="flex-1 min-w-0 p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black/5 dark:focus:ring-white/5 focus:border-black dark:focus:border-white dark:text-white text-base sm:text-sm"
                  />
                  <button onClick={() => addSkill()} className="px-5 sm:px-6 min-h-[44px] bg-black dark:bg-white text-white dark:text-black rounded-2xl font-semibold hover:bg-gray-800 dark:hover:bg-gray-200 transition-all shrink-0">Add</button>
                </div>
                {skillSuggestions.length > 0 && (
                  <div className="absolute z-20 w-full mt-2 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-xl overflow-y-auto max-h-52">
                    {skillSuggestions.map(s => (
                      <button
                        key={s}
                        onClick={() => addSkill(s)}
                        className="w-full text-left px-4 py-3 min-h-[44px] text-sm hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors border-b border-gray-50 dark:border-gray-800 last:border-0 dark:text-white"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.topSkills.map(s => (
                  <span key={s} className="pl-3 pr-1.5 py-1 bg-gray-100 dark:bg-gray-800 dark:text-gray-300 rounded-full text-sm flex items-center gap-1">
                    {s} <button onClick={() => setFormData(f => ({ ...f, topSkills: f.topSkills.filter(sk => sk !== s) }))} className="hover:text-red-500 min-w-[28px] min-h-[28px] inline-flex items-center justify-center rounded-full" aria-label={`Remove ${s}`}>&times;</button>
                  </span>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Interests & Passions <span className="text-gray-400 font-normal">(Optional)</span></label>
              <div className="relative mb-4">
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={interestInput}
                    onChange={e => handleInterestChange(e.target.value)}
                    onKeyPress={e => e.key === "Enter" && addInterest()}
                    placeholder="e.g. Sustainability, AI, Design"
                    className="flex-1 min-w-0 p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black/5 dark:focus:ring-white/5 focus:border-black dark:focus:border-white dark:text-white text-base sm:text-sm"
                  />
                  <button onClick={() => addInterest()} className="px-5 sm:px-6 min-h-[44px] bg-black dark:bg-white text-white dark:text-black rounded-2xl font-semibold hover:bg-gray-800 dark:hover:bg-gray-200 transition-all shrink-0">Add</button>
                </div>
                {interestSuggestions.length > 0 && (
                  <div className="absolute z-20 w-full mt-2 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-xl overflow-y-auto max-h-52">
                    {interestSuggestions.map(i => (
                      <button
                        key={i}
                        onClick={() => addInterest(i)}
                        className="w-full text-left px-4 py-3 min-h-[44px] text-sm hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors border-b border-gray-50 dark:border-gray-800 last:border-0 dark:text-white"
                      >
                        {i}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.interests.map(i => (
                  <span key={i} className="pl-3 pr-1.5 py-1 bg-gray-100 dark:bg-gray-800 dark:text-gray-300 rounded-full text-sm flex items-center gap-1">
                    {i} <button onClick={() => setFormData(f => ({ ...f, interests: f.interests.filter(it => it !== i) }))} className="hover:text-red-500 min-w-[28px] min-h-[28px] inline-flex items-center justify-center rounded-full" aria-label={`Remove ${i}`}>&times;</button>
                  </span>
                ))}
              </div>
            </div>

            <div className="flex gap-3 sm:gap-4">
              <button onClick={prevStep} className="flex-1 py-4 min-h-[44px] border border-gray-200 dark:border-gray-800 rounded-2xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 dark:text-white">Back</button>
              <button 
                disabled={formData.topSkills.length === 0}
                onClick={nextStep}
                className="flex-[2] py-4 min-h-[44px] bg-black dark:bg-white text-white dark:text-black rounded-2xl font-semibold disabled:opacity-50 hover:bg-gray-800 dark:hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
              >
                Next <ChevronRight size={18} />
              </button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div 
            key="step3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">What are your biggest concerns or goals? <span className="text-gray-400 font-normal">(Optional)</span></label>
              <textarea 
                rows={4}
                value={formData.concerns}
                onChange={e => setFormData(f => ({ ...f, concerns: e.target.value }))}
                placeholder="e.g. I'm worried about my role being automated, or I want to find a role with more stability."
                className="w-full p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black/5 dark:focus:ring-white/5 focus:border-black dark:focus:border-white dark:text-white resize-none text-base sm:text-sm"
              />
            </div>
            <div className="flex gap-3 sm:gap-4">
              <button onClick={prevStep} className="flex-1 py-4 min-h-[44px] border border-gray-200 dark:border-gray-800 rounded-2xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 dark:text-white">Back</button>
              <button 
                onClick={() => onComplete(formData)}
                className="flex-[2] py-4 min-h-[44px] bg-black dark:bg-white text-white dark:text-black rounded-2xl font-semibold hover:bg-gray-800 dark:hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
              >
                Generate Roadmap <Sparkles size={18} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ChatWithCoach = ({ 
  isOpen, 
  onClose, 
  context,
  history,
  onSendMessage,
  subscriptionTier,
  trialRemaining,
  onUpgrade
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  context: PivotResult;
  history: ChatMessage[];
  onSendMessage: (msg: string) => Promise<void>;
  subscriptionTier: "free" | "pro" | "coach_plus";
  trialRemaining: number;
  onUpgrade: () => void;
}) => {
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, isTyping]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;
    
    const msg = input;
    setInput("");
    setIsTyping(true);
    try {
      await onSendMessage(msg);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[60]"
          />
          <motion.div 
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 h-[100dvh] w-full max-w-md bg-white dark:bg-gray-900 shadow-2xl z-[70] flex flex-col"
          >
            <div className="p-4 sm:p-6 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between font-sans shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-black dark:bg-white text-white dark:text-black rounded-full flex items-center justify-center shrink-0">
                  <Sparkles size={20} />
                </div>
                <div>
                  <h3 className="font-bold dark:text-white">AI Career Coach</h3>
                  <p className="text-[10px] text-green-500 font-bold uppercase tracking-widest">Online • Unlimited Access</p>
                </div>
              </div>
              <button onClick={onClose} className="min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors dark:text-white" aria-label="Close coach chat">
                <X size={20} />
              </button>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
              {history.length === 0 && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                    <MessageSquare size={24} className="text-gray-300 dark:text-gray-600" />
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 max-w-[220px] mx-auto">
                    Ask me anything about your pivot, upskilling, or the current job market.
                  </p>
                </div>
              )}
              {history.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[88%] sm:max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-black dark:bg-white text-white dark:text-black rounded-tr-none' 
                      : msg.isError
                        ? 'bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 rounded-tl-none'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-tl-none'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-2xl rounded-tl-none">
                    <Loader2 size={16} className="animate-spin text-gray-400" />
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className="p-4 sm:p-6 pb-safe border-t border-gray-100 dark:border-gray-800 shrink-0">
              <div className="relative flex items-center">
                <input 
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask a question..."
                  className="w-full pl-4 pr-14 py-3.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white dark:text-white"
                />
                <button 
                  type="submit"
                  disabled={!input.trim() || isTyping}
                  className="absolute right-1.5 min-w-[44px] min-h-[40px] flex items-center justify-center bg-black dark:bg-white text-white dark:text-black rounded-xl disabled:opacity-50 transition-opacity"
                  aria-label="Send message"
                >
                  <ArrowRight size={18} />
                </button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

const ResultsDisplay = ({ 
  result, 
  onReset, 
  onUpgrade, 
  onSave,
  onViewRole,
  isSaved,
  subscriptionTier,
  location,
  assessment
}: { 
  result: PivotResult, 
  onReset: () => void, 
  onUpgrade: (tier?: "pro" | "coach_plus") => void,
  onSave: () => void,
  onViewRole: (role: PivotResult["suggestedRoles"][0]) => void,
  isSaved: boolean,
  subscriptionTier: "free" | "pro" | "coach_plus",
  location?: string,
  assessment?: CareerAssessment | null
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [extraRoles, setExtraRoles] = useState<PivotResult["suggestedRoles"]>([]);
  const [isGeneratingMore, setIsGeneratingMore] = useState(false);
  const [moreRolesError, setMoreRolesError] = useState<string | null>(null);
  const [hasUsedFreeCredit, setHasUsedFreeCredit] = useState(() => {
    return localStorage.getItem("pivotai_free_credit_used") === "true";
  });

  // Combine initial suggested roles with dynamically generated infinite roles
  const allRoles = [...(result.suggestedRoles || []), ...extraRoles];
  // Sort roles strictly by skill match descending
  const sortedRoles = [...allRoles].sort((a, b) => b.skillMatch - a.skillMatch);
  const visibleRoles = isExpanded ? sortedRoles : sortedRoles.slice(0, 3);

  const handleGenerateMoreRoles = async () => {
    setIsGeneratingMore(true);
    setMoreRolesError(null);
    try {
      const activeAssessment: CareerAssessment = assessment || {
        currentRole: "Specialist",
        industry: "Technology",
        yearsOfExperience: 5,
        topSkills: ["Strategic Planning", "Project Management", "Data Analysis"],
        interests: ["AI", "Innovation"],
        concerns: "",
        isLaidOff: false,
        location: location || ""
      };
      const existingTitles = sortedRoles.map(r => r.title);
      const newRoles = await generateMorePivotRoles(activeAssessment, existingTitles, 3);
      if (newRoles && newRoles.length > 0) {
        setExtraRoles(prev => [...prev, ...newRoles]);
        setIsExpanded(true);
      }
    } catch (err: any) {
      console.warn("Failed to generate additional roles:", err?.message || err);
      setMoreRolesError(err?.message || "Could not generate additional career paths right now. Please try again.");
    } finally {
      setIsGeneratingMore(false);
    }
  };

  // Mark free credit as used on first mount of results
  React.useEffect(() => {
    if (!hasUsedFreeCredit) {
      localStorage.setItem("pivotai_free_credit_used", "true");
    }
  }, [hasUsedFreeCredit]);

  // Full Roadmap (Action Plan) is 100% unlocked
  const canSeeActionPlan = true;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-20">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-8 sm:mb-12">
        <button 
          onClick={onReset}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-black dark:text-gray-400 dark:hover:text-white transition-colors min-h-[44px]"
        >
          <ArrowRight size={16} className="rotate-180" /> Back to Home
        </button>
        <button 
          onClick={onSave}
          disabled={isSaved}
          className={`flex items-center gap-2 px-4 sm:px-6 py-2.5 min-h-[44px] text-sm rounded-full border transition-all font-medium ${
            isSaved 
              ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-600 dark:text-green-400 cursor-default" 
              : "border-black dark:border-white dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black"
          }`}
        >
          {isSaved ? <CheckCircle2 size={18} /> : <Bookmark size={18} />}
          {isSaved ? "Saved to Profile" : "Save to Profile"}
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
        <div className="lg:col-span-2 space-y-8 sm:space-y-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            data-tour="risk-overview"
          >
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest ${
                result.riskLevel === "High" ? "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400" : 
                result.riskLevel === "Moderate" ? "bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400" : 
                "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
              }`}>
                {result.riskLevel} Disruption Risk
              </div>
              <span className="text-gray-400 dark:text-gray-500 text-sm italic">AI Impact Analysis</span>
            </div>
            <div className="mb-6 sm:mb-8">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 dark:text-gray-500 mb-2">Current Role Analysis</h3>
              <p className="text-xl sm:text-2xl md:text-3xl font-light tracking-tight leading-snug dark:text-white">
                {result.riskReasoning}
              </p>
            </div>
            <p className="text-gray-500 dark:text-gray-400 leading-relaxed text-sm sm:text-base font-normal mb-8 sm:mb-10 max-w-2xl">
              {result.encouragingMessage}
            </p>

            <div className="grid md:grid-cols-2 gap-6 sm:gap-8 mb-6 sm:mb-8">
              <div className="p-5 sm:p-8 bg-gray-50 dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800">
                <h4 className="text-sm font-bold uppercase tracking-widest mb-4 flex items-center gap-2 dark:text-white">
                  <ShieldAlert size={16} className="text-red-500" /> Impacted Tasks
                </h4>
                <ul className="space-y-3">
                  {result.impactedTasks?.map((task, i) => (
                    <li key={i} className="text-sm text-gray-600 dark:text-gray-400 flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" />
                      {task}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-5 sm:p-8 bg-gray-50 dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800">
                <h4 className="text-sm font-bold uppercase tracking-widest mb-4 flex items-center gap-2 dark:text-white">
                  <Sparkles size={16} className="text-amber-500" /> Your Human Edge
                </h4>
                <ul className="space-y-3">
                  {result.humanEdgeSkills?.map((skill, i) => (
                    <li key={i} className="text-sm text-gray-600 dark:text-gray-400 flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-5 sm:p-8 bg-blue-50/50 dark:bg-blue-900/10 rounded-3xl border border-blue-100 dark:border-blue-900/30">
              <h4 className="text-sm font-bold uppercase tracking-widest mb-4 flex items-center gap-2 text-blue-600 dark:text-blue-400">
                <Building2 size={16} /> Market Outlook & Advice
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-4 leading-relaxed italic">
                "{result.marketOutlook}"
              </p>
              <p className="text-sm font-medium text-gray-900 dark:text-white leading-relaxed">
                <span className="text-blue-600 dark:text-blue-400 font-bold">Coach's Note:</span> {result.personalizedAdvice}
              </p>
            </div>
          </motion.div>

          <div data-tour="pivot-paths-preview" className="space-y-6 sm:space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-xl sm:text-2xl font-medium flex items-center gap-2 dark:text-white">
                  <TrendingUp size={24} /> Suggested Pivot Paths
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Ranked strictly by highest skill match percentage · Displaying {visibleRoles.length} of {Math.min(5, sortedRoles.length)} paths
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-800/80 px-3 py-1.5 rounded-full border border-gray-200 dark:border-gray-700/80 w-fit">
                <span>Top Match:</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">{sortedRoles[0]?.skillMatch || 0}%</span>
              </div>
            </div>

            <div className="grid gap-5 sm:gap-6">
              {visibleRoles.map((role, idx) => (
                <motion.div 
                  key={role.title}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.08 }}
                  onClick={() => onViewRole(role)}
                  className="p-5 sm:p-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl hover:border-black dark:hover:border-white transition-all group cursor-pointer relative overflow-hidden"
                >
                  <div className="hidden sm:block absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity dark:text-white">
                    <ArrowRight size={20} />
                  </div>
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold tracking-tight bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700">
                          #{idx + 1} Best Fit
                        </span>
                        <span className="text-xs font-mono font-medium text-emerald-600 dark:text-emerald-400 tabular-nums">
                          {role.skillMatch}% Match
                        </span>
                      </div>
                      <h4 className="text-lg sm:text-xl font-semibold mb-2 dark:text-white">{role.title}</h4>
                      <p className="text-gray-500 dark:text-gray-400 text-sm max-w-md">{role.description}</p>
                      
                      {/* Explicit Why You Match Reason & Transferable Skills */}
                      {role.whyYouMatch && (
                        <div className="mt-3.5 p-3.5 bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 rounded-2xl max-w-xl">
                          <div className="flex items-center gap-1.5 mb-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                            <Sparkles size={13} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <span>Why You Are a Match:</span>
                          </div>
                          <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed font-normal">
                            {role.whyYouMatch}
                          </p>
                          {role.matchedTransferableSkills && role.matchedTransferableSkills.length > 0 && (
                            <div className="mt-2 flex flex-wrap items-center gap-1.5 pt-2 border-t border-emerald-100/80 dark:border-emerald-900/40">
                              <span className="text-[10px] uppercase font-bold text-emerald-700 dark:text-emerald-400 tracking-wider">
                                Transferable:
                              </span>
                              {role.matchedTransferableSkills.map((sk, skIdx) => (
                                <span
                                  key={skIdx}
                                  className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-100/90 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800"
                                >
                                  ✓ {sk}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex sm:block items-baseline justify-between w-full sm:w-auto sm:text-right border-t sm:border-t-0 pt-3 sm:pt-0 border-gray-100 dark:border-gray-800 shrink-0">
                      <div>
                        <div className="text-2xl sm:text-3xl font-light font-mono tabular-nums dark:text-white">{role.skillMatch}%</div>
                        <div className="text-[10px] uppercase font-bold text-gray-400 dark:text-gray-500 tracking-widest">Skill Match</div>
                      </div>
                      <div className="mt-0 sm:mt-2 text-xs font-bold text-green-600 dark:text-green-400 tracking-tight">
                        {role.salaryRange}
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid md:grid-cols-3 gap-6 sm:gap-8 pt-6 border-t border-gray-100 dark:border-gray-800">
                    <div className="md:col-span-1">
                      <span className="text-[10px] uppercase font-bold text-gray-400 dark:text-gray-500 tracking-widest block mb-3">Upskilling Required</span>
                      <div className="flex flex-wrap gap-2">
                        {role.requiredUpskilling?.slice(0, 3).map((item, upIdx) => (
                          <a 
                            key={upIdx} 
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="flex flex-col gap-1 hover:opacity-70 transition-opacity"
                          >
                            <span className="px-2 py-1 bg-gray-50 dark:bg-gray-800 rounded text-[10px] font-medium border border-gray-100 dark:border-gray-700 dark:text-gray-300 whitespace-normal break-words">
                              {item.skill}
                            </span>
                          </a>
                        ))}
                        {role.requiredUpskilling?.length > 3 && (
                          <span className="text-[10px] text-gray-400 pt-1">+{role.requiredUpskilling.length - 3} more</span>
                        )}
                      </div>
                    </div>
                    <div className="md:col-span-1">
                      <div className="flex items-center gap-1.5 mb-2.5">
                        <span className="text-[10px] uppercase font-bold text-gray-400 dark:text-gray-500 tracking-widest">Top Companies</span>
                        <span className="inline-flex items-center gap-1 text-[9px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded-full border border-emerald-200/60 dark:border-emerald-800/60">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          Actively Hiring
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {role.topCompanies?.slice(0, 3).map((company, i) => (
                          <a
                            key={i}
                            href={getCompanyCareersUrl(company, role.title, role.companyCareerUrls?.[company])}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50/70 dark:bg-emerald-950/30 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60 text-[11px] rounded-lg font-medium transition-all group/comp"
                            title={`Visit ${company}'s official careers page`}
                          >
                            <span>{company}</span>
                            <ExternalLink size={10} className="opacity-60 group-hover/comp:opacity-100 transition-opacity" />
                          </a>
                        ))}
                      </div>
                    </div>
                    <div className="md:col-span-1 flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-gray-400 dark:text-gray-500 tracking-widest block mb-3">Remote Potential</span>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{role.remotePotential}</p>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <a
                          href={getGoogleJobsSearchUrl(role.title)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black text-[11px] font-semibold text-gray-800 dark:text-gray-200 transition-colors border border-gray-200 dark:border-gray-700"
                          title="Search live job postings on Google Jobs"
                        >
                          <Search size={11} className="text-blue-500" />
                          <span>Search on Google</span>
                          <ExternalLink size={9} className="opacity-60" />
                        </a>
                        <a
                          href={getLinkedInJobsUrl(role.title, location)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline"
                        >
                          <Linkedin size={11} />
                          <span>LinkedIn</span>
                          <ExternalLink size={9} />
                        </a>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {sortedRoles.length > 3 && (
              <div className="pt-2 flex justify-center">
                <button
                  type="button"
                  onClick={() => setIsExpanded(prev => !prev)}
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm font-semibold text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-black dark:hover:border-white transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white cursor-pointer"
                >
                  {isExpanded ? (
                    <>
                      <span>Show Top 3 Only</span>
                      <ChevronUp size={16} />
                    </>
                  ) : (
                    <>
                      <span>
                        Show {sortedRoles.length - 3} More Career Paths
                        {sortedRoles[3] && sortedRoles[4]
                          ? ` (${sortedRoles[3].skillMatch}% & ${sortedRoles[4].skillMatch}% Match)`
                          : ""}
                      </span>
                      <ChevronDown size={16} />
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Dynamic & Infinite Role Generator Button */}
            <div data-tour="infinite-roles" className="pt-6 flex flex-col items-center justify-center gap-3 border-t border-gray-100 dark:border-gray-800">
              {moreRolesError && (
                <div className="w-full max-w-lg p-3.5 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/50 rounded-2xl flex items-center justify-between gap-3 text-xs text-red-700 dark:text-red-300">
                  <div className="flex items-center gap-2">
                    <AlertCircle size={15} className="shrink-0" />
                    <span>{moreRolesError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMoreRolesError(null)}
                    aria-label="Dismiss error"
                    className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 shrink-0"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={handleGenerateMoreRoles}
                disabled={isGeneratingMore}
                className="group relative inline-flex items-center gap-2.5 px-8 py-4 min-h-[44px] rounded-2xl bg-black dark:bg-white text-white dark:text-black text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-all shadow-md hover:shadow-xl cursor-pointer disabled:opacity-50"
              >
                {isGeneratingMore ? (
                  <>
                    <Loader2 size={16} className="animate-spin text-blue-500" />
                    <span>Searching Market & Synthesizing Roles...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={16} className="text-amber-400 group-hover:scale-110 transition-transform" />
                    <span>⚡ Generate 3 More Custom Career Paths</span>
                  </>
                )}
              </button>
              <p className="text-[11px] text-gray-400 dark:text-gray-500 text-center font-medium">
                Live Market Powered · Discovers additional tailored pathways and verifies active employers
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            data-tour="roadmap-action-plan"
            className="p-8 bg-black dark:bg-white text-white dark:text-black rounded-3xl"
          >
            <h3 className="text-xl font-medium mb-6 flex items-center gap-2">
              <LineChart size={20} /> Your Action Plan
            </h3>
            <div className="space-y-6 relative">
              {result.actionPlan?.slice(0, canSeeActionPlan ? 10 : 2).map((step, idx) => (
                <div key={idx} className="flex gap-4">
                  <div className="w-6 h-6 rounded-full bg-white/20 dark:bg-black/20 flex items-center justify-center text-[10px] font-bold shrink-0">
                    {idx + 1}
                  </div>
                  <p className="text-sm text-gray-300 dark:text-gray-700 leading-relaxed">{step}</p>
                </div>
              ))}
              {!canSeeActionPlan && (
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black dark:from-white to-transparent flex items-end justify-center pb-2">
                  <button onClick={() => onUpgrade()} className="text-xs font-bold text-white/50 dark:text-black/50 hover:text-white dark:hover:text-black transition-colors">
                    Unlock full plan...
                  </button>
                </div>
              )}
            </div>
            <button 
              onClick={onReset}
              className="w-full mt-10 py-4 bg-white dark:bg-black text-black dark:text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-gray-100 dark:hover:bg-gray-900 transition-all"
            >
              Start New Analysis
            </button>
          </motion.div>

          <div data-tour="ai-career-coach-card" className="p-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl shadow-sm">
            <h4 className="text-sm font-bold uppercase tracking-widest mb-6 flex items-center gap-2 dark:text-white">
              <MessageSquare size={16} /> AI Career Coach
            </h4>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 leading-relaxed">
              Get personalized advice on your pivot, resume tips, and interview prep.
            </p>
            <button 
              onClick={() => (window as any).openCoachChat?.()}
              className="w-full py-3 bg-black dark:bg-white text-white dark:text-black rounded-xl font-bold text-sm hover:opacity-80 transition-all flex items-center justify-center gap-2"
            >
              <Sparkles size={16} /> Chat with AI Coach
            </button>
          </div>

          <div className="p-8 bg-gray-50 dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800">
            <h4 className="text-sm font-bold uppercase tracking-widest mb-4 dark:text-white">Resources</h4>
            <ul className="space-y-4">
              {result.resources?.map((resource, idx) => (
                <li key={idx}>
                  <a 
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white cursor-pointer group"
                  >
                    {resource.type === 'course' && <GraduationCap size={18} />}
                    {resource.type === 'guide' && <Briefcase size={18} />}
                    {resource.type === 'trend' && <LayoutDashboard size={18} />}
                    <span>{resource.title}</span>
                    <ChevronRight size={14} className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Floating AI Coach Button */}
      <div className="fixed bottom-20 right-4 md:bottom-8 md:right-8 z-30">
        <button 
          onClick={() => (window as any).openCoachChat?.()}
          className="w-14 h-14 bg-black dark:bg-white text-white dark:text-black rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform group relative"
          aria-label="Chat with AI Coach"
        >
          <Sparkles size={24} />
          <span className="hidden md:block absolute right-full mr-4 px-3 py-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg text-xs font-bold text-black dark:text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
            Chat with AI Coach
          </span>
        </button>
      </div>
    </div>
  );
};

const LoadingState = ({ progress, status }: { progress: number; status: string }) => (
  <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 sm:py-20 text-center">
    <ProgressOverlay 
      progress={progress} 
      status={status} 
      subtitle="Conducting live market verification with Google Search Grounding to verify active job openings and companies currently hiring." 
    />
  </div>
);

const RoleDeepDive = ({ 
  role, 
  onBack,
  location
}: { 
  role: PivotResult["suggestedRoles"][0], 
  onBack: () => void,
  location?: string
}) => {
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-20">
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors mb-8 sm:mb-12 min-h-[44px]"
      >
        <ArrowRight size={16} className="rotate-180" /> Back to Results
      </button>

      <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
        <div className="lg:col-span-2 space-y-8 sm:space-y-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <div className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest bg-black dark:bg-white text-white dark:text-black">
                Deep Dive
              </div>
              <div className="text-2xl sm:text-3xl font-light text-gray-400 dark:text-gray-500">{role.skillMatch}% Match</div>
            </div>
            <h2 className="text-3xl sm:text-5xl md:text-6xl font-light tracking-tight mb-6 sm:mb-8 leading-tight dark:text-white">
              {role.title}
            </h2>

            {/* Bumped-up Job Description & Core Mission directly under Role Title */}
            <div className="mb-8 sm:mb-10 p-5 sm:p-8 bg-gray-50 dark:bg-gray-900/60 border-l-4 border-black dark:border-white rounded-r-3xl shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h4 className="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
                  Job Description & Core Mission
                </h4>
                <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded-full border border-emerald-200/50 dark:border-emerald-800/40">
                  2026 Core Mandate
                </span>
              </div>
              <p className="text-base sm:text-lg md:text-xl text-gray-800 dark:text-gray-200 leading-relaxed font-light">
                {role.fullJobDescription || (role.description ? `${role.description} In this role, your core mission is to bridge established domain capabilities with modern AI-augmented workflows, orchestrating intelligent agent toolchains with human-in-the-loop accountability.` : `As a ${role.title}, you will lead cross-functional initiatives bridging verified domain expertise with automated agent toolchains to deliver reliable business outcomes.`)}
              </p>
            </div>

            {/* Why You Match This Career Path */}
            {role.whyYouMatch && (
              <div className="mb-8 sm:mb-12 p-5 sm:p-7 bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-800/60 rounded-3xl">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm shrink-0">
                    <Sparkles size={16} />
                  </div>
                  <h3 className="text-base font-semibold text-emerald-950 dark:text-emerald-100">
                    Why You Are a Match For This Role
                  </h3>
                  <span className="ml-auto text-xs font-mono font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-100/90 dark:bg-emerald-900/50 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-750">
                    {role.skillMatch}% Match
                  </span>
                </div>
                <p className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed font-normal mb-4">
                  {role.whyYouMatch}
                </p>
                {role.matchedTransferableSkills && role.matchedTransferableSkills.length > 0 && (
                  <div className="pt-3 border-t border-emerald-200/60 dark:border-emerald-800/40 flex flex-wrap items-center gap-2">
                    <span className="text-xs uppercase font-bold text-emerald-800 dark:text-emerald-300 tracking-wider">
                      Directly Transferable Skills:
                    </span>
                    {role.matchedTransferableSkills.map((sk, skIdx) => (
                      <span
                        key={skIdx}
                        className="px-3 py-1 rounded-full text-xs font-medium bg-white dark:bg-gray-800 text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-750 shadow-sm"
                      >
                        ✓ {sk}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="mb-8 sm:mb-12">
              <h3 className="text-sm font-bold uppercase tracking-widest mb-6 sm:mb-8 flex items-center gap-2 dark:text-white">
                <CheckCircle2 size={18} className="text-green-500" /> Personalized Action Plan
              </h3>
              <div className="grid gap-4 sm:gap-6">
                {role.roleActionPlan?.map((item, idx) => (
                  <div key={idx} className="flex flex-col sm:flex-row gap-4 sm:gap-6 p-5 sm:p-8 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl sm:rounded-[32px] shadow-sm hover:shadow-md transition-all group">
                    <div className="flex sm:flex-col items-center gap-2 shrink-0">
                      <div className="w-9 h-9 sm:w-10 sm:h-10 bg-black dark:bg-white text-white dark:text-black rounded-full flex items-center justify-center text-sm font-bold">
                        {idx + 1}
                      </div>
                      <div className="hidden sm:block h-full w-px bg-gray-100 dark:bg-gray-800 group-last:hidden" />
                    </div>
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4">
                        <h4 className="text-base sm:text-lg font-semibold dark:text-white">{item.step}</h4>
                        <span className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400 rounded-full">
                          {item.timeline}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed font-light">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6 sm:gap-12">
              <div className="p-6 sm:p-10 bg-gray-50 dark:bg-gray-900 rounded-3xl sm:rounded-[40px] border border-gray-100 dark:border-gray-800">
                <h3 className="text-sm font-bold uppercase tracking-widest mb-6 sm:mb-8 flex items-center gap-2 dark:text-white">
                  <GraduationCap size={18} /> Skill Gap Analysis
                </h3>
                <div className="space-y-6">
                  {role.skillGapAnalysis?.map((gap, idx) => (
                    <div key={idx} className="space-y-2">
                      <div className="flex justify-between gap-2 text-xs font-medium dark:text-gray-300">
                        <span>{gap.skill}</span>
                        <span className="shrink-0 tabular-nums">{gap.currentLevel}% → {gap.targetLevel}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden flex">
                        <div 
                          className="h-full bg-gray-400 dark:bg-gray-600" 
                          style={{ width: `${gap.currentLevel}%` }} 
                        />
                        <div 
                          className="h-full bg-black dark:bg-white animate-pulse" 
                          style={{ width: `${gap.targetLevel - gap.currentLevel}%` }} 
                        />
                      </div>
                    </div>
                  ))}
                  {!role.skillGapAnalysis && (
                    <p className="text-sm text-gray-400 italic">Detailed gap analysis loading...</p>
                  )}
                </div>
                
                <div className="mt-8 sm:mt-10 pt-6 sm:pt-8 border-t border-gray-100 dark:border-gray-800">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-4">Recommended Courses</h4>
                  <div className="grid grid-cols-1 gap-3">
                    {role.requiredUpskilling?.map((item, idx) => (
                      <a 
                        key={idx}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-3 min-h-[44px] bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl hover:border-black dark:hover:border-white transition-all group"
                      >
                        <span className="text-xs font-medium dark:text-gray-300 break-words pr-2">{item.skill}</span>
                        <ExternalLink size={12} className="text-gray-400 group-hover:text-black dark:group-hover:text-white shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-10 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl sm:rounded-[40px]">
                <h3 className="text-sm font-bold uppercase tracking-widest mb-6 sm:mb-8 flex items-center gap-2 dark:text-white">
                  <TrendingUp size={18} /> Market Intelligence
                </h3>
                <div className="space-y-6 sm:space-y-8">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 block mb-2">Growth Potential</span>
                    <p className="text-base sm:text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
                      {role.growthPotential}
                    </p>
                  </div>
                  
                  <div className="pt-6 border-t border-gray-100 dark:border-gray-800">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-400 dark:text-gray-500">Remote Potential</span>
                      <span className="text-sm font-bold dark:text-white">{role.remotePotential}</span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-black dark:bg-white rounded-full transition-all duration-1000" 
                        style={{ 
                          width: role.remotePotential.includes('(') 
                            ? role.remotePotential.split('(')[1].replace(')', '').replace('%', '') + '%'
                            : role.remotePotential.includes('High') ? '90%' : role.remotePotential.includes('Medium') || role.remotePotential.includes('Moderate') ? '60%' : '30%' 
                        }} 
                      />
                    </div>
                  </div>

                  <div className="pt-6 border-t border-gray-100 dark:border-gray-800">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Companies Actively Hiring</span>
                        <span className="inline-flex items-center gap-1 text-[9px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded-full border border-emerald-200/60 dark:border-emerald-800/60">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          Live 2026 Openings
                        </span>
                      </div>
                      <span className="text-[10px] text-gray-400">Verified Requisitions</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {role.topCompanies?.map(c => (
                        <a
                          key={c}
                          href={getCompanyCareersUrl(c, role.title, role.companyCareerUrls?.[c])}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-2 bg-gray-50 dark:bg-gray-800 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-medium dark:text-gray-300 transition-all group"
                          title={`Visit ${c}'s official careers page`}
                        >
                          <Building2 size={12} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <span>{c}</span>
                          <ExternalLink size={11} className="text-gray-400 group-hover:text-current transition-colors" />
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="p-6 sm:p-12 bg-black dark:bg-white text-white dark:text-black rounded-3xl sm:rounded-[50px]">
            <h3 className="text-xl sm:text-2xl font-medium mb-6 sm:mb-8">Day in the Life: {role.title}</h3>
            <div className="space-y-6 sm:space-y-8">
              <div className="flex flex-col sm:flex-row gap-1.5 sm:gap-6">
                <div className="text-gray-400 dark:text-gray-500 font-mono text-xs sm:text-sm pt-1 shrink-0">9:00 AM</div>
                <div>
                  <h4 className="font-medium mb-1.5 sm:mb-2">Morning Strategy & Review</h4>
                  <p className="text-sm text-gray-400 dark:text-gray-600 leading-relaxed">Reviewing AI-generated insights and adjusting project roadmaps based on latest market shifts.</p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-1.5 sm:gap-6">
                <div className="text-gray-400 dark:text-gray-500 font-mono text-xs sm:text-sm pt-1 shrink-0">11:30 AM</div>
                <div>
                  <h4 className="font-medium mb-1.5 sm:mb-2">Cross-functional Collaboration</h4>
                  <p className="text-sm text-gray-400 dark:text-gray-600 leading-relaxed">Syncing with engineering and design teams to ensure human-centric AI implementation.</p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-1.5 sm:gap-6">
                <div className="text-gray-400 dark:text-gray-500 font-mono text-xs sm:text-sm pt-1 shrink-0">2:00 PM</div>
                <div>
                  <h4 className="font-medium mb-1.5 sm:mb-2">Deep Work & Upskilling</h4>
                  <p className="text-sm text-gray-400 dark:text-gray-600 leading-relaxed">Dedicated time for technical implementation and staying ahead of emerging tech trends.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6 sm:space-y-8">
          <div className="p-6 sm:p-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-widest dark:text-white">
                Market Compensation
              </h4>
              <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/50">
                2026 Verified
              </span>
            </div>

            <div>
              <div className="text-3xl md:text-4xl font-light tracking-tight dark:text-white font-mono">
                {role.baseSalaryRange || role.salaryRange}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-medium">
                Base Annual Salary (U.S. National Median)
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 dark:border-gray-800 flex items-start gap-2 text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed">
              <Info size={14} className="shrink-0 mt-0.5 text-gray-400" />
              <span>
                {role.marketBenchmarkSource || "Benchmarked against 2026 U.S. Bureau of Labor Statistics national median compensation data, calibrated for your experience level and location."}
              </span>
            </div>
          </div>

          <div className="p-6 sm:p-8 bg-gray-50 dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold uppercase tracking-widest dark:text-white">Top Companies Hiring</h4>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200/60 dark:border-emerald-800/60">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Actively Hiring
                </span>
              </div>
              <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Verified</span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4 leading-relaxed">
              Employers with verified active job openings for <span className="font-semibold text-gray-900 dark:text-gray-100">{role.title}</span>. Click any employer to view current listings:
            </p>
            <div className="flex flex-wrap gap-2.5">
              {role.topCompanies?.map(c => (
                <a
                  key={c}
                  href={getCompanyCareersUrl(c, role.title, role.companyCareerUrls?.[c])}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white dark:bg-gray-800 hover:border-black dark:hover:border-white border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-semibold text-gray-900 dark:text-white shadow-sm hover:shadow transition-all group cursor-pointer"
                  title={`Visit ${c}'s official careers page`}
                >
                  <Building2 size={13} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{c}</span>
                  <ExternalLink size={11} className="text-gray-400 group-hover:text-black dark:group-hover:text-white transition-colors" />
                </a>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <a 
              href={getGoogleJobsSearchUrl(role.title)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-4 px-6 min-h-[44px] bg-black dark:bg-white text-white dark:text-black rounded-2xl font-bold text-base hover:opacity-90 transition-all flex items-center justify-center gap-2.5 shadow-lg cursor-pointer"
            >
              <Search size={18} className="text-blue-400 dark:text-blue-600" />
              <span>Search Best Jobs on Google</span>
              <ExternalLink size={16} className="opacity-70" />
            </a>

            <a 
              href={getLinkedInJobsUrl(role.title, location)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-4 px-6 min-h-[44px] bg-[#0077b5] text-white rounded-2xl font-semibold text-sm hover:bg-[#005e93] transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              <Linkedin size={18} />
              <span>Apply on LinkedIn {location ? `(${location})` : ""}</span>
              <ExternalLink size={14} className="opacity-70" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

const Modal = ({ isOpen, onClose, children }: { isOpen: boolean, onClose: () => void, children: React.ReactNode }) => (
  <AnimatePresence>
    {isOpen && (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          exit={{ opacity: 0 }} 
          onClick={onClose}
          className="absolute inset-0 bg-black/40 backdrop-blur-sm" 
        />
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }} 
          animate={{ opacity: 1, scale: 1, y: 0 }} 
          exit={{ opacity: 0, scale: 0.9, y: 20 }} 
          className="relative bg-white dark:bg-gray-900 w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-3xl sm:rounded-[40px] p-6 sm:p-10 shadow-2xl"
        >
          <button onClick={onClose} className="absolute top-4 right-4 sm:top-6 sm:right-6 min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-400 hover:text-black dark:hover:text-white rounded-full" aria-label="Close modal">
            <X size={24} />
          </button>
          {children}
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

const LockedFeatureScreen = ({ 
  title, 
  description, 
  featurePoints, 
  requiredTier, 
  onUpgrade 
}: { 
  title: string; 
  description: string; 
  featurePoints: string[]; 
  requiredTier: "pro" | "coach_plus"; 
  onUpgrade: (tier: "pro" | "coach_plus") => void; 
}) => {
  return (
    <div className="max-w-3xl mx-auto px-6 py-20 animate-fade-in">
      <div className="p-12 bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-850 rounded-[40px] shadow-sm text-center relative overflow-hidden">
        {/* Background blobs */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-100/30 dark:bg-purple-900/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-100/30 dark:bg-blue-900/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="w-16 h-16 bg-gradient-to-tr from-purple-600 to-indigo-600 text-white rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-sm">
          <Lock size={28} />
        </div>
        
        <span className="px-3 py-1 bg-purple-50 dark:bg-purple-950/30 text-purple-600 dark:text-purple-400 rounded-full text-[10px] font-bold uppercase tracking-widest mb-4 inline-block">
          {requiredTier === "pro" ? "Pro Plan Feature" : "Coach Plus Feature"}
        </span>

        <h3 className="text-3xl font-light tracking-tight mb-4 dark:text-white">{title}</h3>
        <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto mb-10 leading-relaxed font-light text-sm">
          {description}
        </p>

        <div className="max-w-sm mx-auto bg-gray-50 dark:bg-gray-800/40 rounded-3xl p-6 mb-10 border border-gray-100 dark:border-gray-800/60 text-left">
          <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500 mb-4">What's included:</h4>
          <ul className="space-y-3">
            {featurePoints.map((point, idx) => (
              <li key={idx} className="flex gap-2.5 text-xs text-gray-650 dark:text-gray-400 items-start">
                <CheckCircle2 size={15} className="text-purple-500 shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4 max-w-sm mx-auto">
          <button 
            type="button"
            onClick={() => onUpgrade(requiredTier)}
            className="w-full py-4 bg-black dark:bg-white text-white dark:text-black rounded-2xl font-bold flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-md group text-sm"
          >
            <Sparkles size={16} className="text-amber-400 group-hover:rotate-12 transition-transform" /> 
            Upgrade to {requiredTier === "pro" ? "Pro Roadmap" : "Coach Plus"}
          </button>
          
          <p className="text-[10px] text-gray-400 dark:text-gray-500 uppercase font-bold tracking-widest flex items-center justify-center gap-1.5">
            <CreditCard size={12} /> Secure Checkout via Stripe
          </p>
        </div>
      </div>
    </div>
  );
};

const StripeCheckoutModal = ({ 
  isOpen, 
  onClose, 
  initialTier, 
  onUpgradeSuccess 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  initialTier: "pro" | "coach_plus" | null; 
  onUpgradeSuccess: (tier: "pro" | "coach_plus") => void; 
}) => {
  const [selectedTier, setSelectedTier] = useState<"pro" | "coach_plus">("pro");
  const [step, setStep] = useState<"form" | "processing" | "success">("form");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  React.useEffect(() => {
    if (initialTier) {
      setSelectedTier(initialTier);
    }
  }, [initialTier]);

  React.useEffect(() => {
    if (isOpen) {
      setStep("form");
      setCardNumber("");
      setCardExpiry("");
      setCardCvc("");
      setCardHolder("");
      setErrorMsg(null);
    }
  }, [isOpen]);

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, "");
    if (val.length > 16) val = val.substring(0, 16);
    const matched = val.match(/.{1,4}/g);
    setCardNumber(matched ? matched.join(" ") : val);
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, "");
    if (val.length > 4) val = val.substring(0, 4);
    if (val.length > 2) {
      setCardExpiry(`${val.substring(0, 2)}/${val.substring(2)}`);
    } else {
      setCardExpiry(val);
    }
  };

  const handleCvcChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, "");
    if (val.length <= 4) setCardCvc(val);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Basic fields checks in sandbox
    const numericCard = cardNumber.replace(/\s/g, "");
    if (!cardNumber.trim() || numericCard.length < 15) {
      setErrorMsg("Please enter a valid credit card number.");
      return;
    }
    if (!cardExpiry.includes("/") || cardExpiry.length < 5) {
      setErrorMsg("Expiry date must be in MM/YY format.");
      return;
    }
    const [monthStr] = cardExpiry.split("/");
    const month = parseInt(monthStr, 10);
    if (month < 1 || month > 12) {
      setErrorMsg("Invalid expiry month.");
      return;
    }
    if (cardCvc.length < 3) {
      setErrorMsg("CVV code must be 3 or 4 digits.");
      return;
    }
    if (!cardHolder.trim()) {
      setErrorMsg("Please enter the cardholder name.");
      return;
    }

    setStep("processing");

    setTimeout(() => {
      setStep("success");
      onUpgradeSuccess(selectedTier);
    }, 2000);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      {step === "form" && (
        <div>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-black dark:bg-white rounded-xl flex items-center justify-center text-white dark:text-black">
              <RefreshCcw size={20} />
            </div>
            <div>
              <h3 className="text-xl font-medium dark:text-white">PivotAI Checkout</h3>
              <p className="text-xs text-gray-400 dark:text-gray-500">Secure simulated sandbox payments</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-6 bg-gray-50 dark:bg-gray-800/60 p-1.5 rounded-2xl">
            <button 
              type="button" 
              onClick={() => setSelectedTier("pro")}
              className={`min-h-[44px] py-2.5 px-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all ${
                selectedTier === "pro" 
                  ? "bg-white dark:bg-gray-750 text-black dark:text-white shadow-sm" 
                  : "text-gray-400 dark:text-gray-500 hover:text-black dark:hover:text-white"
              }`}
            >
              Pro ($29)
            </button>
            <button 
              type="button" 
              onClick={() => setSelectedTier("coach_plus")}
              className={`min-h-[44px] py-2.5 px-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all ${
                selectedTier === "coach_plus" 
                  ? "bg-white dark:bg-gray-750 text-black dark:text-white shadow-sm" 
                  : "text-gray-400 dark:text-gray-500 hover:text-black dark:hover:text-white"
              }`}
            >
              Coach+ ($12/mo)
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMsg && (
              <div className="p-3.5 bg-red-50 dark:bg-red-950/25 text-red-600 dark:text-red-400 text-xs rounded-xl flex items-start gap-2.5 border border-red-100 dark:border-red-900/30">
                <AlertCircle size={14} className="shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-gray-400 dark:text-gray-500 tracking-widest block">Cardholder Name</label>
              <input 
                type="text" 
                placeholder="Jane Doe"
                value={cardHolder} 
                onChange={(e) => setCardHolder(e.target.value)}
                className="w-full px-4 py-3 border border-gray-150 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50 dark:text-white rounded-xl text-base sm:text-sm focus:border-black dark:focus:border-white focus:outline-none transition-colors"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-gray-400 dark:text-gray-500 tracking-widest block">Card Number</label>
              <div className="relative">
                <input 
                  type="text" 
                  inputMode="numeric"
                  placeholder="4111 1111 1111 1111"
                  value={cardNumber} 
                  onChange={handleCardNumberChange}
                  className="w-full pl-11 pr-4 py-3 border border-gray-150 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50 dark:text-white rounded-xl text-base sm:text-sm focus:border-black dark:focus:border-white focus:outline-none transition-colors"
                  required
                />
                <CreditCard size={16} className="absolute left-4 top-3.5 text-gray-400" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold text-gray-400 dark:text-gray-500 tracking-widest block">Expiration</label>
                <input 
                  type="text" 
                  inputMode="numeric"
                  placeholder="MM/YY"
                  value={cardExpiry} 
                  onChange={handleExpiryChange}
                  className="w-full px-4 py-3 border border-gray-150 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50 dark:text-white rounded-xl text-base sm:text-sm focus:border-black dark:focus:border-white focus:outline-none transition-colors"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold text-gray-400 dark:text-gray-500 tracking-widest block">CVV</label>
                <input 
                  type="password" 
                  inputMode="numeric"
                  placeholder="•••"
                  value={cardCvc} 
                  onChange={handleCvcChange}
                  className="w-full px-4 py-3 border border-gray-150 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50 dark:text-white rounded-xl text-base sm:text-sm focus:border-black dark:focus:border-white focus:outline-none transition-colors"
                  required
                />
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 dark:border-gray-800 mt-6">
              <button 
                type="submit"
                className="w-full min-h-[44px] py-4 bg-black dark:bg-white text-white dark:text-black rounded-2xl font-bold hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-sm"
              >
                <Lock size={16} /> Pay {selectedTier === "pro" ? "$29 Once" : "$12 / mo"}
              </button>
              <div className="flex items-center justify-center gap-2 mt-4 text-[10px] text-gray-400 dark:text-gray-550 uppercase tracking-widest font-bold">
                <CheckCircle2 size={12} className="text-green-500" /> secure sandbox transaction mode
              </div>
            </div>
          </form>
        </div>
      )}

      {step === "processing" && (
        <div className="py-12 text-center flex flex-col items-center justify-center">
          <Loader2 size={48} className="text-black dark:text-white animate-spin mb-6" />
          <h3 className="text-lg font-medium mb-2 dark:text-white">Connecting to Stripe Secure...</h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm font-light max-w-xs">
            Authenticating sandbox credentials and authorizing dynamic plan activation. Please do not close this window.
          </p>
        </div>
      )}

      {step === "success" && (
        <div className="py-8 text-center">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-950/20 text-green-650 dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={36} />
          </div>
          <h3 className="text-2xl font-medium mb-2 dark:text-white">Plan Activated!</h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-8 font-light leading-relaxed">
            Congratulations! You have successfully upgraded to our <span className="font-semibold text-black dark:text-white uppercase">{selectedTier === "pro" ? "Pro Roadmap" : "Coach Plus"}</span> membership. All professional career acceleration features are unlocked instantly.
          </p>
          <button 
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-8 py-3 bg-black dark:bg-white text-white dark:text-black rounded-xl font-bold hover:opacity-90 transition-all shadow-md text-sm"
          >
            Start Exploring
          </button>
        </div>
      )}
    </Modal>
  );
};

const PivotAIStatsDashboard = () => {
  const [disruption, setDisruption] = useState(() => Number(localStorage.getItem("pivotai_stat_disruption_runs") || "0"));
  const [transition, setTransition] = useState(() => Number(localStorage.getItem("pivotai_stat_transition_runs") || "0"));
  const [skillsgap, setSkillsgap] = useState(() => Number(localStorage.getItem("pivotai_stat_skillsgap_runs") || "0"));
  const [coachCount, setCoachCount] = useState(() => Number(localStorage.getItem("pivotai_interview_sessions_count") || "0"));
  const [coachAddons, setCoachAddons] = useState(() => Number(localStorage.getItem("pivotai_interview_sessions_addons") || "0"));

  // Trial stats variables
  const [trialResume, setTrialResume] = useState(() => Number(localStorage.getItem("pivotai_trial_resume") || "0"));
  const [trialSkillsGap, setTrialSkillsGap] = useState(() => Number(localStorage.getItem("pivotai_trial_skillsgap") || "0"));
  const [trialInterview, setTrialInterview] = useState(() => Number(localStorage.getItem("pivotai_trial_interview") || "0"));
  const [trialChat, setTrialChat] = useState(() => Number(localStorage.getItem("pivotai_trial_chat") || "0"));

  React.useEffect(() => {
    const handleStatsUpdate = () => {
      setDisruption(Number(localStorage.getItem("pivotai_stat_disruption_runs") || "0"));
      setTransition(Number(localStorage.getItem("pivotai_stat_transition_runs") || "0"));
      setSkillsgap(Number(localStorage.getItem("pivotai_stat_skillsgap_runs") || "0"));
      setCoachCount(Number(localStorage.getItem("pivotai_interview_sessions_count") || "0"));
      setCoachAddons(Number(localStorage.getItem("pivotai_interview_sessions_addons") || "0"));

      setTrialResume(Number(localStorage.getItem("pivotai_trial_resume") || "0"));
      setTrialSkillsGap(Number(localStorage.getItem("pivotai_trial_skillsgap") || "0"));
      setTrialInterview(Number(localStorage.getItem("pivotai_trial_interview") || "0"));
      setTrialChat(Number(localStorage.getItem("pivotai_trial_chat") || "0"));
    };
    window.addEventListener("pivotai_stats_changed", handleStatsUpdate);
    return () => window.removeEventListener("pivotai_stats_changed", handleStatsUpdate);
  }, []);

  const records = [
    { name: "Disruption Risk Analysis", count: disruption, tier: "Free", icon: Cpu, color: "text-blue-500" },
    { name: "Transition Paths Formed", count: transition, tier: "Free", icon: TrendingUp, color: "text-green-500" },
    { name: "Skills Gap Benchmark Runs", count: skillsgap, tier: "Pro", icon: LineChart, color: "text-purple-500" },
    { name: "Coach Mock Interview Sessions", count: coachCount, limitName: `Cap: ${10 + coachAddons}`, tier: "Coach Plus", icon: MessageSquare, color: "text-amber-500" },

    // Trial Metrics Row
    { name: "Resume Builder Trial Uses", count: trialResume, limitName: "Trial Cap: 2", tier: "Trial Credits", icon: Sparkles, color: "text-indigo-500 hover:scale-105" },
    { name: "Skills Gap Trial Uses", count: trialSkillsGap, limitName: "Trial Cap: 2", tier: "Trial Credits", icon: Sparkles, color: "text-fuchsia-500 hover:scale-105" },
    { name: "Interview Coach Trial Uses", count: trialInterview, limitName: "Trial Cap: 2", tier: "Trial Credits", icon: Sparkles, color: "text-orange-500 hover:scale-105" },
    { name: "Coach Chat Trial Messages", count: trialChat, limitName: "Trial Cap: 5", tier: "Trial Credits", icon: Sparkles, color: "text-emerald-500 hover:scale-105" },
  ];

  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 rounded-3xl sm:rounded-[45px] p-5 sm:p-8 mt-8 sm:mt-12 space-y-6 col-span-full">
      <div>
        <h3 className="text-xl font-light tracking-tight dark:text-white">PivotAI Billing & Usage Log</h3>
        <p className="text-xs text-gray-550 dark:text-gray-400 mt-1">Real-time usage telemetry tracking consumption across free and pro cloud computation tasks.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {records.map((r, i) => {
          const Icon = r.icon;
          return (
            <div key={i} className="p-5 sm:p-6 bg-gray-50/50 dark:bg-gray-800/20 rounded-2xl sm:rounded-3xl border border-gray-100/80 dark:border-gray-800/40 relative overflow-hidden group hover:border-black/5 dark:hover:border-white/5 transition-all">
              <div className="flex items-center justify-between mb-4">
                <span className={`p-3 bg-white dark:bg-gray-850 rounded-2xl ${r.color} shadow-sm`}>
                  <Icon size={18} />
                </span>
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                  r.tier === "Free" ? "bg-green-50 dark:bg-green-950/20 text-green-650 dark:text-green-400" :
                  r.tier === "Pro" ? "bg-purple-50 dark:bg-purple-950/20 text-purple-650 dark:text-purple-400" :
                  r.tier === "Trial Credits" ? "bg-amber-100/70 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400" :
                  "bg-amber-50 dark:bg-amber-950/20 text-amber-650 dark:text-amber-400"
                }`}>
                  {r.tier}
                </span>
              </div>
              <p className="text-[10px] uppercase font-semibold tracking-widest text-gray-400 mb-1">{r.limitName ? r.limitName : "Aggregated Usage"}</p>
              <h4 className="text-3xl font-light dark:text-white">{r.count}</h4>
              <p className="text-xs text-gray-555 dark:text-gray-455 mt-2 font-medium">{r.name}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const ProfileSection = ({ 
  savedResults, 
  onViewResult, 
  onDeleteResult,
  subscriptionTier,
  onOpenUpgradeModal,
  onCancelSubscription
}: { 
  savedResults: SavedResult[], 
  onViewResult: (result: SavedResult) => void,
  onDeleteResult: (id: string) => void,
  subscriptionTier: "free" | "pro" | "coach_plus",
  onOpenUpgradeModal: (tier?: "pro" | "coach_plus") => void,
  onCancelSubscription: () => void
}) => {
  const [confirmCancel, setConfirmCancel] = useState(false);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-20">
      <div className="flex items-center justify-between gap-4 mb-8 sm:mb-12">
        <div>
          <h2 className="text-3xl sm:text-4xl font-light tracking-tight mb-2 dark:text-white">Player Space & Billing</h2>
          <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400">Manage your subscription, tailored roadmaps, and profile credentials.</p>
        </div>
        <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gray-50 dark:bg-gray-800 rounded-2xl flex items-center justify-center border border-gray-100 dark:border-gray-800 shrink-0">
          <User size={24} className="text-gray-400 dark:text-gray-500 sm:hidden" />
          <User size={32} className="text-gray-400 dark:text-gray-500 hidden sm:block" />
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8 sm:gap-12 items-start">
        {/* Monetization / Subscription sidebar */}
        <div className="space-y-6">
          <div className="p-5 sm:p-8 bg-white dark:bg-gray-900 border border-gray-250 dark:border-gray-800 rounded-3xl sm:rounded-[40px] shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-tr from-purple-500/10 to-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
            
            <h3 className="text-sm font-bold uppercase tracking-[0.15em] text-gray-400 dark:text-gray-555 mb-6">Membership Status</h3>
            
            <div className="mb-2">
              {subscriptionTier === "free" && (
                <div>
                  <span className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-full text-xs font-bold uppercase tracking-wider inline-block mb-3">
                    Basic Free Tier
                  </span>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-6 leading-relaxed">
                    Analyze 1 career path. Upgrade to access Resume AI tailoring, full interactive 30-day schedules, and advanced Skills Gap Benchmarks.
                  </p>
                  <button 
                    onClick={() => onOpenUpgradeModal("pro")}
                    className="w-full min-h-[44px] py-3 bg-black dark:bg-white text-white dark:text-black rounded-xl text-xs font-bold hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
                  >
                    <Sparkles size={14} className="text-amber-400 animate-pulse" /> Upgrade to Pro ($29)
                  </button>
                </div>
              )}

              {subscriptionTier === "pro" && (
                <div>
                  <span className="px-3 py-1 bg-purple-100 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 rounded-full text-xs font-bold uppercase tracking-wider inline-block mb-3">
                    ★ Pro Roadmap Member
                  </span>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-6 leading-relaxed">
                    Full 3-pivot paths, custom 30-day schedules, Resume AI optimize, and Skills Gap benchmarks are fully unlocked.
                  </p>
                  
                  <div className="space-y-2.5">
                    <button 
                      onClick={() => onOpenUpgradeModal("coach_plus")}
                      className="w-full min-h-[44px] py-3 bg-gradient-to-tr from-purple-600 to-indigo-600 text-white rounded-xl text-xs font-bold hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
                    >
                      🏆 Join Coach Plus ($12/mo)
                    </button>
                    {!confirmCancel ? (
                      <button 
                        onClick={() => setConfirmCancel(true)}
                        className="w-full min-h-[44px] py-2 bg-gray-55 dark:bg-gray-800 text-gray-500 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-400 rounded-xl text-xs font-semibold transition-all"
                      >
                        Cancel / Reset Plan
                      </button>
                    ) : (
                      <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 rounded-xl space-y-2">
                        <p className="text-xs text-red-600 dark:text-red-400 font-medium">Reset back to Free Tier?</p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setConfirmCancel(false);
                              onCancelSubscription();
                            }}
                            className="flex-1 min-h-[44px] py-2 bg-red-600 text-white rounded-lg text-xs font-bold hover:bg-red-700 transition-colors"
                          >
                            Confirm Cancel
                          </button>
                          <button
                            onClick={() => setConfirmCancel(false)}
                            className="flex-1 min-h-[44px] py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-xs font-semibold"
                          >
                            Keep Plan
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {subscriptionTier === "coach_plus" && (
                <div>
                  <span className="px-3 py-1 bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-orange-600 dark:text-orange-400 border border-orange-200/50 dark:border-orange-900/10 rounded-full text-xs font-bold uppercase tracking-wider inline-block mb-3">
                    👑 Coach Plus Subscriber
                  </span>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-6 leading-relaxed">
                    Full VIP premium access. Dynamic Voice Interview Simulation and 24/7 AI Career Coach chats are enabled.
                  </p>
                  
                  {!confirmCancel ? (
                    <button 
                      onClick={() => setConfirmCancel(true)}
                      className="w-full min-h-[44px] py-3 border border-red-200/60 text-red-500 hover:bg-red-50 dark:border-red-900/30 dark:hover:bg-red-900/10 rounded-xl text-xs font-bold transition-all"
                    >
                      Cancel Subscription
                    </button>
                  ) : (
                    <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 rounded-xl space-y-2">
                      <p className="text-xs text-red-600 dark:text-red-400 font-medium">Cancel Coach Plus subscription?</p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setConfirmCancel(false);
                            onCancelSubscription();
                          }}
                          className="flex-1 min-h-[44px] py-2 bg-red-600 text-white rounded-lg text-xs font-bold hover:bg-red-700 transition-colors"
                        >
                          Confirm Cancel
                        </button>
                        <button
                          onClick={() => setConfirmCancel(false)}
                          className="flex-1 min-h-[44px] py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-xs font-semibold"
                        >
                          Keep Plan
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="p-5 sm:p-8 bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 rounded-3xl sm:rounded-[40px] shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-[0.15em] text-gray-400 dark:text-gray-555 mb-4">Billing History</h3>
            <div className="space-y-4">
              {subscriptionTier === "free" ? (
                <p className="text-xs text-gray-400 dark:text-gray-500 italic pb-2">No transaction history in sandbox.</p>
              ) : (
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-xs pb-3 border-b border-gray-50 dark:border-gray-800">
                    <div>
                      <p className="font-semibold dark:text-white">{subscriptionTier === "pro" ? "Pro Roadmap Purchase" : "Coach Plus Monthly"}</p>
                      <p className="text-[10px] text-gray-400">Paid via Credit Card</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold dark:text-white">{subscriptionTier === "pro" ? "$29.00" : "$12.00"}</p>
                      <p className="text-[10px] text-green-500 uppercase font-bold">Paid</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-gray-400 uppercase font-bold tracking-wider pt-2">
                    <CreditCard size={12} /> Sandbox Billing Active
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main content - Saved list */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-sm font-bold uppercase tracking-[0.15em] text-gray-400 dark:text-gray-555 pl-2 mb-2">Saved Transition Profiles</h3>
          {savedResults.length === 0 ? (
            <div className="p-8 sm:p-16 bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 rounded-3xl sm:rounded-[40px] text-center">
              <History size={48} className="text-gray-300 dark:text-gray-700 mx-auto mb-6" />
              <h3 className="text-xl font-medium mb-2 dark:text-white">No Saved Assessments</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-4 text-sm max-w-sm mx-auto font-light leading-relaxed">
                Start your first career pivot analysis to see your saved histories and tailoring dashboards here.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:gap-6">
              {savedResults.map((item) => (
                <motion.div 
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-5 sm:p-8 bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 rounded-3xl hover:border-black dark:hover:border-white transition-all group flex flex-col md:flex-row justify-between items-start md:items-center gap-4 sm:gap-6"
                >
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="px-2 py-0.5 bg-gray-50 dark:bg-gray-800 rounded text-[10px] font-bold uppercase tracking-widest dark:text-gray-300">
                        {item.assessment.isLaidOff ? "Offboarding" : "Career Pivot"}
                      </span>
                      <span className="text-xs text-gray-400 dark:text-gray-500">{new Date(item.date).toLocaleDateString()}</span>
                    </div>
                    <h3 className="text-lg sm:text-xl font-medium mb-1 dark:text-white">{item.assessment.currentRole}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {item.result.riskLevel} Risk • {item.result.suggestedRoles.length} Paths Found
                    </p>
                  </div>
                  <div className="flex items-center gap-3 w-full md:w-auto">
                    <button 
                      onClick={() => onViewResult(item)}
                      className="flex-1 md:flex-none min-h-[44px] px-6 py-3 bg-black dark:bg-white text-white dark:text-black rounded-xl font-semibold hover:opacity-85 transition-all flex items-center justify-center gap-2 text-sm"
                    >
                      View Roadmap <ArrowRight size={16} />
                    </button>
                    <button 
                      onClick={() => onDeleteResult(item.id)}
                      aria-label="Delete saved result"
                      className="min-w-[44px] min-h-[44px] p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-xl transition-all flex items-center justify-center"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
        
        {/* Real-time Usage & Diagnostics Telemetry */}
        <PivotAIStatsDashboard />
      </div>
    </div>
  );
};

const SkillsGapAnalyzer = ({ 
  profile,
  trialRemaining,
  onUpgrade
}: { 
  profile: CareerAssessment | null;
  trialRemaining: number;
  onUpgrade: () => void;
}) => {
  const [targetRole, setTargetRole] = useState("");
  const gapProgress = useAsyncProgress();
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<SkillsGapResult | null>(null);
  const [gapError, setGapError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!targetRole || !profile) return;
    setIsProcessing(true);
    setGapError(null);
    gapProgress.startProgress([
      "Connecting to Skills Database...",
      "Mapping your profile achievements...",
      "Comparing against target role criteria...",
      "Identifying missing skill benchmarks...",
      "Drafting training recommendations..."
    ], 6000);
    try {
      const res = await analyzeSkillsGap(profile.topSkills, targetRole);
      gapProgress.completeProgress();
      setResult(res);
      incrementPivotAIStat("pivotai_stat_skillsgap_runs", 1);
    } catch (err: any) {
      console.warn("Skills gap analysis failed:", err?.message || err);
      setGapError(err?.message || "Failed to analyze skills gap. Please try again.");
    } finally {
      setIsProcessing(false);
      gapProgress.resetProgress();
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-20">
      <div className="mb-8 sm:mb-12">
        <h2 className="text-3xl sm:text-4xl font-light tracking-tight mb-3 sm:mb-4 dark:text-white">Skills Gap Analyzer</h2>
        <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400">Map your current skills against your target role to find exactly what to learn next.</p>
      </div>

      {gapError && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/50 rounded-2xl flex items-center justify-between gap-3 text-xs sm:text-sm text-red-700 dark:text-red-300">
          <div className="flex items-center gap-2.5">
            <AlertCircle size={16} className="shrink-0" />
            <span>{gapError}</span>
          </div>
          <button
            type="button"
            onClick={() => setGapError(null)}
            aria-label="Dismiss error"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 shrink-0"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-8 sm:gap-12">
        <div className="space-y-6 sm:space-y-8">
          <div className="p-5 sm:p-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl sm:rounded-[40px] shadow-sm">
            <h3 className="text-xl font-medium mb-6 dark:text-white">Analysis Parameters</h3>
            {!profile ? (
              <div className="p-5 sm:p-6 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800 rounded-2xl text-amber-700 dark:text-amber-400 text-sm">
                Please complete a career assessment first to use your current skills for analysis.
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Target Role</label>
                  <input 
                    type="text" 
                    value={targetRole}
                    onChange={e => setTargetRole(e.target.value)}
                    placeholder="e.g. Senior AI Product Manager"
                    className="w-full p-3.5 sm:p-4 text-base sm:text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:border-black dark:focus:border-white dark:text-white"
                  />
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Your Current Skills</h4>
                  <div className="flex flex-wrap gap-2">
                    {profile.topSkills.map(s => (
                      <span key={s} className="px-2 py-1 bg-white dark:bg-gray-700 border border-gray-100 dark:border-gray-600 rounded text-xs sm:text-[10px] font-medium dark:text-gray-300">{s}</span>
                    ))}
                  </div>
                </div>
                <button 
                  onClick={handleAnalyze}
                  disabled={isProcessing || !targetRole}
                  className="w-full min-h-[44px] py-4 bg-black dark:bg-white text-white dark:text-black rounded-2xl font-bold hover:opacity-80 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isProcessing ? <Loader2 className="animate-spin" size={20} /> : <Search size={20} />}
                  Analyze Gaps
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6 sm:space-y-8">
          {isProcessing && (
            <ProgressOverlay 
              progress={gapProgress.progress} 
              status={gapProgress.status} 
              subtitle="Mapping your expertise against industry standards." 
            />
          )}

          {result && !isProcessing && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6 sm:space-y-8"
            >
              <div className="p-5 sm:p-8 bg-black dark:bg-white text-white dark:text-black rounded-3xl sm:rounded-[40px]">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-medium">Skill Match</h3>
                  <div className="text-3xl sm:text-4xl font-light">{result.matchPercentage}%</div>
                </div>
                <div className="w-full h-2 bg-white/20 dark:bg-black/20 rounded-full overflow-hidden mb-6">
                  <div 
                    className="h-full bg-white dark:bg-black transition-all duration-1000" 
                    style={{ width: `${result.matchPercentage}%` }} 
                  />
                </div>
                <p className="text-sm text-gray-300 dark:text-gray-700 leading-relaxed">
                  Your current profile covers {result.matchPercentage}% of the core requirements for this role.
                </p>
              </div>

              <div className="p-5 sm:p-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl sm:rounded-[40px] shadow-sm">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-4">Target Requirements Radar</h4>
                <RadarChart 
                  currentSkills={result.currentSkills || (profile ? profile.topSkills : [])} 
                  missingSkills={result.missingSkills} 
                />
              </div>

              <div className="p-5 sm:p-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl sm:rounded-[40px] shadow-sm">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-6">Gap Analysis & Roadmap</h4>
                <div className="space-y-8">
                  <div>
                    <h5 className="text-xs font-bold mb-4 dark:text-white flex items-center gap-2">
                      <AlertCircle size={14} className="text-amber-500" /> Missing Skills & Learning Paths
                    </h5>
                    <div className="space-y-4">
                      {result.missingSkills.map((gap, i) => (
                        <div key={i} className="p-4 border border-gray-100 dark:border-gray-800 rounded-2xl">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-bold dark:text-white">{gap.skill}</span>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                              gap.importance === "High" ? "bg-red-50 text-red-600" : 
                              gap.importance === "Medium" ? "bg-amber-50 text-amber-600" : "bg-blue-50 text-blue-600"
                            }`}>
                              {gap.importance} Priority
                            </span>
                          </div>
                          <div className="space-y-2">
                            <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Recommended Resources</p>
                            <div className="flex flex-wrap gap-2">
                              {gap.learningResources.map((res, j) => (
                                <a 
                                  key={j} 
                                  href={res.url} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                                >
                                  <ExternalLink size={10} /> {res.title}
                                </a>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h5 className="text-xs font-bold mb-3 dark:text-white flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-green-500" /> Transferable Skills
                    </h5>
                    <div className="flex flex-wrap gap-2">
                      {result.transferableSkills.map(s => (
                        <span key={s} className="px-2 py-1 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 text-[10px] rounded font-medium border border-green-100 dark:border-green-800">{s}</span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h5 className="text-xs font-bold mb-3 dark:text-white">Upskilling Roadmap</h5>
                    <div className="space-y-3">
                      {result.roadmap.map((step, i) => (
                        <div key={i} className="flex items-start gap-3">
                          <div className="w-5 h-5 rounded-full bg-black dark:bg-white text-white dark:text-black flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">{i + 1}</div>
                          <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">{step}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

const StripeAddOnSessionModal = ({
  isOpen,
  onClose,
  onPurchaseSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  onPurchaseSuccess: () => void;
}) => {
  const [step, setStep] = useState<"form" | "processing" | "success">("form");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  React.useEffect(() => {
    if (isOpen) {
      setStep("form");
      setCardNumber("");
      setCardExpiry("");
      setCardCvc("");
      setCardHolder("");
      setErrorMsg(null);
    }
  }, [isOpen]);

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, "");
    if (val.length > 16) val = val.substring(0, 16);
    const matched = val.match(/.{1,4}/g);
    setCardNumber(matched ? matched.join(" ") : val);
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, "");
    if (val.length > 4) val = val.substring(0, 4);
    if (val.length > 2) {
      setCardExpiry(`${val.substring(0, 2)}/${val.substring(2)}`);
    } else {
      setCardExpiry(val);
    }
  };

  const handleCvcChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, "");
    if (val.length > 3) val = val.substring(0, 3);
    setCardCvc(val);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardNumber || !cardExpiry || !cardCvc || !cardHolder) {
      setErrorMsg("Please fill out all payment details.");
      return;
    }
    setErrorMsg(null);
    setStep("processing");
    setTimeout(() => {
      setStep("success");
    }, 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-white dark:bg-gray-950 rounded-3xl sm:rounded-[32px] p-6 sm:p-8 border border-gray-100 dark:border-gray-805 shadow-2xl relative"
          >
            <button 
              onClick={onClose}
              aria-label="Close checkout"
              className="absolute top-4 right-4 sm:top-6 sm:right-6 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <X size={18} className="dark:text-white" />
            </button>

            {step === "form" && (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="flex items-center gap-3 pr-10">
                  <div className="w-10 h-10 bg-black dark:bg-white rounded-xl flex items-center justify-center text-white dark:text-black shrink-0">
                    <RefreshCcw size={20} />
                  </div>
                  <div>
                    <h3 className="text-xl font-medium dark:text-white">Mock Session Checkout</h3>
                    <p className="text-xs text-gray-400 dark:text-gray-500">Secure simulated Stripe payments</p>
                  </div>
                </div>

                <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-2xl flex items-center justify-between border border-gray-100 dark:border-gray-800">
                  <span className="text-xs dark:text-gray-300">1x Interview Session Add-on</span>
                  <span className="font-semibold text-sm dark:text-white">${AI_CONFIG.globalSettings.addOnSessionPrice}</span>
                </div>

                {errorMsg && (
                  <div className="p-4 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 rounded-2xl text-xs flex items-center gap-2">
                    <AlertCircle size={16} />
                    {errorMsg}
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-450 mb-2">Cardholder Name</label>
                    <input 
                      type="text"
                      required
                      value={cardHolder}
                      onChange={e => setCardHolder(e.target.value)}
                      placeholder="Jane Doe"
                      className="w-full px-4 py-3 border border-gray-150 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50 dark:text-white rounded-xl text-base sm:text-sm focus:border-black dark:focus:border-white focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-450 mb-2">Card Number</label>
                    <input 
                      type="text"
                      inputMode="numeric"
                      required
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      placeholder="0000 0000 0000 0000"
                      className="w-full px-4 py-3 border border-gray-150 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50 dark:text-white rounded-xl text-base sm:text-sm focus:border-black dark:focus:border-white focus:outline-none transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-455 mb-2">Expiry Date</label>
                      <input 
                        type="text"
                        inputMode="numeric"
                        required
                        value={cardExpiry}
                        onChange={handleExpiryChange}
                        placeholder="MM/YY"
                        className="w-full px-4 py-3 border border-gray-150 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50 dark:text-white rounded-xl text-base sm:text-sm focus:border-black dark:focus:border-white focus:outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-455 mb-2">CVC</label>
                      <input 
                        type="text"
                        inputMode="numeric"
                        required
                        value={cardCvc}
                        onChange={handleCvcChange}
                        placeholder="123"
                        className="w-full px-4 py-3 border border-gray-150 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50 dark:text-white rounded-xl text-base sm:text-sm focus:border-black dark:focus:border-white focus:outline-none transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100 dark:border-gray-800 mt-6">
                  <button
                    type="submit"
                    className="w-full min-h-[44px] py-4 bg-black dark:bg-white text-white dark:text-black rounded-2xl font-bold hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-sm"
                  >
                    <Lock size={16} /> Pay ${AI_CONFIG.globalSettings.addOnSessionPrice}
                  </button>
                  <div className="flex items-center justify-center gap-2 mt-4 text-[10px] text-gray-400 dark:text-gray-550 uppercase tracking-widest font-bold">
                    <CheckCircle2 size={12} className="text-green-500" /> secure sandbox transaction mode
                  </div>
                </div>
              </form>
            )}

            {step === "processing" && (
              <div className="flex flex-col items-center justify-center py-12 space-y-4">
                <Loader2 size={40} className="animate-spin text-gray-450 dark:text-white" />
                <p className="text-sm text-gray-500 dark:text-gray-450">Processing secure payment with Stripe...</p>
              </div>
            )}

            {step === "success" && (
              <div className="text-center py-8 space-y-6">
                <div className="w-16 h-16 bg-green-50 dark:bg-green-950/25 text-green-550 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 size={32} />
                </div>
                <div>
                  <h3 className="text-2xl font-light tracking-tight dark:text-white">Payment Successful</h3>
                  <p className="text-gray-550 dark:text-gray-450 text-sm mt-1">1 extra premium mock credit has been added to your quota allocation.</p>
                </div>
                <button
                  onClick={() => {
                    onPurchaseSuccess();
                    onClose();
                  }}
                  className="w-full min-h-[44px] py-4 bg-black dark:bg-white text-white dark:text-black font-semibold rounded-2xl hover:opacity-90 transition-opacity text-sm"
                >
                  Start Session Now
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const INTERVIEWER_PERSONAS: Record<string, {
  name: string;
  title: string;
  voice: "Kore" | "Puck" | "Fenrir" | "Zephyr";
  style: string;
  badge: string;
  voiceLabel: string;
  bio: string;
  focus: string[];
}> = {
  Behavioral: {
    name: "Jordan Ellis",
    title: "Senior People Partner",
    voice: "Kore",
    style: "Warm, empathetic, articulate and thoughtful executive talent partner",
    badge: "People & Culture",
    voiceLabel: "Browser Voice: Warm & Measured",
    bio: "Evaluates emotional intelligence, authentic leadership grit, stakeholder negotiation, and cross-functional conflict resolution.",
    focus: ["STAR Depth", "Culture Fit", "Ownership & Accountability"]
  },
  Technical: {
    name: "Priya Nair",
    title: "Staff Systems Engineer",
    voice: "Puck",
    style: "Sharp, analytical, concise and technical staff engineer",
    badge: "Systems & Architecture",
    voiceLabel: "Browser Voice: Crisp & Technical",
    bio: "Probes scalable architecture decisions, technical trade-offs, measurable latency/cost metrics, and incident post-mortems.",
    focus: ["Technical Rigor", "Metric Proof", "Architecture Trade-offs"]
  },
  "Case Study": {
    name: "Marcus Webb",
    title: "Principal Consultant",
    voice: "Zephyr",
    style: "Structured, insightful, executive strategy consultant",
    badge: "Strategy & ROI",
    voiceLabel: "Browser Voice: Executive & Strategic",
    bio: "Examines market sizing, margin expansion, product prioritization, and risk-adjusted implementation feasibility.",
    focus: ["Hypothesis-Led Structure", "Business Acumen", "Unit Economics"]
  },
  Mixed: {
    name: "Taylor Rhodes",
    title: "VP of Product & Operations",
    voice: "Fenrir",
    style: "Direct, pragmatic, outcome-focused executive hiring manager",
    badge: "Executive Leadership",
    voiceLabel: "Browser Voice: Dynamic & Direct",
    bio: "Challenges candidates with unpredictable scenarios, testing executive presence, strategic intuition, and team alignment.",
    focus: ["Executive Presence", "Strategic Instinct", "Delivery Track Record"]
  }
};

const InterviewCoach = ({
  subscriptionTier,
  trialRemaining,
  onUpgrade
}: {
  subscriptionTier: "free" | "pro" | "coach_plus";
  trialRemaining: number;
  onUpgrade: () => void;
}) => {
  const coachProgress = useAsyncProgress();
  const sendProgress = useAsyncProgress();
  const [role, setRole] = useState("");
  const [level, setLevel] = useState("Mid");
  const [industry, setIndustry] = useState("");
  const [type, setType] = useState<"Behavioral" | "Technical" | "Case Study" | "Mixed">("Behavioral");
  const [mode, setMode] = useState<"PRACTICE" | "REAL">("PRACTICE");
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [session, setSession] = useState<any>(null);
  const [answer, setAnswer] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [jobDescription, setJobDescription] = useState("");
  const [useVoiceMode, setUseVoiceMode] = useState(false);
  const [autoRead, setAutoRead] = useState(true);
  const [micNotice, setMicNotice] = useState<string | null>(null);
  const [coachError, setCoachError] = useState<string | null>(null);
  
  // Real-time Cap / Addon tracking state variables
  const [sessionsCount, setSessionsCount] = useState(() => Number(localStorage.getItem("pivotai_interview_sessions_count") || "0"));
  const [sessionsAddons, setSessionsAddons] = useState(() => Number(localStorage.getItem("pivotai_interview_sessions_addons") || "0"));
  const [isPayAddonOpen, setIsPayAddonOpen] = useState(false);

  React.useEffect(() => {
    const handleStatsUpdate = () => {
      setSessionsCount(Number(localStorage.getItem("pivotai_interview_sessions_count") || "0"));
      setSessionsAddons(Number(localStorage.getItem("pivotai_interview_sessions_addons") || "0"));
    };
    window.addEventListener("pivotai_stats_changed", handleStatsUpdate);
    return () => window.removeEventListener("pivotai_stats_changed", handleStatsUpdate);
  }, []);
  
  const recognitionRef = React.useRef<any>(null);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const currentPersona = INTERVIEWER_PERSONAS[type] || INTERVIEWER_PERSONAS["Behavioral"];

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  // Persona tone for browser speech: [rate, pitch]
  const PERSONA_SPEECH: Record<string, [number, number]> = {
    Kore: [0.95, 1.05],
    Puck: [1.05, 1.0],
    Zephyr: [0.95, 0.9],
    Fenrir: [1.08, 0.95],
  };

  const speakWithBrowser = (speechText: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis || !speechText) {
      setIsSpeaking(false);
      return;
    }
    stopAudio();
    const utterance = new SpeechSynthesisUtterance(speechText);
    const [rate, pitch] = PERSONA_SPEECH[currentPersona.voice] || [1, 1];
    utterance.rate = rate;
    utterance.pitch = pitch;
    const englishVoices = window.speechSynthesis.getVoices().filter(v => v.lang.startsWith("en"));
    const preferred = englishVoices.find(v => /natural|neural|premium|enhanced/i.test(v.name)) || englishVoices[0];
    if (preferred) utterance.voice = preferred;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const playAudio = async (base64Audio: string) => {
    try {
      stopAudio();
      const audioUrl = `data:audio/wav;base64,${base64Audio}`;
      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      audio.onended = () => {
        setIsSpeaking(false);
        audioRef.current = null;
      };
      audio.onerror = () => {
        setIsSpeaking(false);
      };
      setIsSpeaking(true);
      await audio.play();
    } catch (error) {
      console.error("Audio playback failed:", error);
      setIsSpeaking(false);
    }
  };

  const handleSpeak = async (text: string) => {
    if (isSpeaking) {
      stopAudio();
      return;
    }
    setIsSpeaking(true);
    try {
      const speech = await getSpeechFromText(text, currentPersona.voice, currentPersona.style);
      if (speech.audioData) {
        await playAudio(speech.audioData);
      } else {
        speakWithBrowser(speech.speechText);
      }
    } catch (error) {
      console.error("Speech generation failed:", error);
      setIsSpeaking(false);
    }
  };

  const getFillerCount = (text: string) => {
    if (!text) return 0;
    const fillers = ["um", "uh", "like", "basically", "literally", "you know", "sort of", "kind of", "honestly", "i mean", "to be honest"];
    const lower = text.toLowerCase();
    let count = 0;
    fillers.forEach(f => {
      const regex = new RegExp(`\\b${f}\\b`, "gi");
      const matches = lower.match(regex);
      if (matches) count += matches.length;
    });
    return count;
  };

  const getStarCheck = (text: string) => {
    const lower = text.toLowerCase();
    return {
      situation: /\b(when|situation|context|project|team|company|client|during|at the time|background)\b/i.test(lower),
      task: /\b(task|goal|objective|challenge|needed to|had to|responsible for|mission|mandate)\b/i.test(lower),
      action: /\b(i led|i built|i designed|i created|i analyzed|i initiated|i managed|implemented|developed|executed|spearheaded)\b/i.test(lower),
      result: /\b(result|outcome|increased|reduced|delivered|achieved|improved|saved|%|\$|metrics|grew|scaled)\b/i.test(lower),
    };
  };

  const handleToggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMicNotice("Speech recognition is not supported in your browser. Please type your response instead.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setMicNotice(null);
      setIsRecording(true);
    };
    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      setAnswer(prev => prev + finalTranscript);
    };

    recognition.onerror = (event: any) => {
      console.error("Recognition error:", event.error);
      if (event.error === 'not-allowed') {
        setMicNotice("Microphone access was denied. Please enable mic permissions or type your response.");
      }
      setIsRecording(false);
    };

    recognition.onend = () => setIsRecording(false);
    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleStartInterview = async () => {
    if (!role || !industry) return;

    setIsProcessing(true);
    setCoachError(null);
    coachProgress.startProgress([
      "Launching virtual interview sandbox...",
      "Reading custom job description context...",
      "Assigning expert interviewer persona...",
      "Preparing initial assessment prompt..."
    ], 5000);
    try {
      let jdIntel: JDIntelligence | undefined;
      if (jobDescription) {
        jdIntel = await extractJDIntelligence(jobDescription);
      }

      const newSession = await startInterviewChat(role, level, industry, type, mode, jdIntel);
      setSession(newSession);
      
      const response = await newSession.sendMessage({ message: "Start the interview." });
      coachProgress.completeProgress();
      const initialMessage: ChatMessage = {
        role: "model",
        text: response.text || "Hello! Let's begin the interview.",
        timestamp: new Date().toLocaleTimeString()
      };
      setMessages([initialMessage]);
      setIsSessionActive(true);
      if (autoRead) {
        handleSpeak(initialMessage.text);
      }
      
      // Successfully started mock interview, update session metrics or trial credits
      if (subscriptionTier !== "coach_plus") {
        incrementPivotAIStat("pivotai_trial_interview", 1);
      } else {
        incrementPivotAIStat("pivotai_interview_sessions_count", 1);
      }
    } catch (error: any) {
      console.warn("Failed to start interview:", error?.message || error);
      setCoachError(error?.message || "Failed to start mock interview session. Please try again.");
    } finally {
      setIsProcessing(false);
      coachProgress.resetProgress();
    }
  };

  const handleSendAnswer = async () => {
    if (!answer || !session) return;
    const submittedAnswer = answer;
    const userMsg: ChatMessage = {
      role: "user",
      text: submittedAnswer,
      timestamp: new Date().toLocaleTimeString()
    };
    setMessages(prev => [...prev, userMsg]);
    setAnswer("");
    setIsProcessing(true);
    setCoachError(null);
    sendProgress.startProgress([
      "Analyzing STAR structure...",
      "Evaluating communication clarity...",
      "Generating strategic feedback..."
    ], 4000);
    try {
      const response = await session.sendMessage({ message: submittedAnswer });
      sendProgress.completeProgress();
      const modelMsg: ChatMessage = {
        role: "model",
        text: response.text || "...",
        timestamp: new Date().toLocaleTimeString()
      };
      setMessages(prev => [...prev, modelMsg]);
      if (autoRead) {
        handleSpeak(modelMsg.text);
      }
    } catch (error: any) {
      console.warn("Failed to send answer:", error?.message || error);
      setCoachError(error?.message || "Failed to receive interviewer response. Please try again.");
    } finally {
      setIsProcessing(false);
      sendProgress.resetProgress();
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-20">
      <div className="mb-8 sm:mb-12">
        <h2 className="text-3xl sm:text-4xl font-light tracking-tight mb-3 sm:mb-4 dark:text-white">AI Interview Coach</h2>
        <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400">Experience a high-fidelity mock interview with real-time feedback and detailed performance reports.</p>
      </div>

      {coachError && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/50 rounded-2xl flex items-center justify-between gap-3 text-xs sm:text-sm text-red-700 dark:text-red-300">
          <div className="flex items-center gap-2.5">
            <AlertCircle size={16} className="shrink-0" />
            <span>{coachError}</span>
          </div>
          <button
            type="button"
            onClick={() => setCoachError(null)}
            aria-label="Dismiss error"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 shrink-0"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {micNotice && (
        <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 rounded-2xl flex items-center justify-between gap-3 text-xs text-amber-800 dark:text-amber-300">
          <div className="flex items-center gap-2.5">
            <AlertCircle size={16} className="shrink-0" />
            <span>{micNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setMicNotice(null)}
            aria-label="Dismiss notice"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900/40 shrink-0"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {!isSessionActive ? (
        coachProgress.progress > 0 ? (
          <ProgressOverlay
            progress={coachProgress.progress}
            status={coachProgress.status}
            subtitle={`Preparing your ${type.toLowerCase()} interview environment.`}
          />
        ) : (
          <>
          {/* Unlimited Access Notice */}
          <div className="p-4 bg-emerald-50/60 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300 rounded-2xl border border-emerald-100 dark:border-emerald-900/40 flex flex-wrap items-center justify-between gap-2 mb-6 sm:mb-8">
            <div className="flex items-center gap-2 text-xs font-medium">
              <CheckCircle2 size={16} className="text-emerald-650 shrink-0" />
              <span>AI Voice & Scenario Simulator Active • Unlimited Practice Sessions</span>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/40 px-2.5 py-0.5 rounded-full">
              Full Access
            </span>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 sm:gap-12">
            <div className="p-5 sm:p-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl sm:rounded-[40px] shadow-sm space-y-6">
            <h3 className="text-xl font-medium dark:text-white">Interview Configuration</h3>
            
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Target Role <span className="text-red-500">*</span></label>
                  <input 
                    type="text" 
                    value={role}
                    onChange={e => setRole(e.target.value)}
                    placeholder="e.g. Senior PM"
                    className="w-full p-3.5 sm:p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:border-black dark:focus:border-white dark:text-white text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Industry <span className="text-red-500">*</span></label>
                  <input 
                    type="text" 
                    list="industry-datalist"
                    value={industry}
                    onChange={e => setIndustry(e.target.value)}
                    placeholder="e.g. Financial Services, Technology"
                    className="w-full p-3.5 sm:p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:border-black dark:focus:border-white dark:text-white text-base sm:text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Experience Level <span className="text-red-500">*</span></label>
                  <select 
                    value={level}
                    onChange={e => setLevel(e.target.value)}
                    className="w-full p-3.5 sm:p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:border-black dark:focus:border-white dark:text-white text-base sm:text-sm appearance-none"
                  >
                    <option>Entry</option>
                    <option>Mid</option>
                    <option>Senior</option>
                    <option>Executive</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Interview Type <span className="text-red-500">*</span></label>
                  <select 
                    value={type}
                    onChange={e => setType(e.target.value as any)}
                    className="w-full p-3.5 sm:p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:border-black dark:focus:border-white dark:text-white text-base sm:text-sm appearance-none"
                  >
                    <option>Behavioral</option>
                    <option>Technical</option>
                    <option>Case Study</option>
                    <option>Mixed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Mode <span className="text-red-500">*</span></label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <button 
                    type="button"
                    onClick={() => setMode("PRACTICE")}
                    className={`flex-1 min-h-[44px] py-3 px-3 rounded-xl text-xs font-bold transition-all border ${mode === "PRACTICE" ? "bg-black text-white border-black dark:bg-white dark:text-black" : "bg-transparent text-gray-500 border-gray-200 dark:border-gray-800"}`}
                  >
                    Practice (Real-time Coaching)
                  </button>
                  <button 
                    type="button"
                    onClick={() => setMode("REAL")}
                    className={`flex-1 min-h-[44px] py-3 px-3 rounded-xl text-xs font-bold transition-all border ${mode === "REAL" ? "bg-black text-white border-black dark:bg-white dark:text-black" : "bg-transparent text-gray-500 border-gray-200 dark:border-gray-800"}`}
                  >
                    Real (Feedback at End)
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Voice Input Mode <span className="text-gray-400 font-normal">(Microphone Permission Required)</span></label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <button 
                    type="button"
                    onClick={() => {
                      setMicNotice(null);
                      setUseVoiceMode(false);
                    }}
                    className={`flex-1 min-h-[44px] py-3 px-3 rounded-xl text-xs font-bold transition-all border ${!useVoiceMode ? "bg-black text-white border-black dark:bg-white dark:text-black" : "bg-transparent text-gray-500 border-gray-200 dark:border-gray-800 hover:border-gray-300"}`}
                  >
                    Text-only Mode
                  </button>
                  <button 
                    type="button"
                    onClick={async () => {
                      setMicNotice(null);
                      setUseVoiceMode(true);
                      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
                        try {
                          await navigator.mediaDevices.getUserMedia({ audio: true });
                        } catch {
                          setMicNotice("Microphone access was denied. Enable browser mic permissions for voice input, or continue using text mode.");
                          setUseVoiceMode(false);
                        }
                      } else {
                        setMicNotice("Microphone APIs are not supported in your browser context. Text mode active.");
                        setUseVoiceMode(false);
                      }
                    }}
                    className={`flex-1 min-h-[44px] py-3 px-3 rounded-xl text-xs font-bold transition-all border ${useVoiceMode ? "bg-purple-600 text-white border-purple-600" : "bg-transparent text-gray-500 border-gray-200 dark:border-gray-800 hover:border-gray-300"}`}
                  >
                    🎙️ Voice Response Enabled
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Job Description <span className="text-gray-400 font-normal">(Optional)</span></label>
                <textarea 
                  rows={4}
                  value={jobDescription}
                  onChange={e => setJobDescription(e.target.value)}
                  placeholder="Paste the JD here for a highly tailored experience..."
                  className="w-full p-3.5 sm:p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:border-black dark:focus:border-white dark:text-white text-base sm:text-sm resize-none"
                />
              </div>

              <button 
                onClick={handleStartInterview}
                disabled={isProcessing || !role || !industry}
                className="w-full min-h-[44px] py-4 bg-black dark:bg-white text-white dark:text-black rounded-2xl font-bold hover:opacity-80 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isProcessing ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
                Start Interview Session
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-center space-y-6">
            <div className="p-5 sm:p-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl sm:rounded-[40px] shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                  {currentPersona.badge}
                </span>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono">
                  AI Persona
                </span>
              </div>

              <div>
                <h4 className="text-xl font-bold dark:text-white">{currentPersona.name}</h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">{currentPersona.title}</p>
              </div>

              <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                {currentPersona.bio}
              </p>

              <div className="p-4 bg-gray-50 dark:bg-gray-800/60 rounded-2xl border border-gray-150 dark:border-gray-750/70 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold dark:text-white flex items-center gap-1.5">
                    <Volume2 size={14} className="text-purple-600 dark:text-purple-400" />
                    Voice Persona
                  </span>
                  <span className="text-[10px] font-semibold text-purple-600 dark:text-purple-400">
                    {currentPersona.voiceLabel}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleSpeak(`Hello, I'm ${currentPersona.name}. I'll be conducting your ${type.toLowerCase()} interview today. Let's see how you approach high-impact challenges.`)}
                  className="w-full min-h-[44px] py-2 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-xl text-xs font-semibold border border-gray-200 dark:border-gray-700 flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
                >
                  <Volume2 size={13} />
                  {isSpeaking ? "Speaking Preview..." : "Test Persona Voice"}
                </button>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 block mb-2">Key Criteria Tested</label>
                <div className="flex flex-wrap gap-2">
                  {currentPersona.focus.map((f, i) => (
                    <span key={i} className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg text-xs font-medium">
                      ✓ {f}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
                <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Auto-read questions aloud</span>
                <button
                  type="button"
                  onClick={() => setAutoRead(!autoRead)}
                  aria-label="Toggle auto-read"
                  className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${autoRead ? "bg-black dark:bg-white" : "bg-gray-200 dark:bg-gray-700"}`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white dark:bg-black transition-transform absolute top-1 ${autoRead ? "right-1" : "left-1"}`} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-xs">
                <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-3">
                  <Mic size={16} className="text-purple-600 dark:text-purple-400" />
                </div>
                <h5 className="text-xs font-bold mb-1 dark:text-white">Live Voice Response</h5>
                <p className="text-[10px] text-gray-500">Continuous speech-to-text with silence & pacing tracking.</p>
              </div>
              <div className="p-4 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-xs">
                <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-3">
                  <ShieldAlert size={16} className="text-emerald-600 dark:text-emerald-400" />
                </div>
                <h5 className="text-xs font-bold mb-1 dark:text-white">Live STAR Signals</h5>
                <p className="text-[10px] text-gray-500">Real-time detection of Situation, Task, Action, and Result.</p>
              </div>
            </div>
          </div>
        </div>
          </>
        )
      ) : (
        <div className="grid lg:grid-cols-3 gap-6 lg:gap-8 h-[calc(100dvh-13rem)] min-h-[480px] lg:h-[700px]">
          <div className="lg:col-span-2 flex flex-col bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl sm:rounded-[40px] overflow-hidden shadow-sm h-full">
            <div className="p-4 sm:p-6 border-b border-gray-100 dark:border-gray-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-xs uppercase shrink-0">
                  {currentPersona.name.charAt(0)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm font-bold dark:text-white">
                      {currentPersona.name}
                    </h4>
                    <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                      {currentPersona.badge}
                    </span>
                  </div>
                  <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold flex items-center gap-1.5 mt-0.5 truncate">
                    <span>{currentPersona.title}</span>
                    <span className="hidden sm:inline">•</span>
                    <span className="hidden sm:inline text-purple-600 dark:text-purple-400 font-medium normal-case">{currentPersona.voiceLabel}</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {isSpeaking && (
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 rounded-full text-xs font-semibold text-purple-700 dark:text-purple-300 animate-pulse">
                    <span className="w-2 h-2 rounded-full bg-purple-600 animate-ping" />
                    <span className="text-[11px]">Speaking...</span>
                    <button 
                      onClick={stopAudio}
                      className="ml-1 text-[10px] uppercase font-bold text-red-600 hover:text-red-700 underline cursor-pointer"
                    >
                      Barge-In
                    </button>
                  </div>
                )}
                <button
                  onClick={() => setAutoRead(!autoRead)}
                  title="Toggle automatic speech playback of interviewer questions"
                  className={`min-h-[36px] px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider border transition-colors ${autoRead ? "bg-black text-white dark:bg-white dark:text-black border-transparent" : "bg-transparent text-gray-500 border-gray-200 dark:border-gray-800"}`}
                >
                  {autoRead ? "🔊 ON" : "🔇 OFF"}
                </button>
                <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest ${mode === "PRACTICE" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                  {mode}
                </span>
                <button 
                  onClick={() => {
                    stopAudio();
                    setIsSessionActive(false);
                  }}
                  aria-label="End interview session view"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
                >
                  <X size={18} className="text-gray-400" />
                </button>
              </div>
            </div>

            {/* Compact Question Progress bar for mobile */}
            <div className="lg:hidden px-4 py-2 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between gap-3 bg-gray-50/50 dark:bg-gray-800/30">
              <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400 shrink-0">
                Q{messages.filter(m => m.role === "model").length}
              </span>
              <div className="flex-1 bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-black dark:bg-white h-full transition-all duration-500"
                  style={{ width: `${Math.min(100, (messages.filter(m => m.role === "model").length / 10) * 100)}%` }}
                />
              </div>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-4 sm:space-y-6 scroll-smooth">
              {messages.map((msg, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`max-w-[90%] sm:max-w-[80%] p-4 sm:p-6 rounded-3xl ${
                    msg.role === "user" 
                      ? "bg-black text-white rounded-tr-none" 
                      : "bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-tl-none border border-gray-100 dark:border-gray-700"
                  }`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold uppercase tracking-widest opacity-50">
                        {msg.role === "user" ? "You" : currentPersona.name}
                      </span>
                      {msg.role === "model" && (
                        <button 
                          onClick={() => handleSpeak(msg.text)}
                          title="Play / Replay voice"
                          className="min-w-[32px] min-h-[32px] flex items-center justify-center hover:text-blue-500 transition-colors cursor-pointer"
                        >
                          <Volume2 size={14} />
                        </button>
                      )}
                    </div>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    <p className="text-[8px] mt-2 opacity-30 text-right">{msg.timestamp}</p>
                  </div>
                </motion.div>
              ))}
              {isProcessing && (
                <div className="flex justify-start">
                  <div className="bg-gray-50 dark:bg-gray-800 p-5 rounded-3xl rounded-tl-none border border-gray-100 dark:border-gray-700/60 shadow-sm flex flex-col gap-2.5 max-w-xs sm:max-w-sm">
                    <div className="flex items-center gap-2.5">
                      <Loader2 size={14} className="animate-spin text-purple-600 dark:text-purple-400 shrink-0" />
                      <span className="text-xs font-bold font-mono text-purple-600 dark:text-purple-400 shrink-0">{sendProgress.progress}%</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400 font-medium truncate">{sendProgress.status}</span>
                    </div>
                    <div className="w-full h-1 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                      <motion.div 
                        className="h-full bg-purple-600 dark:bg-purple-400" 
                        animate={{ width: `${sendProgress.progress}%` }} 
                        transition={{ type: "tween", ease: "easeInOut", duration: 0.2 }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 sm:p-6 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50">
              {/* Live Answer Analysis Bar */}
              {answer.length > 0 && (
                <div className="mb-3 px-3 py-2 bg-white dark:bg-gray-800/90 rounded-xl border border-gray-150 dark:border-gray-750 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">STAR Signals:</span>
                    {(() => {
                      const star = getStarCheck(answer);
                      return (
                        <div className="flex items-center gap-1">
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${star.situation ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300" : "bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-600"}`}>S</span>
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${star.task ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300" : "bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-600"}`}>T</span>
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${star.action ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300" : "bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-600"}`}>A</span>
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${star.result ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300" : "bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-600"}`}>R</span>
                        </div>
                      );
                    })()}
                  </div>
                  <div className="flex items-center gap-3 text-[10px] text-gray-500 dark:text-gray-400 font-mono">
                    <span>
                      {answer.trim().split(/\s+/).length} words
                    </span>
                    <span>•</span>
                    <span className={getFillerCount(answer) > 0 ? "text-amber-600 dark:text-amber-400 font-semibold" : "text-emerald-600 dark:text-emerald-400"}>
                      {getFillerCount(answer)} filler words
                    </span>
                  </div>
                </div>
              )}

              <div className="relative">
                <textarea 
                  rows={3}
                  value={answer}
                  onChange={e => setAnswer(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendAnswer();
                    }
                  }}
                  placeholder={useVoiceMode ? "Speak into your mic or type your response..." : "Type your response..."}
                  className="w-full p-3.5 sm:p-4 pr-24 sm:pr-32 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:border-black dark:focus:border-white dark:text-white text-base sm:text-sm resize-none shadow-sm"
                />
                <div className="absolute right-2.5 bottom-2.5 sm:right-3 sm:bottom-3 flex items-center gap-1.5 sm:gap-2">
                  {useVoiceMode && (
                    <button 
                      onClick={handleToggleRecording}
                      title={isRecording ? "Stop recording" : "Start speaking"}
                      aria-label={isRecording ? "Stop recording" : "Start speaking"}
                      className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl transition-all cursor-pointer ${isRecording ? "bg-red-500 text-white animate-pulse" : "bg-gray-100 dark:bg-gray-700 text-gray-500 hover:bg-gray-200"}`}
                    >
                      {isRecording ? <Square size={18} /> : <Mic size={18} />}
                    </button>
                  )}
                  <button 
                    onClick={handleSendAnswer}
                    disabled={!answer || isProcessing}
                    aria-label="Send interview answer"
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center bg-black dark:bg-white text-white dark:text-black rounded-xl hover:opacity-80 transition-all disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
              <p className="text-[10px] text-gray-400 mt-2 text-center">
                Type <span className="font-bold">"end interview"</span> to finish and see your final report.
              </p>
            </div>
          </div>

          <div className="hidden lg:flex flex-col space-y-6">
            <div className="p-6 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-[40px] shadow-sm">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-4">Interview Progress</h4>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs dark:text-white">Questions Asked</span>
                  <span className="text-xs font-bold dark:text-white">{messages.filter(m => m.role === "model").length}</span>
                </div>
                <div className="w-full bg-gray-100 dark:bg-gray-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-black dark:bg-white h-full transition-all duration-500" style={{ width: `${Math.min(100, (messages.filter(m => m.role === "model").length / 10) * 100)}%` }} />
                </div>
              </div>
            </div>

            {/* AI Persona Dossier Card */}
            <div className="p-6 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-[40px] shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-purple-600 dark:text-purple-400" />
                <h4 className="text-xs font-bold uppercase tracking-widest dark:text-white">Interviewer Persona</h4>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                {currentPersona.bio}
              </p>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 block mb-2">Primary Evaluation Focus</span>
                <div className="flex flex-wrap gap-1.5">
                  {currentPersona.focus.map((f, i) => (
                    <span key={i} className="px-2.5 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg text-[10px] font-semibold">
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 bg-black dark:bg-white text-white dark:text-black rounded-[40px] flex-1">
              <div className="flex items-center gap-2 mb-4">
                <ShieldAlert size={16} />
                <h4 className="text-xs font-bold uppercase tracking-widest">Live Tips</h4>
              </div>
              <div className="space-y-3">
                <div className="p-3.5 bg-white/10 dark:bg-black/10 rounded-2xl">
                  <p className="text-[10px] font-bold mb-1">STAR Method Checklist</p>
                  <p className="text-[10px] opacity-70 leading-relaxed">Ensure you cover Situation, Task, Action, and quantified Result.</p>
                </div>
                <div className="p-3.5 bg-white/10 dark:bg-black/10 rounded-2xl">
                  <p className="text-[10px] font-bold mb-1">Live Filler Tracker</p>
                  <p className="text-[10px] opacity-70 leading-relaxed">Take a breath instead of saying "um", "like", or "basically".</p>
                </div>
                <div className="p-3.5 bg-white/10 dark:bg-black/10 rounded-2xl">
                  <p className="text-[10px] font-bold mb-1">Interruption & Barge-In</p>
                  <p className="text-[10px] opacity-70 leading-relaxed">Press 'Barge-In' at any moment to pause the interviewer audio and speak.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stripe Add-on Purchase Modal */}
      <StripeAddOnSessionModal
        isOpen={isPayAddonOpen}
        onClose={() => setIsPayAddonOpen(false)}
        onPurchaseSuccess={() => {
          // Increment purchase sessions count
          const currentAddons = Number(localStorage.getItem("pivotai_interview_sessions_addons") || "0");
          localStorage.setItem("pivotai_interview_sessions_addons", String(currentAddons + 1));
          window.dispatchEvent(new Event("pivotai_stats_changed"));
        }}
      />
    </div>
  );
};

const ResumeBuilder = ({ 
  profile,
  trialRemaining,
  onUpgrade
}: { 
  profile: CareerAssessment | null;
  trialRemaining: number;
  onUpgrade: () => void;
}) => {
  const [activeTab, setActiveTab] = useState<"inputs" | "output">("inputs");
  const uploadProgress = useAsyncProgress();
  const tailorProgress = useAsyncProgress();
  const [targetRole, setTargetRole] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [resumeFileName, setResumeFileName] = useState("");
  const [showExtractedPreview, setShowExtractedPreview] = useState(false);
  const [jobDescription, setJobDescription] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("mid");
  const [industry, setIndustry] = useState("");
  const [isCareerChanger, setIsCareerChanger] = useState(false);
  const [careerChangeDetails, setCareerChangeDetails] = useState("");
  const [employmentGaps, setEmploymentGaps] = useState("");
  const [optionalAchievements, setOptionalAchievements] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isParsingResume, setIsParsingResume] = useState(false);
  const [futureDateWarning, setFutureDateWarning] = useState<string | null>(null);
  const [optimizationResult, setOptimizationResult] = useState<ATSOptimizationResult | null>(null);
  const [generatedResume, setGeneratedResume] = useState<ResumeContent | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [actionNotice, setActionNotice] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [copiedId, setCopiedId] = useState<"optimized" | "generated" | null>(null);

  const optimizedResumeRef = React.useRef<HTMLDivElement>(null);
  const generatedResumeRef = React.useRef<HTMLDivElement>(null);

  const handleCopyText = async (text: string, id: "optimized" | "generated") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setActionNotice({ type: "success", text: "Resume copied to clipboard!" });
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2500);
    } catch {
      setActionNotice({ type: "error", text: "Could not copy automatically. Please select and copy the text manually." });
    }
  };

  const downloadPDF = async (targetRef: React.RefObject<HTMLDivElement | null> = optimizedResumeRef) => {
    if (!targetRef.current) return;
    setIsDownloading(true);
    setActionNotice(null);
    try {
      const element = targetRef.current;
      const dataUrl = await toPng(element, {
        quality: 1.0,
        pixelRatio: 2,
        backgroundColor: '#ffffff',
      });
      
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [element.offsetWidth * 2, element.offsetHeight * 2]
      });
      
      pdf.addImage(dataUrl, 'PNG', 0, 0, element.offsetWidth * 2, element.offsetHeight * 2);
      const cleanName = resumeFileName.replace(/\.[^.]+$/, "") || "tailored-resume";
      pdf.save(`${cleanName}-tailored.pdf`);
    } catch (error) {
      console.error("PDF generation failed:", error);
      setActionNotice({ type: "error", text: "Failed to generate PDF. Please try copying the text instead." });
    } finally {
      setIsDownloading(false);
    }
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setResumeFileName(file.name);
    setResumeText("");
    setShowExtractedPreview(false);
    setIsParsingResume(true);
    setFutureDateWarning(null);
    setActionNotice(null);
    uploadProgress.startProgress([
      "Reading full document across all pages...",
      "Extracting clean text & section layout...",
      "Verifying readability and dates..."
    ], 5000);
    try {
      const text = await extractResumeText(file);
      if (!text || text.trim().length < 30 || isRawBinaryOrPdf(text)) {
        throw new Error("Could not extract clean text from that file. Please upload a readable PDF, DOCX, TXT, or clear resume photo.");
      }
      setResumeText(text);
      uploadProgress.completeProgress();
      const datesWarning = checkFutureDatedExperience(text);
      if (datesWarning) {
        setFutureDateWarning(datesWarning);
      }
      setActionNotice({
        type: "success",
        text: `Read "${file.name}" (${text.length.toLocaleString()} characters) cleanly.`
      });
    } catch (error: any) {
      console.warn("Resume parsing failed:", error?.message || error);
      setResumeFileName("");
      setResumeText("");
      setActionNotice({
        type: "error",
        text: error?.message || "Failed to read resume file. Please upload a readable PDF, DOCX, TXT, or image."
      });
    } finally {
      setIsParsingResume(false);
      uploadProgress.resetProgress();
      e.target.value = "";
    }
  };

  const handleAction = async () => {
    const cleanRole = targetRole.trim();
    const cleanJD = jobDescription.trim();
    if (!cleanRole && !cleanJD) return;
    if (isParsingResume) return;
    if (resumeText && isRawBinaryOrPdf(resumeText)) {
      setActionNotice({
        type: "error",
        text: "The uploaded resume text looks corrupted or unreadable. Please clear and re-upload your resume."
      });
      return;
    }

    const effectiveRole = cleanRole || cleanJD.split('\n')[0].trim().slice(0, 80);
    const effectiveJD = cleanJD || `Target Role: ${effectiveRole}${industry.trim() ? ` in ${industry.trim()}` : ""}`;

    setActionNotice(null);
    setIsProcessing(true);
    setOptimizationResult(null);
    setGeneratedResume(null);
    tailorProgress.startProgress([
      "Reading entire resume line by line...",
      "Mapping job requirements and Tier 1 keywords...",
      "Auditing gaps, alignment, and career trajectory...",
      "Rewriting bullets via Action-Method-Result...",
      "Assembling complete ATS-ready Phase 3 rewrite..."
    ], 14000);

    let hasRun = false;
    try {
      if (resumeText) {
        const result = await optimizeResumeForATS(
          resumeText,
          effectiveRole,
          effectiveJD,
          experienceLevel,
          industry,
          isCareerChanger,
          careerChangeDetails,
          employmentGaps,
          optionalAchievements
        );
        setOptimizationResult(result);
        hasRun = true;
      }

      if (profile) {
        const result = await generateResumeContent(
          profile,
          effectiveRole,
          cleanJD || undefined,
          resumeText || undefined
        );
        setGeneratedResume(result);
        hasRun = true;
      }

      if (hasRun) {
        tailorProgress.completeProgress();
        setActiveTab("output");
      } else {
        setActionNotice({
          type: "error",
          text: "Please upload your resume or complete the career assessment before tailoring."
        });
      }
    } catch (error: any) {
      console.warn("Resume tailoring failed:", error?.message || error);
      setActionNotice({
        type: "error",
        text: error?.message || "Failed to tailor your resume with AI. Please try again."
      });
    } finally {
      setIsProcessing(false);
      tailorProgress.resetProgress();
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-20">
      {futureDateWarning && (
        <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-2xl flex items-start gap-3 text-amber-800 dark:text-amber-300 text-sm">
          <AlertTriangle size={18} className="shrink-0 mt-0.5 text-amber-500" />
          <div className="flex-1">
            <span className="font-semibold block mb-0.5">Resume Formatting Warning</span>
            <p>{futureDateWarning}</p>
          </div>
          <button onClick={() => setFutureDateWarning(null)} aria-label="Dismiss warning" className="min-w-[36px] min-h-[36px] flex items-center justify-center text-amber-800 dark:text-amber-300 hover:opacity-80">
            <X size={16} />
          </button>
        </div>
      )}
      {actionNotice && (
        <div className={`mb-6 p-4 rounded-2xl border flex items-center justify-between gap-3 text-xs ${
          actionNotice.type === "success"
            ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/50 text-emerald-800 dark:text-emerald-300"
            : "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800/50 text-red-700 dark:text-red-300"
        }`}>
          <div className="flex items-center gap-2.5">
            {actionNotice.type === "success" ? <CheckCircle2 size={16} className="shrink-0" /> : <AlertCircle size={16} className="shrink-0" />}
            <span>{actionNotice.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            aria-label="Dismiss notice"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-black/5 dark:hover:bg-white/5 shrink-0"
          >
            <X size={14} />
          </button>
        </div>
      )}
      <div className="mb-6 sm:mb-8">
        <h2 className="text-3xl sm:text-4xl font-light tracking-tight mb-3 sm:mb-4 dark:text-white">Resume AI Workspace</h2>
        <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400">Tailor your existing resume or build a new one from your career profile.</p>
      </div>

      {/* Modern Sub-navigation bar switcher */}
      <div className="flex justify-between items-center mb-8 sm:mb-10 border-b border-gray-150 dark:border-gray-800 pb-4">
        <div className="flex gap-2 p-1.5 bg-gray-50 dark:bg-gray-800/80 rounded-2xl border border-gray-100 dark:border-gray-700/60 max-w-md w-full">
          <button
            onClick={() => setActiveTab("inputs")}
            className={`flex-1 min-h-[44px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "inputs"
                ? "bg-white dark:bg-gray-900 text-black dark:text-white shadow-sm border border-gray-100 dark:border-gray-800/10"
                : "text-gray-500 hover:text-black dark:hover:text-white"
            }`}
          >
            Configure & Tailor
          </button>
          <button
            onClick={() => setActiveTab("output")}
            className={`flex-1 min-h-[44px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer relative ${
              activeTab === "output"
                ? "bg-white dark:bg-gray-900 text-black dark:text-white shadow-sm border border-gray-100 dark:border-gray-800/10"
                : "text-gray-500 hover:text-black dark:hover:text-white"
            }`}
          >
            Optimized Workspace
            {(optimizationResult || generatedResume) && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-500 border-2 border-white dark:border-gray-905 rounded-full animate-pulse" />
            )}
          </button>
        </div>
      </div>

      {/* Main Tabbed Grid Layout */}
      <div className="w-full">
        {activeTab === "inputs" ? (
          <div className="max-w-3xl mx-auto space-y-6 sm:space-y-8 animate-fade-in">
            <div className="p-5 sm:p-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl sm:rounded-[40px] shadow-sm space-y-6">
            <h3 className="text-xl font-medium dark:text-white">Inputs</h3>
            
            <div className="p-5 sm:p-8 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-3xl text-center hover:border-black dark:hover:border-white transition-all group relative">
              <input 
                type="file" 
                accept=".pdf,.docx,.txt,image/*"
                onChange={handleResumeUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                disabled={isParsingResume || isProcessing}
              />
              <div className="relative z-0">
                {isParsingResume ? (
                  <div className="flex flex-col items-center">
                    <Loader2 size={32} className="text-black dark:text-white animate-spin mb-3" />
                    <p className="text-sm font-medium dark:text-white">{uploadProgress.status || "Reading Resume Across All Pages..."}</p>
                  </div>
                ) : (
                  <>
                    <div className="w-12 h-12 bg-gray-50 dark:bg-gray-800 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:bg-black group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-black transition-colors">
                      <Upload size={24} />
                    </div>
                    <h4 className="text-sm font-medium mb-1 dark:text-white break-all">
                      {resumeFileName || "Upload Current Resume (Optional)"}
                    </h4>
                    <p className="text-gray-400 text-xs">PDF, DOCX, TXT, or clear resume photo</p>
                  </>
                )}
              </div>
            </div>

            {resumeText && !isParsingResume && (
              <div className="p-4 bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/50 rounded-2xl space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-300 font-medium">
                    <CheckCircle2 size={15} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>
                      Extracted {resumeText.length.toLocaleString()} chars ({resumeText.split(/\r?\n/).filter(Boolean).length} lines)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowExtractedPreview(prev => !prev)}
                      className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white dark:bg-gray-800 border border-emerald-200 dark:border-emerald-800 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100/60 dark:hover:bg-emerald-900/40"
                    >
                      {showExtractedPreview ? "Hide Extracted Text" : "Preview Extracted Text"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setResumeText("");
                        setResumeFileName("");
                        setShowExtractedPreview(false);
                        setActionNotice(null);
                      }}
                      className="min-h-[36px] px-3 py-1.5 rounded-xl text-[11px] font-semibold text-gray-600 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/10"
                    >
                      Clear
                    </button>
                  </div>
                </div>
                {showExtractedPreview && (
                  <pre className="p-3 bg-white dark:bg-gray-900 border border-emerald-100 dark:border-emerald-900/40 rounded-xl text-[11px] text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-words max-h-56 overflow-y-auto font-mono leading-relaxed">
                    {resumeText}
                  </pre>
                )}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Target Role <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={e => setTargetRole(e.target.value)}
                  placeholder="e.g. Senior AI Operations Lead, Technical Program Manager..."
                  className="w-full p-3.5 sm:p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:border-black dark:focus:border-white dark:text-white text-base sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Target Job Description <span className="text-gray-400 font-normal">(Paste full posting for deep ATS keyword matching)</span>
                </label>
                <textarea 
                  rows={5}
                  value={jobDescription}
                  onChange={e => setJobDescription(e.target.value)}
                  placeholder="Paste the full job description here..."
                  className="w-full p-3.5 sm:p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:border-black dark:focus:border-white dark:text-white resize-y text-base sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Experience Level <span className="text-red-500">*</span></label>
                  <select 
                    value={experienceLevel}
                    onChange={e => setExperienceLevel(e.target.value)}
                    className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:border-black dark:focus:border-white dark:text-white text-base sm:text-sm"
                  >
                    <option value="entry">Entry Level</option>
                    <option value="mid">Mid Level</option>
                    <option value="senior">Senior Level</option>
                    <option value="executive">Executive</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Industry <span className="text-red-500">*</span></label>
                  <input 
                    type="text"
                    list="industry-datalist"
                    value={industry}
                    onChange={e => setIndustry(e.target.value)}
                    placeholder="e.g. Technology, Healthcare..."
                    className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:border-black dark:focus:border-white dark:text-white text-base sm:text-sm"
                  />
                </div>
              </div>

              <div className="space-y-4 mb-4">
                <label className="flex items-center gap-3 min-h-[44px] cursor-pointer">
                  <input 
                    type="checkbox"
                    id="careerChanger"
                    checked={isCareerChanger}
                    onChange={e => setIsCareerChanger(e.target.checked)}
                    className="w-5 h-5 rounded border-gray-300 text-black focus:ring-black shrink-0"
                  />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">I am changing careers or industries</span>
                </label>
                
                {isCareerChanger && (
                  <input 
                    type="text"
                    value={careerChangeDetails}
                    onChange={e => setCareerChangeDetails(e.target.value)}
                    placeholder="From [Old Field] to [New Field]..."
                    className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:border-black dark:focus:border-white dark:text-white text-base sm:text-sm"
                  />
                )}

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Employment Gaps <span className="text-gray-400 font-normal">(Optional)</span></label>
                  <input 
                    type="text"
                    value={employmentGaps}
                    onChange={e => setEmploymentGaps(e.target.value)}
                    placeholder="e.g. Layoff (3mo), Parental Leave (6mo)..."
                    className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:border-black dark:focus:border-white dark:text-white text-base sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Specific Achievements <span className="text-gray-400 font-normal">(Optional)</span></label>
                <textarea 
                  rows={3}
                  value={optionalAchievements}
                  onChange={e => setOptionalAchievements(e.target.value)}
                  placeholder="Any specific results you want to highlight..."
                  className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:border-black dark:focus:border-white dark:text-white resize-none text-base sm:text-sm"
                />
              </div>
            </div>

            <button 
              onClick={handleAction}
              disabled={isProcessing || isParsingResume || (!resumeText && !profile) || (!jobDescription.trim() && !targetRole.trim())}
              className="w-full min-h-[44px] py-4 bg-black dark:bg-white text-white dark:text-black rounded-2xl font-bold hover:opacity-80 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isProcessing ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
              {isParsingResume ? "Reading Resume..." : isProcessing ? "Analyzing & Rewriting Resume..." : "Tailor My Resume"}
            </button>
            {!profile && !resumeText && (
              <div className="p-5 sm:p-6 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800 rounded-2xl text-amber-700 dark:text-amber-400 text-sm mt-6">
                <p className="font-bold mb-1">Getting Started</p>
                Either upload your current resume or complete the career assessment to generate content from scratch.
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="w-full animate-fade-in pb-12">
          {isProcessing && (
            <div className="p-6 sm:p-12 bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 rounded-3xl sm:rounded-[40px] shadow-sm flex flex-col items-center justify-center text-center max-w-2xl mx-auto my-8 sm:my-12 animate-fade-in font-sans">
              <svg className="w-24 h-24 transform -rotate-90 mb-6">
                <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="6" className="text-gray-100 dark:text-gray-800" fill="transparent" />
                <circle 
                  cx="48" 
                  cy="48" 
                  r="40" 
                  stroke="currentColor" 
                  strokeWidth="6" 
                  className="text-black dark:text-white transition-all duration-300" 
                  fill="transparent" 
                  strokeDasharray={2 * Math.PI * 40} 
                  strokeDashoffset={2 * Math.PI * 40 * (1 - tailorProgress.progress / 100)}
                  strokeLinecap="round" 
                />
              </svg>
              <h4 className="text-2xl font-light font-mono dark:text-white mb-2">{tailorProgress.progress}%</h4>
              <p className="text-sm font-medium dark:text-white mb-2">{tailorProgress.status}</p>
              <p className="text-xs text-gray-450 dark:text-gray-400 max-w-md leading-relaxed">
                Jordan Ellis is re-architecting your resume's vocabulary and restructuring bullets to exceed target ATS benchmarks.
              </p>
            </div>
          )}

          {!isProcessing && optimizationResult && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6 sm:space-y-8"
            >
              {/* Header Score */}
              <div className="p-5 sm:p-8 bg-black dark:bg-white text-white dark:text-black rounded-3xl sm:rounded-[40px]">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-medium">ATS Match Score</h3>
                  <div className="text-3xl sm:text-4xl font-light">{optimizationResult.audit.atsScore}%</div>
                </div>
                <div className="w-full h-2 bg-white/20 dark:bg-black/20 rounded-full overflow-hidden mb-6">
                  <div 
                    className="h-full bg-white dark:bg-black transition-all duration-1000" 
                    style={{ width: `${optimizationResult.audit.atsScore}%` }} 
                  />
                </div>
                <div className="flex items-center gap-3 mb-4">
                  <span className="px-3 py-1 bg-white/10 dark:bg-black/10 rounded-full text-[10px] font-bold uppercase tracking-widest">
                    {optimizationResult.audit.situationType}
                  </span>
                </div>
                <p className="text-sm text-gray-300 dark:text-gray-700 leading-relaxed">
                  {optimizationResult.audit.biggestImprovement}
                </p>
              </div>

              {/* Phase 1: Audit */}
              <div className="p-5 sm:p-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl sm:rounded-[40px] shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 bg-red-50 dark:bg-red-900/20 rounded-lg flex items-center justify-center text-red-600">
                    <ShieldAlert size={18} />
                  </div>
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Phase 1: Resume Audit</h4>
                </div>
                
                <div className="space-y-8">
                  {optimizationResult.audit.formattingIssuesDetected.length > 0 && (
                    <div>
                      <h5 className="text-xs font-bold mb-3 dark:text-white flex items-center gap-2">
                        <AlertCircle size={14} className="text-red-500" /> Formatting Issues
                      </h5>
                      <ul className="space-y-2">
                        {optimizationResult.audit.formattingIssuesDetected.map((issue, i) => (
                          <li key={i} className="text-xs text-gray-600 dark:text-gray-400 flex items-start gap-2">
                            <span className="mt-1.5 w-1 h-1 rounded-full bg-red-400 shrink-0" />
                            {issue}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div>
                    <h5 className="text-xs font-bold mb-3 dark:text-white flex items-center gap-2">
                      <AlertCircle size={14} className="text-amber-500" /> Content Gaps
                    </h5>
                    <ul className="space-y-2">
                      {optimizationResult.audit.contentGaps.map((point, i) => (
                        <li key={i} className="text-xs text-gray-600 dark:text-gray-400 flex items-start gap-2">
                          <span className="mt-1.5 w-1 h-1 rounded-full bg-amber-400 shrink-0" />
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h5 className="text-xs font-bold mb-3 dark:text-white flex items-center gap-2">
                      <Lock size={14} className="text-gray-400" /> Keyword Analysis
                    </h5>
                    <div className="space-y-4">
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 mb-2">Tier 1 Missing (Critical)</p>
                        <div className="flex flex-wrap gap-2">
                          {optimizationResult.audit.keywordAnalysis.tier1Missing.map(k => (
                            <span key={k} className="px-2 py-1 bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 text-[10px] rounded font-medium border border-red-100 dark:border-red-900/30">{k}</span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 mb-2">Tier 2 Missing</p>
                        <div className="flex flex-wrap gap-2">
                          {optimizationResult.audit.keywordAnalysis.tier2Missing.map(k => (
                            <span key={k} className="px-2 py-1 bg-amber-50 dark:bg-amber-900/10 text-amber-600 dark:text-amber-400 text-[10px] rounded font-medium border border-amber-100 dark:border-amber-900/30">{k}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {optimizationResult.audit.vocabularyOverclaimAudit && optimizationResult.audit.vocabularyOverclaimAudit.length > 0 && (
                    <div>
                      <h5 className="text-xs font-bold mb-3 dark:text-white flex items-center gap-2">
                        <AlertTriangle size={14} className="text-red-500" /> Vocabulary Overclaim Audit
                      </h5>
                      <div className="space-y-3">
                        {optimizationResult.audit.vocabularyOverclaimAudit.map((item, i) => (
                          <div key={i} className="p-3 bg-red-50 dark:bg-red-900/10 rounded-xl border border-red-100 dark:border-red-900/30">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-bold text-red-700 dark:text-red-400">{item.term}</span>
                              <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-widest ${
                                item.verdict === 'JUSTIFIED' ? 'bg-green-100 text-green-700' :
                                item.verdict === 'OVERCLAIM' ? 'bg-red-100 text-red-700' :
                                'bg-amber-100 text-amber-700'
                              }`}>
                                {item.verdict}
                              </span>
                            </div>
                            <p className="text-[10px] text-gray-500 dark:text-gray-400 mb-1"><span className="font-bold uppercase">Found in:</span> {item.foundIn}</p>
                            <p className="text-[10px] text-gray-600 dark:text-gray-300 mb-2">{item.reason}</p>
                            <div className="p-2 bg-white dark:bg-gray-800 rounded-lg text-[10px] text-red-600 dark:text-red-400 font-medium">
                              <span className="font-bold uppercase">Action:</span> {item.recommendedAction}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {optimizationResult.audit.contradictionCheck.length > 0 && (
                    <div>
                      <h5 className="text-xs font-bold mb-3 dark:text-white">Contradiction Check</h5>
                      <ul className="space-y-2">
                        {optimizationResult.audit.contradictionCheck.map((item, i) => (
                          <li key={i} className="text-xs text-gray-600 dark:text-gray-400 flex items-start gap-2">
                            <span className="mt-1.5 w-1 h-1 rounded-full bg-red-400 shrink-0" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {optimizationResult.audit.careerChanger && (
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/10 rounded-2xl border border-blue-100 dark:border-blue-900/30">
                      <h5 className="text-xs font-bold mb-3 text-blue-700 dark:text-blue-400">Career Changer Logic Applied</h5>
                      <div className="space-y-4">
                        <div>
                          <p className="text-[10px] font-bold text-blue-600/60 uppercase mb-2">Transferable Skill Map</p>
                          <div className="space-y-2">
                            {optimizationResult.audit.careerChanger.transferableSkillMap.map((map, i) => (
                              <div key={i} className="text-[10px] text-blue-800 dark:text-blue-300">
                                <span className="font-bold">Criterion:</span> {map.criterion} <br/>
                                <span className="font-bold">Parallel:</span> {map.parallel}
                              </div>
                            ))}
                          </div>
                        </div>
                        <p className="text-[10px] text-blue-800 dark:text-blue-300"><span className="font-bold uppercase">Format:</span> {optimizationResult.audit.careerChanger.recommendedFormat}</p>
                      </div>
                    </div>
                  )}

                  {optimizationResult.audit.overqualified && (
                    <div className="p-4 bg-purple-50 dark:bg-purple-900/10 rounded-2xl border border-purple-100 dark:border-purple-900/30">
                      <h5 className="text-xs font-bold mb-3 text-purple-700 dark:text-purple-400">Overqualification Logic Applied</h5>
                      <p className="text-[10px] text-purple-800 dark:text-purple-300 mb-2"><span className="font-bold uppercase">Strategy:</span> {optimizationResult.audit.overqualified.strategy}</p>
                      <div className="flex flex-wrap gap-2">
                        {optimizationResult.audit.overqualified.signalsDetected.map(s => (
                          <span key={s} className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-[10px] rounded">{s}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {optimizationResult.audit.gap && (
                    <div className="p-4 bg-amber-50 dark:bg-amber-900/10 rounded-2xl border border-amber-100 dark:border-amber-900/30">
                      <h5 className="text-xs font-bold mb-3 text-amber-700 dark:text-amber-400">Gap Handling Logic Applied</h5>
                      <ul className="space-y-2">
                        {optimizationResult.audit.gap.recommendedHandling.map((h, i) => (
                          <li key={i} className="text-[10px] text-amber-800 dark:text-amber-300 flex items-start gap-2">
                            <span className="mt-1.5 w-1 h-1 rounded-full bg-amber-400 shrink-0" />
                            {h}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              {/* Phase 2: Change Log */}
              <div className="p-5 sm:p-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl sm:rounded-[40px] shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-center justify-center text-blue-600">
                    <History size={18} />
                  </div>
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Phase 2: Bullet-Level Change Log</h4>
                </div>
                <div className="space-y-6">
                  {optimizationResult.changeLog.map((log, i) => (
                    <div key={i} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
                      <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">{log.role}</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-[10px] font-bold text-red-400 uppercase mb-1">Original</p>
                          <p className="text-xs text-gray-500 italic">"{log.original}"</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-green-500 uppercase mb-1">Rewritten</p>
                          <p className="text-xs text-gray-900 dark:text-white font-medium">"{log.rewritten}"</p>
                        </div>
                      </div>
                      <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700 grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <p className="text-[8px] font-bold text-gray-400 uppercase">Why</p>
                          <p className="text-[10px] text-gray-600 dark:text-gray-400">{log.why}</p>
                        </div>
                        <div>
                          <p className="text-[8px] font-bold text-gray-400 uppercase">Keyword</p>
                          <p className="text-[10px] text-blue-600 dark:text-blue-400">{log.keywordWovenIn}</p>
                        </div>
                        <div>
                          <p className="text-[8px] font-bold text-gray-400 uppercase">Metric</p>
                          <p className="text-[10px] text-gray-600 dark:text-gray-400">{log.metricStatus}</p>
                        </div>
                        <div>
                          <p className="text-[8px] font-bold text-gray-400 uppercase">Module</p>
                          <p className="text-[10px] text-gray-600 dark:text-gray-400">{log.moduleApplied}</p>
                        </div>
                        <div>
                          <p className="text-[8px] font-bold text-gray-400 uppercase">Vocab Check</p>
                          <p className="text-[10px] text-blue-600 dark:text-blue-400">{log.vocabularyCheck}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Phase 3: Rewritten Resume */}
              <div className="p-5 sm:p-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl sm:rounded-[40px] shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-green-50 dark:bg-green-900/20 rounded-lg flex items-center justify-center text-green-600 shrink-0">
                      <FileText size={18} />
                    </div>
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Phase 3: Full Resume Rewrite</h4>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <button 
                      onClick={() => downloadPDF(optimizedResumeRef)}
                      disabled={isDownloading}
                      className="min-h-[44px] px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-[10px] font-bold uppercase tracking-widest text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white flex items-center gap-2"
                    >
                      {isDownloading ? <Loader2 size={12} className="animate-spin" /> : <Download size={12} />}
                      Download PDF
                    </button>
                    <button 
                      onClick={() => handleCopyText(optimizationResult.rewrittenResume, "optimized")}
                      className="min-h-[44px] px-3 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/30 text-[10px] font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 flex items-center gap-1.5"
                    >
                      {copiedId === "optimized" ? <Check size={12} /> : <Copy size={12} />}
                      {copiedId === "optimized" ? "Copied!" : "Copy Text"}
                    </button>
                  </div>
                </div>
                <div className="p-5 sm:p-12 bg-white text-black rounded-2xl sm:rounded-[40px] shadow-inner border border-gray-100 font-sans whitespace-pre-wrap break-words overflow-x-hidden text-sm leading-relaxed" ref={optimizedResumeRef}>
                  {optimizationResult.rewrittenResume}
                </div>
              </div>

              {/* Phase 4: Formatting QA */}
              <div className="p-5 sm:p-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl sm:rounded-[40px] shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 bg-amber-50 dark:bg-amber-900/20 rounded-lg flex items-center justify-center text-amber-600">
                    <CheckCircle2 size={18} />
                  </div>
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Phase 4: Formatting QA Check</h4>
                </div>
                <div className="space-y-6">
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">Character Integrity</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">{optimizationResult.formattingQA.characterIntegrityCheck}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">Consistency Pass</p>
                    <ul className="space-y-1">
                      {optimizationResult.formattingQA.consistencyCheck.map((c, i) => (
                        <li key={i} className="text-xs text-gray-600 dark:text-gray-400 flex items-center gap-2">
                          <CheckCircle2 size={10} className="text-green-500" /> {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">Skills Cross-Check</p>
                      <div className="space-y-2">
                        {optimizationResult.formattingQA.skillsVsBulletsCrossCheck.map((item, i) => (
                          <div key={i} className="p-2 bg-gray-50 dark:bg-gray-800 rounded-lg text-[10px]">
                            <p className="font-bold dark:text-white">{item.skill}</p>
                            <p className="text-gray-500 line-clamp-1 italic">"{item.bullet}"</p>
                            <p className={`mt-1 font-bold ${item.status.includes('UNPROVEN') ? 'text-red-500' : 'text-green-500'}`}>{item.status}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">Summary Cross-Check</p>
                      <div className="space-y-2">
                        {optimizationResult.formattingQA.summaryVsBulletsCrossCheck.map((item, i) => (
                          <div key={i} className="p-2 bg-gray-50 dark:bg-gray-800 rounded-lg text-[10px]">
                            <p className="font-bold dark:text-white">{item.claim}</p>
                            <p className="text-gray-500 line-clamp-1 italic">"{item.bullet}"</p>
                            <p className={`mt-1 font-bold ${item.status.includes('CONTRADICTION') ? 'text-red-500' : 'text-green-500'}`}>{item.status}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {optimizationResult.formattingQA.vocabularyOverclaimFinalCheck && optimizationResult.formattingQA.vocabularyOverclaimFinalCheck.length > 0 && (
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">Vocabulary Overclaim Final Check</p>
                      <div className="flex flex-wrap gap-2">
                        {optimizationResult.formattingQA.vocabularyOverclaimFinalCheck.map((check, i) => (
                          <div key={i} className="px-2 py-1 bg-gray-50 dark:bg-gray-800 rounded border border-gray-100 dark:border-gray-700 flex items-center gap-2">
                            <span className="text-[10px] font-medium dark:text-white">{check.term}</span>
                            <span className={`text-[8px] font-bold uppercase ${
                              check.status.includes('CLEARED') ? 'text-green-500' : 'text-amber-500'
                            }`}>{check.status}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Phase 5: Optimization Report */}
              <div className="p-5 sm:p-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl sm:rounded-[40px] shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 bg-purple-50 dark:bg-purple-900/20 rounded-lg flex items-center justify-center text-purple-600">
                    <LineChart size={18} />
                  </div>
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Phase 5: ATS Optimization Report</h4>
                </div>
                <div className="space-y-6 sm:space-y-8">
                  <div className="grid grid-cols-3 gap-2 sm:gap-4">
                    <div className="p-3 sm:p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl">
                      <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Original</p>
                      <p className="text-xl sm:text-2xl font-light dark:text-white">{optimizationResult.optimizationReport.originalAtsScore}%</p>
                    </div>
                    <div className="p-3 sm:p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl">
                      <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">New Score</p>
                      <p className="text-xl sm:text-2xl font-light dark:text-white">{optimizationResult.optimizationReport.newAtsScore}%</p>
                    </div>
                    <div className="p-3 sm:p-4 bg-green-50 dark:bg-green-900/10 rounded-2xl">
                      <p className="text-[10px] font-bold text-green-600 uppercase mb-1">Gain</p>
                      <p className="text-xl sm:text-2xl font-light text-green-600">+{optimizationResult.optimizationReport.improvement}</p>
                    </div>
                  </div>

                  <div>
                    <h5 className="text-xs font-bold mb-3 dark:text-white">Tier 1 Keywords Placement</h5>
                    <div className="flex flex-wrap gap-2">
                      {optimizationResult.optimizationReport.tier1KeywordsPlacement.map((k, i) => (
                        <div key={i} className="px-2 py-1 bg-blue-50 dark:bg-blue-900/10 text-blue-600 dark:text-blue-400 text-[10px] rounded font-medium border border-blue-100 dark:border-blue-900/30">
                          {k.keyword} <span className="opacity-50 ml-1">({k.location})</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {optimizationResult.optimizationReport.remainingRisks.length > 0 && (
                    <div>
                      <h5 className="text-xs font-bold mb-3 dark:text-white">Remaining Risks</h5>
                      <ul className="space-y-2">
                        {optimizationResult.optimizationReport.remainingRisks.map((risk, i) => (
                          <li key={i} className="text-xs text-gray-600 dark:text-gray-400 flex items-start gap-2">
                            <span className="mt-1.5 w-1 h-1 rounded-full bg-red-400 shrink-0" />
                            {risk}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              {/* Phase 6: Tailoring Instructions */}
              <div className="p-5 sm:p-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl sm:rounded-[40px] shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 bg-gray-50 dark:bg-gray-800 rounded-lg flex items-center justify-center text-gray-600 dark:text-gray-400">
                    <ArrowRight size={18} />
                  </div>
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Phase 6: Tailoring Instructions</h4>
                </div>
                <div className="space-y-6">
                  <div>
                    <h5 className="text-xs font-bold mb-3 dark:text-white">What to add or update before you apply</h5>
                    <ul className="space-y-2">
                      {optimizationResult.tailoringInstructions.toUpdate.map((inst, i) => (
                        <li key={i} className="text-xs text-gray-600 dark:text-gray-400 flex items-start gap-2">
                          <span className="mt-1.5 w-1 h-1 rounded-full bg-black dark:bg-white shrink-0" />
                          {inst}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-2xl">
                    <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Time Estimate</p>
                    <p className="text-sm font-medium dark:text-white">{optimizationResult.tailoringInstructions.timeEstimate}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {!isProcessing && generatedResume && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-5 sm:p-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl sm:rounded-[40px] shadow-sm"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
                <h3 className="text-xl font-medium dark:text-white">
                  {optimizationResult ? "New Role Content" : "Generated Resume Content"}
                </h3>
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  <button 
                    onClick={() => downloadPDF(generatedResumeRef)}
                    disabled={isDownloading}
                    className="min-h-[44px] px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-xs font-bold uppercase tracking-widest text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white flex items-center gap-2"
                  >
                    {isDownloading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                    Download PDF
                  </button>
                  <button
                    onClick={() => {
                      const summaryText = generatedResume.summary;
                      const expText = generatedResume.experience
                        .map((exp) => `${exp.role} (${exp.company} • ${exp.period})\n${exp.bullets.map((b) => `- ${b}`).join("\n")}`)
                        .join("\n\n");
                      const fullText = `PROFESSIONAL SUMMARY\n${summaryText}\n\nEXPERIENCE HIGHLIGHTS\n${expText}\n\nKEY SKILLS\n${generatedResume.skills.join(", ")}`;
                      handleCopyText(fullText, "generated");
                    }}
                    className="min-h-[44px] px-3 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/30 text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 flex items-center gap-1.5"
                  >
                    {copiedId === "generated" ? <Check size={14} /> : <Copy size={14} />}
                    {copiedId === "generated" ? "Copied!" : "Copy All"}
                  </button>
                </div>
              </div>
              <div className="space-y-8 p-5 sm:p-12 bg-white text-black rounded-2xl sm:rounded-[40px] shadow-inner border border-gray-100 break-words overflow-x-hidden" ref={generatedResumeRef}>
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Professional Summary</h4>
                  <p className="text-sm text-gray-800 leading-relaxed">
                    {generatedResume.summary}
                  </p>
                </div>
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-4">Experience Highlights</h4>
                  <div className="space-y-6">
                    {generatedResume.experience.map((exp, i) => (
                      <div key={i} className="border-l-2 border-gray-100 pl-4">
                        <h5 className="font-bold text-sm text-gray-900">{exp.role}</h5>
                        <p className="text-xs text-gray-500 mb-2">{exp.company} • {exp.period}</p>
                        <ul className="space-y-2">
                          {exp.bullets.map((b, j) => (
                            <li key={j} className="text-xs text-gray-700 flex items-start gap-2">
                              <span className="mt-1.5 w-1 h-1 rounded-full bg-gray-300 shrink-0" />
                              {b}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">Key Skills</h4>
                  <div className="flex flex-wrap gap-2">
                    {generatedResume.skills.map(s => (
                      <span key={s} className="px-2 py-1 bg-gray-50 border border-gray-100 rounded text-[10px] font-medium text-gray-700">{s}</span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {!isProcessing && !optimizationResult && !generatedResume && (
            <div className="h-full min-h-[340px] sm:min-h-[400px] border-2 border-dashed border-gray-150 dark:border-gray-850 rounded-3xl sm:rounded-[40px] flex flex-col items-center justify-center text-center p-6 sm:p-12 max-w-2xl mx-auto bg-white dark:bg-gray-950 shadow-sm animate-fade-in">
              <div className="w-16 h-16 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6">
                <FileText size={32} className="text-gray-300" />
              </div>
              <h4 className="text-lg font-medium dark:text-white mb-2 font-sans">Optimized Workspace Empty</h4>
              <p className="text-gray-405 dark:text-gray-400 text-sm max-w-xs mb-6 font-sans">Upload your resume and provide a target role to see dynamic AI-powered tailoring.</p>
              <button
                onClick={() => setActiveTab("inputs")}
                className="min-h-[44px] px-5 py-2.5 bg-black dark:bg-white text-white dark:text-black font-semibold rounded-xl hover:opacity-85 transition-all text-xs cursor-pointer shadow-sm"
              >
                Configure Inputs Now
              </button>
            </div>
          )}
        </div>
      )}
      </div>
    </div>
  );
};

export default function App() {
  const [view, setView] = useState<AppView>("hero");
  const [appError, setAppError] = useState<string | null>(null);
  const assessmentProgress = useAsyncProgress();
  const [mode, setMode] = useState<"pivot" | "offboard">("pivot");
  const [currentAssessment, setCurrentAssessment] = useState<CareerAssessment | null>(null);
  const [result, setResult] = useState<PivotResult | null>(null);
  const [selectedRole, setSelectedRole] = useState<PivotResult["suggestedRoles"][0] | null>(null);
  const [subscriptionTier, setSubscriptionTier] = useState<"free" | "pro" | "coach_plus">("coach_plus");
  const [upgradeTargetTier, setUpgradeTargetTier] = useState<"pro" | "coach_plus" | null>(null);

  // Authentication State Variables
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem("pivotai_active_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  React.useEffect(() => {
    validateFirestoreConnection();
    const unsubscribe = onAuthStatusChanged((profile) => {
      setUser(profile);
    });
    return unsubscribe;
  }, []);

  React.useEffect(() => {
    if (user) {
      localStorage.setItem("pivotai_active_user", JSON.stringify(user));
      setSubscriptionTier("coach_plus");
    } else {
      localStorage.removeItem("pivotai_active_user");
      setSubscriptionTier("coach_plus");
    }
  }, [user]);

  // Dynamic usage tracking state variables (unrestricted)
  const [trialResumeCount, setTrialResumeCount] = useState(() => Number(localStorage.getItem("pivotai_trial_resume") || "0"));
  const [trialSkillsGapCount, setTrialSkillsGapCount] = useState(() => Number(localStorage.getItem("pivotai_trial_skillsgap") || "0"));
  const [trialInterviewCount, setTrialInterviewCount] = useState(() => Number(localStorage.getItem("pivotai_trial_interview") || "0"));
  const [trialChatCount, setTrialChatCount] = useState(() => Number(localStorage.getItem("pivotai_trial_chat") || "0"));

  React.useEffect(() => {
    const handleStatsUpdate = () => {
      setTrialResumeCount(Number(localStorage.getItem("pivotai_trial_resume") || "0"));
      setTrialSkillsGapCount(Number(localStorage.getItem("pivotai_trial_skillsgap") || "0"));
      setTrialInterviewCount(Number(localStorage.getItem("pivotai_trial_interview") || "0"));
      setTrialChatCount(Number(localStorage.getItem("pivotai_trial_chat") || "0"));
    };
    window.addEventListener("pivotai_stats_changed", handleStatsUpdate);
    return () => window.removeEventListener("pivotai_stats_changed", handleStatsUpdate);
  }, []);

  React.useEffect(() => {
    localStorage.setItem("pivotai_subscription_tier", "coach_plus");
  }, [subscriptionTier]);

  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("pivotai_dark_mode");
    return saved === "true";
  });

  React.useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("pivotai_dark_mode", darkMode.toString());
  }, [darkMode]);

  const [savedResults, setSavedResults] = useState<SavedResult[]>(() => {
    const saved = localStorage.getItem("pivotai_saved_results");
    return saved ? JSON.parse(saved) : [];
  });

  const isCurrentResultSaved = result ? savedResults.some(r => JSON.stringify(r.result) === JSON.stringify(result)) : false;

  const handleSendMessage = async (msg: string) => {
    if (!result) return;

    const newUserMsg: ChatMessage = {
      role: "user",
      text: msg,
      timestamp: new Date().toISOString()
    };
    
    setChatHistory(prev => [...prev, newUserMsg]);
    
    try {
      const validHistory = chatHistory.filter(m => !m.isError);
      const response = await chatWithCoach(msg, validHistory, result);
      
      const newAiMsg: ChatMessage = {
        role: "model",
        text: response,
        timestamp: new Date().toISOString()
      };
      
      setChatHistory(prev => [...prev, newAiMsg]);
    } catch (e: any) {
      const errMsg: ChatMessage = {
        role: "model",
        text: e?.message || "Unable to reach the Career Coach right now. Please try again.",
        timestamp: new Date().toISOString(),
        isError: true
      };
      setChatHistory(prev => [...prev, errMsg]);
    }
  };

  // Expose chat open to window for easy access from components (unlimited)
  React.useEffect(() => {
    (window as any).openCoachChat = () => {
      setIsChatOpen(true);
    };
  }, []);

  const handleStart = (m: "pivot" | "offboard" = "pivot") => {
    setAppError(null);
    setCurrentAssessment(null);
    setMode(m);
    setView("form");
  };

  const handleComplete = async (data: CareerAssessment) => {
    setAppError(null);
    setCurrentAssessment(data);
    setView("loading");
    assessmentProgress.startProgress([
      "Gathering candidate profile and domain history...",
      "Analyzing 2026 AI disruption exposure and human-edge skills...",
      "Searching live job market for verified open positions...",
      "Verifying actively hiring employers on corporate portals...",
      "Auditing compensation against 2026 U.S. national benchmarks...",
      "Finalizing complete, verified career pivot blueprint..."
    ], 120000); // live web search makes this a 1 to 3 minute job
    try {
      const analysis = await analyzeCareerPivot(data);
      assessmentProgress.completeProgress();
      setResult(analysis);
      setView("results");
      incrementPivotAIStat("pivotai_stat_disruption_runs", 1);
      if (analysis.suggestedRoles && analysis.suggestedRoles.length > 0) {
        incrementPivotAIStat("pivotai_stat_transition_runs", analysis.suggestedRoles.length);
      }
    } catch (error: any) {
      console.warn("Analysis failed:", error?.message || error);
      setView("form");
      setAppError(error?.message || "Something went wrong generating your blueprint. Please verify your details and try again.");
    } finally {
      assessmentProgress.resetProgress();
    }
  };

  const saveResult = () => {
    if (!result || !currentAssessment) return;
    
    const newSavedResult: SavedResult = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      assessment: currentAssessment,
      result: result
    };

    const updated = [newSavedResult, ...savedResults];
    setSavedResults(updated);
    localStorage.setItem("pivotai_saved_results", JSON.stringify(updated));
  };

  const deleteResult = (id: string) => {
    const updated = savedResults.filter(r => r.id !== id);
    setSavedResults(updated);
    localStorage.setItem("pivotai_saved_results", JSON.stringify(updated));
  };

  const viewSavedResult = (saved: SavedResult) => {
    setCurrentAssessment(saved.assessment);
    setResult(saved.result);
    setView("results");
  };

  const [isTourOpen, setIsTourOpen] = useState(false);

  const handleStartTour = () => {
    // Show the actual product: load rich sample profile if needed and transition directly to the live dashboard
    if (!result) {
      setCurrentAssessment(DEMO_PERSONAS[0].assessment);
      setResult(DEMO_PERSONAS[0].precomputedResult);
    }
    setView("results");
    window.scrollTo({ top: 0, behavior: "smooth" });
    setIsTourOpen(true);
  };

  const handleSelectPersona = (persona: DemoPersona) => {
    setCurrentAssessment(persona.assessment);
    setResult(persona.precomputedResult);
    setView("results");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleViewRole = (role: PivotResult["suggestedRoles"][0]) => {
    setSelectedRole(role);
    setView("deep-dive");
  };

  return (
    <div className="min-h-screen pb-20 md:pb-0 bg-[#FDFDFD] dark:bg-black text-black dark:text-white font-sans selection:bg-black selection:text-white transition-colors duration-300">
      <Navbar 
        currentView={view}
        onNavigate={(nextView) => {
          setAppError(null);
          setView(nextView);
        }} 
        darkMode={darkMode} 
        toggleDarkMode={() => setDarkMode(!darkMode)} 
        subscriptionTier={subscriptionTier}
        onOpenUpgradeModal={(tier) => {
          setUpgradeTargetTier(tier || "pro");
          setIsUpgradeModalOpen(true);
        }}
        user={user}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onSignOut={async () => {
          try {
            await signOutUser();
            setUser(null);
          } catch (e) {
            console.error("Sign out error:", e);
          }
        }}
        onStartTour={handleStartTour}
      />

      <ProductTour 
        isOpen={isTourOpen} 
        onClose={() => setIsTourOpen(false)}
      />
      
      <main>
        {appError && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4">
            <div className="p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/50 rounded-2xl flex items-center justify-between gap-3 text-xs sm:text-sm text-red-700 dark:text-red-300">
              <div className="flex items-center gap-2.5">
                <AlertCircle size={16} className="shrink-0" />
                <span>{appError}</span>
              </div>
              <button
                type="button"
                onClick={() => setAppError(null)}
                aria-label="Dismiss error"
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 shrink-0"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        )}
        <AnimatePresence mode="wait">
          {view === "hero" && (
            <motion.div key="hero" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Hero 
                onStart={handleStart} 
                onSelectPersona={handleSelectPersona}
                onStartTour={handleStartTour}
              />
            </motion.div>
          )}

          {view === "pricing" && (
            <motion.div key="pricing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <PricingSection 
                onStart={() => handleStart("pivot")} 
                onOpenUpgradeModal={(tier) => {
                  setUpgradeTargetTier(tier);
                  setIsUpgradeModalOpen(true);
                }}
              />
            </motion.div>
          )}

          {view === "enterprise" && (
            <motion.div key="enterprise" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <EnterpriseSection />
            </motion.div>
          )}

          {view === "profile" && (
            <motion.div key="profile" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <ProfileSection 
                savedResults={savedResults} 
                onViewResult={viewSavedResult}
                onDeleteResult={deleteResult}
                subscriptionTier={subscriptionTier}
                onOpenUpgradeModal={(tier) => {
                  setUpgradeTargetTier(tier || "pro");
                  setIsUpgradeModalOpen(true);
                }}
                onCancelSubscription={() => {
                  setSubscriptionTier("free");
                }}
              />
            </motion.div>
          )}
          
          {view === "form" && (
            <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <AssessmentForm mode={mode} initialData={currentAssessment} onComplete={handleComplete} />
            </motion.div>
          )}

          {view === "loading" && (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <LoadingState progress={assessmentProgress.progress} status={assessmentProgress.status} />
            </motion.div>
          )}

          {view === "results" && result && (
            <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <ResultsDisplay 
                result={result} 
                onReset={() => setView("hero")} 
                onUpgrade={(tier) => {
                  setUpgradeTargetTier(tier || "pro");
                  setIsUpgradeModalOpen(true);
                }}
                onSave={saveResult}
                onViewRole={handleViewRole}
                isSaved={isCurrentResultSaved}
                subscriptionTier={subscriptionTier}
                location={currentAssessment?.location}
                assessment={currentAssessment}
              />
            </motion.div>
          )}

          {view === "deep-dive" && selectedRole && (
            <motion.div key="deep-dive" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <RoleDeepDive 
                role={selectedRole} 
                onBack={() => setView("results")} 
                location={currentAssessment?.location}
              />
            </motion.div>
          )}

          {view === "resume" && (
            <motion.div key="resume" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <ResumeBuilder 
                profile={currentAssessment} 
                trialRemaining={Infinity}
                onUpgrade={() => {}}
              />
            </motion.div>
          )}

          {view === "skills-gap" && (
            <motion.div key="skills-gap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <SkillsGapAnalyzer 
                profile={currentAssessment} 
                trialRemaining={Infinity}
                onUpgrade={() => {}}
              />
            </motion.div>
          )}

          {view === "interview" && (
            <motion.div key="interview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <InterviewCoach 
                subscriptionTier="coach_plus"
                trialRemaining={Infinity}
                onUpgrade={() => {}}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <StripeCheckoutModal 
        isOpen={isUpgradeModalOpen} 
        onClose={() => setIsUpgradeModalOpen(false)} 
        initialTier={upgradeTargetTier}
        onUpgradeSuccess={(tier) => {
          setSubscriptionTier(tier);
        }}
      />

      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        onLoginSuccess={(u) => setUser(u)} 
      />

      {result && (
        <ChatWithCoach 
          isOpen={isChatOpen} 
          onClose={() => setIsChatOpen(false)} 
          context={result}
          history={chatHistory}
          onSendMessage={handleSendMessage}
          subscriptionTier="coach_plus"
          trialRemaining={Infinity}
          onUpgrade={() => {}}
        />
      )}

      {/* Global datalist for all 31 industries */}
      <datalist id="industry-datalist">
        {INDUSTRIES.map(ind => (
          <option key={ind} value={ind} />
        ))}
      </datalist>

      <footer className="border-t border-gray-100 dark:border-gray-800 py-8 sm:py-12 mt-12 sm:mt-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row justify-between items-center gap-5 sm:gap-8 text-center md:text-left">
          <div className="flex items-center gap-2 font-semibold text-lg opacity-50 dark:text-white">
            <RefreshCcw size={18} />
            <span>PivotAI</span>
          </div>
          <div className="flex flex-wrap justify-center gap-6 sm:gap-8 text-sm text-gray-400 dark:text-gray-500">
            <a href="#" className="hover:text-black dark:hover:text-white">Privacy</a>
            <a href="#" className="hover:text-black dark:hover:text-white">Terms</a>
            <a href="#" className="hover:text-black dark:hover:text-white">Contact</a>
          </div>
          <p className="text-sm text-gray-400 dark:text-gray-500">© 2026 PivotAI. Empowering the workforce.</p>
        </div>
      </footer>

      <MobileBottomNav
        currentView={view}
        onNavigate={(nextView) => {
          setAppError(null);
          setView(nextView);
        }}
        onStartAssessment={() => handleStart("pivot")}
      />
    </div>
  );
}
