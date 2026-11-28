"use client";

import React, { useState } from "react";
import { BarChart3, FlaskConical, Sprout, Droplets } from "lucide-react";
import { CROP_OPTIONS, CROP_PROFILES } from "@/lib/cropEngine";
import { CropName, SoilNPK } from "@/types/agriculture";

interface CropInsightsViewProps {
  currentCrop: CropName;
  currentNpk: SoilNPK;
}

const SOIL_YIELD_BENCHMARKS = [
  { soil: "Loamy Soil", score: 100, note: "Optimal drainage & nutrient retention" },
  { soil: "Black Soil", score: 98, note: "High moisture capacity & mineral rich" },
  { soil: "Silt Soil", score: 97, note: "Fertile alluvial texture" },
  { soil: "Clay Soil", score: 94, note: "Slow drainage; needs aeration" },
  { soil: "Peaty Soil", score: 91, note: "Rich organic matter; monitor pH" },
  { soil: "Sandy Soil", score: 87, note: "Fast leaching; split fertilizer doses" },
];

export default function CropInsightsView({
  currentCrop,
  currentNpk,
}: CropInsightsViewProps) {
  const [selectedCrop, setSelectedCrop] = useState<CropName>(currentCrop);
  const profile = CROP_PROFILES[selectedCrop];

  const nutrients = [
    {
      label: "Nitrogen (N)",
      current: currentNpk.n,
      ideal: profile.idealNpk.n,
      color: "bg-[#a3e635]",
    },
    {
      label: "Phosphorus (P)",
      current: currentNpk.p,
      ideal: profile.idealNpk.p,
      color: "bg-emerald-400",
    },
    {
      label: "Potassium (K)",
      current: currentNpk.k,
      ideal: profile.idealNpk.k,
      color: "bg-teal-400",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header & Crop Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-lg dark:border-white/10 dark:bg-[#121c27]/95">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-500/15 text-emerald-600 dark:text-[#a3e635]">
            <BarChart3 className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Crop &amp; Soil Nutrient Insights
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Compare your soil NPK profile against agronomy targets and soil
              suitability
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CROP_OPTIONS.map((crop) => (
            <button
              key={crop}
              type="button"
              onClick={() => setSelectedCrop(crop)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                selectedCrop === crop
                  ? "bg-gradient-to-r from-[#a3e635] to-[#65a30d] text-[#081509] shadow-sm"
                  : "border border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900 dark:border-white/10 dark:bg-[#0d1620] dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              {crop}
            </button>
          ))}
        </div>
      </div>

      {/* Two Chart Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* NPK Comparison */}
        <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-lg dark:border-white/10 dark:bg-[#121c27]/95">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-emerald-600 dark:text-[#a3e635]" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Your Soil NPK vs. {selectedCrop} Target
              </h3>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              kg / acre ratio
            </span>
          </div>

          <div className="space-y-5">
            {nutrients.map((item) => {
              const maxVal = Math.max(item.current, item.ideal, 90);
              const currentPct = Math.min(100, Math.round((item.current / maxVal) * 100));
              const idealPct = Math.min(100, Math.round((item.ideal / maxVal) * 100));

              return (
                <div key={item.label} className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {item.label}
                    </span>
                    <span className="font-mono text-slate-500 dark:text-slate-400">
                      Input: <strong className="text-slate-900 dark:text-white">{item.current}</strong> / Target:{" "}
                      <strong className="text-emerald-600 dark:text-[#a3e635]">{item.ideal}</strong>
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                      <div
                        className={`h-full rounded-full ${item.color} transition-all duration-500`}
                        style={{ width: `${currentPct}%` }}
                      />
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/5">
                      <div
                        className="h-full rounded-full bg-emerald-600/50 dark:bg-emerald-400/50 transition-all duration-500"
                        style={{ width: `${idealPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-center dark:border-white/10 dark:bg-[#0d1620]">
            <div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Optimal pH</p>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {profile.optimalPh[0]} – {profile.optimalPh[1]}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Temp Range</p>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {profile.optimalTemp[0]}–{profile.optimalTemp[1]} °C
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Rainfall</p>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {profile.optimalRainfall[0]}–{profile.optimalRainfall[1]} mm
              </p>
            </div>
          </div>
        </div>

        {/* Soil Type Yield Efficiency */}
        <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-lg dark:border-white/10 dark:bg-[#121c27]/95">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sprout className="h-4 w-4 text-emerald-600 dark:text-[#a3e635]" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Soil Type Yield Efficiency Index
              </h3>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Relative %
            </span>
          </div>

          <div className="space-y-3.5">
            {SOIL_YIELD_BENCHMARKS.map((item) => (
              <div key={item.soil} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {item.soil}
                  </span>
                  <span className="font-mono font-bold text-emerald-600 dark:text-[#a3e635]">
                    {item.score}%
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-[#a3e635]"
                    style={{ width: `${item.score}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {item.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Crop Reference Matrix Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-lg dark:border-white/10 dark:bg-[#121c27]/95">
        <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-4 dark:border-white/10">
          <Droplets className="h-4 w-4 text-emerald-600 dark:text-[#a3e635]" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Dataset Crop Baseline Matrix
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 dark:bg-[#0d1620] dark:text-slate-400">
              <tr>
                <th className="px-5 py-3 font-semibold">Crop</th>
                <th className="px-5 py-3 font-semibold">Expected Yield</th>
                <th className="px-5 py-3 font-semibold">Target N-P-K</th>
                <th className="px-5 py-3 font-semibold">Base Urea / TSP / MOP</th>
                <th className="px-5 py-3 font-semibold">Application Window</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/5">
              {CROP_OPTIONS.map((crop) => {
                const p = CROP_PROFILES[crop];
                return (
                  <tr
                    key={crop}
                    className="hover:bg-slate-50/70 dark:hover:bg-white/[0.03]"
                  >
                    <td className="px-5 py-3 font-bold text-slate-900 dark:text-white">
                      {crop}
                    </td>
                    <td className="px-5 py-3 font-mono text-emerald-600 dark:text-[#a3e635]">
                      {p.yieldRange[0]}–{p.yieldRange[1]} {p.yieldUnit}
                    </td>
                    <td className="px-5 py-3 font-mono text-slate-600 dark:text-slate-300">
                      {p.idealNpk.n} - {p.idealNpk.p} - {p.idealNpk.k}
                    </td>
                    <td className="px-5 py-3 text-slate-600 dark:text-slate-300">
                      {p.baseFertilizer.urea} / {p.baseFertilizer.tsp} /{" "}
                      {p.baseFertilizer.mop} kg/ac
                    </td>
                    <td className="px-5 py-3 text-slate-500 dark:text-slate-400">
                      {p.applicationTime}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
