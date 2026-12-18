import React, { useState } from "react";
import { X, Mail, Lock, ShieldCheck, AlertCircle, Check, Eye, EyeOff, User } from "lucide-react";
import { signInWithGoogle, signUpWithEmail, signInWithEmail, UserProfile } from "../services/firebase";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: UserProfile) => void;
}

type AuthMode = "signin" | "signup";

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLoginSuccess }) => {
  const [mode, setMode] = useState<AuthMode>("signin");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form Fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  if (!isOpen) return null;

  const resetFields = () => {
    setEmail("");
    setPassword("");
    setName("");
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsSubmitting(true);
    try {
      const userProfile = await signInWithGoogle();
      onLoginSuccess(userProfile);
      setSuccessMsg("Connected via Google Account successfully!");
      await new Promise((r) => setTimeout(r, 800));
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to sign in with Google.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email.trim() || !password.trim()) {
      setErrorMsg("Please fill in all required fields.");
      return;
    }

    if (mode === "signup" && !name.trim()) {
      setErrorMsg("Please enter your name.");
      return;
    }

    if (password.length < 8) {
      setErrorMsg("Password must be at least 8 characters.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === "signup") {
        const uProfile = await signUpWithEmail(email.trim(), password, name.trim());
        onLoginSuccess(uProfile);
        setSuccessMsg("Account created successfully!");
      } else {
        const uProfile = await signInWithEmail(email.trim(), password);
        onLoginSuccess(uProfile);
        setSuccessMsg("Signed in successfully!");
      }
      await new Promise((r) => setTimeout(r, 800));
      onClose();
    } catch (err: any) {
      let friendlyError = err.message || "An authentication error occurred.";
      if (typeof err.code === "string") {
        if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password" || err.code === "auth/user-not-found") {
          friendlyError = "Incorrect email or password. Please try again.";
        } else if (err.code === "auth/email-already-in-use") {
          friendlyError = "An account already exists with this email address.";
        } else if (err.code === "auth/invalid-email") {
          friendlyError = "Please enter a valid email address.";
        } else if (err.code === "auth/weak-password") {
          friendlyError = "Password must be at least 8 characters long.";
        } else if (err.code === "auth/configuration-not-found") {
          friendlyError = "Sign-In provider not found. Please verify that 'Email/Password' authentication is enabled in your Firebase console.";
        }
      }
      setErrorMsg(friendlyError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleMode = () => {
    resetFields();
    setMode(mode === "signin" ? "signup" : "signin");
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm select-none">
      <div className="bg-white dark:bg-gray-950 w-full max-w-[380px] max-h-[92dvh] overflow-y-auto rounded-3xl border border-gray-150 dark:border-gray-800 shadow-2xl p-5 sm:p-6 relative transition-all duration-300">
        
        {/* Compact close button */}
        <button 
          onClick={onClose}
          aria-label="Close sign in dialog"
          className="absolute top-3 right-3 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 dark:text-gray-500 hover:text-black dark:hover:text-white transition-colors cursor-pointer"
        >
          <X size={18} />
        </button>

        {/* Brand Header */}
        <div className="flex flex-col items-center text-center">
          <div className="w-10 h-10 bg-black dark:bg-white text-white dark:text-black rounded-xl flex items-center justify-center mb-2.5">
            <ShieldCheck size={20} />
          </div>
          <h2 className="text-xl font-medium tracking-tight dark:text-white">
            {mode === "signin" ? "Sign In" : "Sign Up"}
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 max-w-xs leading-relaxed">
            {mode === "signin"
              ? "Access your optimized resumes and AST job Match dashboards."
              : "Safeguard your career roadmap progress."}
          </p>
        </div>

        {/* Action Alerts */}
        {errorMsg && (
          <div className="p-2.5 my-3 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/40 rounded-xl text-red-600 dark:text-red-400 text-[11px] flex items-center gap-2 max-h-[80px] overflow-y-auto">
            <AlertCircle size={14} className="text-red-500 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-2.5 my-3 bg-green-50 dark:bg-green-950/20 border border-green-100 dark:border-green-900/40 rounded-xl text-green-650 dark:text-green-400 text-[11px] flex items-center gap-2">
            <Check size={14} className="text-green-500 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3 my-3 font-sans">
          {mode === "signup" && (
            <div className="space-y-1 animate-fade-in">
              <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest block font-sans">Full Name</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <User size={14} />
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jordan Ellis"
                  className="w-full pl-9 pr-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-150 dark:border-gray-800 focus:border-black dark:focus:border-white rounded-xl text-base sm:text-xs outline-none transition-colors dark:text-white font-sans"
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest block font-sans">Email Address</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <Mail size={14} />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jordan@domain.com"
                className="w-full pl-9 pr-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-150 dark:border-gray-800 focus:border-black dark:focus:border-white rounded-xl text-base sm:text-xs outline-none transition-colors dark:text-white font-sans"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest block font-sans">Password</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <Lock size={14} />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-11 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-150 dark:border-gray-800 focus:border-black dark:focus:border-white rounded-xl text-base sm:text-xs outline-none transition-colors dark:text-white font-sans"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-gray-400 hover:text-black dark:hover:text-white cursor-pointer"
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {mode === "signup" && (
              <p className="text-[9px] text-gray-400 dark:text-gray-500 mt-1 font-sans">Must be at least 8 characters.</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full min-h-[44px] py-2.5 bg-black dark:bg-white text-white dark:text-black font-semibold rounded-xl text-xs hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 mt-4 cursor-pointer font-sans"
          >
            {isSubmitting ? (
              <span className="animate-pulse">Processing...</span>
            ) : mode === "signup" ? (
              "Sign Up"
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        {/* Section Divider */}
        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-gray-150 dark:border-gray-850"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white dark:bg-gray-950 px-2.5 text-gray-450 dark:text-gray-500 font-sans text-[9px] tracking-wider font-semibold">
              Or continue with
            </span>
          </div>
        </div>

        {/* Gmail SSO Button */}
        <button
          onClick={handleGoogleSignIn}
          type="button"
          disabled={isSubmitting}
          className="w-full min-h-[44px] py-2.5 border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 text-black dark:text-white hover:bg-gray-55 dark:hover:bg-gray-800/65 font-medium rounded-xl text-xs transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 cursor-pointer font-sans"
        >
          {isSubmitting ? (
            <span className="animate-pulse">Authorizing...</span>
          ) : (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="52 42 88 66" className="w-5 h-4">
                <path fill="#4285f4" d="M58 108h14V74L52 59v43c0 3.32 2.69 6 6 6"/>
                <path fill="#34a853" d="M120 108h14c3.32 0 6-2.69 6-6V59l-20 15"/>
                <path fill="#fbbc04" d="M120 48v26l20-15v-8c0-7.42-8.47-11.65-14.4-7.2"/>
                <path fill="#ea4335" d="M72 74V48l24 18 24-18v26L96 92"/>
                <path fill="#c5221f" d="M52 51v8l20 15V48l-5.6-4.2c-5.94-4.45-14.4-.22-14.4 7.2"/>
              </svg>
              <span>Continue with Google</span>
            </>
          )}
        </button>

        {/* Toggle Mode Footer Link */}
        <div className="text-center mt-4">
          <button
            type="button"
            onClick={toggleMode}
            className="text-[11px] text-gray-500 dark:text-gray-450 hover:text-black dark:hover:text-white transition-colors underline underline-offset-4 cursor-pointer font-sans"
          >
            {mode === "signin"
              ? "Don't have an account? Sign Up"
              : "Already have an account? Sign In"}
          </button>
        </div>
      </div>
    </div>
  );
};
