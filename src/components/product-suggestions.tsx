"use client";
// "Đồ chuẩn gu dành riêng cho bạn": matched products with affiliate buttons.
import { track } from "@/lib/analytics";
import type { ScoredProduct } from "@/lib/product-matching";

const vnd = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 });

export function ProductSuggestions({ products }: { products: ScoredProduct[] }) {
  if (products.length === 0) {
    return <p className="text-sm text-muted">Kho đồ chưa có món hợp với hồ sơ của bạn. Bọn mình sẽ bổ sung sớm!</p>;
  }
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">Đồ chuẩn gu dành riêng cho bạn</h2>
      <ul className="grid grid-cols-2 gap-3">
        {products.map((p) => (
          <li key={p.id} className="flex flex-col overflow-hidden rounded-2xl bg-card shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element -- shop images come from many hosts */}
            <img src={p.image_url} alt={p.name} loading="lazy" className="aspect-square w-full object-cover" />
            <div className="flex flex-1 flex-col gap-2 p-3">
              <p className="line-clamp-2 text-sm font-medium">{p.name}</p>
              <p className="text-sm text-muted">{vnd.format(p.price_vnd)}</p>
              <a href={p.affiliate_url} target="_blank" rel="noopener noreferrer sponsored"
                onClick={() => track("affiliate_click", { product_id: p.id, shop: p.shop })}
                className="mt-auto rounded-full bg-accent py-2 text-center text-sm font-semibold text-white">
                Xem trên Shopee
              </a>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
