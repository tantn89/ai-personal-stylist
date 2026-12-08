// Contract between the API, Gemini and the UI: the request the browser sends and the
// Style Card JSON the model must return. Gemini gets the JSON Schema generated from the
// same zod object, and the server validates the reply with it before anything is shown.
import { z } from "zod";
import { BODY_SHAPES, COLOR_SEASONS, GENDERS, STYLES, STYLE_TAGS } from "./style-vocabulary";

const hexColor = z.string().regex(/^#[0-9A-Fa-f]{6}$/);

export const PHOTO_ISSUES = [
  "none",
  "too_dark",
  "blurry",
  "no_person",
  "multiple_people",
  "heavy_filter",
] as const;

export const styleAnalysisSchema = z.object({
  photo_ok: z.boolean().describe("false when the photo cannot support a reliable analysis"),
  photo_issue: z.enum(PHOTO_ISSUES),
  body_shape: z.enum(BODY_SHAPES),
  personal_color: z.enum(COLOR_SEASONS),
  best_colors: z.array(hexColor).min(4).max(6),
  avoid_colors: z.array(hexColor).min(2).max(4),
  summary_vi: z.string().min(1).max(400),
  do_list_vi: z.array(z.string().min(1).max(200)).min(2).max(4),
  dont_list_vi: z.array(z.string().min(1).max(200)).min(1).max(3),
  recommended_tags: z.array(z.enum(STYLE_TAGS)).min(2).max(6),
});

export type StyleAnalysis = z.infer<typeof styleAnalysisSchema>;

/** JSON Schema handed to Gemini as `responseJsonSchema`. */
export const styleAnalysisJsonSchema = z.toJSONSchema(styleAnalysisSchema);

export const MAX_IMAGE_BYTES = 1_500_000; // the browser resizes to ~1024 px before upload

export const analyzeRequestSchema = z.object({
  gender: z.enum(GENDERS),
  heightCm: z.number().int().min(120).max(220),
  weightKg: z.number().int().min(30).max(200),
  style: z.enum(STYLES),
  imageBase64: z.string().min(100),
  imageMimeType: z.enum(["image/jpeg", "image/png", "image/webp"]),
});

export type AnalyzeRequest = z.infer<typeof analyzeRequestSchema>;
