---
name: affiche
description: >-
  Design, revise and proof posters for print or screens, including concert bills, exhibition
  posters, film one-sheets, public notices, typographic prints and coordinated series. Use for
  poster concepts, distance legibility, single-sheet composition, editable masters and exports.
---

# Affiche

A poster has to earn a second glance. Decide what a passer-by should recognise from across the room, what draws them closer and what they should be able to read when they get there.

Work in the requested project directory. Keep references, rejected directions and proofs separate from deliverables. `A` means the absolute directory containing this file, `P` the poster project. Read the [production guide](references/production.md) for executable commands and file conventions. Use the user's required design application or source format when specified. The bundled path uses editable SVG, local assets, Chromium and a verified PDF or exact-size PNG.

For a new design, work through the stages below. In draft mode preserve real copy, three directions and visual checks, skip final press preparation and the independent review. For a revision, preflight or adaptation, begin with the approved master and preserve intentional choices. Follow a narrower request such as a single direction or concepts only.

## 1. Lock the job

- Identify subject, audience, display site, expected viewing distance and time in view. A station wall, a record shop window and a phone feed give the same title different jobs.
- Establish final trim or pixel dimensions, orientation, stock or screen, bleed, safe margins, print method, ink limits, required variants and delivery format. Prefer supplied specifications. If dimensions are missing, use a clearly labelled provisional size for studies. Flag unresolved production requirements before calling an export final.
- Build a short copy sheet from supplied facts. Preserve exact spellings, hierarchy of billing, titles, dates, time zone, doors versus start, venue, ticket route, logos and required credits as applicable. Separate unknowns. Never invent sponsors, ratings, endorsements, URLs or event details. For an art print protect intentional silence.
- Inspect source artwork at detail size. Check the useful crop, pixel dimensions, type coverage, permissions and reproduction constraints. Keep final lettering editable and deliberate. If commissioning or generating an image, reserve the measured text area and typeset the real words separately.

## 2. Explore at two distances

Read [poster direction](references/direction.md). Sketch with the actual words and the final aspect ratio. Keep three genuinely different propositions, one that tests an unexpected reading order or use of negative space. Change the dominant shape and the relationship between image and lettering. A different ink or typeface alone rarely changes the proposition.

Build `a.svg`, `b.svg` and `c.svg` against the same `poster.json`. Run `compare`. Inspect each `distance.png` alone before its `trim.png`. Say what registered first, which detail invited a second look, and what became clear only up close. Check silhouettes, spelling, focal crop and the smallest mandatory line. Replace a failed idea and review both scales again.

Only then open `comparison.png`. Look for three distinct paths through the same facts. Show the alternatives with a recommendation and one visible tradeoff each when a choice was requested. Otherwise select the strongest viable direction and proceed. Save the choice, asset provenance, output assumptions and two qualities to protect in `DESIGN.md`. Record short `Concept:`, `Silhouette:`, `Hierarchy:`, `Type:`, `Palette:` and `Motif:` lines. In a known collection run the advisory ledger. Similarities to past projects never block a design or export.

## 3. Refine the chosen sheet

Promote the selected design to `master.svg`. Establish physical margins, baseline relationships, type sizes, final crops, overprints or knockouts where relevant and the reading order. Make deliberate optical corrections to letter pairs, line ends and the distance between information groups. Recompose each requested ratio individually. For a series define what stays fixed and what varies.

Run `proof` and open all four studies.

| Study | Question |
|---|---|
| `distance.png` | What single shape and message survive a short glance? |
| `trim.png` | Does the actual cut preserve the gesture and every required detail? |
| `tone.png` | Does the hierarchy survive without hue? Where do letters dissolve into the image? |
| `guides.png` | Are critical details clear of trim and protected areas? Does the artwork reach the bleed on every intended edge? |

Check `report.json` against the copy sheet, not against memory. Fix structural issues before texture. A clean bounding box can still contain invisible words. Inspect pixels after each change.

## 4. Review and deliver

Use the [blind review](references/review.md) on unannotated proofs. For full work use a fresh reviewer when available. Label self-review accurately. Keep the factual and technical preflight separate. Confirm the smallest type at actual output size, and test any QR code against the approved destination on a rendered export. Mark physical checks pending if unavailable.

Run `export`. Inspect the exported file and its four new proofs, including the actual PDF rendering for print. Compare them with the approved study. Check page boxes, embedded fonts, raster quality, legibility, spelling and requested colour handling. Rerun after any change. Never describe a generic RGB PDF as certified PDF/X or a thumbnail as a true viewing-distance test.

Hand off the clean poster, editable master with permitted resources, preview and concise production notes. State dimensions, bleed or pixel size, unresolved checks and any printer-specific steps still needed. For screen distribution provide a short text alternative with the essential facts. Keep guide overlays and comparison sheets out of print files. Do not place an order or distribute a poster unless requested.
