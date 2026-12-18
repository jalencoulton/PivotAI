import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, ChevronLeft, X, Compass, CheckCircle2, Sparkles } from 'lucide-react';

export interface TourStep {
  targetKey: string;
  badge: string;
  title: string;
  description: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    targetKey: 'risk-overview',
    badge: 'Step 1 of 5 · Risk Analysis',
    title: 'AI Disruption Risk & Human Edge',
    description: 'PivotAI evaluates task automation probability for your specific role while isolating your irreplaceable human differentiators like strategic judgment and empathy.'
  },
  {
    targetKey: 'pivot-paths-preview',
    badge: 'Step 2 of 5 · Pivot Matches',
    title: 'Dynamic & Ranked Career Paths',
    description: 'Explore high-growth transition roles ranked strictly by your skill overlap, paired with real hiring employers, 2026 compensation bands, and direct LinkedIn job applications.'
  },
  {
    targetKey: 'infinite-roles',
    badge: 'Step 3 of 5 · Infinite Discovery',
    title: 'Dynamic & Infinite Role Generator',
    description: 'Not limited to standard roles! Click "Generate 3 More Custom Career Paths" to procedurally synthesize endless custom career transitions tailored specifically to your background.'
  },
  {
    targetKey: 'roadmap-action-plan',
    badge: 'Step 4 of 5 · Action Plan',
    title: '30-Day Transition Roadmap',
    description: 'Follow concrete, week-by-week milestones from skill acquisition to portfolio case studies and hiring outreach.'
  },
  {
    targetKey: 'ai-career-coach-card',
    badge: 'Step 5 of 5 · Acceleration Suite',
    title: 'AI Career Coach & Deep Dive',
    description: 'Access 24/7 personalized coaching, ATS resume optimization, skills gap benchmarking, and voice mock interview prep with zero restrictions.'
  }
];

interface ProductTourProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProductTour: React.FC<ProductTourProps> = ({ isOpen, onClose }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setCurrentStepIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentStepIndex]);

  // Highlight and smoothly scroll target element into view without obscuring it
  useEffect(() => {
    if (!isOpen) return;
    const currentStep = TOUR_STEPS[currentStepIndex];
    if (currentStep) {
      const el = document.querySelector(`[data-tour="${currentStep.targetKey}"]`) as HTMLElement;
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('tour-spotlight-active');
        return () => {
          el.classList.remove('tour-spotlight-active');
        };
      }
    }
  }, [isOpen, currentStepIndex]);

  if (!isOpen) return null;

  const currentStep = TOUR_STEPS[currentStepIndex];
  const isFirst = currentStepIndex === 0;
  const isLast = currentStepIndex === TOUR_STEPS.length - 1;

  const handleNext = () => {
    if (isLast) {
      onClose();
    } else {
      setCurrentStepIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (!isFirst) {
      setCurrentStepIndex(prev => prev - 1);
    }
  };

  return (
    <>
      {/* Non-intrusive style injection for the live spotlight element */}
      <style>{`
        .tour-spotlight-active {
          outline: 3px solid #3b82f6 !important;
          outline-offset: 4px !important;
          box-shadow: 0 0 30px rgba(59, 130, 246, 0.35) !important;
          transition: outline 0.2s ease-in-out, box-shadow 0.2s ease-in-out !important;
        }
      `}</style>

      {/* Floating Guided Tour Card */}
      <AnimatePresence>
        <motion.div
          key={currentStepIndex}
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="fixed bottom-20 left-3 right-3 mx-auto md:left-auto md:bottom-6 md:right-6 z-[9999] md:w-[90vw] max-w-md bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl rounded-3xl border border-blue-500/30 dark:border-blue-400/30 shadow-2xl p-5 sm:p-6 overflow-hidden select-none pointer-events-auto"
        >
          {/* Subtle top indicator bar */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500" />

          {/* Header */}
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400">
                <Compass size={16} />
              </span>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  {currentStep.badge}
                </span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              title="Close tour (Esc)"
              aria-label="Close tour"
            >
              <X size={18} />
            </button>
          </div>

          {/* Content */}
          <div className="mb-5 sm:mb-6">
            <h3 className="text-base sm:text-lg font-bold tracking-tight text-gray-900 dark:text-white mb-1.5 sm:mb-2">
              {currentStep.title}
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
              {currentStep.description}
            </p>
          </div>

          {/* Progress dots & controls */}
          <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-800">
            {/* Dots */}
            <div className="flex items-center gap-1.5">
              {TOUR_STEPS.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentStepIndex(idx)}
                  className={`h-2 rounded-full transition-all ${
                    idx === currentStepIndex 
                      ? 'w-5 bg-blue-600 dark:bg-blue-400' 
                      : 'w-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300'
                  }`}
                  aria-label={`Go to step ${idx + 1}`}
                />
              ))}
            </div>

            {/* Buttons */}
            <div className="flex items-center gap-2">
              {!isFirst && (
                <button
                  onClick={handlePrev}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft size={14} /> Back
                </button>
              )}

              <button
                onClick={handleNext}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                {isLast ? (
                  <>
                    <span>Done</span>
                    <CheckCircle2 size={14} />
                  </>
                ) : (
                  <>
                    <span>Next</span>
                    <ChevronRight size={14} />
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </>
  );
};
