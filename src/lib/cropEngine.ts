import {
  CropName,
  PredictionInput,
  PredictionResult,
  SamplePreset,
  SoilType,
} from "@/types/agriculture";

export const CROP_OPTIONS: CropName[] = [
  "Rice",
  "Wheat",
  "Maize",
  "Potato",
  "Tomato",
  "Cotton",
  "Sugarcane",
];

export const SOIL_OPTIONS: SoilType[] = [
  "Loamy Soil",
  "Silty clay",
  "Clay Soil",
  "Sandy Soil",
  "Silt Soil",
  "Peaty Soil",
  "Black Soil",
  "Red Soil",
];

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: "rice",
    label: "Rice Sample",
    cropName: "Rice",
    soilType: "Loamy Soil",
    imageUrl: "/images/sample-rice.jpg",
    defaultNpk: { n: 90, p: 42, k: 43 },
  },
  {
    id: "wheat",
    label: "Wheat Sample",
    cropName: "Wheat",
    soilType: "Clay Soil",
    imageUrl: "/images/sample-wheat.jpg",
    defaultNpk: { n: 55, p: 35, k: 30 },
  },
  {
    id: "maize",
    label: "Maize Sample",
    cropName: "Maize",
    soilType: "Silty clay",
    imageUrl: "/images/sample-maize.jpg",
    defaultNpk: { n: 60, p: 32, k: 38 },
  },
];

export interface CropProfile {
  yieldRange: [number, number];
  yieldUnit: string;
  idealNpk: { n: number; p: number; k: number };
  baseFertilizer: { urea: number; tsp: number; mop: number };
  optimalPh: [number, number];
  optimalTemp: [number, number];
  optimalHumidity: [number, number];
  optimalRainfall: [number, number];
  applicationTime: string;
  howToApply: string;
  proTip: string;
  defaultImage: string;
}

export const CROP_PROFILES: Record<CropName, CropProfile> = {
  Rice: {
    yieldRange: [5.2, 5.8],
    yieldUnit: "Ton/Acre",
    idealNpk: { n: 85, p: 42, k: 42 },
    baseFertilizer: { urea: 50, tsp: 30, mop: 20 },
    optimalPh: [5.5, 6.8],
    optimalTemp: [20, 32],
    optimalHumidity: [75, 92],
    optimalRainfall: [160, 260],
    applicationTime: "15–20 Days After Sowing",
    howToApply: "Mix with soil or apply near the root zone",
    proTip:
      "Ensure proper irrigation and avoid overuse of fertilizer for healthy and productive crops.",
    defaultImage: "/images/sample-rice.jpg",
  },
  Wheat: {
    yieldRange: [3.8, 4.4],
    yieldUnit: "Ton/Acre",
    idealNpk: { n: 60, p: 35, k: 30 },
    baseFertilizer: { urea: 55, tsp: 35, mop: 18 },
    optimalPh: [6.0, 7.2],
    optimalTemp: [14, 24],
    optimalHumidity: [50, 72],
    optimalRainfall: [60, 110],
    applicationTime: "20–25 Days After Sowing",
    howToApply: "Broadcast evenly before first crown-root irrigation",
    proTip:
      "Split nitrogen application into two doses for stronger tillering and higher grain weight.",
    defaultImage: "/images/sample-wheat.jpg",
  },
  Maize: {
    yieldRange: [4.6, 5.3],
    yieldUnit: "Ton/Acre",
    idealNpk: { n: 75, p: 45, k: 25 },
    baseFertilizer: { urea: 60, tsp: 32, mop: 24 },
    optimalPh: [5.8, 7.0],
    optimalTemp: [18, 30],
    optimalHumidity: [55, 76],
    optimalRainfall: [75, 130],
    applicationTime: "18–25 Days After Emergence",
    howToApply: "Side-dress 5 cm away from plant stems and cover lightly",
    proTip:
      "Maintain adequate moisture during silking and tasseling to maximize cob kernel set.",
    defaultImage: "/images/sample-maize.jpg",
  },
  Potato: {
    yieldRange: [11.5, 13.4],
    yieldUnit: "Ton/Acre",
    idealNpk: { n: 55, p: 45, k: 60 },
    baseFertilizer: { urea: 48, tsp: 42, mop: 36 },
    optimalPh: [5.2, 6.4],
    optimalTemp: [15, 22],
    optimalHumidity: [65, 82],
    optimalRainfall: [70, 120],
    applicationTime: "At Planting & Earthing Up (30 Days)",
    howToApply: "Band placement in furrows below seed tubers",
    proTip:
      "Avoid waterlogging and maintain potassium levels for uniform tuber size and skin quality.",
    defaultImage: "/images/sample-maize.jpg",
  },
  Tomato: {
    yieldRange: [14.0, 16.5],
    yieldUnit: "Ton/Acre",
    idealNpk: { n: 48, p: 40, k: 50 },
    baseFertilizer: { urea: 42, tsp: 38, mop: 32 },
    optimalPh: [6.0, 6.8],
    optimalTemp: [20, 28],
    optimalHumidity: [55, 75],
    optimalRainfall: [55, 100],
    applicationTime: "14 Days After Transplanting",
    howToApply: "Apply as ring placement around root drip line",
    proTip:
      "Supplement with calcium foliar spray during early fruiting to prevent blossom-end rot.",
    defaultImage: "/images/sample-maize.jpg",
  },
  Cotton: {
    yieldRange: [2.4, 2.9],
    yieldUnit: "Ton/Acre",
    idealNpk: { n: 115, p: 45, k: 22 },
    baseFertilizer: { urea: 52, tsp: 28, mop: 25 },
    optimalPh: [6.0, 7.8],
    optimalTemp: [23, 34],
    optimalHumidity: [50, 78],
    optimalRainfall: [70, 115],
    applicationTime: "25–30 Days After Germination",
    howToApply: "Deep band placement along rows before square formation",
    proTip:
      "Avoid excessive late nitrogen which promotes vegetative growth over boll retention.",
    defaultImage: "/images/sample-wheat.jpg",
  },
  Sugarcane: {
    yieldRange: [34.0, 39.5],
    yieldUnit: "Ton/Acre",
    idealNpk: { n: 80, p: 38, k: 55 },
    baseFertilizer: { urea: 72, tsp: 38, mop: 34 },
    optimalPh: [6.0, 7.5],
    optimalTemp: [25, 35],
    optimalHumidity: [70, 88],
    optimalRainfall: [140, 220],
    applicationTime: "30–45 Days After Planting",
    howToApply: "Apply in root furrows followed by light earthing-up",
    proTip:
      "Mulching trash between rows conserves soil moisture and improves organic nitrogen uptake.",
    defaultImage: "/images/sample-rice.jpg",
  },
};

