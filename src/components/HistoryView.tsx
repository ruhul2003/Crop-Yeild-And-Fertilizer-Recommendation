"use client";

import React, { useState } from "react";
import { History, Trash2, ArrowUpRight, Search, Sprout } from "lucide-react";
import { PredictionResult } from "@/types/agriculture";

interface HistoryViewProps {
  history: PredictionResult[];
  onLoadResult: (item: PredictionResult) => void;
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
}

export default function HistoryView({
  history,
  onLoadResult,
  onDeleteItem,
  onClearAll,
}: HistoryViewProps) {
  const [query, setQuery] = useState("");

  const filtered = history.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.cropIdentified.toLowerCase().includes(q) ||
      item.inputSnapshot.soilType.toLowerCase().includes(q) ||
      item.plantHealth.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-lg dark:border-white/10 dark:bg-[#121c27]/95">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-500/15 text-emerald-600 dark:text-[#a3e635]">
            <History className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Prediction History
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Saved crop yield predictions and fertilizer plans ({history.length})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter crop or soil..."
              className="rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/10 dark:bg-[#0d1620] dark:text-white"
            />
          </div>

          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/20 dark:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/80 py-16 text-center dark:border-white/15 dark:bg-[#121c27]/70">
          <Sprout className="mb-3 h-10 w-10 text-emerald-500/70" />
          <p className="text-sm font-semibold text-slate-800 dark:text-white">
            No matching analyses found
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Run a new crop analysis from Home or Predict to store it here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-md transition hover:border-emerald-500/40 dark:border-white/10 dark:bg-[#121c27]/95 dark:hover:border-lime-400/40"
            >
              <div>
                <div className="relative h-36 w-full overflow-hidden bg-slate-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.imageUrl}
                    alt={item.cropIdentified}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                  <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white">
                    <span className="text-sm font-bold">
                      {item.cropIdentified}
                    </span>
                    <span className="rounded-full bg-emerald-500/80 px-2 py-0.5 text-[10px] font-semibold">
                      {item.plantHealth}
                    </span>
                  </div>
                </div>

                <div className="space-y-3 p-4 text-xs">
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                    <span>
                      {item.inputSnapshot.soilType} •{" "}
                      {item.inputSnapshot.landArea} Acre
                    </span>
                    <span>
                      {new Date(item.timestamp).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 dark:border-white/10 dark:bg-[#0d1620]">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Estimated Yield
                    </p>
                    <p className="text-sm font-bold text-emerald-600 dark:text-[#a3e635]">
                      {item.estimatedYieldMin} – {item.estimatedYieldMax}{" "}
                      {item.yieldUnit}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-slate-100 py-1.5 dark:bg-white/[0.04]">
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        Urea
                      </p>
                      <p className="font-bold text-slate-900 dark:text-white">
                        {item.fertilizers.urea.perAcreKg} kg
                      </p>
                    </div>
                    <div className="rounded-lg bg-slate-100 py-1.5 dark:bg-white/[0.04]">
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        TSP
                      </p>
                      <p className="font-bold text-slate-900 dark:text-white">
                        {item.fertilizers.tsp.perAcreKg} kg
                      </p>
                    </div>
                    <div className="rounded-lg bg-slate-100 py-1.5 dark:bg-white/[0.04]">
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        MOP
                      </p>
                      <p className="font-bold text-slate-900 dark:text-white">
                        {item.fertilizers.mop.perAcreKg} kg
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => onLoadResult(item)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:underline dark:text-[#a3e635]"
                >
                  Open Recommendation
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteItem(item.id)}
                  aria-label="Delete prediction"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
