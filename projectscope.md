# GeoTrainer — Project Scope

> An open-source training platform for GeoGuessr players and geography learners.
> Turn "how did that pro know it was rural Kenya from a single dirt road?" into a
> learnable, practiceable skill.

---

## 1. Vision

Build the tool every GeoGuessr enthusiast, geography student, and curious gamer
reaches for to **level up their location-reading skills** — deliberately,
measurably, and for free.

Where GeoGuessr tests you, GeoTrainer *teaches* you. It breaks the mega-skill of
"guess the location" into discrete, trainable sub-skills (language, road
markings, flora, architecture, etc.), drills each with spaced repetition, and
tracks your progress so you can see yourself improve.

GeoTrainer trains **two complementary skill families**:

1. **Image-reading meta** (the GeoGuessr skill) — infer *where* from what you
   see: scripts, bollards, vegetation, architecture, the Google car.
2. **The mental world map** (the Geography Bee / quiz-bowl skill) — *know* the
   world cold: where every country, capital, river, mountain range, and border
   sits, and answer rapid-fire geography questions from memory. This is the
   "Zhang runs the table at the college geography bowl" skill — a mental atlas
   you can navigate instantly.

The two reinforce each other: reading a red-soil dirt road only helps if you
also know *where* red soil and right-hand traffic overlap on the map.

**One-line pitch:** Duolingo for geography — from reading the world to knowing it
by heart.

---

## 2. Problem

- GeoGuessr is addictive but a poor *teacher* — you play, you lose, you rarely
  learn *why*.
- The knowledge that separates pros from novices ("meta") is scattered across
  YouTube videos, Discord servers, community wikis, and tacit experience.
- There is no structured, gamified, open way to **practice a specific weakness**
  (e.g. "I keep confusing Brazilian vs. Argentinian bollards").
- Existing study resources are static reference material, not interactive drills
  with feedback and retention tracking.

---

## 3. Target Users

| Persona | Need |
|---|---|
| **Competitive GeoGuessr players** | Close specific meta gaps, drill weak regions, climb ranks |
| **Casual players** | Learn enough to stop feeling clueless, have fun |
| **Geography students / teachers** | An engaging supplement to classroom learning |
| **Trivia & language enthusiasts** | Scripts, flags, demographics, general world knowledge |
| **Open-source contributors** | Add content packs, translations, new drill types |

---

## 4. Goals & Non-Goals

### Goals
- Teach the **transferable sub-skills** of location identification.
- Provide **fast, focused drills** with immediate, explanatory feedback.
- **Track mastery** per skill and per region using spaced repetition.
- Be **fully open source** and community-extensible (content as data, not code).
- Respect **image licensing and API terms** end-to-end.

### Non-Goals (at least for v1)
- Not a GeoGuessr clone / competitor game with live Street View roaming.
- Not scraping or redistributing Google Street View imagery.
- No account paywalls, ads, or monetization of user data.
- Not a general mapping or navigation tool.

---

## 5. Learning Domains (the "meta" curriculum)

Each domain is a self-contained module with its own drills, content packs, and
mastery tracking.

1. **Language & Scripts** — recognize alphabets/scripts (Cyrillic, Thai, Khmer,
   Georgian, Arabic, CJK), then distinguish languages within a script; common
   words on signs.
2. **Road Infrastructure** — bollards, road lines & markings, guardrails,
   utility poles, chevrons, direction of traffic, license plate shapes/colors.
3. **Signage** — road signs, warning signs, street-name plates, business signs,
   fonts and colors by country.
4. **Vehicles & Plates** — plate formats and colors, common car models, the
   Google car (camera rig, blur, snorkel).
5. **Flora & Fauna** — vegetation zones, distinctive trees/crops, red soil,
   animals as regional tells.
6. **Architecture & Buildings** — house styles, roofing materials, religious
   buildings, famous landmarks & monuments.
7. **Physical Geography** — climate & biome cues, terrain, coastlines, sun
   position/hemisphere reasoning.
8. **Human Geography & Demographics** — population density cues, ethnicity/dress,
   economic-development signals, driving side.
