# AI Personal Stylist (MVP)

A mobile-first web app for the Vietnamese market: a user uploads one photo, enters height, weight and preferred style, and gets a **Style Card** (body shape, personal colour season, colours to wear and avoid, fit rules with reasons) plus 3–5 matching products with affiliate links. No app install, no login, under 30 seconds.

Built as a lean validation MVP: every piece runs on a free tier, photos are never stored, and the whole flow is one Next.js app.

## How it works

```
Browser                                   Next.js route  /api/analyze              Gemini
───────                                   ──────────────────────────               ──────
form + photo ──resize to 1024px JPEG──▶   1. validate input (zod)
 (EXIF/GPS stripped by the canvas)        2. rate limit per IP (Upstash or memory)
                                          3. photo + inputs  ───────────────────▶  structured JSON
                                                                                   (response schema)
                                          4. validate reply against the schema ◀──
                                          5. score the catalog, pick 3–5 items
Style Card + products  ◀──────────────────6. JSON response (photo dropped)
```

- **Fixed vocabulary.** Body shapes, colour seasons and style tags are codes shared by the model's JSON schema and the product catalog (`src/lib/style-vocabulary.ts`), so matching never depends on free text.
- **Validated AI output.** Gemini answers with `responseJsonSchema` generated from the same zod schema the server validates with (`src/lib/analysis-schema.ts`). A reply that does not fit is never shown.
- **Bad photos are caught by the model.** Too dark, blurry, no person, several people or heavy filters return a friendly "please retake" message instead of a guess.
- **Explainable matching** (`src/lib/product-matching.ts`): +3 body shape fit, +3 colour season fit, +2 preferred style, +1 per shared tag; a product must fit the shape or the season; at most two items per category.
- **Privacy.** The photo is resized in the browser, sent once, kept only in the request's memory and never written to disk, a database or logs. The server logs error types only.
- **Cost control.** Per-IP daily limit (default 5) and the API key stays server-side. Put a budget cap on the Gemini project as well.

## Stack (all free tiers)

| Part | Choice |
|---|---|
| App + API | Next.js 16 (App Router), TypeScript, Tailwind CSS 4, deployed on Vercel |
| Vision model | Gemini (`gemini-3.5-flash-lite`, low thinking; configurable) via `@google/genai` |
| Rate limit | Upstash Redis free tier when configured, in-memory fallback otherwise |
| Analytics | PostHog free tier (optional): upload, result viewed, photo rejected, affiliate click, Style Card saved, feedback |
| Catalog | `src/data/products.json`, validated at load time |

Model note (Dec 2026): `gemini-2.5-flash` is closed to new API keys. On one test photo, `gemini-3.5-flash` took 11–38 s and `gemini-3.5-flash-lite` with low thinking about 4 s, so the lite model is the default to meet the ~10 s target.

## Run locally

```bash
npm install
cp .env.example .env.local   # add GEMINI_API_KEY
npm run dev
```

Checks: `npm test` (matching and schema), `npm run lint`, `npm run typecheck`, `npm run build`.

## Product catalog

`src/data/products.json` ships with 16 **sample** products (placeholder images, Shopee search links) so the flow works end to end. Replace them with the curated list: each product needs `category`, `price_vnd`, `image_url`, `affiliate_url`, the body shapes and colour seasons it suits, the styles it fits and tags from `STYLE_TAGS`. An invalid row fails loudly at load time.

## Deploy (Vercel)

1. Import the repository in Vercel.
2. Set `GEMINI_API_KEY` (and optionally the Upstash and PostHog variables from `.env.example`).
3. Deploy. In Google AI Studio, enable billing with a budget cap before real users upload photos: on the free tier Google may use inputs to improve its products, on the paid tier it does not.

## Privacy

Photos are processed in memory for one request and then dropped. They are sent to the Gemini API for analysis; see Google's Gemini API terms for how inputs are handled on free versus paid tiers.

## License

MIT
