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
  "Clay Soil",
  "Sandy Soil",
  "Silt Soil",
  "Peaty Soil",
  "Black Soil",
];

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: "rice",
    label: "Rice Sample",
    cropName: "Rice",
    soilType: "Loamy Soil",
    imageUrl: "/images/sample-rice.jpg",
    defaultNpk: { n: 50, p: 30, k: 40 },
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
    soilType: "Silt Soil",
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
    idealNpk: { n: 50, p: 30, k: 40 },
    baseFertilizer: { urea: 50, tsp: 30, mop: 20 },
    optimalPh: [5.5, 6.8],
    optimalTemp: [22, 32],
    optimalRainfall: [150, 260],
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
    optimalTemp: [15, 24],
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
    idealNpk: { n: 65, p: 32, k: 38 },
    baseFertilizer: { urea: 60, tsp: 32, mop: 24 },
    optimalPh: [5.8, 7.0],
    optimalTemp: [20, 30],
    optimalRainfall: [80, 150],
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
    optimalTemp: [16, 22],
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
    optimalRainfall: [60, 100],
    applicationTime: "14 Days After Transplanting",
    howToApply: "Apply as ring placement around root drip line",
    proTip:
      "Supplement with calcium foliar spray during early fruiting to prevent blossom-end rot.",
    defaultImage: "/images/sample-maize.jpg",
  },
  Cotton: {
    yieldRange: [2.4, 2.9],
    yieldUnit: "Ton/Acre",
    idealNpk: { n: 55, p: 28, k: 42 },
    baseFertilizer: { urea: 52, tsp: 28, mop: 25 },
    optimalPh: [6.0, 7.6],
    optimalTemp: [24, 34],
    optimalRainfall: [75, 130],
    applicationTime: "25–30 Days After Germination",
    howToApply: "Deep band placement along rows before square formation",
    proTip:
      "Avoid excessive late nitrogen which promotes vegetative growth over boll retention.",
    defaultImage: "/images/sample-wheat.jpg",
  },
  Sugarcane: {
    yieldRange: [34.0, 39.5],
    yieldUnit: "Ton/Acre",
    idealNpk: { n: 75, p: 38, k: 55 },
    baseFertilizer: { urea: 72, tsp: 38, mop: 34 },
    optimalPh: [6.0, 7.5],
    optimalTemp: [25, 35],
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
  "Clay Soil": { yieldFactor: 0.94, nAdjust: 4, pAdjust: 2, kAdjust: -2 },
  "Sandy Soil": { yieldFactor: 0.87, nAdjust: 10, pAdjust: 5, kAdjust: 8 },
  "Silt Soil": { yieldFactor: 0.97, nAdjust: 2, pAdjust: 0, kAdjust: 2 },
  "Peaty Soil": { yieldFactor: 0.91, nAdjust: -5, pAdjust: 6, kAdjust: 6 },
  "Black Soil": { yieldFactor: 0.98, nAdjust: 3, pAdjust: 4, kAdjust: -3 },
};

export function runMockPrediction(input: PredictionInput): PredictionResult {
  const profile = CROP_PROFILES[input.cropName];
  const soilMod = SOIL_MODIFIERS[input.soilType];
  const area = Math.max(0.1, Number(input.landArea) || 1);

  const problemLower = input.problemDescription.toLowerCase();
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
  } else if (hasYellowing || hasSlowGrowth) {
    plantHealth = "Nutrient Deficient";
    healthYieldPenalty = 0.92;
  }

  // Delta between user NPK and crop ideal NPK adjusts recommended dosage
  const nDelta = Math.max(-15, Math.min(25, (profile.idealNpk.n - input.npk.n) * 0.45));
  const pDelta = Math.max(-10, Math.min(18, (profile.idealNpk.p - input.npk.p) * 0.4));
  const kDelta = Math.max(-10, Math.min(18, (profile.idealNpk.k - input.npk.k) * 0.4));

  const ureaPerAcre = Math.max(
    15,
    Math.round(
      profile.baseFertilizer.urea + soilMod.nAdjust + nDelta + (hasYellowing ? 8 : 0)
    )
  );
  const tspPerAcre = Math.max(
    10,
    Math.round(
      profile.baseFertilizer.tsp + soilMod.pAdjust + pDelta + (hasSlowGrowth ? 5 : 0)
    )
  );
  const mopPerAcre = Math.max(
    10,
    Math.round(profile.baseFertilizer.mop + soilMod.kAdjust + kDelta)
  );

  // Environmental nudge when extended dataset parameters are supplied
  let envFactor = 1.0;
  if (typeof input.ph === "number") {
    const [minPh, maxPh] = profile.optimalPh;
    if (input.ph < minPh || input.ph > maxPh) {
      envFactor -= 0.05;
    }
  }
  if (typeof input.rainfall === "number") {
    const [minR, maxR] = profile.optimalRainfall;
    if (input.rainfall < minR * 0.65 || input.rainfall > maxR * 1.35) {
      envFactor -= 0.05;
    }
  }

  const combinedFactor = Number(
    (soilMod.yieldFactor * healthYieldPenalty * envFactor).toFixed(3)
  );

  const minYield = Number((profile.yieldRange[0] * combinedFactor).toFixed(1));
  const maxYield = Number((profile.yieldRange[1] * combinedFactor).toFixed(1));

  let proTip = profile.proTip;
  if (hasYellowing) {
    proTip =
      "Yellowing foliage often signals nitrogen deficiency. Apply Urea in split doses and check root-zone drainage.";
  } else if (hasSpotOrDisease) {
    proTip =
      "Leaf spotting detected in description. Avoid overhead watering, remove affected leaves, and balance Potassium (MOP) to boost immunity.";
  }

  return {
    id: `pred-${Date.now()}`,
    timestamp: new Date().toISOString(),
    cropIdentified: input.cropName,
    plantHealth,
    confidence: hasSpotOrDisease ? 89 : hasYellowing ? 92 : 96,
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
    imageUrl: input.imageUrl || profile.defaultImage,
    inputSnapshot: input,
    modelSource: "demo-engine",
  };
}

export const DEFAULT_INPUT: PredictionInput = {
  cropName: "Rice",
  soilType: "Loamy Soil",
  landArea: 1,
  npk: { n: 50, p: 30, k: 40 },
  problemDescription: "",
  imageUrl: "/images/sample-rice.jpg",
  imageName: "sample-rice.jpg",
  ph: 6.4,
  temperature: 27,
  humidity: 78,
  rainfall: 195,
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
      cropName: "Wheat",
      soilType: "Clay Soil",
      landArea: 2.5,
      npk: { n: 48, p: 30, k: 28 },
      problemDescription: "Lower leaves slightly pale during tillering",
      imageUrl: "/images/sample-wheat.jpg",
      imageName: "sample-wheat.jpg",
      ph: 6.7,
      temperature: 19,
      humidity: 64,
      rainfall: 85,
      season: "Rabi",
    }),
    id: "pred-seed-wheat",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
  {
    ...runMockPrediction({
      cropName: "Maize",
      soilType: "Silt Soil",
      landArea: 3,
      npk: { n: 62, p: 34, k: 38 },
      problemDescription: "",
      imageUrl: "/images/sample-maize.jpg",
      imageName: "sample-maize.jpg",
      ph: 6.2,
      temperature: 25,
      humidity: 70,
      rainfall: 110,
      season: "Kharif",
    }),
    id: "pred-seed-maize",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
];
