"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Menu, Sun, Moon } from "lucide-react";
import Sidebar from "./Sidebar";
import HeroBanner from "./HeroBanner";
import RecommendationForm from "./RecommendationForm";
import AnalysisResultCard from "./AnalysisResultCard";
import PredictAdvancedView from "./PredictAdvancedView";
import CropInsightsView from "./CropInsightsView";
import HistoryView from "./HistoryView";
import AboutView from "./AboutView";
import { DEFAULT_INPUT } from "@/lib/cropEngine";

const HISTORY_STORAGE_KEY = "agrimind-prediction-history-v2";
const HISTORY_EVENT = "agrimind-history-change";

function subscribeHistory(callback) {
  window.addEventListener("storage", callback);
  window.addEventListener(HISTORY_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(HISTORY_EVENT, callback);
  };
}

function getHistorySnapshot() {
  try {
    return localStorage.getItem(HISTORY_STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function getHistoryServerSnapshot() {
  return "[]";
}

export default function AgriMindApp() {
  const [activeSection, setActiveSection] = useState("home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDark, setIsDark] = useState(true);

  const [formInput, setFormInput] = useState(DEFAULT_INPUT);
  const [currentResult, setCurrentResult] = useState(null);
  const [analysisError, setAnalysisError] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const historyRaw = useSyncExternalStore(
    subscribeHistory,
    getHistorySnapshot,
    getHistoryServerSnapshot
  );

  const history = useMemo(() => {
    try {
      const parsed = JSON.parse(historyRaw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [historyRaw]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [isDark]);

  const persistHistory = (next) => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next.slice(0, 25)));
      window.dispatchEvent(new Event(HISTORY_EVENT));
    } catch {
      // Ignore quota errors
    }
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setAnalysisError(null);
    try {
      const res = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formInput),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Prediction request failed.");
      }

      setCurrentResult(data);
      persistHistory([data, ...history]);
    } catch (err) {
      setAnalysisError(
        err instanceof Error
          ? err.message
          : "Unable to reach Python ML backend."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectSection = (section) => {
    setActiveSection(section);
    if (section === "fertilizer-yield") {
      setFormInput((prev) => ({ ...prev, mode: "fertilizer-yield" }));
    } else if (section === "predict-crop") {
      setFormInput((prev) => ({ ...prev, mode: "crop-recommendation" }));
    }
  };

  const handleLoadFromHistory = (item) => {
    setCurrentResult(item);
    setFormInput({
      ...DEFAULT_INPUT,
      ...item.inputSnapshot,
      npk: { ...DEFAULT_INPUT.npk, ...item.inputSnapshot?.npk },
    });
    setActiveSection("home");
  };

  const handleDeleteHistoryItem = (id) => {
    persistHistory(history.filter((item) => item.id !== id));
  };

  const handleClearHistory = () => {
    persistHistory([]);
  };

  const isFitScreen =
    activeSection === "fertilizer-yield" || activeSection === "predict-crop";

  return (
    <div className="flex min-h-screen bg-[#f3f7f4] text-slate-900 transition-colors dark:bg-[#0b1219] dark:text-slate-100">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        historyCount={history.length}
      />

      <main
        className={`flex-1 overflow-x-hidden px-4 sm:px-7 lg:px-8 ${
          isFitScreen
            ? "py-4 xl:flex xl:h-screen xl:flex-col xl:overflow-hidden xl:py-3.5"
            : "py-5 sm:py-6"
        }`}
      >
        <div
          className={`mx-auto w-full max-w-[1680px] ${
            isFitScreen
              ? "space-y-4 xl:flex xl:min-h-0 xl:flex-1 xl:flex-col xl:gap-3.5 xl:space-y-0"
              : "space-y-6"
          }`}
        >
          {activeSection === "home" ? (
            <HeroBanner
              isDark={isDark}
              onToggleTheme={() => setIsDark((prev) => !prev)}
              onOpenMobileNav={() => setMobileOpen(true)}
              plantHealth={
                currentResult
                  ? currentResult.plantHealth === "Healthy"
                    ? "Healthy Crop"
                    : currentResult.plantHealth
                  : "AI Engine Ready"
              }
            />
          ) : (
            <header
              className={`flex shrink-0 items-center justify-between rounded-2xl border border-slate-200/90 bg-white/95 px-5 shadow-sm dark:border-white/10 dark:bg-[#121c27]/95 ${
                isFitScreen ? "py-2.5" : "py-3.5"
              }`}
            >
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  aria-label="Open menu"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200 lg:hidden dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
                >
                  <Menu className="h-5 w-5" />
                </button>
                <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl dark:text-white">
                  {activeSection === "fertilizer-yield" && "Fertilizer & Yield"}
                  {activeSection === "predict-crop" && "Predict Crop"}
                  {activeSection === "insights" && "Crop Insights"}
                  {activeSection === "history" && "History"}
                  {activeSection === "about" && "About"}
                </h1>
              </div>

              <button
                type="button"
                onClick={() => setIsDark((prev) => !prev)}
                aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                title={isDark ? "Switch to light mode" : "Switch to dark mode"}
                className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 p-1 transition hover:border-lime-400/50 dark:border-white/15 dark:bg-black/45"
              >
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
                    !isDark
                      ? "bg-amber-400 text-slate-950 shadow-sm"
                      : "text-amber-300/75 hover:text-amber-300"
                  }`}
                >
                  <Sun className="h-4 w-4" />
                </span>
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
                    isDark
                      ? "bg-slate-700 text-white shadow-sm"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <Moon className="h-4 w-4" />
                </span>
              </button>
            </header>
          )}

          {activeSection === "home" && (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              <RecommendationForm
                value={formInput}
                onChange={setFormInput}
                onSubmit={handleAnalyze}
                isAnalyzing={isAnalyzing}
              />
              <AnalysisResultCard
                result={currentResult}
                error={analysisError}
                isAnalyzing={isAnalyzing}
              />
            </div>
          )}

          {activeSection === "fertilizer-yield" && (
            <PredictAdvancedView
              input={formInput}
              onChange={setFormInput}
              result={currentResult}
              error={analysisError}
              onSubmit={handleAnalyze}
              isAnalyzing={isAnalyzing}
              title="Fertilizer & Yield Recommendation"
              subtitle="Predict PlantVillage leaf disease, yield, and Urea / TSP / MOP dosage from crop type, district, NPK, and climate"
            />
          )}

          {activeSection === "predict-crop" && (
            <PredictAdvancedView
              input={formInput}
              onChange={setFormInput}
              result={currentResult}
              error={analysisError}
              onSubmit={handleAnalyze}
              isAnalyzing={isAnalyzing}
              title="Predict Best Crop"
              subtitle="Predict the most suitable crop from Nitrogen (N), Phosphorus (P), Potassium (K), Temperature, Humidity, pH, and Rainfall"
            />
          )}

          {activeSection === "insights" && (
            <CropInsightsView
              key={currentResult?.cropIdentified || formInput.cropName}
              currentCrop={currentResult?.cropIdentified || formInput.cropName}
              currentNpk={formInput.npk}
            />
          )}

          {activeSection === "history" && (
            <HistoryView
              history={history}
              onLoadResult={handleLoadFromHistory}
              onDeleteItem={handleDeleteHistoryItem}
              onClearAll={handleClearHistory}
            />
          )}

          {activeSection === "about" && (
            <AboutView onGoPredict={() => handleSelectSection("predict-crop")} />
          )}
        </div>
      </main>
    </div>
  );
}
