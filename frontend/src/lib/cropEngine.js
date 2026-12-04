export const AUTO_DETECT_CROP_OPTION = "Auto-Detect (From Leaf Image)";

export const PLANTVILLAGE_CROPS = [
  "Tomato",
  "Potato",
  "Corn (Maize)",
  "Pepper, Bell",
  "Apple",
  "Grape",
  "Orange",
  "Peach",
  "Cherry",
  "Strawberry",
  "Blueberry",
  "Raspberry",
  "Soybean",
  "Squash",
];

export const BANGLADESH_YIELD_CROPS = ["Aman", "Aus", "Boro", "Jute", "Potato"];

export const CROP_OPTIONS = [
  // PlantVillage Leaf CNN Crops (14)
  "Tomato",
  "Potato",
  "Corn (Maize)",
  "Pepper, Bell",
  "Apple",
  "Grape",
  "Orange",
  "Peach",
  "Cherry",
  "Strawberry",
  "Blueberry",
  "Raspberry",
  "Soybean",
  "Squash",
  // Bangladesh Yield Regression Crops
  "Aman",
  "Aus",
  "Boro",
  "Jute",
  // Additional Crop Recommendation Dataset Crops
  "Rice",
  "Cotton",
  "Mango",
  "Banana",
  "Lentil",
  "Chickpea",
  "Papaya",
  "Coconut",
  "Coffee",
  "Watermelon",
  "Muskmelon",
  "Pomegranate",
  "Mungbean",
  "Blackgram",
  "Kidneybeans",
  "Pigeonpeas",
  "Mothbeans",
];

export const DISTRICT_OPTIONS = [
  "Bagerhat",
  "Bandarban",
  "Barguna",
  "Barisal",
  "Bhola",
  "Bogra",
  "Brahmanbaria",
  "Chandpur",
  "Chapai Nawabganj",
  "Chittagong",
  "Chuadanga",
  "Comilla",
  "Cox's Bazar",
  "Dhaka",
  "Dinajpur",
  "Faridpur",
  "Feni",
  "Gaibandha",
  "Gazipur",
  "Gopalganj",
  "Habiganj",
  "Jamalpur",
  "Jessore",
  "Jhalokati",
  "Jhenaidah",
  "Joypurhat",
  "Khagrachhari",
  "Khulna",
  "Kishoreganj",
  "Kurigram",
  "Kushtia",
  "Lakshmipur",
  "Lalmonirhat",
  "Madaripur",
  "Magura",
  "Manikganj",
  "Meherpur",
  "Moulvibazar",
  "Munshiganj",
  "Mymensingh",
  "Naogaon",
  "Narail",
  "Narayanganj",
  "Narsingdi",
  "Natore",
  "Netrokona",
  "Nilphamari",
  "Noakhali",
  "Pabna",
  "Panchagarh",
  "Patuakhali",
  "Pirojpur",
  "Rajbari",
  "Rajshahi",
  "Rangamati",
  "Rangpur",
  "Satkhira",
  "Shariatpur",
  "Sherpur",
  "Sirajganj",
  "Sunamganj",
  "Sylhet",
  "Tangail",
  "Thakurgaon",
];

export const SOIL_OPTIONS = [
  "Loamy Soil",
  "Silty clay",
  "Clay Soil",
  "Sandy Soil",
  "Silt Soil",
  "Peaty Soil",
  "Black Soil",
  "Red Soil",
];

