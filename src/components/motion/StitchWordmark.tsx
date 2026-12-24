"use client";

import React from "react";
import { motion } from "motion/react";

/**
 * Stitch-by-stitch NITKI SVG wordmark reveal.
 * Runs cleanly on mount while keeping Hero CTAs interactive immediately.
 */
export function StitchWordmark({ className = "" }: { className?: string }) {
  const letters = [
    // N
    "M20 118 L20 22 L76 118 L76 22",
    // I
    "M118 22 L118 118 M104 22 L132 22 M104 118 L132 118",
    // T
    "M158 22 L222 22 M190 22 L190 118",
    // K
    "M252 22 L252 118 M306 22 L252 72 L310 118",
    // I
    "M346 22 L346 118 M332 22 L360 22 M332 118 L360 118",
  ];

  return (
    <div className={className} aria-label="NITKI">
      <svg
        viewBox="0 0 380 140"
        className="h-auto w-full max-w-[540px] overflow-visible"
        fill="none"
        role="img"
        aria-hidden="true"
      >
        {letters.map((d, idx) => (
          <motion.path
            key={idx}
            d={d}
            stroke="#F7F1E8"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0, opacity: 0.25 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{
              duration: 0.9,
              delay: 0.12 * idx,
              ease: [0.22, 1, 0.36, 1],
            }}
          />
        ))}
        {/* Fine gold running stitch accent line underneath */}
        <motion.path
          d="M20 132 L360 132"
          stroke="#B8934A"
          strokeWidth="1.2"
          strokeDasharray="6 5"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 0.9 }}
          transition={{ duration: 1.1, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
    </div>
  );
}
