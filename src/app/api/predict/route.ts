import { NextRequest, NextResponse } from "next/server";
import { runMockPrediction } from "@/lib/cropEngine";
import { PredictionInput } from "@/types/agriculture";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as PredictionInput;

    if (!body.npk || typeof body.temperature !== "number") {
      return NextResponse.json(
        { error: "NPK and climate inputs are required." },
        { status: 400 }
      );
    }

    // Future Python AI backend hook:
    // Set PYTHON_MODEL_API_URL=http://127.0.0.1:8000/predict in .env.local
    // once your Python FastAPI/Flask model is trained and running.
    const pythonApiUrl = process.env.PYTHON_MODEL_API_URL;

    if (pythonApiUrl) {
      const upstream = await fetch(pythonApiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (upstream.ok) {
        const data = await upstream.json();
        return NextResponse.json({ ...data, modelSource: "python-api" });
      }
    }

    const result = runMockPrediction(body);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Unable to process prediction request." },
      { status: 400 }
    );
  }
}