9. **Cultural & Historical Context** — colonial influences, borders and
   enclaves, "why does this look European in South America?" reasoning.
10. **Flags, Symbols & Emblems** — national/regional flags, coats of arms,
    telecom & utility company logos.
11. **The Mental World Map (Cartographic Mastery)** — the quiz-bowl / Geography
    Bee skill of *knowing* the map cold:
    - **Political geography** — countries, capitals, borders, enclaves &
      exclaves, which countries border which, disputed territories.
    - **Physical geography** — rivers, mountain ranges, deserts, seas, lakes,
      straits, islands, peninsulas, and where they are.
    - **Relative position & scale** — "is Cairo north or south of Rio?",
      distances, latitude/longitude reasoning, time zones.
    - **Superlatives & facts** — largest/longest/highest/most-populous,
      landlocked vs. coastal, world records that anchor memory.
    - **Blind-map recall** — point to / name a place on an unlabeled map, and
      the reverse (name → locate).
    - **Geo-trivia sprints** — the rapid Q&A format competitive geographers train
      with ("Zhang mode").

---

## 6. Core Features

### Training Modes
- **Flashcard drills** — image/prompt → answer, with spaced-repetition scheduling
  (SM-2 / FSRS-style algorithm).
- **Multiple-choice quiz** — "Which country uses this bollard?" with distractors
  chosen to target common confusions.
- **Guess-the-region on a map** — narrowed to a single skill (e.g. only judge by
  vegetation).
- **Speed rounds** — timed recognition to build fast recall.
- **"Explain the meta" cards** — annotated reference examples that teach the tell
  before drilling it.
- **Weakness targeting** — the scheduler surfaces what you get wrong most.

### Map-Mastery Modes *(the mental-world-map skill)*
- **Blind-map fill-in** — an unlabeled map; place/name countries, capitals,
  rivers, ranges. Reverse mode: given a name, click its location.
- **"Find it on the map"** — progressively harder targets, from continents down
  to obscure island nations and mountain passes.
- **Rapid geo-trivia sprint ("Zhang mode")** — timed rounds of quiz-bowl-style
  questions ("Which two countries does the Danube's mouth border?"), scored on
  speed + accuracy, with a competitive/leaderboard flavor.
- **Border & neighbor drills** — "name all 9 countries bordering Brazil"; enclave
  and exclave puzzles.
- **Compare & rank** — bigger/smaller, north/south, more/less populous — trains
  relative-position intuition.
- **Escalating region focus** — zoom a drill into one continent/region to master
  it before widening.

