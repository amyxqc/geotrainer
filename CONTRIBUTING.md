# Contributing to GeoTrainer

GeoTrainer is **content-first**: the geography meta dataset is the product, and
the app is a generic engine over it. The highest-value contribution is a good,
**sourced** content pack. You do not need to write code to contribute one.

## The one rule: every claim carries a source

Accuracy is a trust feature. The GeoGuessr community spots a wrong "meta"
instantly, and a hallucinated tell burns credibility. So:

- **Every `tell` and every `drill` MUST have a `source`** — a real, reachable URL
  that a reviewer can open to verify the claim (Plonk-It, a community wiki,
  Wikipedia, Wikidata, Natural Earth, etc.).
- **Every `tell`/`drill` has a `confidence`**: `draft` or `reviewed`. The publish
  gate refuses to ship a pack if *anything* is still `draft` or unsourced.
- The gate checks that sources are **well-formed and reachable**, not that they
  support the claim — that's the human reviewer's job (see the PR checklist).

## Add a content pack

1. Create `content/packs/<your-pack>.json`. Two card types share one envelope:

```jsonc
{
  "pack": "south-america-road-meta",
  "license": "CC-BY-SA-4.0",
  "cards": [
    {
      "id": "br-bollards",              // globally unique
      "type": "meta",                    // an image-reading "tell" card
      "region": "BR",                    // ISO alpha-2 country code
      "zone": null,                      // optional freeform meta-zone, e.g. "BR-cerrado"
      "skill": "road-infrastructure",
      "title": "Brazil bollards",
      "tells": [
        {
          "text": "White bollard with a single reflective red band near the top.",
          "how_to_spot": "Look at guard posts on rural highways.",
          "source": "https://www.plonkit.net/brazil",   // REQUIRED
          "image": null,                                 // openly licensed if present
          "confidence": "reviewed"
        }
      ]
    },
    {
      "id": "cap-br",
      "type": "drill",                   // a recall / map-mastery card
      "mode": "blind-map",               // blind-map | multiple-choice | flashcard
      "region": "BR",
      "prompt": "Locate the capital of Brazil.",
      "answer": { "name": "Brasília", "lat": -15.79, "lng": -47.88 },
      "tolerance_km": 250,               // blind-map only; defaults to 250
      "source": "https://www.wikidata.org/wiki/Q2844",
      "confidence": "reviewed"
    }
  ]
}
```

Drill `answer` shapes by mode: `blind-map` → `{name, lat, lng}` (+ optional
`tolerance_km`); `multiple-choice` → `{name}` + a `choices` array; `flashcard`
→ `{name}`.

2. Validate locally before you open a PR:

```bash
npm run validate:packs            # schema + publish gate + live link-check
npm run validate:packs -- --no-net   # skip the link-check (offline)
```

3. Images (optional): only include an `image` URL if it is **independently and
   openly licensed** (Wikimedia Commons / Mapillary). Text-only packs need no
   imagery and are the fastest to get merged.

## Licensing

- **Code** is MIT. **Content** (packs, tells, drills) is **CC-BY-SA-4.0** — see
  [LICENSE-CONTENT.md](LICENSE-CONTENT.md). By contributing a pack you agree to
  license it under CC-BY-SA-4.0 and confirm any included imagery is openly licensed.

## Dev setup (for code contributions)

```bash
npm install
npm run dev          # http://localhost:5173/geotrainer/
npm test             # unit + component tests
npm run typecheck
npm run build        # production build (also emits 404.html for SPA routing)
npm run build:geo    # rebuild the bundled region asset from Natural Earth
```

CI runs typecheck, tests, the publish gate (with link-check), and a build on
every PR. Keep it green.
