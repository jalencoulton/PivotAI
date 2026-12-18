import React from "react";
import { motion } from "motion/react";
import { Loader2 } from "lucide-react";

interface ProgressOverlayProps {
  progress: number;
  status: string;
  subtitle?: string;
  fullscreen?: boolean;
}

export const ProgressOverlay: React.FC<ProgressOverlayProps> = ({
  progress,
  status,
  subtitle = "Please wait while our AI is processing.",
  fullscreen = false,
}) => {
  const content = (
    <div className="flex flex-col items-center justify-center text-center p-6 sm:p-8 bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800/80 rounded-3xl sm:rounded-[40px] shadow-sm max-w-xl w-full mx-auto">
      {/* Dynamic Circular Progress Indicator */}
      <div className="relative w-28 h-28 mb-8 flex items-center justify-center">
        <svg className="w-28 h-28 transform -rotate-90">
          {/* Background circle */}
          <circle
            cx="56"
            cy="56"
            r="48"
            stroke="currentColor"
            strokeWidth="5"
            className="text-gray-100 dark:text-gray-800"
            fill="transparent"
          />
          {/* Foreground progress path with smooth transition */}
          <motion.circle
            cx="56"
            cy="56"
            r="48"
            stroke="currentColor"
            strokeWidth="5"
            className="text-black dark:text-white"
            fill="transparent"
            strokeDasharray={2 * Math.PI * 48}
            animate={{
              strokeDashoffset: 2 * Math.PI * 48 * (1 - progress / 100),
            }}
            transition={{ type: "tween", ease: "easeInOut", duration: 0.2 }}
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute text-xl font-bold font-mono text-black dark:text-white">
          {progress}%
        </span>
      </div>

      <h4 className="text-xl font-medium dark:text-white mb-2 leading-snug">
        {status}
      </h4>
      <p className="text-gray-500 dark:text-gray-400 text-sm max-w-sm mb-6">
        {subtitle}
      </p>

      {/* Sleek Horizontal bar indicator as feedback */}
      <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-black dark:bg-white"
          animate={{ width: `${progress}%` }}
          transition={{ type: "tween", ease: "easeInOut", duration: 0.2 }}
        />
      </div>
    </div>
  );

  if (fullscreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-50/90 dark:bg-gray-900/90 backdrop-blur-sm p-6">
        <div className="w-full max-w-md">{content}</div>
      </div>
    );
  }

  return (
    <div className="py-12 px-6 flex items-center justify-center w-full">
      <div className="w-full max-w-lg">{content}</div>
    </div>
  );
};
