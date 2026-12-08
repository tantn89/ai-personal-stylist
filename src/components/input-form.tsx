"use client";
// Step 1: gender, height, weight, style and one photo (gallery or camera).
import { useState } from "react";
import { STYLES, STYLE_LABEL_VI, type Gender, type StylePreference } from "@/lib/style-vocabulary";

export type FormValues = {
  gender: Gender;
  heightCm: number;
  weightKg: number;
  style: StylePreference;
  photo: File;
};

const TIPS = ["Ánh sáng tự nhiên", "Không dùng filter", "Mặc đồ gọn gàng, thấy rõ dáng"];

export function InputForm({ onSubmit }: { onSubmit: (v: FormValues) => void }) {
  const [gender, setGender] = useState<Gender>("female");
  const [height, setHeight] = useState("160");
  const [weight, setWeight] = useState("52");
  const [style, setStyle] = useState<StylePreference>("office");
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const heightCm = Number(height);
  const weightKg = Number(weight);
  const valid =
    photo !== null && heightCm >= 120 && heightCm <= 220 && weightKg >= 30 && weightKg <= 200;

  function pickPhoto(file: File | undefined) {
    if (!file) return;
    if (preview) URL.revokeObjectURL(preview);
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  }

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid && photo) onSubmit({ gender, heightCm, weightKg, style, photo });
      }}
    >
      <fieldset className="flex gap-2">
        <legend className="mb-2 text-sm font-medium">Giới tính</legend>
        {(["female", "male"] as const).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGender(g)}
            className={`flex-1 rounded-full border px-4 py-2 ${gender === g ? "border-accent bg-accent text-white" : "border-line"}`}
          >
            {g === "female" ? "Nữ" : "Nam"}
          </button>
        ))}
      </fieldset>

      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1 text-sm font-medium">
          Chiều cao (cm)
          <input inputMode="numeric" value={height} onChange={(e) => setHeight(e.target.value)}
            className="rounded-xl border border-line px-3 py-2 text-base" />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Cân nặng (kg)
          <input inputMode="numeric" value={weight} onChange={(e) => setWeight(e.target.value)}
            className="rounded-xl border border-line px-3 py-2 text-base" />
        </label>
      </div>

      <fieldset className="flex gap-2">
        <legend className="mb-2 text-sm font-medium">Phong cách mong muốn</legend>
        {STYLES.map((s) => (
          <button key={s} type="button" onClick={() => setStyle(s)}
            className={`flex-1 rounded-full border px-3 py-2 text-sm ${style === s ? "border-accent bg-accent text-white" : "border-line"}`}>
            {STYLE_LABEL_VI[s]}
          </button>
        ))}
      </fieldset>

      <label className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-line p-5 text-center">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- local object URL preview
          <img src={preview} alt="Ảnh đã chọn" className="max-h-64 rounded-xl object-contain" />
        ) : (
          <span className="text-sm">Chạm để chọn ảnh hoặc chụp ảnh</span>
        )}
        <input type="file" accept="image/*" className="hidden"
          onChange={(e) => pickPhoto(e.target.files?.[0])} />
      </label>
      <ul className="flex flex-wrap justify-center gap-2 text-xs text-muted">
        {TIPS.map((t) => <li key={t} className="rounded-full bg-soft px-3 py-1">{t}</li>)}
      </ul>

      <p className="text-center text-xs text-muted">
        🔒 Ảnh chỉ dùng để phân tích rồi bị xoá ngay, không lưu trên máy chủ.
      </p>

      <button type="submit" disabled={!valid}
        className="rounded-full bg-accent py-3 font-semibold text-white disabled:opacity-40">
        Phân tích dáng &amp; màu
      </button>
    </form>
  );
}
