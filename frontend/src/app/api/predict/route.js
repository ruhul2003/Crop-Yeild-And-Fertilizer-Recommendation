import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";

export async function POST(request) {
  try {
    const body = await request.json();

    if (!body.npk || typeof body.temperature !== "number") {
      return NextResponse.json(
        { error: "NPK and climate inputs are required." },
        { status: 400 }
      );
    }

    const originalImageUrl = body.imageUrl;
    const outboundBody = { ...body };

    // Resolve local /images/* sample presets so PlantVillage CNN analyzes them on the backend
    if (
      typeof originalImageUrl === "string" &&
      originalImageUrl.startsWith("/images/") &&
      !originalImageUrl.includes("..")
    ) {
      try {
        const publicImgPath = path.join(
          process.cwd(),
          "public",
          originalImageUrl.replace(/^\/+/, "")
        );
        const imgBuffer = await readFile(publicImgPath);
        const ext = path.extname(publicImgPath).toLowerCase();
        const mime =
          ext === ".png"
            ? "image/png"
            : ext === ".webp"
            ? "image/webp"
            : "image/jpeg";
        outboundBody.imageUrl = `data:${mime};base64,${imgBuffer.toString("base64")}`;
      } catch {
        // Ignore if sample file cannot be read; backend handles gracefully
      }
    }

    const pythonApiUrl =
      process.env.PYTHON_MODEL_API_URL || "http://127.0.0.1:8000/predict";

    const upstream = await fetch(pythonApiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(outboundBody),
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
    if (
      typeof originalImageUrl === "string" &&
      originalImageUrl.startsWith("/images/")
    ) {
      data.imageUrl = originalImageUrl;
    }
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
