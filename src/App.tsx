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
  CheckCircle2,
  AlertCircle,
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
  Sun
} from "lucide-react";
import { analyzeCareerPivot, parseResumeLocally, CareerAssessment, PivotResult } from "./services/careerService";
import { COMMON_SKILLS, COMMON_INTERESTS } from "./constants";

// --- Types ---

interface SavedResult {
  id: string;
  date: string;
  assessment: CareerAssessment;
  result: PivotResult;
}

// --- Components ---

const Navbar = ({ 
  onNavigate, 
  darkMode, 
  toggleDarkMode 
}: { 
  onNavigate: (view: "hero" | "pricing" | "enterprise" | "profile") => void,
  darkMode: boolean,
  toggleDarkMode: () => void
}) => (
  <nav className="border-b border-gray-100 dark:border-gray-800 bg-white/80 dark:bg-black/80 backdrop-blur-md sticky top-0 z-50 transition-colors duration-300">
    <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
      <div 
        className="flex items-center gap-2 font-semibold text-xl tracking-tight cursor-pointer dark:text-white"
        onClick={() => onNavigate("hero")}
      >
        <div className="w-8 h-8 bg-black dark:bg-white rounded-lg flex items-center justify-center text-white dark:text-black">
          <RefreshCcw size={18} />
        </div>
        <span>PivotAI</span>
      </div>
      <div className="flex items-center gap-6 text-sm font-medium text-gray-500 dark:text-gray-400">
        <button onClick={() => onNavigate("pricing")} className="hover:text-black dark:hover:text-white transition-colors">Pricing</button>
        <button onClick={() => onNavigate("enterprise")} className="hover:text-black dark:hover:text-white transition-colors">Enterprise</button>
        <button 
          onClick={() => onNavigate("profile")} 
          className="flex items-center gap-2 hover:text-black dark:hover:text-white transition-colors"
        >
          <User size={18} />
          My Profile
        </button>
        <button 
          onClick={toggleDarkMode}
          className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-all text-gray-600 dark:text-gray-300"
          aria-label="Toggle Dark Mode"
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button 
          onClick={() => onNavigate("hero")}
          className="bg-black dark:bg-white text-white dark:text-black px-4 py-2 rounded-full hover:bg-gray-800 dark:hover:bg-gray-200 transition-all"
        >
          Get Started
        </button>
      </div>
    </div>
  </nav>
);

const Hero = ({ onStart }: { onStart: (mode: "pivot" | "offboard") => void }) => (
  <div className="max-w-5xl mx-auto px-6 py-20 text-center">
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <span className="inline-block px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-xs font-semibold uppercase tracking-wider mb-6 dark:text-gray-300">
        The Future of Work is Here
      </span>
      <h1 className="text-6xl font-light tracking-tight mb-8 leading-[1.1] dark:text-white">
        Navigate the <span className="font-medium italic">AI Shift</span> with Confidence.
      </h1>
      <p className="text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mb-12 font-light leading-relaxed">
        Whether you're looking to pivot before disruption hits or finding your next role after a layoff, 
        our AI-powered roadmap helps you bridge the gap.
      </p>

      <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
        <button 
          onClick={() => onStart("pivot")}
          className="group p-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl text-left hover:border-black dark:hover:border-white transition-all hover:shadow-xl"
        >
          <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-black group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-black transition-colors">
            <Cpu size={24} />
          </div>
          <h3 className="text-xl font-medium mb-2 dark:text-white">Career Pivot</h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">Analyze AI disruption risk and find your next high-growth path.</p>
          <div className="flex items-center gap-2 text-sm font-semibold dark:text-white">
            Start Assessment <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </div>
        </button>

        <button 
          onClick={() => onStart("offboard")}
          className="group p-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl text-left hover:border-black dark:hover:border-white transition-all hover:shadow-xl"
        >
          <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-black group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-black transition-colors">
            <LogOut size={24} />
          </div>
          <h3 className="text-xl font-medium mb-2 dark:text-white">Offboarding Support</h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">Recently laid off? Discover roles that match your skills today.</p>
          <div className="flex items-center gap-2 text-sm font-semibold dark:text-white">
            Discover Roles <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </div>
        </button>
      </div>
    </motion.div>
  </div>
);

