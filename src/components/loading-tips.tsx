"use client";
// Step 2: progress bar with rotating styling tips while Gemini works (5–10 s).
import { useEffect, useState } from "react";

const TIPS = [
  "Quần cạp cao giúp chân trông dài hơn.",
  "Màu hợp tông da làm gương mặt sáng hơn mà không cần trang điểm đậm.",
  "Cổ V tạo đường dọc, giúp phần thân trên thon gọn hơn.",
  "Một món đồ vừa vặn quan trọng hơn mười món theo trend.",
  "Phối cùng tông màu từ đầu đến chân giúp dáng cao hơn.",
];

export function LoadingTips() {
  const [i, setI] = useState(0);
  const [progress, setProgress] = useState(8);

  useEffect(() => {
    const tip = setInterval(() => setI((n) => (n + 1) % TIPS.length), 2500);
    const bar = setInterval(() => setProgress((p) => Math.min(92, p + 6)), 600);
    return () => {
      clearInterval(tip);
      clearInterval(bar);
    };
  }, []);

  return (
    <div className="flex flex-col items-center gap-6 py-10 text-center" role="status">
      <p className="font-semibold">AI đang phân tích dáng và tông màu của bạn…</p>
      <div className="h-2 w-full overflow-hidden rounded-full bg-soft">
        <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${progress}%` }} />
      </div>
      <p className="min-h-12 text-sm text-muted">💡 {TIPS[i]}</p>
    </div>
  );
}
