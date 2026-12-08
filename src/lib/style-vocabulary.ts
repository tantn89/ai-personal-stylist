// Fixed vocabulary shared by the AI output schema and the product catalog.
// The model may only answer with these codes, so matching never depends on free text.

export const BODY_SHAPES = [
  "hourglass",
  "pear",
  "apple",
  "rectangle",
  "inverted_triangle",
] as const;

export const COLOR_SEASONS = ["spring_warm", "summer_cool", "autumn_warm", "winter_cool"] as const;

export const STYLES = ["office", "casual", "basic"] as const;

export const GENDERS = ["female", "male"] as const;

export const PRODUCT_CATEGORIES = ["top", "bottom", "dress", "outerwear"] as const;

export const STYLE_TAGS = [
  "top_square_neck",
  "top_v_neck",
  "top_boat_neck",
  "top_puff_sleeve",
  "top_structured_shoulder",
  "top_fitted",
  "top_relaxed",
  "bottom_wide_leg",
  "bottom_straight_leg",
  "bottom_high_waist",
  "bottom_a_line_skirt",
  "bottom_pencil_skirt",
  "dress_wrap",
  "dress_a_line",
  "outer_blazer",
  "outer_cropped_jacket",
  "color_earth_tone",
  "color_pastel",
  "color_jewel_tone",
  "color_neutral_warm",
  "color_neutral_cool",
] as const;

export type BodyShape = (typeof BODY_SHAPES)[number];
export type ColorSeason = (typeof COLOR_SEASONS)[number];
export type StylePreference = (typeof STYLES)[number];
export type Gender = (typeof GENDERS)[number];
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];
export type StyleTag = (typeof STYLE_TAGS)[number];

export const BODY_SHAPE_LABEL_VI: Record<BodyShape, string> = {
  hourglass: "Dáng đồng hồ cát",
  pear: "Dáng quả lê",
  apple: "Dáng quả táo",
  rectangle: "Dáng chữ nhật",
  inverted_triangle: "Dáng tam giác ngược",
};

export const COLOR_SEASON_LABEL_VI: Record<ColorSeason, string> = {
  spring_warm: "Mùa Xuân Ấm (Warm Spring)",
  summer_cool: "Mùa Hạ Lạnh (Cool Summer)",
  autumn_warm: "Mùa Thu Ấm (Warm Autumn)",
  winter_cool: "Mùa Đông Lạnh (Cool Winter)",
};

export const STYLE_LABEL_VI: Record<StylePreference, string> = {
  office: "Công sở",
  casual: "Đi chơi",
  basic: "Basic",
};
