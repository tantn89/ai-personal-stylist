import { describe, expect, it } from "vitest";
import catalogJson from "@/data/products.json";
import { styleAnalysisSchema, type StyleAnalysis } from "./analysis-schema";
import { catalogSchema, matchProducts, scoreProduct, type Product } from "./product-matching";

const pearAutumn: StyleAnalysis = {
  photo_ok: true,
  photo_issue: "none",
  body_shape: "pear",
  personal_color: "autumn_warm",
  best_colors: ["#8B4513", "#556B2F", "#D2691E", "#F5F5DC"],
  avoid_colors: ["#FF00FF", "#00FFFF"],
  summary_vi: "Hông đầy đặn hơn vai.",
  do_list_vi: ["Áo cổ vuông", "Quần ống suông cạp cao"],
  dont_list_vi: ["Quần skinny sáng màu"],
  recommended_tags: ["top_square_neck", "bottom_wide_leg", "color_earth_tone"],
};

const catalog = catalogSchema.parse(catalogJson);

describe("catalog", () => {
  it("is valid and has unique ids", () => {
    expect(new Set(catalog.map((p) => p.id)).size).toBe(catalog.length);
  });
});

describe("scoreProduct", () => {
  it("adds body shape, colour, style and tag overlap", () => {
    const p = catalog.find((x) => x.id === "sp_001") as Product;
    // shape 3 + colour 3 + office style 2 + 2 shared tags
    expect(scoreProduct(p, pearAutumn, "office")).toBe(10);
  });
});

describe("matchProducts", () => {
  const picks = matchProducts(catalog, pearAutumn, "office");

  it("returns 3 to 5 products, best first", () => {
    expect(picks.length).toBeGreaterThanOrEqual(3);
    expect(picks.length).toBeLessThanOrEqual(5);
    for (let i = 1; i < picks.length; i++) expect(picks[i - 1].score).toBeGreaterThanOrEqual(picks[i].score);
    expect(picks[0].id).toBe("sp_001");
  });

  it("keeps at most two products per category", () => {
    const counts = new Map<string, number>();
    for (const p of picks) counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
    for (const n of counts.values()) expect(n).toBeLessThanOrEqual(2);
  });

  it("never suggests a product that fits neither body shape nor colour season", () => {
    for (const p of picks) {
      expect(p.suitable_body_shapes.includes("pear") || p.suitable_colors.includes("autumn_warm")).toBe(true);
    }
  });
});

describe("styleAnalysisSchema", () => {
  it("accepts a valid Style Card", () => {
    expect(styleAnalysisSchema.safeParse(pearAutumn).success).toBe(true);
  });

  it("rejects codes outside the vocabulary and bad hex colours", () => {
    expect(styleAnalysisSchema.safeParse({ ...pearAutumn, body_shape: "banana" }).success).toBe(false);
    expect(styleAnalysisSchema.safeParse({ ...pearAutumn, best_colors: ["red", "#000000", "#111111", "#222222"] }).success).toBe(false);
    expect(styleAnalysisSchema.safeParse({ ...pearAutumn, recommended_tags: ["made_up_tag", "color_pastel"] }).success).toBe(false);
  });
});