const SOIL_MODIFIERS: Record<
  SoilType,
  { yieldFactor: number; nAdjust: number; pAdjust: number; kAdjust: number }
> = {
  "Loamy Soil": { yieldFactor: 1.0, nAdjust: 0, pAdjust: 0, kAdjust: 0 },
  "Silty clay": { yieldFactor: 0.96, nAdjust: 2, pAdjust: 1, kAdjust: 0 },
  "Clay Soil": { yieldFactor: 0.94, nAdjust: 4, pAdjust: 2, kAdjust: -2 },
  "Sandy Soil": { yieldFactor: 0.87, nAdjust: 10, pAdjust: 5, kAdjust: 8 },
  "Silt Soil": { yieldFactor: 0.97, nAdjust: 2, pAdjust: 0, kAdjust: 2 },
  "Peaty Soil": { yieldFactor: 0.91, nAdjust: -5, pAdjust: 6, kAdjust: 6 },
  "Black Soil": { yieldFactor: 0.98, nAdjust: 3, pAdjust: 4, kAdjust: -3 },
  "Red Soil": { yieldFactor: 0.92, nAdjust: 6, pAdjust: 4, kAdjust: 3 },
};

function rangeDistance(value: number, [min, max]: [number, number]): number {
  if (value >= min && value <= max) return 0;
  const span = Math.max(1, max - min);
  return value < min ? (min - value) / span : (value - max) / span;
}

/**
 * Predicts the best-fit crop from N, P, K, Temperature, Humidity, pH, and Rainfall
 * (matching the Kaggle Crop Recommendation dataset workflow).
 */
export function recommendBestCrop(input: PredictionInput): {
  crop: CropName;
  confidence: number;
} {
  let bestCrop: CropName = input.cropName;
  let bestScore = Number.POSITIVE_INFINITY;

  for (const crop of CROP_OPTIONS) {
    const p = CROP_PROFILES[crop];
    const nErr = Math.abs(input.npk.n - p.idealNpk.n) / 50;
    const pErr = Math.abs(input.npk.p - p.idealNpk.p) / 30;
    const kErr = Math.abs(input.npk.k - p.idealNpk.k) / 35;
    const tempErr = rangeDistance(input.temperature, p.optimalTemp) * 1.6;
    const humErr = rangeDistance(input.humidity, p.optimalHumidity) * 1.8;
    const phErr = rangeDistance(input.ph, p.optimalPh) * 1.4;
    const rainErr = rangeDistance(input.rainfall, p.optimalRainfall) * 2.2;

    const totalErr = nErr + pErr + kErr + tempErr + humErr + phErr + rainErr;
    if (totalErr < bestScore) {
      bestScore = totalErr;
      bestCrop = crop;
    }
  }

  const confidence = Math.max(76, Math.min(98, Math.round(97 - bestScore * 6)));
  return { crop: bestCrop, confidence };
}