const PricingSection = ({ onStart }: { onStart: () => void }) => (
  <div className="max-w-5xl mx-auto px-6 py-20">
    <div className="text-center mb-16">
      <h2 className="text-4xl font-light tracking-tight mb-4 dark:text-white">Simple, Transparent Pricing</h2>
      <p className="text-gray-500 dark:text-gray-400">Invest in your future with our AI-powered career tools.</p>
    </div>
    <div className="grid md:grid-cols-3 gap-8">
      <div className="p-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl flex flex-col">
        <h3 className="text-xl font-medium mb-2 dark:text-white">Free</h3>
        <div className="text-4xl font-light mb-6 dark:text-white">$0</div>
        <ul className="space-y-4 mb-8 flex-1">
          <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400"><CheckCircle2 size={16} className="text-green-500" /> Basic Risk Analysis</li>
          <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400"><CheckCircle2 size={16} className="text-green-500" /> 1 Suggested Career Path</li>
          <li className="flex items-center gap-2 text-sm text-gray-400 dark:text-gray-600"><X size={16} /> Full 3-Path Roadmap</li>
          <li className="flex items-center gap-2 text-sm text-gray-400 dark:text-gray-600"><X size={16} /> AI Career Coach</li>
        </ul>
        <button onClick={onStart} className="w-full py-3 border border-black dark:border-white dark:text-white rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 transition-all">Get Started</button>
      </div>
      <div className="p-8 bg-black dark:bg-white text-white dark:text-black rounded-3xl flex flex-col relative overflow-hidden">
        <div className="absolute top-4 right-4 bg-white/20 dark:bg-black/20 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest">Popular</div>
        <h3 className="text-xl font-medium mb-2">Pro Roadmap</h3>
        <div className="text-4xl font-light mb-6">$29<span className="text-sm text-gray-400 dark:text-gray-600">/one-time</span></div>
        <ul className="space-y-4 mb-8 flex-1">
          <li className="flex items-center gap-2 text-sm text-gray-300 dark:text-gray-700"><CheckCircle2 size={16} className="text-white dark:text-black" /> Full 3-Path Roadmap</li>
          <li className="flex items-center gap-2 text-sm text-gray-300 dark:text-gray-700"><CheckCircle2 size={16} className="text-white dark:text-black" /> 30-Day Action Plan</li>
          <li className="flex items-center gap-2 text-sm text-gray-300 dark:text-gray-700"><CheckCircle2 size={16} className="text-white dark:text-black" /> AI Resume Optimization</li>
          <li className="flex items-center gap-2 text-sm text-gray-300 dark:text-gray-700"><CheckCircle2 size={16} className="text-white dark:text-black" /> Affiliate Course Discounts</li>
        </ul>
        <button onClick={onStart} className="w-full py-3 bg-white dark:bg-black text-black dark:text-white rounded-xl font-semibold hover:bg-gray-100 dark:hover:bg-gray-900 transition-all">Go Pro</button>
      </div>
      <div className="p-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl flex flex-col">
        <h3 className="text-xl font-medium mb-2 dark:text-white">Coach Plus</h3>
        <div className="text-4xl font-light mb-6 dark:text-white">$12<span className="text-sm text-gray-400 dark:text-gray-600">/mo</span></div>
        <ul className="space-y-4 mb-8 flex-1">
          <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400"><CheckCircle2 size={16} className="text-green-500" /> Everything in Pro</li>
          <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400"><CheckCircle2 size={16} className="text-green-500" /> 24/7 AI Career Coach</li>
          <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400"><CheckCircle2 size={16} className="text-green-500" /> Interview Prep Simulator</li>
          <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400"><CheckCircle2 size={16} className="text-green-500" /> Monthly Market Reports</li>
        </ul>
        <button onClick={onStart} className="w-full py-3 border border-black dark:border-white dark:text-white rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 transition-all">Subscribe</button>
      </div>
    </div>
  </div>
);

const EnterpriseSection = () => (
  <div className="max-w-5xl mx-auto px-6 py-20">
    <div className="grid md:grid-cols-2 gap-16 items-center">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4 block">For Employers</span>
        <h2 className="text-5xl font-light tracking-tight mb-8 leading-tight dark:text-white">Compassionate <span className="italic">Offboarding</span> for the Modern Era.</h2>
        <p className="text-lg text-gray-500 dark:text-gray-400 mb-8 font-light leading-relaxed">
          Protect your employer brand and support your departing team members with AI-powered career transition tools. 
          We help your alumni find their next role 3x faster.
        </p>
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center dark:text-white"><Users size={20} /></div>
            <span className="font-medium dark:text-white">Bulk Licenses for Layoffs</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center dark:text-white"><Building2 size={20} /></div>
            <span className="font-medium dark:text-white">Custom Employer Branding</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center dark:text-white"><LineChart size={20} /></div>
            <span className="font-medium dark:text-white">Alumni Success Analytics</span>
          </div>
        </div>
      </div>
      <div className="bg-white dark:bg-gray-900 p-10 border border-gray-200 dark:border-gray-800 rounded-[40px] shadow-2xl">
        <h3 className="text-2xl font-medium mb-6 dark:text-white">Request a Demo</h3>
        <form className="space-y-4" onSubmit={e => e.preventDefault()}>
          <input type="text" placeholder="Work Email" className="w-full p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:border-black dark:focus:border-white dark:text-white" />
          <input type="text" placeholder="Company Name" className="w-full p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:border-black dark:focus:border-white dark:text-white" />
          <select className="w-full p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:border-black dark:focus:border-white dark:text-white">
            <option>Company Size</option>
            <option>1-50</option>
            <option>51-500</option>
            <option>500+</option>
          </select>
          <button className="w-full py-4 bg-black dark:bg-white text-white dark:text-black rounded-2xl font-bold hover:bg-gray-800 dark:hover:bg-gray-200 transition-all">Send Request</button>
        </form>
      </div>
    </div>
  </div>
);

