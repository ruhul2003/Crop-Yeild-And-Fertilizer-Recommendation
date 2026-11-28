import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AgriMind — AI Crop Yield Prediction & Fertilizer Recommendation",
  description:
    "Upload a crop image and soil parameters to get AI-powered yield predictions and personalized fertilizer recommendations.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="dark h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col selection:bg-lime-400/30 selection:text-lime-200">
        {children}
      </body>
    </html>
  );
}
