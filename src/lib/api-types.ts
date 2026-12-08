// Response shapes of POST /api/analyze, shared by the route and the browser.
import type { PHOTO_ISSUES, StyleAnalysis } from "./analysis-schema";
import type { ScoredProduct } from "./product-matching";

export type PhotoIssue = (typeof PHOTO_ISSUES)[number];

export type AnalyzeSuccess = { analysis: StyleAnalysis; products: ScoredProduct[]; remaining: number };
export type AnalyzePhotoRejected = { photoIssue: PhotoIssue; remaining: number };
export type AnalyzeError = { error: { code: string; message: string } };

export const PHOTO_ISSUE_MESSAGE_VI: Record<PhotoIssue, string> = {
  none: "Ảnh chưa đủ rõ để phân tích.",
  too_dark: "Ảnh hơi tối. Bạn đứng gần cửa sổ hoặc chỗ có ánh sáng tự nhiên rồi chụp lại nhé.",
  blurry: "Ảnh bị mờ. Bạn giữ máy chắc tay và chụp lại nhé.",
  no_person: "Mình chưa thấy người trong ảnh. Bạn chọn ảnh có mặt và dáng người rõ ràng nhé.",
  multiple_people: "Ảnh có nhiều người. Bạn chọn ảnh chỉ có một mình bạn nhé.",
  heavy_filter: "Ảnh có filter làm đổi màu da. Bạn dùng ảnh gốc, không filter nhé.",
};
