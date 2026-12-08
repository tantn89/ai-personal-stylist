// Server-only: sends one photo plus the user's inputs to Gemini and returns a validated
// Style Card. The image lives only in this request's memory; it is never written to disk,
// a database or a log line.
import "server-only";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import {
  PHOTO_ISSUES,
  styleAnalysisJsonSchema,
  styleAnalysisSchema,
  type AnalyzeRequest,
  type StyleAnalysis,
} from "./analysis-schema";
import { STYLE_LABEL_VI } from "./style-vocabulary";

// gemini-2.5-flash is closed to new API keys (2026-12). Measured on 2026-12-08 with one
// photo: gemini-3.5-flash took 11–38 s, gemini-3.5-flash-lite with low thinking ~4 s,
// which fits the ~10 s target. Override with GEMINI_MODEL / GEMINI_THINKING_LEVEL.
const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const THINKING_LEVELS: Record<string, ThinkingLevel> = {
  minimal: ThinkingLevel.MINIMAL,
  low: ThinkingLevel.LOW,
  medium: ThinkingLevel.MEDIUM,
  high: ThinkingLevel.HIGH,
};

export class AnalysisUnavailableError extends Error {}

export type PhotoAnalysisResult =
  | { ok: true; analysis: StyleAnalysis }
  | { ok: false; photoIssue: (typeof PHOTO_ISSUES)[number] };

function buildPrompt(req: AnalyzeRequest): string {
  return [
    "You are a professional Vietnamese personal stylist.",
    "Analyse the person in the photo and fill the JSON schema exactly.",
    `Self-reported: gender ${req.gender}, height ${req.heightCm} cm, weight ${req.weightKg} kg,`,
    `preferred style: ${STYLE_LABEL_VI[req.style]}.`,
    "Rules:",
    "- First judge the photo. If it is too dark, blurry, shows no person, shows several people",
    "  or uses a heavy beauty filter, set photo_ok=false with the matching photo_issue, and still",
    "  fill the other fields with your best neutral guess (they will not be shown).",
    "- body_shape: judge shoulder, waist and hip proportions from the photo; use height and",
    "  weight only as a hint. For men, use the closest of the same five codes.",
    "- personal_color: judge undertone from skin, hair and eyes under the visible light.",
    "- best_colors / avoid_colors: hex codes that suit / clash with that season.",
    "- summary_vi, do_list_vi, dont_list_vi: natural, friendly Vietnamese written with full",
    "  diacritics (có dấu), concrete garment advice with a short reason, no body-shaming words.",
    "- Respect the array sizes in the schema: 4-6 best colours, 2-4 avoid colours, 2-4 do items,",
    "  1-3 don't items, 2-6 tags.",
    "- recommended_tags: codes from the schema that fit this body shape, colour season and the",
    "  preferred style.",
  ].join("\n");
}

export async function analyzeStylePhoto(req: AnalyzeRequest): Promise<PhotoAnalysisResult> {
  // Strip a byte-order mark and stray whitespace: keys piped in from Windows shells or
  // pasted into dashboards often carry them, and fetch rejects such header values.
  const apiKey = process.env.GEMINI_API_KEY?.replace(/^﻿/, "").trim();
  if (!apiKey) throw new AnalysisUnavailableError("GEMINI_API_KEY is not set");

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL || DEFAULT_MODEL,
    contents: [
      {
        role: "user",
        parts: [
          { inlineData: { mimeType: req.imageMimeType, data: req.imageBase64 } },
          { text: buildPrompt(req) },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseJsonSchema: styleAnalysisJsonSchema,
      temperature: 0.2,
      // Low thinking keeps the answer near the ~10 s target; the task is a classification.
      thinkingConfig: {
        thinkingLevel: THINKING_LEVELS[process.env.GEMINI_THINKING_LEVEL ?? "low"] ?? ThinkingLevel.LOW,
      },
    },
  });

  const raw = JSON.parse(response.text ?? "{}");
  // A rejected photo only needs its reason; the other fields are filler and are not checked.
  if (raw?.photo_ok === false) {
    const issue = PHOTO_ISSUES.includes(raw.photo_issue) && raw.photo_issue !== "none" ? raw.photo_issue : "blurry";
    return { ok: false, photoIssue: issue };
  }
  const parsed = styleAnalysisSchema.safeParse(raw);
  if (!parsed.success) {
    // Field paths only: the reply holds no photo data, but keep logs short and generic.
    const fields = parsed.error.issues.map((i) => i.path.join(".") || "(root)").join(", ");
    throw new AnalysisUnavailableError(`Model reply did not match the Style Card schema: ${fields}`);
  }
  return { ok: true, analysis: parsed.data };
}
