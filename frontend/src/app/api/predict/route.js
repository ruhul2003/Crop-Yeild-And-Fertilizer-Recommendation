import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const body = await request.json();

    if (!body.npk || typeof body.temperature !== "number") {
      return NextResponse.json(
        { error: "NPK and climate inputs are required." },
        { status: 400 }
      );
    }

    const pythonApiUrl =
      process.env.PYTHON_MODEL_API_URL || "http://127.0.0.1:8000/predict";

    const upstream = await fetch(pythonApiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!upstream.ok) {
      const errText = await upstream.text();
      return NextResponse.json(
        {
          error:
            errText ||
            `Python ML backend returned status ${upstream.status}.`,
        },
        { status: upstream.status }
      );
    }

    const data = await upstream.json();
    return NextResponse.json({ ...data, modelSource: "python-api" });
  } catch {
    return NextResponse.json(
      {
        error:
          "Python ML backend is offline. Start FastAPI (`uvicorn app:app --port 8000`) inside backend/ and try again.",
      },
      { status: 503 }
    );
  }
}
