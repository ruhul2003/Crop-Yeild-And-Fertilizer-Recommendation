export type NavSection = "home" | "predict" | "insights" | "history" | "about";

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
  | "Clay Soil"
  | "Sandy Soil"
  | "Silt Soil"
  | "Peaty Soil"
  | "Black Soil";

export interface SoilNPK {
  n: number;
  p: number;
  k: number;
}

export interface PredictionInput {
  cropName: CropName;
  soilType: SoilType;
  landArea: number;
  npk: SoilNPK;
  problemDescription: string;
  imageUrl: string;
  imageName?: string;
  // Optional extended environmental parameters for dataset/Python ML model
  ph?: number;
  temperature?: number;
  humidity?: number;
  rainfall?: number;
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
  cropIdentified: CropName;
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
