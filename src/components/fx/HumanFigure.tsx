"use client";

import { motion } from "framer-motion";

/**
 * Abstract "Current You" figure — a minimal filament silhouette dissolving
 * upward into particles. Used at the center of the Future Universe.
 */
export function HumanFigure({
  size = 220,
  color = "#e4e9f4",
  animate = true,
  className,
}: {
  size?: number;
  color?: string;
  animate?: boolean;
  className?: string;
}) {
  const particles = [
    [0, -118], [-10, -132], [8, -138], [-14, -150], [4, -156], [-6, -168], [12, -166],
  ];
  return (
    <svg width={size} height={size} viewBox="-140 -190 280 380" fill="none" className={className} aria-hidden>
      <defs>
        <linearGradient id="fy-fig" x1="0" y1="170" x2="0" y2="-140" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={color} stopOpacity="0.15" />
          <stop offset="0.55" stopColor={color} stopOpacity="0.9" />
          <stop offset="1" stopColor={color} stopOpacity="0.25" />
        </linearGradient>
      </defs>
      {/* head */}
      <motion.circle
        cx="0"
        cy="-62"
        r="17"
        stroke={color}
        strokeWidth="1.4"
        fill={color}
        fillOpacity="0.06"
        animate={animate ? { opacity: [0.7, 1, 0.7] } : undefined}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      />
      {/* torso + limbs */}
      <path
        d="M0 -45 C -4 -28 -10 -14 -8 2 M0 -45 C 4 -28 10 -14 8 2"
        stroke="url(#fy-fig)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path d="M-8 2 C -16 18 -22 26 -30 34" stroke="url(#fy-fig)" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M8 2 C 16 18 22 26 30 34" stroke="url(#fy-fig)" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M0 2 C 0 26 -2 38 -6 50" stroke="url(#fy-fig)" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M0 2 C 0 26 2 38 6 50" stroke="url(#fy-fig)" strokeWidth="1.4" strokeLinecap="round" />
      {/* ascending particles */}
      {particles.map(([x, y], i) => (
        <motion.circle
          key={i}
          cx={x}
          cy={y}
          r={i % 3 === 0 ? 1.6 : 1.0}
          fill={i % 4 === 0 ? "#7cc3e8" : color}
          fillOpacity={0.9}
          animate={animate ? { cy: [y, y - 26], opacity: [0.9, 0] } : undefined}
          transition={{
            duration: 2.4 + i * 0.35,
            repeat: Infinity,
            delay: i * 0.42,
            ease: "easeOut",
          }}
        />
      ))}
      {/* center glow */}
      <circle cx="0" cy="-30" r="70" fill={color} opacity="0.05" />
      <circle cx="0" cy="-30" r="42" fill={color} opacity="0.05" />
    </svg>
  );
}