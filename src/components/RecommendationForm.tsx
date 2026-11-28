"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import {
  Sprout,
  UploadCloud,
  Pencil,
  Layers,
  LandPlot,
  FlaskConical,
  Sparkles,
  ArrowRight,
  Loader2,
  X,
} from "lucide-react";
import { CROP_OPTIONS, SAMPLE_PRESETS, SOIL_OPTIONS } from "@/lib/cropEngine";
import { CropName, PredictionInput, SoilType } from "@/types/agriculture";

interface RecommendationFormProps {
  value: PredictionInput;
  onChange: (next: PredictionInput) => void;
  onSubmit: () => void;
  isAnalyzing: boolean;
}

export default function RecommendationForm({
  value,
  onChange,
  onSubmit,
  isAnalyzing,
}: RecommendationFormProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [activeSampleIndex, setActiveSampleIndex] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const currentSample = SAMPLE_PRESETS[activeSampleIndex];

  const handleFile = (file: File | undefined) => {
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
      soilType: currentSample.soilType,
      npk: { ...currentSample.defaultNpk },
      imageUrl: currentSample.imageUrl,
      imageName: `${currentSample.cropName.toLowerCase()}-sample.jpg`,
    });
  };

  const isCustomUpload =
    value.imageUrl.startsWith("data:") && value.imageName !== undefined;

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-lg sm:p-6 dark:border-white/10 dark:bg-[#121c27]/95 dark:shadow-2xl">
      <div className="space-y-5">
        {/* Card Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-lime-500/15 text-emerald-600 dark:text-[#a3e635]">
              <Sprout className="h-5 w-5" />
            </span>
            <h2 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl dark:text-white">
              Get Your Recommendation
            </h2>
          </div>
          <span className="hidden rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-500 sm:inline-flex dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
            Image + Soil NPK
          </span>
        </div>

        {/* 1. Upload Crop Image */}
        <div className="space-y-2.5">
          <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
            1. Upload Crop Image
          </label>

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
              className={`group relative flex min-h-[132px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-4 text-center transition ${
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
                  <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-lg border border-white/15">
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
                      className="mt-2 inline-flex items-center gap-1 rounded-md bg-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-300 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/15"
                    >
                      <X className="h-3 w-3" />
                      Clear
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <UploadCloud className="mb-2 h-8 w-8 text-slate-400 transition-colors group-hover:text-emerald-500 dark:text-slate-400 dark:group-hover:text-[#a3e635]" />
                  <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
                    Click to upload or drag and drop
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    JPG, PNG (Max 5MB)
                  </p>
                </>
              )}
            </div>

            {/* "or" divider */}
            <div className="flex items-center justify-center">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-[11px] font-medium text-slate-500 dark:border-white/10 dark:bg-[#0d1620] dark:text-slate-400">
                or
              </span>
            </div>

            {/* Sample Image Card */}
            <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50/90 p-2.5 dark:border-white/10 dark:bg-[#0d1620]/85">
              <div className="mb-1.5 flex w-full items-center justify-between px-0.5">
                <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  Try Sample Image
                </span>
                <div className="flex items-center gap-1">
                  {SAMPLE_PRESETS.map((preset, idx) => (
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

              <div className="relative h-16 w-full overflow-hidden rounded-lg border border-slate-200 dark:border-white/10">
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
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:border-emerald-500/40 hover:bg-emerald-50 dark:border-white/10 dark:bg-[#192634] dark:text-slate-100 dark:hover:border-lime-400/40 dark:hover:bg-[#1f3042]"
              >
                Use Sample
              </button>
            </div>
          </div>

          {uploadError && (
            <p className="text-xs font-medium text-rose-500">{uploadError}</p>
          )}
        </div>

        {/* 2. Describe Your Crop Problem */}
        <div className="space-y-2">
          <label
            htmlFor="crop-problem"
            className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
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
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-4 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-white/10 dark:bg-[#0d1620]/90 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#a3e635] dark:focus:ring-lime-400/20"
            />
            <Pencil className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </div>
        </div>

        {/* 3 & 4. Crop Name & Soil Type */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="crop-name"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
            >
              3. Crop Name
            </label>
            <div className="relative">
              <Sprout className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-500 dark:text-[#a3e635]" />
              <select
                id="crop-name"
                value={value.cropName}
                onChange={(e) => {
                  const nextCrop = e.target.value as CropName;
                  const matchedPreset = SAMPLE_PRESETS.find(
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
                className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-8 text-sm font-medium text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-white/10 dark:bg-[#0d1620]/90 dark:text-white dark:focus:border-[#a3e635]"
              >
                {CROP_OPTIONS.map((crop) => (
                  <option key={crop} value={crop}>
                    {crop}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                ▾
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="soil-type"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
            >
              4. Soil Type
            </label>
            <div className="relative">
              <Layers className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-500 dark:text-[#a3e635]" />
              <select
                id="soil-type"
                value={value.soilType}
                onChange={(e) =>
                  onChange({ ...value, soilType: e.target.value as SoilType })
                }
                className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-8 text-sm font-medium text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-white/10 dark:bg-[#0d1620]/90 dark:text-white dark:focus:border-[#a3e635]"
              >
                {SOIL_OPTIONS.map((soil) => (
                  <option key={soil} value={soil}>
                    {soil}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                ▾
              </span>
            </div>
          </div>
        </div>

        {/* 5. Land Area & Soil NPK */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="land-area"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
            >
              5. Land Area (Acre)
            </label>
            <div className="relative">
              <LandPlot className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-500 dark:text-[#a3e635]" />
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
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm font-medium text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-white/10 dark:bg-[#0d1620]/90 dark:text-white dark:focus:border-[#a3e635]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-sm font-semibold text-slate-800 dark:text-slate-200">
              <FlaskConical className="h-4 w-4 text-emerald-500 dark:text-[#a3e635]" />
              <span>Soil NPK (Optional)</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["n", "p", "k"] as const).map((key) => (
                <div
                  key={key}
                  className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 focus-within:border-emerald-500 dark:border-white/10 dark:bg-[#0d1620]/90 dark:focus-within:border-[#a3e635]"
                >
                  <span className="mr-1 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                    {key}:
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={250}
                    aria-label={`Soil ${key.toUpperCase()}`}
                    value={value.npk[key]}
                    onChange={(e) =>
                      onChange({
                        ...value,
                        npk: {
                          ...value.npk,
                          [key]: Math.max(0, Number(e.target.value) || 0),
                        },
                      })
                    }
                    className="w-full bg-transparent text-sm font-semibold text-slate-900 focus:outline-none dark:text-white"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Primary Submit CTA */}
      <button
        type="button"
        onClick={onSubmit}
        disabled={isAnalyzing}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#a3e635] via-[#95df28] to-[#84cc16] px-6 py-3.5 text-sm font-bold text-[#081509] shadow-[0_6px_26px_rgba(163,230,53,0.36)] transition hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-75"
      >
        {isAnalyzing ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Analyzing Crop &amp; Soil...</span>
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            <span>Analyze Crop</span>
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>
    </div>
  );
}
