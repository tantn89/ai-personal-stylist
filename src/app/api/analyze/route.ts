// POST /api/analyze: one photo + inputs in, Style Card + matched products out.
// The photo is kept in memory for the duration of this request only.
import { analyzeRequestSchema, MAX_IMAGE_BYTES } from "@/lib/analysis-schema";
import { loadCatalog } from "@/lib/catalog";
import { AnalysisUnavailableError, analyzeStylePhoto } from "@/lib/gemini-style-analysis";
import { matchProducts } from "@/lib/product-matching";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";

export const maxDuration = 30;

function error(status: number, code: string, message: string) {
  return Response.json({ error: { code, message } }, { status });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = analyzeRequestSchema.safeParse(body);
  if (!parsed.success) return error(400, "bad_request", "Thông tin gửi lên chưa hợp lệ.");

  const input = parsed.data;
  // base64 is ~4/3 of the raw size
  if ((input.imageBase64.length * 3) / 4 > MAX_IMAGE_BYTES) {
    return error(413, "image_too_large", "Ảnh quá lớn, hãy chọn ảnh khác.");
  }

  const limit = await checkRateLimit(clientIp(request.headers));
  if (!limit.allowed) {
    return error(429, "rate_limited", "Bạn đã dùng hết lượt phân tích hôm nay. Hãy quay lại vào ngày mai nhé!");
  }

  try {
    const result = await analyzeStylePhoto(input);
    if (!result.ok) return Response.json({ photoIssue: result.photoIssue, remaining: limit.remaining });
    const { analysis } = result;
    const products = matchProducts(loadCatalog(), analysis, input.style);
    return Response.json({ analysis, products, remaining: limit.remaining });
  } catch (err) {
    // Log only the error type, never the request body (it contains the photo).
    console.error("analyze failed:", err instanceof Error ? err.name + ": " + err.message : "unknown");
    const unavailable = err instanceof AnalysisUnavailableError;
    return error(
      unavailable ? 503 : 502,
      "analysis_failed",
      "AI đang bận, bạn thử lại sau ít phút nhé.",
    );
  }
}