### Progression & Feedback
- Per-skill and per-region **mastery meters**.
- **Immediate explanatory feedback** ("Correct — note the yellow center line +
  right-hand drive → likely...").
- **Streaks, XP, levels, badges** for motivation.
- **Personal stats dashboard**: accuracy trends, weakest areas, time invested.

### Content & Community
- Content packs authored as **structured data files** (JSON/YAML + images) so
  non-programmers can contribute.
- **Community-submitted decks** with review/moderation flow.
- **Localization / i18n** from day one.

---

## 7. Content & Data Strategy ⚠️ *(critical — decided early)*

The single biggest risk is imagery licensing. Google Street View's API terms
**prohibit** caching imagery or building quiz/derivative products from it.
GeoTrainer must therefore source imagery from **openly licensed** providers:

- **Mapillary** (street-level, CC-BY-SA, has an API) — primary candidate.
- **KartaView / OpenStreetCam** (open street-level imagery).
- **Wikimedia Commons** (CC-licensed photos of buildings, signs, flora, plates).
- **OpenStreetMap** for map tiles and geodata.
- **Community-contributed** photos under a clear CC license (contributor
  agreement required).

**The map-mastery pillar sidesteps this entirely.** Cartographic drills run on
**open geodata** with no imagery licensing risk: Natural Earth (public domain
vector data), OpenStreetMap, REST Countries / Wikidata (capitals, borders,
populations, flags). That makes the mental-world-map modes the *lowest-risk,
fastest* content to ship — a strong reason to feature them early.

**Action item:** validate Mapillary licensing + coverage before committing.
Store only image *references/URLs* + metadata where redistribution is
restricted; embed only where the license permits.

---

## 8. Technical Architecture (proposed)

| Layer | Choice (proposal) | Notes |
|---|---|---|
| Frontend | Web app (React/Svelte + TypeScript) | Cross-platform, PWA for offline drills |
| Maps | MapLibre GL + OSM tiles | Fully open, no API key lock-in |
| State/SRS | Client-side SRS engine (FSRS) | Works offline; sync optional |
| Backend | Lightweight API (optional at first) | Auth, stats sync, community content |
| Storage | Postgres + object storage for images | Or fully static/CDN for MVP |
| Content format | JSON/YAML "decks" in the repo | Data-driven; contributors edit files |
| Hosting | Static-first, self-hostable | Keep it cheap and forkable |

**Guiding principle:** content is data, not code. The app is a generic drill
engine; the geography lives in versioned content packs.

---

## 9. MVP (v0.1) Scope

Ship something useful and fun in the smallest slice:

- ✅ Drill engine with flashcard + multiple-choice modes.
- ✅ Spaced-repetition scheduler (local storage, no account needed).
- ✅ **2–3 seed content packs**, including at least one **map-mastery pack**
  (e.g. Countries & Capitals blind-map, plus Scripts of the World and Bollards
  101). The map pack ships first — open geodata, no imagery licensing to clear.
- ✅ Per-skill mastery meter + basic stats dashboard.
- ✅ Explanatory feedback on every answer.
- ✅ Clean contributor guide + deck schema so others can add packs.
- ⛔ No backend/accounts, no map-based mode, no community submission UI yet.

**MVP success = "a GeoGuessr player uses it for 15 minutes and learns one real
tell they didn't know."**

---

## 10. Roadmap (phased)

- **Phase 0 — Foundations:** repo, license (MIT/AGPL TBD), deck schema, imagery
  licensing decision.
- **Phase 1 — MVP:** drill engine + SRS + seed packs (see §9).
- **Phase 2 — Depth:** map-guess mode, more packs (language, architecture,
  flora), speed rounds, richer stats.
- **Phase 3 — Community:** accounts + cross-device sync, deck submission &
  moderation, i18n, leaderboards.
- **Phase 4 — Polish & reach:** mobile PWA offline, achievements, integrations
  (import weak-spot reports), teacher/classroom mode.

---

## 11. Open Source & Community

- **License:** TBD — likely permissive for code (MIT) + CC for content, or AGPL
  to keep hosted forks open. *Decision needed.*
- Public repo, clear `CONTRIBUTING.md`, deck-authoring docs, issue templates.
- Content packs reviewable via normal PR workflow.
- Contributor License / imagery-provenance requirement for submissions.

---

## 12. Success Metrics

- **Learning:** measurable accuracy improvement per user per skill over time.
- **Engagement:** D1/D7 retention, drills completed, streak length.
- **Community:** number of external content packs & contributors.
- **Reach:** stars, forks, active installs / self-hosts.

---

## 13. Key Risks & Open Questions

| Risk / Question | Mitigation / Decision needed |
|---|---|
| **Imagery licensing** (Google TOS) | Commit to open sources (Mapillary/Wikimedia); legal review |
| Content authoring is labor-intensive | Data-driven schema + community; seed with high-value packs first |
| Coverage gaps in open imagery vs. Street View | Supplement with Commons photos; focus drills on *features* not roaming |
| Scope creep (becoming a full game) | Hold the line: trainer, not clone |
| SRS complexity | Use an existing algorithm (FSRS); don't reinvent |
| License choice (MIT vs AGPL, CC variant) | Decide in Phase 0 |

---

## 14. Immediate Next Steps

1. Validate **Mapillary** licensing + coverage; confirm imagery sourcing plan.
2. Pick the **stack** and scaffold the repo.
3. Design the **deck/content schema** (the contract everything depends on).
4. Author the **first seed pack** end-to-end to prove the pipeline.
5. Decide the **license**.
