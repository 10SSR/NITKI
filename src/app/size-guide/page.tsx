import React from "react";
import { SizeFinder } from "@/components/shop/SizeFinderModal";
import { SIZE_CHART } from "@/lib/config/store";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Size Guide & Finder",
  description: "Find your exact NITKI kurti size from XS to 6XL.",
  path: "/size-guide",
});

export default function SizeGuidePage() {
  return (
    <div className="pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-5xl px-6 lg:px-10">
        <p className="eyebrow text-gold-text">Fit &amp; Tailoring</p>
        <h1 className="mt-2 font-display text-4xl font-normal sm:text-5xl">
          Size Guide &amp; Finder
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-ink-muted">
          All measurements below are in inches (body measurements). For a more relaxed drape, consider sizing up one.
        </p>

        <div className="mt-10">
          <SizeFinder />
        </div>

        <div className="mt-12 overflow-x-auto border border-border-hairline">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-wine text-xs uppercase tracking-[0.16em] text-ivory">
              <tr>
                <th className="px-4 py-3.5">Size</th>
                <th className="px-4 py-3.5">Bust (in)</th>
                <th className="px-4 py-3.5">Waist (in)</th>
                <th className="px-4 py-3.5">Hip (in)</th>
                <th className="px-4 py-3.5">Shoulder (in)</th>
                <th className="px-4 py-3.5">Length (in)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-hairline bg-ivory tabular-nums">
              {SIZE_CHART.map((row) => (
                <tr key={row.size} className="hover:bg-ivory-soft/60">
                  <td className="px-4 py-3 font-semibold text-wine">{row.size}</td>
                  <td className="px-4 py-3">{row.bust}</td>
                  <td className="px-4 py-3">{row.waist}</td>
                  <td className="px-4 py-3">{row.hip}</td>
                  <td className="px-4 py-3">{row.shoulder}</td>
                  <td className="px-4 py-3">{row.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
