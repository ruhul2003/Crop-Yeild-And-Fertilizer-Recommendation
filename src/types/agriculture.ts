export type NavSection =
  | "home"
  | "fertilizer-yield"
  | "predict-crop"
  | "insights"
  | "history"
  | "about";

export type PredictionMode = "fertilizer-yield" | "crop-recommendation";

export type CropName =
  | "Rice"
  | "Wheat"
  | "Maize"
  | "Potato"
  | "Tomato"
  | "Cotton"
  | "Sugarcane";

export type SoilType =
  | "Loamy Soil"
  | "Silty clay"
  | "Clay Soil"
  | "Sandy Soil"
  | "Silt Soil"
  | "Peaty Soil"
  | "Black Soil"
  | "Red Soil";

export interface SoilNPK {
  n: number;
  p: number;
  k: number;
}

export interface PredictionInput {
  mode: PredictionMode;
  cropName: CropName;
  soilType: SoilType;
  landArea: number;
  npk: SoilNPK;
  temperature: number;
  humidity: number;
  moisture: number;
  ph: number;
  rainfall: number;
  problemDescription: string;
  imageUrl: string;
  imageName?: string;
  season?: "Kharif" | "Rabi" | "Zaid" | "Annual";
}

export interface FertilizerDosage {
  name: string;
  nutrient: string;
  perAcreKg: number;
  totalKg: number;
}

export interface PredictionResult {
  id: string;
  timestamp: string;
  mode: PredictionMode;
  cropIdentified: CropName;
  recommendedFertilizerLabel: string;
  plantHealth: "Healthy" | "Moderate Stress" | "Nutrient Deficient";
  confidence: number;
  estimatedYieldMin: number;
  estimatedYieldMax: number;
  yieldUnit: string;
  totalEstimatedYieldMin: number;
  totalEstimatedYieldMax: number;
  fertilizers: {
    urea: FertilizerDosage;
    tsp: FertilizerDosage;
    mop: FertilizerDosage;
  };
  applicationTime: string;
  howToApply: string;
  proTip: string;
  imageUrl: string;
  inputSnapshot: PredictionInput;
  modelSource: "demo-engine" | "python-api";
}

export interface SamplePreset {
  id: string;
  label: string;
  cropName: CropName;
  soilType: SoilType;
  imageUrl: string;
  defaultNpk: SoilNPK;
}
