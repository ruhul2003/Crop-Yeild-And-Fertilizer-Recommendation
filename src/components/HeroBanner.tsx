"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Sparkles,
  Sprout,
  BarChart2,
  Leaf,
  Sun,
  Moon,
  ChevronDown,
  Check,
  Cpu,
  Menu,
} from "lucide-react";

interface HeroBannerProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenMobileNav: () => void;
  plantHealth?: string;
}

export default function HeroBanner({
  isDark,
  onToggleTheme,
  onOpenMobileNav,
  plantHealth = "Healthy Crop",
}: HeroBannerProps) {
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <section className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-[#0d1921] shadow-xl dark:border-white/10">
      {/* Background photograph */}
      <div className="absolute inset-0">
        <Image
          src="/images/hero-bg.jpg"
          alt="Lush agricultural field with scanned green leaf"
          fill
          priority
          sizes="(max-width: 1280px) 100vw, 1200px"
          className="object-cover object-center"
        />
        {/* Gradient overlays for crisp typography readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a141c]/95 via-[#0b1820]/80 to-[#0a141c]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b131b]/80 via-transparent to-[#0b131b]/40" />
      </div>

      {/* Top utility bar inside hero */}
      <div className="relative z-20 flex items-center justify-between px-5 pt-4 sm:px-7">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-black/40 text-white backdrop-blur-md hover:bg-black/60 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/45 px-3.5 py-1.5 text-xs font-medium text-slate-100 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-[#a3e635]" />
            <span>AI-Powered Agricultural Assistant</span>
          </div>
        </div>

        {/* Right controls: Theme Toggle + User Avatar */}
        <div className="relative flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 p-1 backdrop-blur-md transition hover:border-lime-400/50"
          >
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full transition ${
                !isDark
                  ? "bg-amber-400 text-slate-950 shadow-sm"
                  : "text-amber-300/75 hover:text-amber-300"
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
            </span>
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full transition ${
                isDark
                  ? "bg-slate-700 text-white shadow-sm"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 py-1 pl-1 pr-2.5 text-xs font-semibold text-white backdrop-blur-md transition hover:border-lime-400/50"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-lime-500 text-xs font-bold text-[#07150a]">
              R
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-slate-300" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-11 z-30 w-64 rounded-xl border border-white/15 bg-[#0e1923]/95 p-3.5 text-xs text-slate-200 shadow-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <div>
                  <p className="font-semibold text-white">Research Workspace</p>
                  <p className="text-[11px] text-slate-400">AgriMind UI Preview</p>
                </div>
                <span className="rounded-full bg-lime-400/15 px-2 py-0.5 text-[10px] font-semibold text-[#a3e635]">
                  v1.0
                </span>
              </div>
              <div className="mt-2.5 space-y-1.5 text-[11px]">
                <div className="flex items-center gap-2 text-emerald-300">
                  <Cpu className="h-3.5 w-3.5" />
                  <span>Inference: Demo Engine Active</span>
                </div>
                <p className="text-slate-400 leading-relaxed">
                  Ready to connect your Python dataset model via{" "}
                  <code className="rounded bg-white/10 px-1 py-0.5 text-lime-300">
                    /api/predict
                  </code>
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Hero Content + Leaf Reticle */}
      <div className="relative z-10 grid grid-cols-1 items-center gap-6 px-5 pb-6 pt-5 sm:px-7 lg:grid-cols-12">
        {/* Left Copy */}
        <div className="space-y-3.5 lg:col-span-7">
          <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
            Crop Yield Prediction &amp;{" "}
            <span className="block text-[#a3e635] drop-shadow-[0_2px_16px_rgba(163,230,53,0.25)]">
              Fertilizer Recommendation
            </span>
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-slate-200/90 sm:text-[15px]">
            Upload a crop image and get smart suggestions for better yield and
            optimal fertilizer use.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-medium text-slate-100 sm:gap-6 sm:text-sm">
            <span className="inline-flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-lime-400/15 text-[#a3e635]">
                <Sprout className="h-4 w-4" />
              </span>
              Smart Analysis
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-lime-400/15 text-[#a3e635]">
                <BarChart2 className="h-4 w-4" />
              </span>
              Higher Yield
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-lime-400/15 text-[#a3e635]">
                <Leaf className="h-4 w-4" />
              </span>
              Eco-Friendly
            </span>
          </div>
        </div>

        {/* Right HUD Scanner Overlay aligned over the leaf */}
        <div className="hidden items-center justify-end gap-4 pr-2 lg:col-span-5 lg:flex">
          {/* Glowing green scanner brackets */}
          <div className="relative flex h-36 w-32 items-center justify-center">
            <span className="absolute left-0 top-0 h-5 w-5 rounded-tl-md border-l-2 border-t-2 border-[#a3e635] shadow-[0_0_10px_#a3e635]" />
            <span className="absolute right-0 top-0 h-5 w-5 rounded-tr-md border-r-2 border-t-2 border-[#a3e635] shadow-[0_0_10px_#a3e635]" />
            <span className="absolute bottom-0 left-0 h-5 w-5 rounded-bl-md border-b-2 border-l-2 border-[#a3e635] shadow-[0_0_10px_#a3e635]" />
            <span className="absolute bottom-0 right-0 h-5 w-5 rounded-br-md border-b-2 border-r-2 border-[#a3e635] shadow-[0_0_10px_#a3e635]" />
            {/* Animated scan beam */}
            <div className="animate-scanline h-0.5 w-[90%] bg-gradient-to-r from-transparent via-[#a3e635] to-transparent shadow-[0_0_12px_#a3e635]" />
          </div>

          {/* Floating glassmorphic crop health card */}
          <div className="flex items-center gap-3 rounded-xl border border-emerald-400/30 bg-[#0d2218]/75 px-4 py-3 text-white shadow-xl backdrop-blur-md">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/20 text-[#a3e635]">
              <Sprout className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">{plantHealth}</p>
              <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-emerald-300">
                <Check className="h-3 w-3 stroke-[3]" />
                Good Growth
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
