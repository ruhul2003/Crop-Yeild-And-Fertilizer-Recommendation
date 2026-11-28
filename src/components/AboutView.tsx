"use client";

import React from "react";
import { Cpu, Database, Layers, ArrowRight, CheckCircle2 } from "lucide-react";

export default function AboutView({
  onGoPredict,
}: {
  onGoPredict: () => void;
}) {
  const milestones = [
    {
      step: "Phase 1 (Complete)",
      title: "Next.js + Tailwind AI Interface",
      desc: "Responsive crop upload, NPK/soil inputs, yield & fertilizer recommendation cards, and history persistence.",
      done: true,
    },
    {
      step: "Phase 2 (Next)",
      title: "Python Dataset Training Pipeline",
      desc: "Train yield regression (XGBoost / Random Forest) and leaf health CNN/ViT models using agricultural datasets.",
      done: false,
    },
    {
      step: "Phase 3 (Integration)",
      title: "FastAPI / Flask Model Bridge",
      desc: "Set PYTHON_MODEL_API_URL in .env.local so /api/predict forwards requests directly to your trained Python service.",
      done: false,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-emerald-500/35 bg-gradient-to-br from-[#0e3f21] via-[#0b2616] to-[#081710] p-6 text-white shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-black/30 px-3 py-1 text-xs font-semibold text-[#a3e635]">
              <Cpu className="h-3.5 w-3.5" />
              AgriMind System Architecture
            </span>
            <h2 className="text-2xl font-bold tracking-tight">
              Built for Multimodal Crop &amp; Soil AI
            </h2>
            <p className="text-sm leading-relaxed text-emerald-100/80">
              This frontend is structured with a clean API contract at{" "}
              <code className="rounded bg-black/40 px-1.5 py-0.5 font-mono text-lime-300">
                src/app/api/predict/route.ts
              </code>{" "}
              so you can plug in your Python-trained ML models without
              rewriting any UI components.
            </p>
          </div>

          <button
            type="button"
            onClick={onGoPredict}
            className="inline-flex items-center gap-2 rounded-full bg-[#a3e635] px-5 py-2.5 text-xs font-bold text-[#081509] shadow-lg transition hover:brightness-105"
          >
            Open Predict Mode
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {milestones.map((m) => (
          <div
            key={m.step}
            className="rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-md dark:border-white/10 dark:bg-[#121c27]/95"
          >
            <div className="mb-3 flex items-center justify-between">
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  m.done
                    ? "bg-emerald-500/15 text-emerald-600 dark:text-[#a3e635]"
                    : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"
                }`}
              >
                {m.step}
              </span>
              {m.done ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              ) : (
                <Layers className="h-4 w-4 text-slate-400" />
              )}
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {m.title}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {m.desc}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-md dark:border-white/10 dark:bg-[#121c27]/95">
        <div className="mb-3 flex items-center gap-2">
          <Database className="h-4 w-4 text-emerald-600 dark:text-[#a3e635]" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Connecting Your Python Model Later
          </h3>
        </div>
        <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-emerald-300 dark:border-white/10 dark:bg-[#091017]">
{`# .env.local (in project root)
PYTHON_MODEL_API_URL=http://127.0.0.1:8000/predict

# Expected JSON response from Python FastAPI / Flask:
# { cropIdentified, plantHealth, confidence, estimatedYieldMin,
#   estimatedYieldMax, yieldUnit, fertilizers: { urea, tsp, mop },
#   applicationTime, howToApply, proTip }`}
        </pre>
      </div>
    </div>
  );
}
