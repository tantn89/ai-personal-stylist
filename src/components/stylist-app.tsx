"use client";
// Whole user flow on one page: landing → form → loading → result (or a retake message).
import { useEffect, useState } from "react";
import { initAnalytics, track } from "@/lib/analytics";
import {
  PHOTO_ISSUE_MESSAGE_VI,
  type AnalyzeError,
  type AnalyzePhotoRejected,
  type AnalyzeSuccess,
} from "@/lib/api-types";
import { resizeToJpegBase64 } from "@/lib/resize-image";
import { InputForm, type FormValues } from "./input-form";
import { LoadingTips } from "./loading-tips";
import { ResultView } from "./result-view";

type Step =
  | { kind: "landing" }
  | { kind: "form" }
  | { kind: "loading" }
  | { kind: "result"; result: AnalyzeSuccess }
  | { kind: "message"; text: string };

export function StylistApp() {
  const [step, setStep] = useState<Step>({ kind: "landing" });

  useEffect(() => initAnalytics(), []);

  async function analyze(v: FormValues) {
    setStep({ kind: "loading" });
    track("upload_submitted", { style: v.style, gender: v.gender });
    try {
      const imageBase64 = await resizeToJpegBase64(v.photo);
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gender: v.gender,
          heightCm: v.heightCm,
          weightKg: v.weightKg,
          style: v.style,
          imageBase64,
          imageMimeType: "image/jpeg",
        }),
      });
      const data = (await res.json()) as AnalyzeSuccess | AnalyzePhotoRejected | AnalyzeError;
      if ("error" in data) return setStep({ kind: "message", text: data.error.message });
      if ("photoIssue" in data) {
        track("photo_rejected", { issue: data.photoIssue });
        return setStep({ kind: "message", text: PHOTO_ISSUE_MESSAGE_VI[data.photoIssue] });
      }
      setStep({ kind: "result", result: data });
    } catch {
      setStep({ kind: "message", text: "Có lỗi kết nối. Bạn kiểm tra mạng rồi thử lại nhé." });
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 py-8">
      {step.kind === "landing" && (
        <section className="flex flex-1 flex-col justify-center gap-5 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-accent">AI Personal Stylist</p>
          <h1 className="text-3xl font-bold leading-tight">Biết dáng người và tông màu hợp với bạn trong 30 giây</h1>
          <p className="text-muted">Tải lên 1 ảnh, nhận Style Card cá nhân hoá và gợi ý đồ đúng gu. Không cần tải app, không cần đăng nhập.</p>
          <p className="text-sm">🔒 Không lưu ảnh gốc</p>
          <button type="button" onClick={() => setStep({ kind: "form" })}
            className="rounded-full bg-accent py-3 font-semibold text-white">
            Phân tích dáng &amp; màu ngay
          </button>
        </section>
      )}
      {step.kind === "form" && <InputForm onSubmit={analyze} />}
      {step.kind === "loading" && <LoadingTips />}
      {step.kind === "result" && <ResultView result={step.result} onRestart={() => setStep({ kind: "form" })} />}
      {step.kind === "message" && (
        <section className="flex flex-col items-center gap-4 py-10 text-center">
          <p>{step.text}</p>
          <button type="button" onClick={() => setStep({ kind: "form" })}
            className="rounded-full bg-accent px-6 py-3 font-semibold text-white">
            Chọn ảnh khác
          </button>
        </section>
      )}
    </main>
  );
}
