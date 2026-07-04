<!-- Thanks for contributing to GeoTrainer! -->

## What this PR does

<!-- One or two sentences. For a content pack, name the region(s) and skill(s). -->

## Type

- [ ] Content pack (new or updated tells/drills)
- [ ] Code / feature / fix
- [ ] Docs

---

## Content pack checklist (delete if not a content PR)

Accuracy is a trust feature — a wrong "meta" burns credibility. Reviewers verify
the citation, so make that easy:

- [ ] Every `tell` and `drill` has a **reachable `source` URL**.
- [ ] I **opened each source** and confirmed it actually supports the claim (not just that it loads).
- [ ] Every `tell`/`drill` is `confidence: "reviewed"` (no `draft` left in).
- [ ] `region` is a valid **ISO alpha-2** code; drill `answer` matches its `mode`.
- [ ] Any `image` is **independently openly licensed** (Wikimedia/Mapillary); otherwise `image: null`.
- [ ] `npm run validate:packs` passes locally (schema + gate + link-check).

## Code checklist (delete if not a code PR)

- [ ] `npm run typecheck` clean
- [ ] `npm test` green (added/updated tests for the change)
- [ ] `npm run build` succeeds

## Notes for the reviewer

<!-- Anything non-obvious: why a source was chosen, a meta that's debated, etc. -->
