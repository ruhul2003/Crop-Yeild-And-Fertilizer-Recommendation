"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Sidebar from "./Sidebar";
import HeroBanner from "./HeroBanner";
import RecommendationForm from "./RecommendationForm";
import AnalysisResultCard from "./AnalysisResultCard";
import PredictAdvancedView from "./PredictAdvancedView";
import CropInsightsView from "./CropInsightsView";
import HistoryView from "./HistoryView";
import AboutView from "./AboutView";
import {
  DEFAULT_INPUT,
  INITIAL_HISTORY,
  INITIAL_PREDICTION,
} from "@/lib/cropEngine";
import {
  NavSection,
  PredictionInput,
  PredictionResult,
} from "@/types/agriculture";

const HISTORY_STORAGE_KEY = "agrimind-prediction-history-v1";
const HISTORY_EVENT = "agrimind-history-change";

function subscribeHistory(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(HISTORY_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(HISTORY_EVENT, callback);
  };
}

function getHistorySnapshot(): string {
  try {
    return localStorage.getItem(HISTORY_STORAGE_KEY) ?? "__INITIAL__";
  } catch {
    return "__INITIAL__";
  }
}

function getHistoryServerSnapshot(): string {
  return "__INITIAL__";
}

export default function AgriMindApp() {
  const [activeSection, setActiveSection] = useState<NavSection>("home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDark, setIsDark] = useState(true);

  const [formInput, setFormInput] = useState<PredictionInput>(DEFAULT_INPUT);
  const [currentResult, setCurrentResult] =
    useState<PredictionResult>(INITIAL_PREDICTION);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const historyRaw = useSyncExternalStore(
    subscribeHistory,
    getHistorySnapshot,
    getHistoryServerSnapshot
  );

  const history = useMemo<PredictionResult[]>(() => {
    if (historyRaw === "__INITIAL__") return INITIAL_HISTORY;
    try {
      const parsed = JSON.parse(historyRaw) as PredictionResult[];
      return Array.isArray(parsed) ? parsed : INITIAL_HISTORY;
    } catch {
      return INITIAL_HISTORY;
    }
  }, [historyRaw]);

  // Sync theme class onto <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [isDark]);

  const persistHistory = (next: PredictionResult[]) => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next.slice(0, 25)));
      window.dispatchEvent(new Event(HISTORY_EVENT));
    } catch {
      // Ignore quota errors
    }
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    try {
      const [res] = await Promise.all([
        fetch("/api/predict", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formInput),
        }),
        new Promise((resolve) => setTimeout(resolve, 450)),
      ]);

      if (!res.ok) throw new Error("Prediction failed");
      const data = (await res.json()) as PredictionResult;
      setCurrentResult(data);
      persistHistory([data, ...history]);
    } catch {
      // Keep UI responsive even on transient error
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectSection = (section: NavSection) => {
    setActiveSection(section);
    if (section === "fertilizer-yield") {
      setFormInput((prev) => ({ ...prev, mode: "fertilizer-yield" }));
    } else if (section === "predict-crop") {
      setFormInput((prev) => ({ ...prev, mode: "crop-recommendation" }));
    }
  };

  const handleLoadFromHistory = (item: PredictionResult) => {
    setCurrentResult(item);
    setFormInput({
      ...DEFAULT_INPUT,
      ...item.inputSnapshot,
      npk: { ...DEFAULT_INPUT.npk, ...item.inputSnapshot?.npk },
    });
    setActiveSection("home");
  };

  const handleDeleteHistoryItem = (id: string) => {
    persistHistory(history.filter((item) => item.id !== id));
  };

  const handleClearHistory = () => {
    persistHistory([]);
  };

  return (
    <div className="flex min-h-screen bg-[#f3f7f4] text-slate-900 transition-colors dark:bg-[#0b1219] dark:text-slate-100">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        historyCount={history.length}
      />

      <main className="flex-1 overflow-x-hidden px-4 py-4 sm:px-6 sm:py-5 lg:px-7">
        <div className="mx-auto max-w-[1340px] space-y-6">
          <HeroBanner
            isDark={isDark}
            onToggleTheme={() => setIsDark((prev) => !prev)}
            onOpenMobileNav={() => setMobileOpen(true)}
            plantHealth={
              currentResult.plantHealth === "Healthy"
                ? "Healthy Crop"
                : currentResult.plantHealth
            }
          />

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
                isAnalyzing={isAnalyzing}
              />
            </div>
          )}

          {activeSection === "fertilizer-yield" && (
            <PredictAdvancedView
              input={formInput}
              onChange={setFormInput}
              result={currentResult}
              onSubmit={handleAnalyze}
              isAnalyzing={isAnalyzing}
              title="Fertilizer & Yield Recommendation"
              subtitle="Estimate yield and Urea / TSP / MOP dosage from crop type, soil type, moisture, NPK, and climate"
            />
          )}

          {activeSection === "predict-crop" && (
            <PredictAdvancedView
              input={formInput}
              onChange={setFormInput}
              result={currentResult}
              onSubmit={handleAnalyze}
              isAnalyzing={isAnalyzing}
              title="Predict Best Crop"
              subtitle="Predict the most suitable crop from Nitrogen (N), Phosphorus (P), Potassium (K), Temperature, Humidity, pH, and Rainfall"
            />
          )}

          {activeSection === "insights" && (
            <CropInsightsView
              currentCrop={formInput.cropName}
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
