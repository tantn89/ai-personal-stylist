"use client";
// Step 3: Style Card, save/share as image, matched products and the accuracy survey.
import { toPng } from "html-to-image";
import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import type { AnalyzeSuccess } from "@/lib/api-types";
import { ProductSuggestions } from "./product-suggestions";
import { StyleCard } from "./style-card";

const FEEDBACK = [
  { value: "yes", label: "Đúng" },
  { value: "mostly", label: "Khá đúng" },
  { value: "no", label: "Chưa đúng" },
] as const;

async function saveCard(node: HTMLElement) {
  const dataUrl = await toPng(node, { pixelRatio: 2, backgroundColor: "#fffaf5" });
  const blob = await (await fetch(dataUrl)).blob();
  const file = new File([blob], "style-card.png", { type: "image/png" });
  // In-app browsers (TikTok, Facebook) often block downloads, so prefer the share sheet.
  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file], title: "Style Card của mình" });
    return;
  }
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = "style-card.png";
  a.click();
}

export function ResultView({ result, onRestart }: { result: AnalyzeSuccess; onRestart: () => void }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    track("result_viewed", {
      body_shape: result.analysis.body_shape,
      personal_color: result.analysis.personal_color,
      products: result.products.length,
    });
  }, [result]);

  return (
    <div className="flex flex-col gap-6">
      <StyleCard analysis={result.analysis} cardRef={cardRef} />
      <button type="button" disabled={saving}
        onClick={async () => {
          if (!cardRef.current) return;
          setSaving(true);
          try {
            await saveCard(cardRef.current);
            track("style_card_saved");
          } catch {
            // User closed the share sheet or the browser refused: nothing to report.
          } finally {
            setSaving(false);
          }
        }}
        className="rounded-full border border-accent py-2 font-semibold text-accent disabled:opacity-50">
        {saving ? "Đang tạo ảnh…" : "📸 Lưu Style Card để chia sẻ"}
      </button>

      <ProductSuggestions products={result.products} />

      <section className="flex flex-col items-center gap-3 rounded-2xl bg-soft p-4 text-center">
        {feedback ? (
          <p className="text-sm">Cảm ơn bạn đã góp ý! 💛</p>
        ) : (
          <>
            <p className="text-sm font-medium">Kết quả này có đúng với bạn không?</p>
            <div className="flex gap-2">
              {FEEDBACK.map((f) => (
                <button key={f.value} type="button"
                  onClick={() => {
                    setFeedback(f.value);
                    track("feedback", { answer: f.value });
                  }}
                  className="rounded-full border border-line bg-card px-4 py-2 text-sm">
                  {f.label}
                </button>
              ))}
            </div>
          </>
        )}
      </section>

      <button type="button" onClick={onRestart} className="text-sm text-muted underline">
        Phân tích ảnh khác
      </button>
    </div>
  );
}