function classifyFertilizerFormula(
  nGap: number,
  pGap: number,
  kGap: number
): string {
  if (nGap > 12 && pGap <= 5) return "Urea (High Nitrogen)";
  if (pGap > 10 && nGap > 5) return "DAP + Urea Blend";
  if (pGap > 10 && kGap > 10) return "14-35-14 NPK Complex";
  if (nGap > 6 && pGap > 6 && kGap > 6) return "17-17-17 Balanced NPK";
  if (kGap > 10) return "MOP + 20-20 Formula";
  return "Urea + TSP + MOP";
}

export function runMockPrediction(input: PredictionInput): PredictionResult {
  const mode = input.mode ?? "fertilizer-yield";

  let targetCrop = input.cropName;
  let modelConfidence = 96;

  if (mode === "crop-recommendation") {
    const rec = recommendBestCrop(input);
    targetCrop = rec.crop;
    modelConfidence = rec.confidence;
  }

  const profile = CROP_PROFILES[targetCrop];
  const soilMod = SOIL_MODIFIERS[input.soilType] ?? SOIL_MODIFIERS["Loamy Soil"];
  const area = Math.max(0.1, Number(input.landArea) || 1);

  const problemLower = (input.problemDescription || "").toLowerCase();
  const hasYellowing =
    problemLower.includes("yellow") ||
    problemLower.includes("chlorosis") ||
    problemLower.includes("pale");
  const hasSlowGrowth =
    problemLower.includes("slow") ||
    problemLower.includes("stunt") ||
    problemLower.includes("weak");
  const hasSpotOrDisease =
    problemLower.includes("spot") ||
    problemLower.includes("rust") ||
    problemLower.includes("rot") ||
    problemLower.includes("curl") ||
    problemLower.includes("blight");

  let plantHealth: PredictionResult["plantHealth"] = "Healthy";
  let healthYieldPenalty = 1.0;

  if (hasSpotOrDisease) {
    plantHealth = "Moderate Stress";
    healthYieldPenalty = 0.88;
    modelConfidence = Math.min(modelConfidence, 89);
  } else if (hasYellowing || hasSlowGrowth) {
    plantHealth = "Nutrient Deficient";
    healthYieldPenalty = 0.92;
    modelConfidence = Math.min(modelConfidence, 92);
  }

  // When using the classic dataset default (N=90, P=42, K=43, Rice, Loamy Soil),
  // keep balanced Rice baseline (50 / 30 / 20 kg/acre) while adjusting for strong deficits.
  const nGap = profile.idealNpk.n - input.npk.n;
  const pGap = profile.idealNpk.p - input.npk.p;
  const kGap = profile.idealNpk.k - input.npk.k;

  const nDelta = Math.max(-12, Math.min(28, nGap * 0.4));
  const pDelta = Math.max(-10, Math.min(18, pGap * 0.4));
  const kDelta = Math.max(-10, Math.min(18, kGap * 0.4));

  const moistureFactor =
    input.moisture < 35 ? 4 : input.moisture > 95 ? -2 : 0;

  const ureaPerAcre = Math.max(
    15,
    Math.round(
      profile.baseFertilizer.urea +
        soilMod.nAdjust +
        nDelta +
        moistureFactor +
        (hasYellowing ? 8 : 0)
    )
  );
  const tspPerAcre = Math.max(
    10,
    Math.round(
      profile.baseFertilizer.tsp +
        soilMod.pAdjust +
        pDelta +
        (hasSlowGrowth ? 5 : 0)
    )
  );
  const mopPerAcre = Math.max(
    10,
    Math.round(profile.baseFertilizer.mop + soilMod.kAdjust + kDelta)
  );

  let envFactor = 1.0;
  if (rangeDistance(input.ph, profile.optimalPh) > 0.25) envFactor -= 0.04;
  if (rangeDistance(input.temperature, profile.optimalTemp) > 0.25)
    envFactor -= 0.04;
  if (rangeDistance(input.rainfall, profile.optimalRainfall) > 0.35)
    envFactor -= 0.04;
  if (input.moisture < 25) envFactor -= 0.05;

  const combinedFactor = Number(
    (soilMod.yieldFactor * healthYieldPenalty * envFactor).toFixed(3)
  );

  const minYield = Number((profile.yieldRange[0] * combinedFactor).toFixed(1));
  const maxYield = Number((profile.yieldRange[1] * combinedFactor).toFixed(1));

  let proTip = profile.proTip;
  if (mode === "crop-recommendation") {
    proTip = `Based on N=${input.npk.n}, P=${input.npk.p}, K=${input.npk.k}, ${input.temperature}°C, ${input.humidity}% humidity, pH ${input.ph}, and ${input.rainfall}mm rainfall, ${targetCrop} offers the highest yield suitability.`;
  } else if (hasYellowing) {
    proTip =
      "Yellowing foliage often signals nitrogen deficiency. Apply Urea in split doses and check root-zone drainage.";
  } else if (hasSpotOrDisease) {
    proTip =
      "Leaf spotting detected in description. Avoid overhead watering, remove affected leaves, and balance Potassium (MOP) to boost immunity.";
  }

  const imageForResult =
    mode === "crop-recommendation" &&
    (!input.imageUrl || input.imageUrl.startsWith("/images/sample-"))
      ? profile.defaultImage
      : input.imageUrl || profile.defaultImage;

  return {
    id: `pred-${Date.now()}`,
    timestamp: new Date().toISOString(),
    mode,
    cropIdentified: targetCrop,
    recommendedFertilizerLabel: classifyFertilizerFormula(nGap, pGap, kGap),
    plantHealth,
    confidence: modelConfidence,
    estimatedYieldMin: minYield,
    estimatedYieldMax: maxYield,
    yieldUnit: profile.yieldUnit,
    totalEstimatedYieldMin: Number((minYield * area).toFixed(1)),
    totalEstimatedYieldMax: Number((maxYield * area).toFixed(1)),
    fertilizers: {
      urea: {
        name: "Urea",
        nutrient: "Nitrogen",
        perAcreKg: ureaPerAcre,
        totalKg: Math.round(ureaPerAcre * area),
      },
      tsp: {
        name: "TSP",
        nutrient: "Phosphorus",
        perAcreKg: tspPerAcre,
        totalKg: Math.round(tspPerAcre * area),
      },
      mop: {
        name: "MOP",
        nutrient: "Potassium",
        perAcreKg: mopPerAcre,
        totalKg: Math.round(mopPerAcre * area),
      },
    },
    applicationTime: profile.applicationTime,
    howToApply: profile.howToApply,
    proTip,
    imageUrl: imageForResult,
    inputSnapshot: { ...input, cropName: targetCrop },
    modelSource: "demo-engine",
  };
}

