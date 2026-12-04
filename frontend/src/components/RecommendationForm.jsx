"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import {
  Sprout,
  UploadCloud,
  Pencil,
  LandPlot,
  FlaskConical,
  Sparkles,
  ArrowRight,
  Loader2,
  X,
  Thermometer,
  Droplets,
  CloudRain,
  MapPin,
  Gauge,
} from "lucide-react";
import {
  AUTO_DETECT_CROP_OPTION,
  CROP_OPTIONS,
  DISTRICT_OPTIONS,
  PLANTVILLAGE_SAMPLE_PRESETS,
} from "@/lib/cropEngine";

const SEASONS = ["Kharif", "Rabi", "Zaid", "Annual"];

export default function RecommendationForm({
  value,
  onChange,
  onSubmit,
  isAnalyzing,
  hideModeToggle = false,
  compact = false,
}) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [activeSampleIndex, setActiveSampleIndex] = useState(0);
  const [uploadError, setUploadError] = useState(null);

  const currentSample = PLANTVILLAGE_SAMPLE_PRESETS[activeSampleIndex];
  const isCropRecMode = value.mode === "crop-recommendation";

  const handleFile = (file) => {
    if (!file) return;
    setUploadError(null);

    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setUploadError("Please upload a JPG, PNG, or WEBP crop image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Image must be 5MB or smaller.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChange({
          ...value,
          imageUrl: reader.result,
          imageName: file.name,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUseSample = () => {
    setUploadError(null);
    onChange({
      ...value,
      cropName: currentSample.cropName,
      district: currentSample.district,
      npk: { ...currentSample.defaultNpk },
      temperature: currentSample.temperature,
      humidity: currentSample.humidity,
      ph: currentSample.ph,
      rainfall: currentSample.rainfall,
      imageUrl: currentSample.imageUrl,
      imageName: `${currentSample.cropName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")}-sample.jpg`,
    });
  };

  const isCustomUpload =
    value.imageUrl.startsWith("data:") && value.imageName !== undefined;

  return (
    <div
      className={`flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white/95 shadow-lg dark:border-white/10 dark:bg-[#121c27]/95 dark:shadow-2xl ${
        compact ? "h-full p-4 sm:p-5" : "p-5 sm:p-6"
      }`}
    >
      <div className={compact ? "space-y-2.5" : "space-y-4"}>
        {/* Card Header + Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-lime-500/15 text-emerald-600 dark:text-[#a3e635]">
              <Sprout className="h-5 w-5" />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
              {hideModeToggle
                ? isCropRecMode
                  ? "Crop Recommendation System"
                  : "Fertilizer & Yield System"
                : "Get Your Recommendation"}
            </h2>
          </div>

          {!hideModeToggle && (
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 text-sm dark:border-white/10 dark:bg-[#0d1620]">
              <button
                type="button"
                onClick={() =>
                  onChange({ ...value, mode: "fertilizer-yield" })
                }
                className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                  !isCropRecMode
                    ? "bg-gradient-to-r from-[#a3e635] to-[#65a30d] text-[#081509] shadow-sm"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                Fertilizer &amp; Yield
              </button>
              <button
                type="button"
                onClick={() =>
                  onChange({ ...value, mode: "crop-recommendation" })
                }
                className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                  isCropRecMode
                    ? "bg-gradient-to-r from-[#a3e635] to-[#65a30d] text-[#081509] shadow-sm"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                Predict Crop
              </button>
            </div>
          )}
        </div>

        {/* 1. Upload Crop Image */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-[15px] font-semibold text-slate-800 dark:text-slate-200">
              1. Upload Crop Image {isCropRecMode ? "(Optional)" : ""}
            </label>
            {isCropRecMode && (
              <span className="text-xs font-medium text-emerald-600 dark:text-[#a3e635]">
                Model predicts best crop from soil &amp; climate
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-[1fr_auto_170px]">
            {/* Drag & drop upload area */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFile(e.dataTransfer.files?.[0]);
              }}
              className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 text-center transition ${
                compact ? "min-h-[76px] py-2" : "min-h-[116px] py-3"
              } ${
                isDragging
                  ? "border-[#a3e635] bg-lime-400/10"
                  : "border-slate-300 bg-slate-50/80 hover:border-emerald-500/60 hover:bg-slate-100/80 dark:border-white/15 dark:bg-[#0d1620]/70 dark:hover:border-lime-400/45 dark:hover:bg-[#101c28]"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />

              {isCustomUpload ? (
                <div className="flex w-full items-center gap-3 text-left">
                  <div className="relative h-18 w-22 shrink-0 overflow-hidden rounded-lg border border-white/15">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={value.imageUrl}
                      alt="Uploaded crop preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                      {value.imageName}
                    </p>
                    <p className="mt-0.5 text-[11px] text-emerald-600 dark:text-lime-400">
                      Image ready for analysis
                    </p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onChange({
                          ...value,
                          imageUrl: currentSample.imageUrl,
                          imageName: `${currentSample.cropName.toLowerCase()}-sample.jpg`,
                        });
                      }}
                      className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-slate-300 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/15"
                    >
                      <X className="h-3 w-3" />
                      Clear
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <UploadCloud className="mb-1.5 h-8 w-8 text-slate-400 transition-colors group-hover:text-emerald-500 dark:text-slate-400 dark:group-hover:text-[#a3e635]" />
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                    Click to upload or drag and drop
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    JPG, PNG (Max 5MB)
                  </p>
                </>
              )}
            </div>

            {/* "or" divider */}
            <div className="flex items-center justify-center">
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-xs font-medium text-slate-500 dark:border-white/10 dark:bg-[#0d1620] dark:text-slate-400">
                or
              </span>
            </div>

            {/* Sample Image Card */}
            <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50/90 p-2 dark:border-white/10 dark:bg-[#0d1620]/85">
              <div className="mb-1 flex w-full items-center justify-between gap-1 px-0.5">
                <span
                  className="truncate text-[11px] font-semibold text-slate-700 dark:text-slate-200"
                  title={currentSample.label}
                >
                  {currentSample.cropName} Sample
                </span>
                <div className="flex shrink-0 items-center gap-1">
                  {PLANTVILLAGE_SAMPLE_PRESETS.map((preset, idx) => (
                    <button
                      key={preset.id}
                      type="button"
                      title={preset.label}
                      onClick={() => setActiveSampleIndex(idx)}
                      className={`h-2 w-2 rounded-full transition ${
                        idx === activeSampleIndex
                          ? "bg-[#a3e635] scale-110"
                          : "bg-slate-400/40 hover:bg-slate-400"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div
                className={`relative w-full overflow-hidden rounded-lg border border-slate-200 dark:border-white/10 ${
                  compact ? "h-10" : "h-14"
                }`}
              >
                <Image
                  src={currentSample.imageUrl}
                  alt={currentSample.label}
                  fill
                  sizes="170px"
                  className="object-cover"
                />
              </div>

              <button
                type="button"
                onClick={handleUseSample}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 transition hover:border-emerald-500/40 hover:bg-emerald-50 dark:border-white/10 dark:bg-[#192634] dark:text-slate-100 dark:hover:border-lime-400/40 dark:hover:bg-[#1f3042]"
              >
                Use Sample
              </button>
            </div>
          </div>

          {uploadError && (
            <p className="text-sm font-medium text-rose-500">{uploadError}</p>
          )}
        </div>

        {/* 2. Describe Your Crop Problem */}
        <div className="space-y-1.5">
          <label
            htmlFor="crop-problem"
            className="block text-[15px] font-semibold text-slate-800 dark:text-slate-200"
          >
            2. Describe Your Crop Problem (Optional)
          </label>
          <div className="relative">
            <input
              id="crop-problem"
              type="text"
              value={value.problemDescription}
              onChange={(e) =>
                onChange({ ...value, problemDescription: e.target.value })
              }
              placeholder="e.g. Leaves are turning yellow, plant growth is slow..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-4 pr-10 text-[15px] text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-white/10 dark:bg-[#0d1620]/90 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#a3e635] dark:focus:ring-lime-400/20"
            />
            <Pencil className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </div>
        </div>

        {/* 3, 4 & 5. Crop Type, District & Land Area */}
        <div
          className={`grid grid-cols-1 gap-3 ${
            isCropRecMode ? "sm:grid-cols-2" : "sm:grid-cols-3"
          }`}
        >
          {!isCropRecMode && (
            <div className="space-y-1.5">
              <label
                htmlFor="crop-name"
                className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
              >
                3. Crop Type
              </label>
              <div className="relative">
                <Sprout className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-500 dark:text-[#a3e635]" />
                <select
                  id="crop-name"
                  value={value.cropName}
                  onChange={(e) => {
                    const nextCrop = e.target.value;
                    const matchedPreset = PLANTVILLAGE_SAMPLE_PRESETS.find(
                      (p) => p.cropName === nextCrop
                    );
                    onChange({
                      ...value,
                      cropName: nextCrop,
                      imageUrl:
                        !isCustomUpload && matchedPreset
                          ? matchedPreset.imageUrl
                          : value.imageUrl,
                    });
                  }}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-7 text-[15px] font-medium text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-white/10 dark:bg-[#0d1620]/90 dark:text-white dark:focus:border-[#a3e635]"
                >
                  <option value={AUTO_DETECT_CROP_OPTION}>
                    {AUTO_DETECT_CROP_OPTION}
                  </option>
                  {CROP_OPTIONS.map((crop) => (
                    <option key={crop} value={crop}>
                      {crop}
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                  ▾
                </span>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="district-name"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
            >
              {isCropRecMode ? "3. District" : "4. District"}
            </label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-500 dark:text-[#a3e635]" />
              <select
                id="district-name"
                value={value.district || "Bogra"}
                onChange={(e) =>
                  onChange({ ...value, district: e.target.value })
                }
                className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-7 text-[15px] font-medium text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-white/10 dark:bg-[#0d1620]/90 dark:text-white dark:focus:border-[#a3e635]"
              >
                {DISTRICT_OPTIONS.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                ▾
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="land-area"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
            >
              {isCropRecMode ? "4. Land Area (Acre)" : "5. Land Area (Acre)"}
            </label>
            <div className="relative">
              <LandPlot className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-500 dark:text-[#a3e635]" />
              <input
                id="land-area"
                type="number"
                min={0.1}
                step={0.5}
                value={value.landArea}
                onChange={(e) =>
                  onChange({
                    ...value,
                    landArea: Math.max(0.1, Number(e.target.value) || 1),
                  })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-[15px] font-medium text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-white/10 dark:bg-[#0d1620]/90 dark:text-white dark:focus:border-[#a3e635]"
              />
            </div>
          </div>
        </div>

        {/* 6. Soil NPK (Nitrogen, Phosphorus, Potassium) */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 text-sm font-semibold text-slate-800 dark:text-slate-200">
            <FlaskConical className="h-4 w-4 text-emerald-500 dark:text-[#a3e635]" />
            <span>Soil Nutrients — Nitrogen (N), Phosphorus (P), Potassium (K)</span>
          </label>
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { key: "n", label: "Nitrogen (N)" },
              { key: "p", label: "Phosphorus (P)" },
              { key: "k", label: "Potassium (K)" },
            ].map((item) => (
              <div
                key={item.key}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 focus-within:border-emerald-500 dark:border-white/10 dark:bg-[#0d1620]/90 dark:focus-within:border-[#a3e635]"
              >
                <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                  {item.label}
                </span>
                <input
                  type="number"
                  min={0}
                  max={250}
                  aria-label={item.label}
                  value={value.npk[item.key]}
                  onChange={(e) =>
                    onChange({
                      ...value,
                      npk: {
                        ...value.npk,
                        [item.key]: Math.max(0, Number(e.target.value) || 0),
                      },
                    })
                  }
                  className="w-full bg-transparent text-base font-bold text-slate-900 focus:outline-none dark:text-white"
                />
              </div>
            ))}
          </div>
        </div>

        {/* 7. Climate & Soil Dataset Parameters */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
              Soil &amp; Climate Conditions
            </label>
            {compact && (
              <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-white/10 dark:bg-[#0d1620]">
                {SEASONS.map((season) => (
                  <button
                    key={season}
                    type="button"
                    onClick={() => onChange({ ...value, season })}
                    className={`rounded-md px-2 py-0.5 text-xs font-semibold transition ${
                      (value.season ?? "Kharif") === season
                        ? "bg-[#a3e635] text-[#081509]"
                        : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                    }`}
                  >
                    {season}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <CompactNumericField
              id="input-temperature"
              label="Temp (°C)"
              icon={Thermometer}
              value={value.temperature}
              step={0.5}
              min={-5}
              max={55}
              showSlider={compact}
              onChange={(temperature) => onChange({ ...value, temperature })}
            />
            <CompactNumericField
              id="input-humidity"
              label="Humidity (%)"
              icon={Droplets}
              value={value.humidity}
              step={1}
              min={0}
              max={100}
              showSlider={compact}
              onChange={(humidity) => onChange({ ...value, humidity })}
            />
            <CompactNumericField
              id="input-ph"
              label="pH"
              icon={Gauge}
              value={value.ph}
              step={0.1}
              min={0}
              max={14}
              showSlider={compact}
              onChange={(ph) => onChange({ ...value, ph })}
            />
            <CompactNumericField
              id="input-rainfall"
              label="Rainfall (mm)"
              icon={CloudRain}
              value={value.rainfall}
              step={1}
              min={0}
              max={500}
              showSlider={compact}
              onChange={(rainfall) => onChange({ ...value, rainfall })}
            />
          </div>
        </div>
      </div>

      {/* Primary Submit CTA */}
      <button
        type="button"
        onClick={onSubmit}
        disabled={isAnalyzing}
        className={`flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#a3e635] via-[#95df28] to-[#84cc16] px-6 text-base font-bold text-[#081509] shadow-[0_6px_26px_rgba(163,230,53,0.36)] transition hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-75 ${
          compact ? "mt-3 py-3" : "mt-5 py-4"
        }`}
      >
        {isAnalyzing ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>
              {isCropRecMode
                ? "Predicting Optimal Crop..."
                : "Analyzing Crop & Fertilizer..."}
            </span>
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            <span>
              {isCropRecMode
                ? "Predict Best Crop"
                : "Recommend Fertilizer & Analyze"}
            </span>
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>
    </div>
  );
}

function CompactNumericField({
  id,
  label,
  icon: Icon,
  value,
  step,
  min,
  max,
  onChange,
  showSlider = false,
  className = "",
}) {
  return (
    <div
      className={`rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 focus-within:border-emerald-500 dark:border-white/10 dark:bg-[#0d1620]/90 dark:focus-within:border-[#a3e635] ${className}`}
    >
      <label
        htmlFor={id}
        className="flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400"
      >
        <Icon className="h-3.5 w-3.5 text-emerald-500 dark:text-[#a3e635]" />
        <span className="truncate">{label}</span>
      </label>
      <input
        id={id}
        type="number"
        step={step}
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
        className="mt-0.5 w-full bg-transparent text-base font-bold text-slate-900 focus:outline-none dark:text-white"
      />
      {showSlider && (
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-label={`${label} slider`}
          onChange={(e) => onChange(Number(e.target.value))}
          className="mt-1 block h-1 w-full cursor-pointer accent-[#84cc16]"
        />
      )}
    </div>
  );
}
