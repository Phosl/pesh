# PESH Studio

Private editorial preview for PESH: a trilingual portfolio, commission brief and request-only shop.

## Development

Use Node 24 or newer.

```bash
npm install
npm run dev
```

The current content layer is mock-backed and Supabase-ready, not actively connected. Product prices, availability and preview media are demonstrative and must not be treated as live commerce data.

## Release boundary

Preview deployments are `noindex`. `npm run verify:production` validates the resolved typed records and intentionally fails while preview-only media, demo products, preview prices, uncertain visible facts, live commission delivery or an approved HTTPS custom domain are missing. The commissions page remains outside the sitemap and `noindex` until its delivery mode is explicitly made live.

## Search and answer engines

Metadata, canonical URLs, hreflang, JSON-LD, sitemap and the optional `/llms.txt` are generated from the same typed content repository. In public mode, search-oriented AI crawlers are allowed while the independently controllable training crawlers `GPTBot` and `ClaudeBot` are blocked. `Google-Extended` remains under the general public rule because Google currently combines Gemini grounding and model-use controls; confirm that policy with the artist before launch.

`llms.txt` is an auxiliary machine-readable index, not a ranking mechanism. Search Console, Bing Webmaster Tools and IndexNow remain launch tasks because they require the final public domain and verified ownership.