export const DEFAULT_INPUT: PredictionInput = {
  mode: "fertilizer-yield",
  cropName: "Rice",
  soilType: "Loamy Soil",
  landArea: 1,
  npk: { n: 90, p: 42, k: 43 },
  temperature: 20,
  humidity: 83,
  moisture: 101,
  ph: 6,
  rainfall: 202,
  problemDescription: "",
  imageUrl: "/images/sample-rice.jpg",
  imageName: "sample-rice.jpg",
  season: "Kharif",
};

export const INITIAL_PREDICTION: PredictionResult = {
  ...runMockPrediction(DEFAULT_INPUT),
  id: "pred-initial-rice",
};

export const INITIAL_HISTORY: PredictionResult[] = [
  INITIAL_PREDICTION,
  {
    ...runMockPrediction({
      mode: "fertilizer-yield",
      cropName: "Wheat",
      soilType: "Silty clay",
      landArea: 2.5,
      npk: { n: 48, p: 30, k: 28 },
      temperature: 19,
      humidity: 64,
      moisture: 55,
      ph: 6.7,
      rainfall: 85,
      problemDescription: "Lower leaves slightly pale during tillering",
      imageUrl: "/images/sample-wheat.jpg",
      imageName: "sample-wheat.jpg",
      season: "Rabi",
    }),
    id: "pred-seed-wheat",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
  {
    ...runMockPrediction({
      mode: "crop-recommendation",
      cropName: "Maize",
      soilType: "Silt Soil",
      landArea: 3,
      npk: { n: 75, p: 45, k: 25 },
      temperature: 25,
      humidity: 68,
      moisture: 62,
      ph: 6.3,
      rainfall: 105,
      problemDescription: "",
      imageUrl: "/images/sample-maize.jpg",
      imageName: "sample-maize.jpg",
      season: "Kharif",
    }),
    id: "pred-seed-maize",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
];
