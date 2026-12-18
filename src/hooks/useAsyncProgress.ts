import { useState, useEffect, useRef } from "react";

export interface AsyncProgress {
  progress: number;
  status: string;
  startProgress: (steps: string[], totalDurationMs?: number) => void;
  completeProgress: () => void;
  resetProgress: () => void;
}

export function useAsyncProgress(): AsyncProgress {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const intervalRef = useRef<any>(null);

  const startProgress = (steps: string[], totalDurationMs: number = 8000) => {
    setProgress(1);
    setStatus(steps[0] || "Parsing and optimizing...");
    if (intervalRef.current) clearInterval(intervalRef.current);

    const stepDuration = totalDurationMs / steps.length;
    let currentStepIdx = 0;
    const startTime = Date.now();

    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const percentTime = Math.min(99, Math.floor((elapsed / totalDurationMs) * 100));
      
      // Update step status based on time elapsed
      const stepIdx = Math.min(steps.length - 1, Math.floor((elapsed / totalDurationMs) * steps.length));
      if (stepIdx !== currentStepIdx && steps[stepIdx]) {
        currentStepIdx = stepIdx;
        setStatus(steps[stepIdx]);
      }

      // Smooth progression with slight logarithmic deceleration
      setProgress(percentTime);
    }, 100);
  };

  const completeProgress = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setProgress(100);
    setStatus("Completed successfully!");
  };

  const resetProgress = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setProgress(0);
    setStatus("");
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return { progress, status, startProgress, completeProgress, resetProgress };
}
