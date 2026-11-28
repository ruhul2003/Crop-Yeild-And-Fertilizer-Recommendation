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
import { NavSection } from "@/types/agriculture";

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  historyCount: number;
}

const NAV_ITEMS: {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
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
}: SidebarProps) {
  const content = (
    <aside className="relative flex h-full w-60 flex-col justify-between overflow-hidden border-r border-slate-200/80 bg-white/95 px-4 py-5 text-slate-700 backdrop-blur-xl dark:border-white/[0.06] dark:bg-[#0b131b] dark:text-slate-300">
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
            <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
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
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-[#a3e635] via-[#65a30d] to-[#166534] text-white shadow-[0_6px_22px_rgba(101,163,13,0.34)]"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-[18px] w-[18px] ${
                      isActive ? "text-white" : "text-slate-400 dark:text-slate-400"
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {item.id === "history" && historyCount > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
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

      {/* Bottom Section: Eco Card + Social Icons */}
      <div className="relative z-10 space-y-4 pt-6">
        <div className="overflow-hidden rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-emerald-600/15 via-emerald-800/15 to-emerald-950/30 p-4 backdrop-blur-md dark:from-[#17482b]/85 dark:via-[#10321f]/85 dark:to-[#0a2015]/95">
          <div className="space-y-0.5 text-[15px] font-semibold leading-snug text-slate-800 dark:text-white">
            <p>Greener</p>
            <p className="flex items-center gap-1.5">
              <span>Tomorrow</span>
              <Sprout className="inline h-4 w-4 text-[#84cc16]" />
            </p>
            <p className="text-emerald-700 dark:text-emerald-300/90">Together</p>
          </div>
          <p className="mt-2 text-[11px] text-slate-500 dark:text-emerald-200/60">
            Precision nutrients, less waste.
          </p>
        </div>

        <div className="flex items-center justify-start gap-2.5 px-1">
          <a
            href="#github"
            onClick={(e) => {
              e.preventDefault();
              onSelectSection("about");
            }}
            aria-label="Project Architecture"
            title="Project Architecture"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-600 transition hover:border-lime-400/50 hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400 dark:hover:text-white"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
              <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
          </a>
          <a
            href="#insights"
            onClick={(e) => {
              e.preventDefault();
              onSelectSection("insights");
            }}
            aria-label="Crop Insights"
            title="Crop Insights"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-600 transition hover:border-lime-400/50 hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400 dark:hover:text-white"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
              <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
            </svg>
          </a>
          <a
            href="#predict-crop"
            onClick={(e) => {
              e.preventDefault();
              onSelectSection("predict-crop");
            }}
            aria-label="Predict Crop Mode"
            title="Predict Crop Mode"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-600 transition hover:border-lime-400/50 hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400 dark:hover:text-white"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
              <path d="M21.582 6.186a2.506 2.506 0 0 0-1.768-1.768C18.254 4 12 4 12 4s-6.254 0-7.814.418c-.86.23-1.538.908-1.768 1.768C2 7.746 2 12 2 12s0 4.254.418 5.814c.23.86.908 1.538 1.768 1.768C5.746 20 12 20 12 20s6.254 0 7.814-.418a2.506 2.506 0 0 0 1.768-1.768C22 16.254 22 12 22 12s0-4.254-.418-5.814zM10 15.464V8.536L16 12l-6 3.464z" />
            </svg>
          </a>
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
