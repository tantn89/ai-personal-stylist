"use client";
// The shareable Style Card. `cardRef` points at the node exported as a PNG by "Lưu ảnh".
import type { RefObject } from "react";
import type { StyleAnalysis } from "@/lib/analysis-schema";
import { BODY_SHAPE_LABEL_VI, COLOR_SEASON_LABEL_VI } from "@/lib/style-vocabulary";

function Swatches({ colors, crossed }: { colors: string[]; crossed?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2">
      {colors.map((c) => (
        <span key={c} title={c}
          className={`relative h-9 w-9 rounded-full border border-black/10 ${crossed ? "opacity-80" : ""}`}
          style={{ backgroundColor: c }}>
          {crossed && <span className="absolute inset-0 flex items-center justify-center text-lg text-white mix-blend-difference">✕</span>}
        </span>
      ))}
    </div>
  );
}

export function StyleCard({ analysis, cardRef }: { analysis: StyleAnalysis; cardRef: RefObject<HTMLDivElement | null> }) {
  return (
    <div ref={cardRef} className="flex flex-col gap-4 rounded-3xl bg-card p-5 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-widest text-accent">Style Card của bạn</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-soft p-3">
          <p className="text-xs text-muted">Dáng người</p>
          <p className="font-semibold">{BODY_SHAPE_LABEL_VI[analysis.body_shape]}</p>
        </div>
        <div className="rounded-2xl bg-soft p-3">
          <p className="text-xs text-muted">Tông màu cá nhân</p>
          <p className="font-semibold">{COLOR_SEASON_LABEL_VI[analysis.personal_color]}</p>
        </div>
      </div>
      <p className="text-sm leading-relaxed">{analysis.summary_vi}</p>
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">Màu nên mặc</p>
        <Swatches colors={analysis.best_colors} />
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">Màu nên tránh</p>
        <Swatches colors={analysis.avoid_colors} crossed />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <p className="mb-1 text-sm font-medium">✅ Nên</p>
          <ul className="flex list-disc flex-col gap-1 pl-5 text-sm">
            {analysis.do_list_vi.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </div>
        <div>
          <p className="mb-1 text-sm font-medium">🚫 Tránh</p>
          <ul className="flex list-disc flex-col gap-1 pl-5 text-sm">
            {analysis.dont_list_vi.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}
