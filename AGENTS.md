# Cheshe Bazar — mobile-first redesign prototype

This branch contains a design proposal for cheshebazar.ir: a clickable, mobile-first
prototype in `prototype/`. It is plain HTML/CSS/JS — no build step, no dependencies.

## Run

```bash
docker compose -f docker-compose.base44.yml up -d
```

nginx serves `./prototype` read-only on host port 3000, so a file edit shows on reload.
There is nothing to install and nothing to compile.

## Layout

- `prototype/index.html` — home (hero, category rail, asymmetric gallery, story, trust),
  product page, cart drawer, search sheet, mobile bottom "command dial".
- `prototype/styles.css` — design tokens (Alabaster `#FAF9F6`, Obsidian `#1A1A1B`,
  Terracotta `#E07A5F`, Dusty Stone `#DED8CE`), mobile-first rules, desktop from 900px.
- `prototype/app.js` — cart state, view switching, category filter, search, reveal, cursor.
- `prototype/assets/` — Vazirmatn woff2 subsets (self-hosted) and product photography.

## Notes

- Body copy is 17px with 1.8 line-height for Farsi legibility; keep it when adding sections.
- Prices are shown with Persian numerals (`Number.toLocaleString('fa-IR')`).
- The mobile dial replaces the header nav below 900px; the product page hides it in favour
  of the sticky buy bar (`body[data-view="product"]`).
- Product photography here is generated placeholder imagery, not the real catalog.
