"use client";

import React from "react";
import RecommendationForm from "./RecommendationForm";
import AnalysisResultCard from "./AnalysisResultCard";

export default function PredictAdvancedView({
  input,
  onChange,
  result,
  error,
  onSubmit,
  isAnalyzing,
}) {
  return (
    <div className="grid grid-cols-1 gap-5 xl:min-h-0 xl:flex-1 xl:grid-cols-2">
      <RecommendationForm
        value={input}
        onChange={onChange}
        onSubmit={onSubmit}
        isAnalyzing={isAnalyzing}
        hideModeToggle
        compact
      />
      <AnalysisResultCard
        result={result}
        error={error}
        isAnalyzing={isAnalyzing}
        compact
      />
    </div>
  );
}
