# GeoTrainer

**Open-source training for GeoGuessr players and geography learners.** Turn "how
did that pro know it was rural Kenya from a single dirt road?" into a learnable,
practiceable skill.

Where GeoGuessr *tests* you, GeoTrainer *teaches* you.

## Two pillars

- **Explain my miss** — click where a round actually was on the map, and get the
  ranked, **sourced** tells you should have read for a place like that (scripts,
  bollards, road lines, vegetation, driving side). No Google/GeoGuessr imagery —
  the location comes from your click.
- **Drill the map** — flashcard and multiple-choice drills with spaced repetition
  (FSRS), per-region mastery tracking, all offline in your browser.

## Content is the product

The geography "meta" lives in versioned **content packs** (`content/packs/*.json`),
not in code. Every tell and drill carries a required, verifiable **source** — the
publish gate refuses to ship anything unsourced or unreviewed. Anyone can add a
pack via a pull request; you don't need to write code. See
[CONTRIBUTING.md](CONTRIBUTING.md).

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173/geotrainer/
```

```bash
npm test           # unit + component tests
npm run build      # static production build (GitHub Pages ready)
npm run validate:packs   # publish gate + source link-check
```

## Tech

Static React + TypeScript + Vite. MapLibre GL renders bundled Natural Earth
polygons (no tile server, no API keys). Spaced repetition via `ts-fsrs`. Progress
persists in localStorage with JSON export/import. Deployed to GitHub Pages.

## License

Code: [MIT](LICENSE). Content / dataset: [CC-BY-SA-4.0](LICENSE-CONTENT.md).
