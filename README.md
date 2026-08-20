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

Preview deployments are `noindex`. `npm run verify:production` intentionally fails while preview-only media, demo products or unconfirmed content remain.
