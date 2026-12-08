// Picks 3–5 catalog products for a Style Card by simple, explainable scoring:
// body shape fit, colour season fit, shared style tags and the user's preferred style.
import { z } from "zod";
import type { StyleAnalysis } from "./analysis-schema";
import {
  BODY_SHAPES,
  COLOR_SEASONS,
  PRODUCT_CATEGORIES,
  STYLES,
  STYLE_TAGS,
  type StylePreference,
} from "./style-vocabulary";

export const productSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  category: z.enum(PRODUCT_CATEGORIES),
  price_vnd: z.number().int().positive(),
  image_url: z.string().min(1), // absolute URL or a path under /public
  affiliate_url: z.string().url(),
  shop: z.string().min(1),
  suitable_body_shapes: z.array(z.enum(BODY_SHAPES)).min(1),
  suitable_colors: z.array(z.enum(COLOR_SEASONS)).min(1),
  styles: z.array(z.enum(STYLES)).min(1),
  tags: z.array(z.enum(STYLE_TAGS)),
});

export const catalogSchema = z.array(productSchema);

export type Product = z.infer<typeof productSchema>;
export type ScoredProduct = Product & { score: number };

const MAX_RESULTS = 5;
const MAX_PER_CATEGORY = 2;

export function scoreProduct(p: Product, a: StyleAnalysis, style: StylePreference): number {
  let score = 0;
  if (p.suitable_body_shapes.includes(a.body_shape)) score += 3;
  if (p.suitable_colors.includes(a.personal_color)) score += 3;
  if (p.styles.includes(style)) score += 2;
  score += p.tags.filter((t) => a.recommended_tags.includes(t)).length;
  return score;
}

/** Highest scores first, at most two per category so the list mixes tops, bottoms, etc. */
export function matchProducts(
  catalog: Product[],
  analysis: StyleAnalysis,
  style: StylePreference,
): ScoredProduct[] {
  const ranked = catalog
    .map((p) => ({ ...p, score: scoreProduct(p, analysis, style) }))
    // A product must fit the body shape or the colour season to be suggested at all.
    .filter(
      (p) =>
        p.suitable_body_shapes.includes(analysis.body_shape) ||
        p.suitable_colors.includes(analysis.personal_color),
    )
    .sort((x, y) => y.score - x.score || x.price_vnd - y.price_vnd);

  const perCategory = new Map<string, number>();
  const picked: ScoredProduct[] = [];
  for (const p of ranked) {
    const used = perCategory.get(p.category) ?? 0;
    if (used >= MAX_PER_CATEGORY) continue;
    perCategory.set(p.category, used + 1);
    picked.push(p);
    if (picked.length === MAX_RESULTS) break;
  }
  return picked;
}