export const SAMPLE_PRESETS = [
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

export const CROP_PROFILES = {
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

const SOIL_MODIFIERS = {
  "Loamy Soil": { yieldFactor: 1.0, nAdjust: 0, pAdjust: 0, kAdjust: 0 },
  "Silty clay": { yieldFactor: 0.96, nAdjust: 2, pAdjust: 1, kAdjust: 0 },
  "Clay Soil": { yieldFactor: 0.94, nAdjust: 4, pAdjust: 2, kAdjust: -2 },
  "Sandy Soil": { yieldFactor: 0.87, nAdjust: 10, pAdjust: 5, kAdjust: 8 },
  "Silt Soil": { yieldFactor: 0.97, nAdjust: 2, pAdjust: 0, kAdjust: 2 },
  "Peaty Soil": { yieldFactor: 0.91, nAdjust: -5, pAdjust: 6, kAdjust: 6 },
  "Black Soil": { yieldFactor: 0.98, nAdjust: 3, pAdjust: 4, kAdjust: -3 },
  "Red Soil": { yieldFactor: 0.92, nAdjust: 6, pAdjust: 4, kAdjust: 3 },
};

function rangeDistance(value, [min, max]) {
  if (value >= min && value <= max) return 0;
  const span = Math.max(1, max - min);
  return value < min ? (min - value) / span : (value - max) / span;
}

/**
 * Predicts the best-fit crop from N, P, K, Temperature, Humidity, pH, and Rainfall.
 */
export function recommendBestCrop(input) {
  let bestCrop = input.cropName;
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

function classifyFertilizerFormula(nGap, pGap, kGap) {
  if (nGap > 12 && pGap <= 5) return "Urea (High Nitrogen)";
  if (pGap > 10 && nGap > 5) return "DAP + Urea Blend";
  if (pGap > 10 && kGap > 10) return "14-35-14 NPK Complex";
  if (nGap > 6 && pGap > 6 && kGap > 6) return "17-17-17 Balanced NPK";
  if (kGap > 10) return "MOP + 20-20 Formula";
  return "Urea + TSP + MOP";
}

export function runMockPrediction(input) {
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

  let plantHealth = "Healthy";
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

export const PLANTVILLAGE_SAMPLE_PRESETS = [
  {
    id: "tomato",
    label: "Tomato (Early Blight)",
    cropName: "Tomato",
    district: "Bogra",
    imageUrl: "/images/sample-tomato.jpg",
    defaultNpk: { n: 95, p: 55, k: 85 },
    temperature: 25,
    humidity: 78,
    ph: 6.4,
    rainfall: 130,
  },
  {
    id: "potato",
    label: "Potato (Late Blight)",
    cropName: "Potato",
    district: "Munshiganj",
    imageUrl: "/images/sample-potato.jpg",
    defaultNpk: { n: 105, p: 60, k: 90 },
    temperature: 20,
    humidity: 82,
    ph: 5.9,
    rainfall: 95,
  },
  {
    id: "maize",
    label: "Corn / Maize (Common Rust)",
    cropName: "Corn (Maize)",
    district: "Dinajpur",
    imageUrl: "/images/sample-maize-leaf.jpg",
    defaultNpk: { n: 80, p: 48, k: 22 },
    temperature: 23,
    humidity: 66,
    ph: 6.2,
    rainfall: 85,
  },
  {
    id: "pepper",
    label: "Pepper, Bell (Healthy)",
    cropName: "Pepper, Bell",
    district: "Comilla",
    imageUrl: "/images/sample-pepper.jpg",
    defaultNpk: { n: 90, p: 50, k: 70 },
    temperature: 24,
    humidity: 72,
    ph: 6.3,
    rainfall: 110,
  },
];

export const DATASET_CROP_PROFILES = {
  Tomato: {
    idealNpk: { n: 100, p: 55, k: 90 },
    optimalPh: [6.0, 6.8],
    optimalTemp: [20, 28],
    optimalHumidity: [65, 80],
    optimalRainfall: [90, 160],
    baseYield: 3.1,
    baseFertilizer: { urea: 54, tsp: 34, mop: 36 },
    formula: "Balanced NPK 18-12-16 + Calcium",
    plantVillageClasses: 10,
    tip: "PlantVillage tracks 10 Tomato classes (blights, leaf mold, Septoria, curl virus, healthy). Split potassium top-dressing during fruiting and avoid excess nitrogen when blight lesions appear.",
  },
  Potato: {
    idealNpk: { n: 105, p: 60, k: 95 },
    optimalPh: [5.2, 6.4],
    optimalTemp: [15, 23],
    optimalHumidity: [65, 82],
    optimalRainfall: [75, 140],
    baseYield: 2.75,
    baseFertilizer: { urea: 58, tsp: 40, mop: 44 },
    formula: "NPK 15-15-20 (Tuber & Blight Resilience)",
    plantVillageClasses: 3,
    tip: "Covered by both PlantVillage (Early Blight, Late Blight, Healthy) and the Bangladesh Yield SVR model. Potassium supports tuber bulking and lowers Late Blight susceptibility.",
  },
  "Corn (Maize)": {
    idealNpk: { n: 78, p: 48, k: 20 },
    optimalPh: [5.6, 7.0],
    optimalTemp: [18, 27],
    optimalHumidity: [55, 74],
    optimalRainfall: [61, 110],
    baseYield: 2.65,
    baseFertilizer: { urea: 56, tsp: 28, mop: 20 },
    formula: "Nitrogen-Rich Split 20-10-10",
    plantVillageClasses: 4,
    tip: "Matched in both PlantVillage (Cercospora, Common Rust, Northern Leaf Blight, Healthy) and Crop_recommendation.csv. Side-dress urea at knee-high V6 stage.",
  },
  "Pepper, Bell": {
    idealNpk: { n: 90, p: 50, k: 75 },
    optimalPh: [6.0, 6.8],
    optimalTemp: [21, 29],
    optimalHumidity: [60, 78],
    optimalRainfall: [80, 140],
    baseYield: 2.4,
    baseFertilizer: { urea: 48, tsp: 32, mop: 32 },
    formula: "NPK 16-12-16 + Boron & Calcium",
    plantVillageClasses: 2,
    tip: "Matched in PlantVillage (Bacterial Spot, Healthy). Avoid overhead irrigation and excess lush nitrogen foliage during warm wet spells.",
  },
  Apple: {
    idealNpk: { n: 21, p: 134, k: 200 },
    optimalPh: [5.5, 6.5],
    optimalTemp: [21, 24],
    optimalHumidity: [90, 95],
    optimalRainfall: [100, 125],
    baseYield: 2.8,
    baseFertilizer: { urea: 22, tsp: 48, mop: 52 },
    formula: "High-PK Orchard Blend 8-20-26",
    plantVillageClasses: 4,
    tip: "Matched in both PlantVillage (Apple Scab, Black Rot, Cedar Apple Rust, Healthy) and Crop_recommendation.csv. Emphasize phosphorus and potassium for fruit set and disease defense.",
  },
  Grape: {
    idealNpk: { n: 23, p: 133, k: 200 },
    optimalPh: [5.5, 6.5],
    optimalTemp: [12, 30],
    optimalHumidity: [80, 84],
    optimalRainfall: [65, 75],
    baseYield: 2.5,
    baseFertilizer: { urea: 24, tsp: 46, mop: 50 },
    formula: "Vineyard PK 10-20-25",
    plantVillageClasses: 4,
    tip: "Matched in both PlantVillage (Black Rot, Esca, Leaf Blight, Healthy) and Crop_recommendation.csv. Keep canopy aerated and prioritize potash.",
  },
  Orange: {
    idealNpk: { n: 20, p: 17, k: 10 },
    optimalPh: [6.0, 7.8],
    optimalTemp: [15, 34],
    optimalHumidity: [90, 95],
    optimalRainfall: [100, 120],
    baseYield: 2.3,
    baseFertilizer: { urea: 30, tsp: 22, mop: 24 },
    formula: "Citrus Micronutrient NPK 14-10-12 + Zn/Mg",
    plantVillageClasses: 1,
    tip: "Matched in both PlantVillage (Huanglongbing / Citrus Greening) and Crop_recommendation.csv. Zinc and magnesium foliar sprays help mitigate micronutrient chlorosis.",
  },
  Peach: {
    idealNpk: { n: 45, p: 50, k: 75 },
    optimalPh: [6.0, 6.8],
    optimalTemp: [18, 28],
    optimalHumidity: [55, 75],
    optimalRainfall: [65, 110],
    baseYield: 2.1,
    baseFertilizer: { urea: 34, tsp: 28, mop: 36 },
    formula: "Stone-Fruit Balance 12-12-18",
    plantVillageClasses: 2,
    tip: "PlantVillage tracks Peach Bacterial Spot and Healthy leaves. Moderate nitrogen lowers bacterial leaf susceptibility.",
  },
  Cherry: {
    idealNpk: { n: 40, p: 45, k: 70 },
    optimalPh: [6.0, 7.0],
    optimalTemp: [16, 26],
    optimalHumidity: [50, 72],
    optimalRainfall: [60, 100],
    baseYield: 1.95,
    baseFertilizer: { urea: 30, tsp: 26, mop: 34 },
    formula: "Orchard Balanced 12-12-18",
    plantVillageClasses: 2,
    tip: "PlantVillage tracks Powdery Mildew and Healthy leaves. Avoid heavy late-spring nitrogen that produces mildew-prone succulent shoots.",
  },
  Strawberry: {
    idealNpk: { n: 65, p: 45, k: 85 },
    optimalPh: [5.5, 6.5],
    optimalTemp: [15, 25],
    optimalHumidity: [60, 80],
    optimalRainfall: [60, 110],
    baseYield: 2.2,
    baseFertilizer: { urea: 38, tsp: 30, mop: 38 },
    formula: "Berry Potash Blend 14-12-20",
    plantVillageClasses: 2,
    tip: "PlantVillage tracks Strawberry Leaf Scorch and Healthy leaves. Drip fertigation with potassium strengthens fruit firmness and leaf cuticles.",
  },
  Blueberry: {
    idealNpk: { n: 45, p: 35, k: 45 },
    optimalPh: [4.5, 5.5],
    optimalTemp: [14, 24],
    optimalHumidity: [60, 80],
    optimalRainfall: [80, 130],
    baseYield: 1.8,
    baseFertilizer: { urea: 32, tsp: 22, mop: 24 },
    formula: "Acid-Loving Ammonium NPK 15-10-12",
    plantVillageClasses: 1,
    tip: "PlantVillage Blueberry Healthy class. Requires acidic soil pH (4.5-5.5) and ammonium-based nitrogen rather than nitrate.",
  },
  Raspberry: {
    idealNpk: { n: 55, p: 40, k: 70 },
    optimalPh: [5.5, 6.5],
    optimalTemp: [15, 25],
    optimalHumidity: [58, 78],
    optimalRainfall: [70, 120],
    baseYield: 1.9,
    baseFertilizer: { urea: 36, tsp: 25, mop: 32 },
    formula: "Cane-Berry NPK 14-10-18",
    plantVillageClasses: 1,
    tip: "PlantVillage Raspberry Healthy class. Split spring application supports primocane vigor and fruiting canes.",
  },
  Soybean: {
    idealNpk: { n: 25, p: 60, k: 45 },
    optimalPh: [6.0, 6.8],
    optimalTemp: [20, 30],
    optimalHumidity: [60, 80],
    optimalRainfall: [75, 130],
    baseYield: 1.65,
    baseFertilizer: { urea: 16, tsp: 36, mop: 28 },
    formula: "Legume Starter 8-20-16 + Rhizobium",
    plantVillageClasses: 1,
    tip: "PlantVillage Soybean Healthy class. Biological nitrogen fixation supplies most N; focus on phosphorus and potash.",
  },
  Squash: {
    idealNpk: { n: 75, p: 50, k: 75 },
    optimalPh: [6.0, 7.0],
    optimalTemp: [20, 30],
    optimalHumidity: [55, 78],
    optimalRainfall: [65, 120],
    baseYield: 2.35,
    baseFertilizer: { urea: 44, tsp: 30, mop: 34 },
    formula: "Cucurbit Balance 16-12-16",
    plantVillageClasses: 1,
    tip: "PlantVillage tracks Squash Powdery Mildew. Balanced potassium and good airflow help limit foliar mildew spread.",
  },
  Aman: {
    idealNpk: { n: 82, p: 44, k: 40 },
    optimalPh: [5.5, 7.0],
    optimalTemp: [25, 31],
    optimalHumidity: [78, 88],
    optimalRainfall: [180, 290],
    baseYield: 1.48,
    baseFertilizer: { urea: 62, tsp: 26, mop: 24 },
    formula: "Aman Monsoon Rice Split 20-10-10",
    plantVillageClasses: 0,
    tip: "Trained in Bangladesh Yield SVR across 64 districts. Apply nitrogen in 3 splits (basal, active tillering, panicle initiation).",
  },
  Aus: {
    idealNpk: { n: 78, p: 42, k: 38 },
    optimalPh: [5.5, 7.0],
    optimalTemp: [26, 33],
    optimalHumidity: [72, 85],
    optimalRainfall: [140, 240],
    baseYield: 1.25,
    baseFertilizer: { urea: 54, tsp: 24, mop: 22 },
    formula: "Aus Pre-Monsoon Split 19-10-10",
    plantVillageClasses: 0,
    tip: "Trained in Bangladesh Yield SVR across 64 districts. Moisture conservation during early tillering boosts grain filling.",
  },
  Boro: {
    idealNpk: { n: 95, p: 48, k: 42 },
    optimalPh: [5.6, 7.2],
    optimalTemp: [18, 28],
    optimalHumidity: [65, 80],
    optimalRainfall: [50, 150],
    baseYield: 1.85,
    baseFertilizer: { urea: 72, tsp: 32, mop: 28 },
    formula: "High-Yield Boro NPK 22-12-12 + Zinc",
    plantVillageClasses: 0,
    tip: "Trained in Bangladesh Yield SVR across 64 districts. Highest yielding rice season; Zinc sulfate + split urea lifts panicle count.",
  },
  Jute: {
    idealNpk: { n: 78, p: 47, k: 40 },
    optimalPh: [6.0, 7.3],
    optimalTemp: [23, 30],
    optimalHumidity: [72, 90],
    optimalRainfall: [150, 210],
    baseYield: 1.15,
    baseFertilizer: { urea: 46, tsp: 22, mop: 26 },
    formula: "Fiber Potash Balance 18-10-14",
    plantVillageClasses: 0,
    tip: "Trained in both Bangladesh Yield SVR and Crop_recommendation.csv. Potash improves bast fiber tensile strength and lodging resistance.",
  },
  Rice: {
    idealNpk: { n: 80, p: 48, k: 40 },
    optimalPh: [5.5, 7.5],
    optimalTemp: [20, 27],
    optimalHumidity: [80, 85],
    optimalRainfall: [182, 295],
    baseYield: 1.65,
    baseFertilizer: { urea: 62, tsp: 26, mop: 22 },
    formula: "Paddy Balanced Split 20-10-10",
    plantVillageClasses: 0,
    tip: "Core Crop_recommendation.csv class. Maintain shallow flooding during vegetative stage and top-dress urea at panicle initiation.",
  },
  Cotton: {
    idealNpk: { n: 118, p: 46, k: 20 },
    optimalPh: [5.8, 7.8],
    optimalTemp: [22, 26],
    optimalHumidity: [75, 85],
    optimalRainfall: [60, 100],
    baseYield: 1.3,
    baseFertilizer: { urea: 60, tsp: 24, mop: 18 },
    formula: "Boll-Builder NPK 22-12-10",
    plantVillageClasses: 0,
    tip: "Core Crop_recommendation.csv class. Avoid excess late-season nitrogen that delays boll maturity.",
  },
  Mango: {
    idealNpk: { n: 20, p: 27, k: 30 },
    optimalPh: [4.8, 6.8],
    optimalTemp: [27, 36],
    optimalHumidity: [45, 55],
    optimalRainfall: [88, 105],
    baseYield: 2.1,
    baseFertilizer: { urea: 26, tsp: 22, mop: 28 },
    formula: "Orchard Fruiting Blend 12-12-18",
    plantVillageClasses: 0,
    tip: "Core Crop_recommendation.csv class. Apply post-harvest NPK to build healthy flushing shoots before floral induction.",
  },
  Banana: {
    idealNpk: { n: 100, p: 82, k: 50 },
    optimalPh: [5.5, 6.5],
    optimalTemp: [25, 30],
    optimalHumidity: [75, 85],
    optimalRainfall: [90, 120],
    baseYield: 3.4,
    baseFertilizer: { urea: 68, tsp: 42, mop: 45 },
    formula: "High-Potash Bunch Booster 16-14-22",
    plantVillageClasses: 0,
    tip: "Core Crop_recommendation.csv class. Heavy potassium feeder—split potash through vegetative and shooting stages.",
  },
};

export function getCropProfile(cropName) {
  const normalizedName =
    cropName === "Maize" || cropName === "Corn" ? "Corn (Maize)" : cropName;
  const base = DATASET_CROP_PROFILES[normalizedName] || {
    idealNpk: { n: 70, p: 45, k: 45 },
    optimalPh: [5.8, 7.2],
    optimalTemp: [20, 30],
    optimalHumidity: [60, 85],
    optimalRainfall: [75, 180],
    baseYield: 1.85,
    baseFertilizer: { urea: 45, tsp: 28, mop: 28 },
    formula: "Balanced NPK 16-12-14",
    plantVillageClasses: 0,
    tip: `Dataset-matched baseline profile for ${cropName}. Run analysis to pull live empirical Crop_recommendation & Bangladesh climate model targets.`,
  };

  return {
    ...base,
    yieldRange: base.yieldRange || [
      Number((base.baseYield * 0.85).toFixed(2)),
      Number((base.baseYield * 1.15).toFixed(2)),
    ],
    yieldUnit: base.yieldUnit || "Tons/Acre",
    applicationTime:
      base.applicationTime ||
      (base.plantVillageClasses > 0
        ? "Basal + Split Fruit/Tuber Top-Dress"
        : "Basal + Active Vegetative Top-Dress"),
  };
}

export const DEFAULT_INPUT = {
  mode: "fertilizer-yield",
  cropName: "Tomato",
  district: "Bogra",
  landArea: 1,
  npk: { n: 95, p: 55, k: 85 },
  temperature: 25,
  humidity: 78,
  ph: 6.4,
  rainfall: 130,
  problemDescription: "",
  imageUrl: "",
  imageName: "",
  season: "Rabi",
};

export const INITIAL_PREDICTION = {
  ...runMockPrediction({ ...DEFAULT_INPUT, moisture: 75, soilType: "Loamy Soil" }),
  id: "pred-initial-tomato",
};

export const INITIAL_HISTORY = [];
