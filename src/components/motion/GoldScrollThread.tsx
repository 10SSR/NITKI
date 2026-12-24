"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Signature NITKI Element:
 * A delicate antique-gold silk thread (#B8934A) that draws itself down
 * the margin as the user scrolls, connecting every chapter of the page.
 */
export function GoldScrollThread() {
  const pathRef = useRef<SVGPathElement | null>(null);
  const needleRef = useRef<SVGCircleElement | null>(null);

  useEffect(() => {
    const path = pathRef.current;
    if (!path) return;

    const length = path.getTotalLength();
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      path.style.strokeDasharray = "none";
      path.style.strokeDashoffset = "0";
      return;
    }

    gsap.set(path, {
      strokeDasharray: length,
      strokeDashoffset: length,
    });

    const st = ScrollTrigger.create({
      trigger: document.documentElement,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.6,
      onUpdate: (self) => {
        const offset = length * (1 - self.progress);
        path.style.strokeDashoffset = `${offset}`;
        if (needleRef.current) {
          const pt = path.getPointAtLength(length * self.progress);
          needleRef.current.setAttribute("cx", `${pt.x}`);
          needleRef.current.setAttribute("cy", `${pt.y}`);
        }
      },
    });

    return () => {
      st.kill();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-y-0 left-3 z-20 hidden w-8 md:block lg:left-5"
    >
      <svg
        viewBox="0 0 32 1000"
        preserveAspectRatio="none"
        className="h-full w-full overflow-visible"
        fill="none"
      >
        <path
          d="M16 0 C 26 110, 6 220, 16 340 C 26 460, 6 580, 16 700 C 26 820, 6 920, 16 1000"
          stroke="#B8934A"
          strokeOpacity="0.16"
          strokeWidth="1"
        />
        <path
          ref={pathRef}
          d="M16 0 C 26 110, 6 220, 16 340 C 26 460, 6 580, 16 700 C 26 820, 6 920, 16 1000"
          stroke="#B8934A"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle
          ref={needleRef}
          cx="16"
          cy="0"
          r="3"
          fill="#B8934A"
          stroke="#F7F1E8"
          strokeWidth="1"
        />
      </svg>
    </div>
  );
}
