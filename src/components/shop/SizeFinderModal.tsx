"use client";

import React, { useState } from "react";
import { Ruler, Check } from "lucide-react";
import { SIZE_CHART, type KurtiSize } from "@/lib/config/store";

export function SizeFinder({
  onSelectSize,
}: {
  onSelectSize?: (size: KurtiSize) => void;
}) {
  const [unit, setUnit] = useState<"in" | "cm">("in");
  const [bust, setBust] = useState("");
  const [waist, setWaist] = useState("");
  const [hip, setHip] = useState("");
  const [result, setResult] = useState<{
    size: KurtiSize;
    note: string;
  } | null>(null);

  function toInches(val: number) {
    return unit === "cm" ? val / 2.54 : val;
  }

  function handleCalculate(e: React.FormEvent) {
    e.preventDefault();
    const b = toInches(parseFloat(bust) || 0);
    const w = toInches(parseFloat(waist) || 0);
    const h = toInches(parseFloat(hip) || 0);
    if (!b && !w && !h) return;

    // Find smallest size that accommodates all provided measurements comfortably
    const match =
      SIZE_CHART.find(
        (row) =>
          (b === 0 || b <= row.bust + 0.5) &&
          (w === 0 || w <= row.waist + 0.5) &&
          (h === 0 || h <= row.hip + 0.5)
      ) || SIZE_CHART[SIZE_CHART.length - 1];

    const largestFit =
      b > match.bust + 1 || h > match.hip + 1
        ? "If you prefer a relaxed drape, consider sizing up one."
        : "Matched to your fullest body measurement for an effortless, breathable fit.";

    setResult({ size: match.size, note: largestFit });
  }

  return (
    <div className="border border-border-hairline bg-ivory-soft/60 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Ruler className="h-4 w-4 text-gold-text" strokeWidth={1.6} />
          <h3 className="font-display text-2xl font-medium text-ink">
            Atelier Size Finder
          </h3>
        </div>
        <div className="inline-flex border border-border-hairline bg-ivory text-[11px] font-medium uppercase">
          <button
            type="button"
            onClick={() => setUnit("in")}
            className={`px-3 py-1 ${unit === "in" ? "bg-wine text-ivory" : "text-ink-muted"}`}
          >
            Inches
          </button>
          <button
            type="button"
            onClick={() => setUnit("cm")}
            className={`px-3 py-1 ${unit === "cm" ? "bg-wine text-ivory" : "text-ink-muted"}`}
          >
            CM
          </button>
        </div>
      </div>

      <p className="mt-2 text-xs text-ink-muted">
        Enter your body measurements below to find your recommended NITKI size (XS–6XL).
      </p>

      <form
        onSubmit={handleCalculate}
        className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        <div>
          <label className="mb-1 block text-[10px] font-semibold tracking-[0.16em] text-ink-muted uppercase">
            Bust ({unit})
          </label>
          <input
            type="number"
            step="0.5"
            min={unit === "in" ? 28 : 70}
            max={unit === "in" ? 60 : 155}
            value={bust}
            onChange={(e) => setBust(e.target.value)}
            placeholder={unit === "in" ? "e.g. 36" : "e.g. 91"}
            className="w-full border border-border-hairline bg-ivory px-3 py-2.5 text-sm focus:border-wine focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-[10px] font-semibold tracking-[0.16em] text-ink-muted uppercase">
            Waist ({unit})
          </label>
          <input
            type="number"
            step="0.5"
            min={unit === "in" ? 22 : 55}
            max={unit === "in" ? 56 : 145}
            value={waist}
            onChange={(e) => setWaist(e.target.value)}
            placeholder={unit === "in" ? "e.g. 30" : "e.g. 76"}
            className="w-full border border-border-hairline bg-ivory px-3 py-2.5 text-sm focus:border-wine focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-[10px] font-semibold tracking-[0.16em] text-ink-muted uppercase">
            Hip ({unit})
          </label>
          <input
            type="number"
            step="0.5"
            min={unit === "in" ? 30 : 75}
            max={unit === "in" ? 64 : 165}
            value={hip}
            onChange={(e) => setHip(e.target.value)}
            placeholder={unit === "in" ? "e.g. 39" : "e.g. 99"}
            className="w-full border border-border-hairline bg-ivory px-3 py-2.5 text-sm focus:border-wine focus:outline-none"
          />
        </div>

        <button
          type="submit"
          className="sm:col-span-3 bg-wine px-6 py-3 text-xs font-semibold tracking-[0.2em] text-ivory uppercase transition-colors hover:bg-wine-deep"
        >
          Find My Size
        </button>
      </form>

      {result && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border border-emerald/30 bg-ivory p-4">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.18em] text-emerald uppercase">
              Recommended Size
            </p>
            <p className="font-display text-3xl font-semibold text-ink">
              {result.size}
            </p>
            <p className="mt-0.5 text-xs text-ink-muted">{result.note}</p>
          </div>
          {onSelectSize && (
            <button
              type="button"
              onClick={() => onSelectSize(result.size)}
              className="inline-flex items-center gap-1.5 border border-emerald px-4 py-2 text-[11px] font-semibold tracking-[0.16em] text-emerald uppercase hover:bg-emerald hover:text-ivory"
            >
              <Check className="h-3.5 w-3.5" />
              Select {result.size}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
