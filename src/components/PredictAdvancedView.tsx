"use client";

import React from "react";
import {
  Thermometer,
  Droplets,
  CloudRain,
  FlaskConical,
  Code2,
  Sparkles,
  CalendarRange,
  Waves,
} from "lucide-react";
import { PredictionInput, PredictionResult } from "@/types/agriculture";
import RecommendationForm from "./RecommendationForm";
import AnalysisResultCard from "./AnalysisResultCard";

interface PredictAdvancedViewProps {
  input: PredictionInput;
  onChange: (next: PredictionInput) => void;
  result: PredictionResult;
  onSubmit: () => void;
  isAnalyzing: boolean;
}

const SEASONS: NonNullable<PredictionInput["season"]>[] = [
  "Kharif",
  "Rabi",
  "Zaid",
  "Annual",
];

export default function PredictAdvancedView({
  input,
  onChange,
  result,
  onSubmit,
  isAnalyzing,
}: PredictAdvancedViewProps) {
  const payloadPreview = {
    mode: input.mode,
    crop_type: input.mode === "crop-recommendation" ? null : input.cropName,
    soil_type: input.soilType,
    land_area_acre: input.landArea,
    nitrogen_N: input.npk.n,
    phosphorus_P: input.npk.p,
    potassium_K: input.npk.k,
    temperature: input.temperature,
    humidity: input.humidity,
    moisture: input.moisture,
    ph: input.ph,
    rainfall: input.rainfall,
    season: input.season ?? "Kharif",
    problem_notes: input.problemDescription || null,
  };

  return (
    <div className="space-y-6">
      {/* Dataset Feature Sliders Bar */}
      <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-lg dark:border-white/10 dark:bg-[#121c27]/95">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-lime-500/15 text-emerald-600 dark:text-[#a3e635]">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Extended Dataset Sliders (Python ML Ready)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Fine-tune Nitrogen, Phosphorus, Potassium, Temperature,
                Humidity, Moisture, pH, and Rainfall
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <CalendarRange className="h-4 w-4 text-emerald-500 dark:text-[#a3e635]" />
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Season:
            </span>
            <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-white/10 dark:bg-[#0d1620]">
              {SEASONS.map((season) => (
                <button
                  key={season}
                  type="button"
                  onClick={() => onChange({ ...input, season })}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                    (input.season ?? "Kharif") === season
                      ? "bg-[#a3e635] text-[#081509]"
                      : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  {season}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <SliderCard
            icon={FlaskConical}
            label="pH"
            value={input.ph}
            min={3.5}
            max={9.0}
            step={0.1}
            unit="pH"
            onChange={(ph) => onChange({ ...input, ph })}
          />
          <SliderCard
            icon={Thermometer}
            label="Temperature"
            value={input.temperature}
            min={8}
            max={45}
            step={0.5}
            unit="°C"
            onChange={(temperature) => onChange({ ...input, temperature })}
          />
          <SliderCard
            icon={Droplets}
            label="Humidity"
            value={input.humidity}
            min={20}
            max={100}
            step={1}
            unit="%"
            onChange={(humidity) => onChange({ ...input, humidity })}
          />
          <SliderCard
            icon={Waves}
            label="Moisture"
            value={input.moisture}
            min={10}
            max={140}
            step={1}
            unit=""
            onChange={(moisture) => onChange({ ...input, moisture })}
          />
          <SliderCard
            icon={CloudRain}
            label="Rainfall"
            value={input.rainfall}
            min={20}
            max={350}
            step={5}
            unit="mm"
            onChange={(rainfall) => onChange({ ...input, rainfall })}
          />
        </div>
      </div>

      {/* Main Form + Live Result */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <RecommendationForm
          value={input}
          onChange={onChange}
          onSubmit={onSubmit}
          isAnalyzing={isAnalyzing}
        />
        <AnalysisResultCard result={result} isAnalyzing={isAnalyzing} />
      </div>

      {/* Live JSON Contract Preview for Python Backend Integration */}
      <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-md dark:border-white/10 dark:bg-[#121c27]/95">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code2 className="h-4 w-4 text-emerald-600 dark:text-[#a3e635]" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Python Model Request Payload Preview (POST /api/predict)
            </h3>
          </div>
          <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
            FastAPI / Flask Schema
          </span>
        </div>
        <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-lime-300 dark:border-white/10 dark:bg-[#091017]">
          {JSON.stringify(payloadPreview, null, 2)}
        </pre>
      </div>
    </div>
  );
}

function SliderCard({
  icon: Icon,
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (val: number) => void;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-3.5 dark:border-white/10 dark:bg-[#0d1620]/90">
      <div className="mb-2 flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <Icon className="h-3.5 w-3.5 text-emerald-600 dark:text-[#a3e635]" />
          {label}
        </span>
        <span className="font-mono text-xs font-bold text-emerald-700 dark:text-[#a3e635]">
          {value}
          {unit ? ` ${unit}` : ""}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 w-full cursor-pointer accent-[#84cc16]"
      />
      <div className="mt-1 flex justify-between text-[10px] text-slate-400">
        <span>
          {min}
          {unit ? ` ${unit}` : ""}
        </span>
        <span>
          {max}
          {unit ? ` ${unit}` : ""}
        </span>
      </div>
    </div>
  );
}