const AssessmentForm = ({ mode, onComplete }: { mode: "pivot" | "offboard", onComplete: (data: CareerAssessment) => void }) => {
  const [step, setStep] = useState(0);
  const [isAnalyzingResume, setIsAnalyzingResume] = useState(false);
  const [formData, setFormData] = useState<CareerAssessment>({
    currentRole: "",
    yearsOfExperience: 5,
    topSkills: [],
    interests: [],
    concerns: "",
    isLaidOff: mode === "offboard"
  });

  const [skillInput, setSkillInput] = useState("");
  const [interestInput, setInterestInput] = useState("");
  const [skillSuggestions, setSkillSuggestions] = useState<string[]>([]);
  const [interestSuggestions, setInterestSuggestions] = useState<string[]>([]);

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

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzingResume(true);
    try {
      const analysis = await parseResumeLocally(file);
      
      setFormData(prev => ({
        ...prev,
        currentRole: analysis.currentRole || prev.currentRole,
        yearsOfExperience: analysis.yearsOfExperience || prev.yearsOfExperience,
        topSkills: [...new Set([...prev.topSkills, ...analysis.topSkills])]
      }));
      setIsAnalyzingResume(false);
      nextStep();
    } catch (error) {
      console.error("Resume analysis failed:", error);
      setIsAnalyzingResume(false);
      alert("Could not analyze resume. Please fill the form manually.");
      nextStep();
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
    <div className="max-w-2xl mx-auto px-6 py-20">
      <div className="mb-12">
        <div className="flex gap-2 mb-4">
          {[0, 1, 2, 3].map(i => (
            <div key={i} className={`h-1 flex-1 rounded-full ${step >= i ? "bg-black dark:bg-white" : "bg-gray-100 dark:bg-gray-800"}`} />
          ))}
        </div>
        <h2 className="text-3xl font-light tracking-tight dark:text-white">
          {step === 0 && "Start with your resume"}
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
            className="space-y-8"
          >
            <div className="p-12 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-[40px] text-center hover:border-black dark:hover:border-white transition-all group relative">
              <input 
                type="file" 
                accept=".pdf,.doc,.docx,image/*"
                onChange={handleResumeUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                disabled={isAnalyzingResume}
              />
              <div className="relative z-0">
                {isAnalyzingResume ? (
                  <div className="flex flex-col items-center">
                    <Loader2 size={48} className="text-black dark:text-white animate-spin mb-4" />
                    <p className="text-lg font-medium dark:text-white">AI is reading your resume...</p>
                    <p className="text-sm text-gray-400 dark:text-gray-500">This will only take a moment.</p>
                  </div>
                ) : (
                  <>
                    <div className="w-16 h-16 bg-gray-50 dark:bg-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-black group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-black transition-colors">
                      <Upload size={32} />
                    </div>
                    <h3 className="text-xl font-medium mb-2 dark:text-white">Upload your Resume</h3>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">We'll use AI to pre-fill your skills and experience.</p>
                    <div className="inline-flex items-center gap-2 text-sm font-semibold text-black dark:text-white">
                      Select File <ArrowRight size={16} />
                    </div>
                  </>
                )}
              </div>
            </div>
            <div className="text-center">
              <button 
                onClick={nextStep}
                className="text-sm font-medium text-gray-400 hover:text-black dark:hover:text-white transition-colors"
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
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Current or Most Recent Role</label>
              <input 
                type="text" 
                value={formData.currentRole}
                onChange={e => setFormData(f => ({ ...f, currentRole: e.target.value }))}
                placeholder="e.g. Content Writer, Data Analyst"
                className="w-full p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black/5 dark:focus:ring-white/5 focus:border-black dark:focus:border-white dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Years of Experience: {formData.yearsOfExperience}</label>
              <input 
                type="range" 
                min="0" 
                max="30" 
                value={formData.yearsOfExperience}
                onChange={e => setFormData(f => ({ ...f, yearsOfExperience: parseInt(e.target.value) }))}
                className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-black dark:accent-white"
              />
            </div>
            <button 
              disabled={!formData.currentRole}
              onClick={nextStep}
              className="w-full py-4 bg-black dark:bg-white text-white dark:text-black rounded-2xl font-semibold disabled:opacity-50 hover:bg-gray-800 dark:hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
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
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Top Skills</label>
              <div className="relative mb-4">
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={skillInput}
                    onChange={e => handleSkillChange(e.target.value)}
                    onKeyPress={e => e.key === "Enter" && addSkill()}
                    placeholder="Add a skill..."
                    className="flex-1 p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black/5 dark:focus:ring-white/5 focus:border-black dark:focus:border-white dark:text-white"
                  />
                  <button onClick={() => addSkill()} className="px-6 bg-black dark:bg-white text-white dark:text-black rounded-2xl font-semibold hover:bg-gray-800 dark:hover:bg-gray-200 transition-all">Add</button>
                </div>
                {skillSuggestions.length > 0 && (
                  <div className="absolute z-20 w-full mt-2 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-xl overflow-hidden">
                    {skillSuggestions.map(s => (
                      <button
                        key={s}
                        onClick={() => addSkill(s)}
                        className="w-full text-left px-4 py-3 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors border-b border-gray-50 dark:border-gray-800 last:border-0 dark:text-white"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.topSkills.map(s => (
                  <span key={s} className="px-3 py-1 bg-gray-100 dark:bg-gray-800 dark:text-gray-300 rounded-full text-sm flex items-center gap-2">
                    {s} <button onClick={() => setFormData(f => ({ ...f, topSkills: f.topSkills.filter(sk => sk !== s) }))} className="hover:text-red-500">&times;</button>
                  </span>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Interests & Passions</label>
              <div className="relative mb-4">
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={interestInput}
                    onChange={e => handleInterestChange(e.target.value)}
                    onKeyPress={e => e.key === "Enter" && addInterest()}
                    placeholder="e.g. Sustainability, AI, Design"
                    className="flex-1 p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black/5 dark:focus:ring-white/5 focus:border-black dark:focus:border-white dark:text-white"
                  />
                  <button onClick={() => addInterest()} className="px-6 bg-black dark:bg-white text-white dark:text-black rounded-2xl font-semibold hover:bg-gray-800 dark:hover:bg-gray-200 transition-all">Add</button>
                </div>
                {interestSuggestions.length > 0 && (
                  <div className="absolute z-20 w-full mt-2 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-xl overflow-hidden">
                    {interestSuggestions.map(i => (
                      <button
                        key={i}
                        onClick={() => addInterest(i)}
                        className="w-full text-left px-4 py-3 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors border-b border-gray-50 dark:border-gray-800 last:border-0 dark:text-white"
                      >
                        {i}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.interests.map(i => (
                  <span key={i} className="px-3 py-1 bg-gray-100 dark:bg-gray-800 dark:text-gray-300 rounded-full text-sm flex items-center gap-2">
                    {i} <button onClick={() => setFormData(f => ({ ...f, interests: f.interests.filter(it => it !== i) }))} className="hover:text-red-500">&times;</button>
                  </span>
                ))}
              </div>
            </div>

            <div className="flex gap-4">
              <button onClick={prevStep} className="flex-1 py-4 border border-gray-200 dark:border-gray-800 rounded-2xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 dark:text-white">Back</button>
              <button 
                disabled={formData.topSkills.length === 0}
                onClick={nextStep}
                className="flex-[2] py-4 bg-black dark:bg-white text-white dark:text-black rounded-2xl font-semibold disabled:opacity-50 hover:bg-gray-800 dark:hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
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
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">What are your biggest concerns or goals?</label>
              <textarea 
                rows={4}
                value={formData.concerns}
                onChange={e => setFormData(f => ({ ...f, concerns: e.target.value }))}
                placeholder="e.g. I'm worried about my role being automated, or I want to find a role with more stability."
                className="w-full p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:outline-none focus:ring-2 focus:ring-black/5 dark:focus:ring-white/5 focus:border-black dark:focus:border-white dark:text-white resize-none"
              />
            </div>
            <div className="flex gap-4">
              <button onClick={prevStep} className="flex-1 py-4 border border-gray-200 dark:border-gray-800 rounded-2xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 dark:text-white">Back</button>
              <button 
                onClick={() => onComplete(formData)}
                className="flex-[2] py-4 bg-black dark:bg-white text-white dark:text-black rounded-2xl font-semibold hover:bg-gray-800 dark:hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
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

const ResultsDisplay = ({ 
  result, 
  onReset, 
  onUpgrade, 
  onSave,
  onViewRole,
  isSaved 
}: { 
  result: PivotResult, 
  onReset: () => void, 
  onUpgrade: () => void,
  onSave: () => void,
  onViewRole: (role: PivotResult["suggestedRoles"][0]) => void,
  isSaved: boolean
}) => {
  const [isPremium, setIsPremium] = useState(false);
  const [hasUsedFreeCredit, setHasUsedFreeCredit] = useState(() => {
    return localStorage.getItem("pivotai_free_credit_used") === "true";
  });

  // Sort roles by skill match descending
  const sortedRoles = [...(result.suggestedRoles || [])].sort((a, b) => b.skillMatch - a.skillMatch);

  // Mark free credit as used on first mount of results
  React.useEffect(() => {
    if (!hasUsedFreeCredit) {
      localStorage.setItem("pivotai_free_credit_used", "true");
    }
  }, [hasUsedFreeCredit]);

  // If they haven't used their free credit yet, they get the "Full Roadmap" (Action Plan) once.
  // Subsequent uses require Pro.
  const canSeeActionPlan = !hasUsedFreeCredit || isPremium;

  return (
    <div className="max-w-5xl mx-auto px-6 py-20">
      <div className="flex justify-between items-center mb-12">
        <button 
          onClick={onReset}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-black dark:text-gray-400 dark:hover:text-white transition-colors"
        >
          <ArrowRight size={16} className="rotate-180" /> Back to Home
        </button>
        <button 
          onClick={onSave}
          disabled={isSaved}
          className={`flex items-center gap-2 px-6 py-2 rounded-full border transition-all font-medium ${
            isSaved 
              ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-600 dark:text-green-400 cursor-default" 
              : "border-black dark:border-white dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black"
          }`}
        >
          {isSaved ? <CheckCircle2 size={18} /> : <Bookmark size={18} />}
          {isSaved ? "Saved to Profile" : "Save to Profile"}
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest ${
                result.riskLevel === "High" ? "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400" : 
                result.riskLevel === "Moderate" ? "bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400" : 
                "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400"
              }`}>
                {result.riskLevel} Disruption Risk
              </div>
              <span className="text-gray-400 dark:text-gray-500 text-sm italic">AI Impact Analysis</span>
            </div>
            <h2 className="text-4xl font-light tracking-tight mb-6 leading-tight dark:text-white">
              {result.riskReasoning}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-lg font-light mb-8">
              {result.encouragingMessage}
            </p>

            <div className="grid md:grid-cols-2 gap-8 mb-8">
              <div className="p-8 bg-gray-50 dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800">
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
              <div className="p-8 bg-gray-50 dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800">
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

            <div className="p-8 bg-blue-50/50 dark:bg-blue-900/10 rounded-3xl border border-blue-100 dark:border-blue-900/30">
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

          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-medium flex items-center gap-2 dark:text-white">
                <TrendingUp size={24} /> Suggested Pivot Paths
              </h3>
              {!isPremium && (
                <button 
                  onClick={() => onUpgrade()}
                  className="text-xs font-bold uppercase tracking-widest text-black dark:text-white border-b border-black dark:border-white pb-1 hover:opacity-50 transition-opacity"
                >
                  Unlock 7 Additional Paths
                </button>
              )}
            </div>
            <div className="grid gap-6">
              {sortedRoles.slice(0, isPremium ? 10 : 3).map((role, idx) => (
                <motion.div 
                  key={role.title}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  onClick={() => onViewRole(role)}
                  className="p-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl hover:border-black dark:hover:border-white transition-all group cursor-pointer relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity dark:text-white">
                    <ArrowRight size={20} />
                  </div>
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h4 className="text-xl font-semibold mb-2 dark:text-white">{role.title}</h4>
                      <p className="text-gray-500 dark:text-gray-400 text-sm max-w-md">{role.description}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-light dark:text-white">{role.skillMatch}%</div>
                      <div className="text-[10px] uppercase font-bold text-gray-400 dark:text-gray-500 tracking-widest">Skill Match</div>
                    </div>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-8 pt-6 border-t border-gray-100 dark:border-gray-800">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-gray-400 dark:text-gray-500 tracking-widest block mb-3">Upskilling Required</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {role.requiredUpskilling?.map((item, idx) => (
                          <div key={idx} className="flex flex-col gap-1">
                            <span className="px-3 py-1.5 bg-gray-50 dark:bg-gray-800 rounded-lg text-xs font-medium border border-gray-100 dark:border-gray-700 dark:text-gray-300 truncate">
                              {item.skill}
                            </span>
                            <a 
                              href={item.url} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="text-[10px] text-blue-500 dark:text-blue-400 font-bold flex items-center gap-1 hover:underline ml-1"
                            >
                              <ExternalLink size={10} /> Find Courses
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-gray-400 dark:text-gray-500 tracking-widest block mb-3">Growth Potential</span>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{role.growthPotential}</p>
                    </div>
                  </div>
                </motion.div>
              ))}

              {!isPremium && (
                <div className="p-12 bg-gray-50 dark:bg-gray-900 border border-dashed border-gray-300 dark:border-gray-700 rounded-3xl flex flex-col items-center text-center">
                  <Lock className="text-gray-300 dark:text-gray-700 mb-4" size={32} />
                  <h4 className="text-lg font-medium mb-2 dark:text-white">Unlock Your Full Roadmap</h4>
                  <p className="text-gray-500 dark:text-gray-400 text-sm mb-6 max-w-xs">Get 7 more personalized pivot paths and a detailed 30-day action plan for all future analyses.</p>
                  <button 
                    onClick={() => onUpgrade()}
                    className="px-8 py-3 bg-black dark:bg-white text-white dark:text-black rounded-xl font-bold hover:bg-gray-800 dark:hover:bg-gray-200 transition-all"
                  >
                    Upgrade to Pro for $29
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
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

          <div className="p-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl shadow-sm">
            <h4 className="text-sm font-bold uppercase tracking-widest mb-6 flex items-center gap-2 dark:text-white">
              <MessageSquare size={16} /> Expert Support
            </h4>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 leading-relaxed">
              Want to talk to a human career coach specialized in AI transitions?
            </p>
            <button className="w-full py-3 bg-gray-100 dark:bg-gray-800 text-black dark:text-white rounded-xl font-bold text-sm hover:bg-gray-200 dark:hover:bg-gray-700 transition-all">
              Connect with an Expert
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
      <div className="fixed bottom-8 right-8">
        <button className="w-14 h-14 bg-black dark:bg-white text-white dark:text-black rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform group relative">
          <Sparkles size={24} />
          <span className="absolute right-full mr-4 px-3 py-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg text-xs font-bold text-black dark:text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
            Chat with AI Coach
          </span>
        </button>
      </div>
    </div>
  );
};

const LoadingState = () => (
  <div className="max-w-2xl mx-auto px-6 py-40 text-center">
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
      className="w-12 h-12 border-4 border-gray-100 dark:border-gray-800 border-t-black dark:border-t-white rounded-full mx-auto mb-8"
    />
    <h2 className="text-2xl font-light mb-4 dark:text-white">Analyzing Market Trends...</h2>
    <p className="text-gray-500 dark:text-gray-400 font-light">Our AI is mapping your skills to the future of work.</p>
  </div>
);

const RoleDeepDive = ({ 
  role, 
  onBack 
}: { 
  role: PivotResult["suggestedRoles"][0], 
  onBack: () => void 
}) => {
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-6 py-20">
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors mb-12"
      >
        <ArrowRight size={16} className="rotate-180" /> Back to Results
      </button>

      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest bg-black dark:bg-white text-white dark:text-black">
                Deep Dive
              </div>
              <div className="text-3xl font-light text-gray-400 dark:text-gray-500">{role.skillMatch}% Match</div>
            </div>
            <h2 className="text-6xl font-light tracking-tight mb-8 leading-tight dark:text-white">
              {role.title}
            </h2>
            <p className="text-2xl text-gray-600 dark:text-gray-400 leading-relaxed font-light mb-12">
              {role.description}
            </p>

            <div className="grid md:grid-cols-2 gap-12">
              <div className="p-10 bg-gray-50 dark:bg-gray-900 rounded-[40px] border border-gray-100 dark:border-gray-800">
                <h3 className="text-sm font-bold uppercase tracking-widest mb-8 flex items-center gap-2 dark:text-white">
                  <GraduationCap size={18} /> Required Upskilling
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {role.requiredUpskilling?.map((item, idx) => (
                    <div key={idx} className="flex flex-col gap-1">
                      <span className="px-3 py-2 bg-gray-50 dark:bg-gray-800 rounded-lg text-xs font-medium border border-gray-100 dark:border-gray-700 dark:text-gray-300">
                        {item.skill}
                      </span>
                      <a 
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] text-blue-500 dark:text-blue-400 font-bold flex items-center gap-1 hover:underline ml-1"
                      >
                        <ExternalLink size={10} /> Recommended Courses
                      </a>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-10 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-[40px]">
                <h3 className="text-sm font-bold uppercase tracking-widest mb-8 flex items-center gap-2 dark:text-white">
                  <TrendingUp size={18} /> Growth Potential
                </h3>
                <p className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
                  {role.growthPotential}
                </p>
                <div className="mt-12 pt-8 border-t border-gray-100 dark:border-gray-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-400 dark:text-gray-500">Market Demand</span>
                    <span className="text-sm font-bold dark:text-white">High</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div className="w-[85%] h-full bg-black dark:bg-white rounded-full" />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="p-12 bg-black dark:bg-white text-white dark:text-black rounded-[50px]">
            <h3 className="text-2xl font-medium mb-8">Day in the Life: {role.title}</h3>
            <div className="space-y-8">
              <div className="flex gap-6">
                <div className="text-gray-500 dark:text-gray-400 font-mono text-sm pt-1">09:00</div>
                <div>
                  <h4 className="font-medium mb-2">Morning Strategy & Review</h4>
                  <p className="text-sm text-gray-400 dark:text-gray-600 leading-relaxed">Reviewing AI-generated insights and adjusting project roadmaps based on latest market shifts.</p>
                </div>
              </div>
              <div className="flex gap-6">
                <div className="text-gray-500 dark:text-gray-400 font-mono text-sm pt-1">11:30</div>
                <div>
                  <h4 className="font-medium mb-2">Cross-functional Collaboration</h4>
                  <p className="text-sm text-gray-400 dark:text-gray-600 leading-relaxed">Syncing with engineering and design teams to ensure human-centric AI implementation.</p>
                </div>
              </div>
              <div className="flex gap-6">
                <div className="text-gray-500 dark:text-gray-400 font-mono text-sm pt-1">14:00</div>
                <div>
                  <h4 className="font-medium mb-2">Deep Work & Upskilling</h4>
                  <p className="text-sm text-gray-400 dark:text-gray-600 leading-relaxed">Dedicated time for technical implementation and staying ahead of emerging tech trends.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="p-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl shadow-sm">
            <h4 className="text-sm font-bold uppercase tracking-widest mb-6 dark:text-white">Salary Range</h4>
            <div className="text-4xl font-light mb-2 dark:text-white">$110k - $165k</div>
            <p className="text-xs text-gray-400 dark:text-gray-500">Average based on 2026 market data</p>
          </div>

          <div className="p-8 bg-gray-50 dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800">
            <h4 className="text-sm font-bold uppercase tracking-widest mb-6 dark:text-white">Top Companies Hiring</h4>
            <div className="flex flex-wrap gap-3">
              {["OpenAI", "Anthropic", "Google", "Meta", "Stripe", "Airbnb"].map(c => (
                <span key={c} className="px-3 py-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-medium dark:text-gray-300">{c}</span>
              ))}
            </div>
          </div>

          <button className="w-full py-6 bg-black dark:bg-white text-white dark:text-black rounded-[32px] font-bold text-lg hover:bg-gray-800 dark:hover:bg-gray-200 transition-all flex items-center justify-center gap-3 shadow-xl">
            Apply to Open Roles <ExternalLink size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

const Modal = ({ isOpen, onClose, children }: { isOpen: boolean, onClose: () => void, children: React.ReactNode }) => (
  <AnimatePresence>
    {isOpen && (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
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
          className="relative bg-white dark:bg-gray-900 w-full max-w-lg rounded-[40px] p-10 shadow-2xl overflow-hidden"
        >
          <button onClick={onClose} className="absolute top-6 right-6 text-gray-400 hover:text-black dark:hover:text-white">
            <X size={24} />
          </button>
          {children}
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

const ProfileSection = ({ 
  savedResults, 
  onViewResult, 
  onDeleteResult 
}: { 
  savedResults: SavedResult[], 
  onViewResult: (result: SavedResult) => void,
  onDeleteResult: (id: string) => void
}) => (
  <div className="max-w-5xl mx-auto px-6 py-20">
    <div className="flex items-center justify-between mb-12">
      <div>
        <h2 className="text-4xl font-light tracking-tight mb-2 dark:text-white">My Profile</h2>
        <p className="text-gray-500 dark:text-gray-400">Manage your saved career assessments and roadmaps.</p>
      </div>
      <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-2xl flex items-center justify-center">
        <User size={32} className="text-gray-400 dark:text-gray-500" />
      </div>
    </div>

    {savedResults.length === 0 ? (
      <div className="p-20 bg-gray-50 dark:bg-gray-900 border border-dashed border-gray-200 dark:border-gray-800 rounded-[40px] text-center">
        <History size={48} className="text-gray-300 dark:text-gray-700 mx-auto mb-6" />
        <h3 className="text-xl font-medium mb-2 dark:text-white">No saved assessments yet</h3>
        <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-sm mx-auto">
          Start your first career pivot analysis to see your history and saved roadmaps here.
        </p>
      </div>
    ) : (
      <div className="grid gap-6">
        {savedResults.map((item) => (
          <motion.div 
            key={item.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-8 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl hover:border-black dark:hover:border-white transition-all group flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
          >
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded text-[10px] font-bold uppercase tracking-widest dark:text-gray-300">
                  {item.assessment.isLaidOff ? "Offboarding" : "Career Pivot"}
                </span>
                <span className="text-xs text-gray-400 dark:text-gray-500">{new Date(item.date).toLocaleDateString()}</span>
              </div>
              <h3 className="text-xl font-medium mb-1 dark:text-white">{item.assessment.currentRole}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {item.result.riskLevel} Risk • {item.result.suggestedRoles.length} Paths Found
              </p>
            </div>
            <div className="flex items-center gap-3 w-full md:w-auto">
              <button 
                onClick={() => onViewResult(item)}
                className="flex-1 md:flex-none px-6 py-3 bg-black dark:bg-white text-white dark:text-black rounded-xl font-semibold hover:bg-gray-800 dark:hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
              >
                View Roadmap <ArrowRight size={16} />
              </button>
              <button 
                onClick={() => onDeleteResult(item.id)}
                className="p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-xl transition-all"
              >
                <Trash2 size={20} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    )}
  </div>
);

export default function App() {
  const [view, setView] = useState<"hero" | "form" | "loading" | "results" | "pricing" | "enterprise" | "profile" | "deep-dive">("hero");
  const [mode, setMode] = useState<"pivot" | "offboard">("pivot");
  const [currentAssessment, setCurrentAssessment] = useState<CareerAssessment | null>(null);
  const [result, setResult] = useState<PivotResult | null>(null);
  const [selectedRole, setSelectedRole] = useState<PivotResult["suggestedRoles"][0] | null>(null);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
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

  const handleStart = (m: "pivot" | "offboard" = "pivot") => {
    setMode(m);
    setView("form");
  };

  const handleComplete = async (data: CareerAssessment) => {
    setCurrentAssessment(data);
    setView("loading");
    try {
      const analysis = await analyzeCareerPivot(data);
      setResult(analysis);
      setView("results");
    } catch (error) {
      console.error("Analysis failed:", error);
      setView("hero");
      alert("Something went wrong. Please try again.");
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

  const handleViewRole = (role: PivotResult["suggestedRoles"][0]) => {
    setSelectedRole(role);
    setView("deep-dive");
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD] dark:bg-black text-black dark:text-white font-sans selection:bg-black selection:text-white transition-colors duration-300">
      <Navbar 
        onNavigate={setView} 
        darkMode={darkMode} 
        toggleDarkMode={() => setDarkMode(!darkMode)} 
      />
      
      <main>
        <AnimatePresence mode="wait">
          {view === "hero" && (
            <motion.div key="hero" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Hero onStart={handleStart} />
            </motion.div>
          )}

          {view === "pricing" && (
            <motion.div key="pricing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <PricingSection onStart={() => handleStart("pivot")} />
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
              />
            </motion.div>
          )}
          
          {view === "form" && (
            <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <AssessmentForm mode={mode} onComplete={handleComplete} />
            </motion.div>
          )}

          {view === "loading" && (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <LoadingState />
            </motion.div>
          )}

          {view === "results" && result && (
            <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <ResultsDisplay 
                result={result} 
                onReset={() => setView("hero")} 
                onUpgrade={() => setIsUpgradeModalOpen(true)}
                onSave={saveResult}
                onViewRole={handleViewRole}
                isSaved={isCurrentResultSaved}
              />
            </motion.div>
          )}

          {view === "deep-dive" && selectedRole && (
            <motion.div key="deep-dive" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <RoleDeepDive 
                role={selectedRole} 
                onBack={() => setView("results")} 
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Modal isOpen={isUpgradeModalOpen} onClose={() => setIsUpgradeModalOpen(false)}>
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-3xl flex items-center justify-center mx-auto mb-6 dark:text-white">
            <Lock size={32} />
          </div>
          <h3 className="text-2xl font-medium mb-4 dark:text-white">Unlock Your Full Roadmap</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-8 font-light">
            Get the complete analysis including 2 more pivot paths, a detailed 30-day action plan, and affiliate discounts on top courses.
          </p>
          <div className="space-y-4">
            <button className="w-full py-4 bg-black dark:bg-white text-white dark:text-black rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-gray-800 dark:hover:bg-gray-200 transition-all">
              <CreditCard size={18} /> Pay $29 Once
            </button>
            <p className="text-[10px] text-gray-400 dark:text-gray-500 uppercase font-bold tracking-widest">Secure Payment via Stripe</p>
          </div>
        </div>
      </Modal>

      <footer className="border-t border-gray-100 dark:border-gray-800 py-12 mt-20">
        <div className="max-w-5xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2 font-semibold text-lg opacity-50 dark:text-white">
            <RefreshCcw size={18} />
            <span>PivotAI</span>
          </div>
          <div className="flex gap-8 text-sm text-gray-400 dark:text-gray-500">
            <a href="#" className="hover:text-black dark:hover:text-white">Privacy</a>
            <a href="#" className="hover:text-black dark:hover:text-white">Terms</a>
            <a href="#" className="hover:text-black dark:hover:text-white">Contact</a>
          </div>
          <p className="text-sm text-gray-400 dark:text-gray-500">© 2026 PivotAI. Empowering the workforce.</p>
        </div>
      </footer>
    </div>
  );
}
