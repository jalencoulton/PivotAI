import React, { useMemo } from "react";
import * as d3 from "d3";

export interface RadarItem {
  skillName: string;
  current: number;   // 0-100
  required: number;  // 0-100
}

interface RadarChartProps {
  currentSkills: string[];
  missingSkills: { skill: string; importance: string }[];
  width?: number;
  height?: number;
}

export const RadarChart: React.FC<RadarChartProps> = ({
  currentSkills = [],
  missingSkills = [],
  width = 440,
  height = 400
}) => {
  // Construct dynamic dataset (5-7 standard dimensions) representing skills
  const data: RadarItem[] = useMemo(() => {
    const items: RadarItem[] = [];
    
    // Add up to 3 transferable/matching skills (Current: high, Required: high)
    const matchingCount = Math.min(3, currentSkills.length);
    for (let i = 0; i < matchingCount; i++) {
      items.push({
        skillName: currentSkills[i],
        current: 85 - (i * 3), // e.g. 85, 82, 79
        required: 90
      });
    }

    // Add up to 4 missing/gap skills (Current: low, Required: high)
    const gapCount = Math.min(4, missingSkills.length);
    for (let i = 0; i < gapCount; i++) {
      const importanceValue = missingSkills[i].importance;
      const requiredScore = importanceValue === "High" ? 95 : importanceValue === "Medium" ? 80 : 65;
      items.push({
        skillName: missingSkills[i].skill,
        current: Math.max(10, 30 - (i * 5)), // e.g., 30, 25, 20
        required: requiredScore
      });
    }

    // If dataset is extremely sparse, fill with standard placeholders to make the radar balanced
    while (items.length < 5) {
      const placeholders = ["Industry Expertise", "Strategic Adaptability", "System Architecture", "Leadership Alignment"];
      const name = placeholders[items.length % placeholders.length];
      if (!items.some(x => x.skillName === name)) {
        items.push({
          skillName: name,
          current: 60,
          required: 80
        });
      } else {
        items.push({
          skillName: `${name} ${items.length}`,
          current: 55,
          required: 75
        });
      }
    }

    // Return max 7 items to avoid cluttering
    return items.slice(0, 7);
  }, [currentSkills, missingSkills]);

  // Dimension settings
  const margin = 64;
  const cx = width / 2;
  const cy = height / 2;
  const rMax = Math.min(cx, cy) - margin;

  // D3 Scale to map percentages to pixel radii
  const rScale = useMemo(() => {
    return d3.scaleLinear()
      .domain([0, 100])
      .range([0, rMax]);
  }, [rMax]);

  const numAxes = data.length;

  // Compute coordinate points
  const axes = useMemo(() => {
    return data.map((d, i) => {
      const angle = (i * 2 * Math.PI) / numAxes - Math.PI / 2;
      return {
        ...d,
        angle,
        // Points on the outer rim (100% point)
        x: cx + rMax * Math.cos(angle),
        y: cy + rMax * Math.sin(angle),
        // Label position (slightly offset)
        labelX: cx + (rMax + 20) * Math.cos(angle),
        labelY: cy + (rMax + 20) * Math.sin(angle)
      };
    });
  }, [data, cx, cy, rMax, numAxes]);

  // Guidelines circles values
  const levels = [20, 40, 60, 80, 100];

  // Path generators
  const currentPathData = useMemo(() => {
    const points = data.map((d, i) => {
      const angle = (i * 2 * Math.PI) / numAxes - Math.PI / 2;
      const r = rScale(d.current);
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      return [x, y];
    });
    if (points.length === 0) return "";
    return points.map((p, i) => (i === 0 ? `M ${p[0]} ${p[1]}` : `L ${p[0]} ${p[1]}`)).join(" ") + " Z";
  }, [data, rScale, cx, cy, numAxes]);

  const requiredPathData = useMemo(() => {
    const points = data.map((d, i) => {
      const angle = (i * 2 * Math.PI) / numAxes - Math.PI / 2;
      const r = rScale(d.required);
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      return [x, y];
    });
    if (points.length === 0) return "";
    return points.map((p, i) => (i === 0 ? `M ${p[0]} ${p[1]}` : `L ${p[0]} ${p[1]}`)).join(" ") + " Z";
  }, [data, rScale, cx, cy, numAxes]);

  return (
    <div className="flex flex-col items-center justify-center p-4 sm:p-6 bg-gray-50/50 dark:bg-gray-900/40 rounded-3xl sm:rounded-[32px] border border-gray-150 dark:border-gray-800">
      <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 mb-4 sm:mb-6">
        <div className="flex items-center gap-2">
          <span className="w-3.5 h-3.5 bg-blue-500/20 border-2 border-blue-500 rounded-full inline-block" />
          <span className="text-[11px] font-semibold text-gray-550 dark:text-gray-300 uppercase tracking-widest">Current Level</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3.5 h-3.5 bg-purple-500/10 border-2 border-purple-500/60 border-dashed rounded-full inline-block" />
          <span className="text-[11px] font-semibold text-gray-550 dark:text-gray-300 uppercase tracking-widest">Required Target</span>
        </div>
      </div>

      <div className="relative w-full flex justify-center py-2 select-none">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-[440px] h-auto overflow-visible">
          {/* Radial Level Circles / Webbings */}
          {levels.map((level) => (
            <g key={level}>
              <circle
                cx={cx}
                cy={cy}
                r={rScale(level)}
                fill="none"
                className="stroke-gray-150 dark:stroke-gray-800 transition-colors"
                strokeWidth={1}
              />
              <text
                x={cx + 4}
                y={cy - rScale(level) - 4}
                className="fill-gray-400 dark:fill-gray-550 font-mono text-[9px] font-bold"
              >
                {level}%
              </text>
            </g>
          ))}

          {/* Spokes/Webbing Line Axes */}
          {axes.map((axis, i) => (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={axis.x}
              y2={axis.y}
              className="stroke-gray-150 dark:stroke-gray-800 transition-colors"
              strokeWidth={1}
            />
          ))}

          {/* Required Target Path */}
          <path
            d={requiredPathData || undefined}
            fill="rgba(147, 51, 234, 0.04)"
            stroke="rgba(147, 51, 234, 0.6)"
            strokeWidth={2}
            strokeDasharray="4 3"
            className="transition-all duration-700"
          />

          {/* Current Proficiency Path */}
          <path
            d={currentPathData || undefined}
            fill="rgba(59, 130, 246, 0.15)"
            stroke="#3b82f6"
            strokeWidth={2.5}
            className="transition-all duration-700"
          />

          {/* Active Skill Dot Markers */}
          {axes.map((axis, i) => {
            const currentR = rScale(axis.current);
            const currentX = cx + currentR * Math.cos(axis.angle);
            const currentY = cy + currentR * Math.sin(axis.angle);

            const requiredR = rScale(axis.required);
            const requiredX = cx + requiredR * Math.cos(axis.angle);
            const requiredY = cy + requiredR * Math.sin(axis.angle);

            return (
              <g key={i}>
                {/* Required Target Dot */}
                <circle
                  cx={requiredX}
                  cy={requiredY}
                  r={4}
                  className="fill-white stroke-purple-500"
                  strokeWidth={1.5}
                />
                
                {/* Current Dot */}
                <circle
                  cx={currentX}
                  cy={currentY}
                  r={5}
                  className="fill-blue-500 shadow-md stroke-white"
                  strokeWidth={1.5}
                />
              </g>
            );
          })}

          {/* Labels */}
          {axes.map((axis, i) => {
            // Determine text alignment based on horizontal orientation
            const isLeft = axis.labelX < cx - 10;
            const isRight = axis.labelX > cx + 10;
            const textAnchor = isLeft ? "end" : isRight ? "start" : "middle";

            // Push vertical labels slightly up or down to avoid clipping
            const isTop = axis.labelY < cy - 20;
            const dy = isTop ? "-0.4em" : "1em";

            return (
              <text
                key={i}
                x={axis.labelX}
                y={axis.labelY}
                dy={dy}
                textAnchor={textAnchor}
                className="fill-gray-700 dark:fill-gray-200 font-sans font-bold text-[10px] uppercase tracking-wider leading-relaxed"
              >
                {axis.skillName.length > 16 ? axis.skillName.substring(0, 14) + ".." : axis.skillName}
              </text>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
