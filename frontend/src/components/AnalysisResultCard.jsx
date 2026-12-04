"use client";

import React from "react";
import {
  Check,
  Sprout,
  Heart,
  TrendingUp,
  FlaskConical,
  Calendar,
  Settings,
  Leaf,
  AlertTriangle,
  Sparkles,
  Cpu,
} from "lucide-react";

export default function AnalysisResultCard({
  result,
  isAnalyzing,
  error = null,
  compact = false,
}) {
  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border border-emerald-500/45 bg-gradient-to-br from-[#0e4223] via-[#0a2917] to-[#071910] text-white shadow-[0_0_40px_rgba(16,185,129,0.14)] ${
        compact ? "h-full p-4 sm:p-5" : "p-5 sm:p-6"
      }`}
    >
      {/* Subtle botanical leaf corner accent */}
      <svg
        aria-hidden="true"
        viewBox="0 0 180 180"
        className="pointer-events-none absolute -bottom-6 -right-6 h-40 w-40 text-emerald-400/20"
        fill="currentColor"
      >
        <path d="M165 20C95 25 45 70 25 155c32-12 58-34 78-62-14 32-36 54-66 72 65 10 120-35 128-145z" />
      </svg>

      {/* Analyzing pulse overlay */}
      {isAnalyzing && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#071910]/85 backdrop-blur-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-lime-400/40 bg-lime-400/15 text-[#a3e635] animate-pulse">
            <SparklesSpinner />
          </div>
          <p className="mt-3 text-base font-semibold text-white">
            Running Live ML Inference...
          </p>
          <p className="mt-1 text-sm text-emerald-200/75">
            Evaluating NPK, pH, and climate with trained Python models
          </p>
        </div>
      )}

      {!result ? (
        <div className="relative z-10 flex flex-1 flex-col justify-between gap-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-emerald-400/35 bg-emerald-500/15 text-[#a3e635]">
                <Cpu className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                  Ready for AI Analysis
                </h2>
                <p className="text-sm text-emerald-100/75">
                  Dynamic prediction from your trained models
                </p>
              </div>
            </div>
            <span className="rounded-full border border-emerald-400/30 bg-black/25 px-3 py-1 text-xs font-semibold text-emerald-200">
              Awaiting Input
            </span>
          </div>

          <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-emerald-400/25 bg-black/20 px-6 py-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-lime-400/30 bg-lime-400/10 text-[#a3e635] shadow-[0_0_24px_rgba(163,230,53,0.18)]">
              <Sparkles className="h-8 w-8" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-white">
              No Static Result Shown
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-emerald-100/75">
              Adjust Nitrogen (N), Phosphorus (P), Potassium (K), Temperature,
              Humidity, pH, Rainfall, and Land Area on the left, then submit to
              get a live prediction.
            </p>

            {error && (
              <div className="mt-5 flex w-full max-w-md items-start gap-2.5 rounded-xl border border-rose-400/40 bg-rose-950/50 px-4 py-3 text-left text-sm text-rose-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div className="rounded-xl border border-emerald-400/15 bg-black/20 px-3.5 py-2.5">
              <p className="text-xs text-emerald-200/70">Crop Model</p>
              <p className="mt-0.5 text-sm font-bold text-[#a3e635]">
                Random Forest (99.5%)
              </p>
            </div>
            <div className="rounded-xl border border-emerald-400/15 bg-black/20 px-3.5 py-2.5">
              <p className="text-xs text-emerald-200/70">Yield Model</p>
              <p className="mt-0.5 text-sm font-bold text-[#a3e635]">
                SVM SVR (R² 0.987)
              </p>
            </div>
            <div className="rounded-xl border border-emerald-400/15 bg-black/20 px-3.5 py-2.5">
              <p className="text-xs text-emerald-200/70">Nutrient Plan</p>
              <p className="mt-0.5 text-sm font-bold text-white">
                Urea • TSP • MOP
              </p>
            </div>
          </div>
        </div>
      ) : (
        <ResultDetails result={result} error={error} compact={compact} />
      )}
    </div>
  );
}

function ResultDetails({ result, error, compact }) {
  const isHealthy = result.plantHealth === "Healthy";
  const showTotal = Math.abs(result.inputSnapshot.landArea - 1) > 0.01;
  const isCropRecMode = result.mode === "crop-recommendation";

  return (
    <div className={`relative z-10 ${compact ? "space-y-2.5" : "space-y-4"}`}>
      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-400/40 bg-rose-950/60 px-3.5 py-2.5 text-xs text-rose-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.5)]">
            <Check className="h-6 w-6 stroke-[3]" />
          </span>
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-[26px]">
              {isCropRecMode ? "Crop Predicted!" : "Analysis Complete!"}
            </h2>
            <p className="text-sm text-emerald-100/75 sm:text-base">
              Here&apos;s your personalized recommendation
            </p>
          </div>
        </div>

        <span className="shrink-0 rounded-full border border-emerald-400/30 bg-black/25 px-3 py-1 text-xs font-semibold text-emerald-200">
          {result.confidence}% Match
        </span>
      </div>

      {/* Crop preview & 3 summary metrics */}
      <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-12">
        <div
          className={`relative w-full overflow-hidden rounded-xl border border-emerald-400/25 bg-black/30 shadow-lg sm:col-span-6 ${
            compact ? "h-40" : "aspect-[4/3]"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={result.imageUrl}
            alt={`${result.cropIdentified} crop preview`}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="space-y-3.5 sm:col-span-6">
          <div className="flex items-start gap-3">
            <Sprout className="mt-0.5 h-5 w-5 shrink-0 text-[#a3e635]" />
            <div>
              <p className="text-sm text-emerald-200/75">
                {isCropRecMode ? "Recommended Crop" : "Crop Identified"}
              </p>
              <p className="text-lg font-bold text-white">
                {result.cropIdentified}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            {isHealthy ? (
              <Heart className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
            ) : (
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            )}
            <div>
              <p className="text-sm text-emerald-200/75">Plant Health</p>
              <p
                className={`text-lg font-bold ${
                  isHealthy ? "text-white" : "text-amber-300"
                }`}
              >
                {result.plantHealth}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <TrendingUp className="mt-0.5 h-5 w-5 shrink-0 text-[#a3e635]" />
            <div>
              <p className="text-sm text-emerald-200/75">Estimated Yield</p>
              <p className="flex items-center gap-1.5 text-lg font-bold text-white">
                <span>
                  {result.estimatedYieldMin} – {result.estimatedYieldMax}{" "}
                  {result.yieldUnit}
                </span>
                <TrendingUp className="h-4 w-4 text-[#a3e635]" />
              </p>
              {showTotal && (
                <p className="text-xs text-emerald-300/80">
                  Total ({result.inputSnapshot.landArea} ac):{" "}
                  {result.totalEstimatedYieldMin} –{" "}
                  {result.totalEstimatedYieldMax} Tons
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Snapshot of input environment parameters */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-100/85">
        <span className="rounded-lg border border-emerald-400/20 bg-black/20 px-2.5 py-1">
          NPK: {result.inputSnapshot.npk.n}-{result.inputSnapshot.npk.p}-
          {result.inputSnapshot.npk.k}
        </span>
        <span className="rounded-lg border border-emerald-400/20 bg-black/20 px-2.5 py-1">
          Temp: {result.inputSnapshot.temperature}°C
        </span>
        <span className="rounded-lg border border-emerald-400/20 bg-black/20 px-2.5 py-1">
          Humidity: {result.inputSnapshot.humidity}%
        </span>
        {result.inputSnapshot.district && (
          <span className="rounded-lg border border-emerald-400/20 bg-black/20 px-2.5 py-1">
            District: {result.inputSnapshot.district}
          </span>
        )}
        <span className="rounded-lg border border-emerald-400/20 bg-black/20 px-2.5 py-1">
          pH: {result.inputSnapshot.ph}
        </span>
        <span className="rounded-lg border border-emerald-400/20 bg-black/20 px-2.5 py-1">
          Rain: {result.inputSnapshot.rainfall} mm
        </span>
      </div>

      {/* Fertilizer Recommendation Box */}
      <div
        className={`rounded-xl border border-emerald-400/20 bg-black/25 backdrop-blur-sm ${
          compact ? "p-3" : "p-4"
        }`}
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-4 w-4 text-[#a3e635]" />
            <h3 className="text-base font-bold text-[#d9f99d]">
              Fertilizer Recommendation
            </h3>
          </div>
          <span className="rounded-full border border-lime-400/25 bg-lime-400/10 px-3 py-0.5 text-xs font-semibold text-[#a3e635]">
            {result.recommendedFertilizerLabel}
          </span>
        </div>

        <div className="grid grid-cols-3 divide-x divide-emerald-500/20 text-center">
          {[
            result.fertilizers.urea,
            result.fertilizers.tsp,
            result.fertilizers.mop,
          ].map((fert) => (
            <div key={fert.name} className="px-2">
              <p className="text-base font-semibold text-white">{fert.name}</p>
              <p className="text-xs text-emerald-200/70">({fert.nutrient})</p>
              <p className="mt-1.5 text-xl font-extrabold text-[#a3e635] sm:text-2xl">
                {fert.perAcreKg}{" "}
                <span className="text-sm font-semibold text-emerald-100">
                  kg/acre
                </span>
              </p>
              {showTotal && (
                <p className="mt-0.5 text-xs font-medium text-emerald-300/80">
                  Total: {fert.totalKg} kg
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Application Time & How to Apply */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div
          className={`flex items-start gap-3 rounded-xl border border-emerald-400/15 bg-black/20 ${
            compact ? "p-2.5" : "p-3.5"
          }`}
        >
          <Calendar className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
          <div>
            <p className="text-xs font-medium text-emerald-200/75">
              Application Time
            </p>
            <p className="mt-0.5 text-[15px] font-bold text-white">
              {result.applicationTime}
            </p>
          </div>
        </div>

        <div
          className={`flex items-start gap-3 rounded-xl border border-emerald-400/15 bg-black/20 ${
            compact ? "p-2.5" : "p-3.5"
          }`}
        >
          <Settings className="mt-0.5 h-5 w-5 shrink-0 text-[#a3e635]" />
          <div>
            <p className="text-xs font-medium text-emerald-200/75">
              How to Apply
            </p>
            <p className="mt-0.5 text-sm font-semibold leading-snug text-white sm:text-[15px]">
              {result.howToApply}
            </p>
          </div>
        </div>
      </div>

      {/* Pro Tip */}
      <div
        className={`flex items-start gap-3 rounded-xl border border-emerald-400/20 bg-black/25 ${
          compact ? "p-2.5" : "p-3.5"
        }`}
      >
        <Leaf className="mt-0.5 h-5 w-5 shrink-0 text-[#a3e635]" />
        <p className="text-sm leading-relaxed text-emerald-50/90 sm:text-[15px]">
          <span className="font-bold text-[#a3e635]">Pro Tip: </span>
          {result.proTip}
        </p>
      </div>
    </div>
  );
}

function SparklesSpinner() {
  return (
    <svg className="h-6 w-6 animate-spin" viewBox="0 0 24 24" fill="none">
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path
        className="opacity-90"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z"
      />
    </svg>
  );
}
