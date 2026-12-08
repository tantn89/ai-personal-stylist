// Loads the curated product catalog once and validates it, so a bad row fails the build
// or the first request loudly instead of showing a broken product card.
import "server-only";
import catalogJson from "@/data/products.json";
import { catalogSchema, type Product } from "./product-matching";

let cached: Product[] | null = null;

export function loadCatalog(): Product[] {
  if (!cached) cached = catalogSchema.parse(catalogJson);
  return cached;
}
