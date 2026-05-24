# keeper-ui · docs site

The documentation site for **keeper-ui** — the dark-mode-first, terminal-dense
design system extracted from `keys-keeper`. Vanilla HTML/CSS + ~3KB of JS, no
build step. The site dogfoods the CSS it documents.

**Live:** https://keeper-ui-slavas-projects-fbb976e4.vercel.app

## Run locally

Pages use **root-absolute paths** (`/assets/…`, `/foundations/…`), so serve
from the repo root — don't open the files via `file://`.

```bash
git clone https://github.com/kyzdes/keeper-ui
cd keeper-ui
python3 -m http.server 8080
# → http://localhost:8080
```

## Structure

```
keeper-ui/
  index.html                 S1 · Home / Overview
  get-started.html           S2 · Install (stacked cards)
  foundations/
    colors.html              S3 · Colors (flat-grid swatches)
    typography.html          S4 · Typography
    spacing.html             S5 · Spacing & Density (live density demo)
    elevation.html           S6 · Elevation & Radii
  components/
    index.html               S7 · Gallery (cards)
    button.html              S8 · Component detail (split-pane)
  patterns/index.html        S9 · Patterns
  recipes/index.html         S10 · Recipes
  assets/
    keeper-ui.css            the design system (tokens + components) — the thing documented
    docs.css                 docs-site chrome + doc-only layout
    docs.js                  theme/accent/density toggles, copy, framework tabs, mobile drawer
```

## Locked decisions (baked in)

| Area | Locked |
|------|--------|
| Sidebar nav (§8.4 DIM 1) | persistent left rail |
| Component detail (§8.4 DIM 2) | split-pane (preview L / code R sticky) |
| Color swatches (§8.4 DIM 3) | flat grid of chips |
| Install presentation | stacked cards |
| Gallery layout | cards |
| Code framework default | HTML (React/Vue kept as ports) |
| Defaults | Dark / Rust / Comfortable (all remain live toggles) |

Entity colors are documented as a generic **categorical palette**; distribution
is one bare template repo (`kyzdes/keeper-ui-starter`); repo is `kyzdes/keeper-ui`.

## ⚠️ Dogfooding note

`assets/keeper-ui.css` mirrors the token + component layer of
`keys-keeper-skill/src/keys_keeper/static/app.css`. To avoid drift, regenerate it
from that single source rather than hand-editing this copy.

## Deploy

Static — any host. Target: `keeper-ui.moone.dev` (Dokploy on vps-production-server),
deferred. Add a `favicon.ico` before launch.
