"use client";

import React from "react";
import {
  Home,
  Sparkles,
  FlaskConical,
  BarChart3,
  History,
  Info,
  Sprout,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { id: "home", label: "Home", icon: Home },
  { id: "fertilizer-yield", label: "Fertilizer & Yield", icon: FlaskConical },
  { id: "predict-crop", label: "Predict Crop", icon: Sparkles },
  { id: "insights", label: "Crop Insights", icon: BarChart3 },
  { id: "history", label: "History", icon: History },
  { id: "about", label: "About", icon: Info },
];

export default function Sidebar({
  activeSection,
  onSelectSection,
  mobileOpen,
  onCloseMobile,
  historyCount,
}) {
  const content = (
    <aside className="relative flex h-full w-64 flex-col justify-between overflow-hidden border-r border-slate-200/80 bg-white/95 px-4 py-5 text-slate-700 backdrop-blur-xl dark:border-white/[0.06] dark:bg-[#0b131b] dark:text-slate-300">
      {/* Subtle botanical leaf watermark at bottom-left */}
      <svg
        aria-hidden="true"
        viewBox="0 0 220 220"
        className="pointer-events-none absolute -bottom-8 -left-10 h-64 w-64 text-emerald-500/10 dark:text-emerald-400/[0.07]"
        fill="currentColor"
      >
        <path d="M180 25C110 28 45 78 30 165c28-14 54-36 74-64-12 32-34 58-64 76 62 12 128-36 140-152z" />
        <path d="M115 95C78 72 36 74 12 108c24 2 48-2 68-14-14 18-32 28-56 30 30 22 72 8 91-29z" />
      </svg>

      {/* Top Section: Brand + Navigation */}
      <div className="relative z-10">
        <div className="mb-7 flex items-center justify-between px-2">
          <button
            type="button"
            onClick={() => {
              onSelectSection("home");
              onCloseMobile();
            }}
            className="flex items-center gap-2.5 text-left group"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#a3e635] to-[#16a34a] text-[#07150a] shadow-[0_0_18px_rgba(132,204,22,0.35)] transition-transform group-hover:scale-105">
              <Sprout className="h-5 w-5 stroke-[2.4]" />
            </span>
            <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Agri<span className="text-emerald-600 dark:text-[#a3e635]">Mind</span>
            </span>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1.5" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectSection(item.id);
                  onCloseMobile();
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-[15px] font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-[#a3e635] via-[#65a30d] to-[#166534] text-white shadow-[0_6px_22px_rgba(101,163,13,0.34)]"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-5 w-5 ${
                      isActive ? "text-white" : "text-slate-400 dark:text-slate-400"
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {item.id === "history" && historyCount > 0 && (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-slate-200/80 text-slate-700 dark:bg-white/10 dark:text-slate-300"
                    }`}
                  >
                    {historyCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section: Eco Card */}
      <div className="relative z-10 pt-6">
        <div className="overflow-hidden rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-emerald-600/15 via-emerald-800/15 to-emerald-950/30 p-4 backdrop-blur-md dark:from-[#17482b]/85 dark:via-[#10321f]/85 dark:to-[#0a2015]/95">
          <div className="space-y-0.5 text-base font-semibold leading-snug text-slate-800 dark:text-white">
            <p>Greener</p>
            <p className="flex items-center gap-1.5">
              <span>Tomorrow</span>
              <Sprout className="inline h-4 w-4 text-[#84cc16]" />
            </p>
            <p className="text-emerald-700 dark:text-emerald-300/90">Together</p>
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-emerald-200/60">
            Precision nutrients, less waste.
          </p>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <div className="hidden lg:block lg:h-screen lg:sticky lg:top-0">
        {content}
      </div>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
}
