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

## 2. Compose for the approach

Read [poster direction](references/direction.md). Sketch with the actual words and the final aspect ratio. First see the idea without default paper tints, little badges or borrowed print effects. Let the [material and reading distance](references/direction.md#before-adding-a-device) earn them. Keep three genuinely different propositions, one that tests an unexpected reading order or use of negative space. Change the dominant shape and the relationship between image and lettering. Aim for an image somebody could draw from memory. Find a relationship that depends on **these** words and this subject. Try taking away the boundary between the title and the picture. If the same arrangement survives all three, start a new study from the least obvious detail. A different ink or typeface alone rarely changes the proposition.

**Make something happen.** Before finishing the three options, test the most charged instant against the obvious pose. Push the silhouette until the gesture reads at distance, even with its inside detail hidden. For a type-led poster, try a change to the letters or their rhythm that expresses the subject. Preserve the strongest sign of what kind of event or offer this is. Give the name and that gesture their best chance to read together. Inspect their [physical relationship](references/review.md#concept-review).

Build `a.svg`, `b.svg` and `c.svg` against the same `poster.json`. Run `compare`. In `critique/` inspect each `distance.png` alone. Hide it. Recall the dominant shape and the first words. Open `room.png` and then `trim.png`. What did you discover on approach? Can the viewer still see the idea before reading the explanation? Check silhouettes, spelling, focal crop and the smallest mandatory line. Replace a failed idea and review both scales again.

**Critique before selection.** Use the [concept review](references/review.md#concept-review) in both modes. Keep the designer’s explanation out of the first glance. Start with the shuffled numbered sets in `critique/`. Give only this folder and the review questions to an independent critic when permitted and available. For solo work label the self-critique. Read `critiqueKey` in `report.json` after the verdict, then open `distance-pair.png` and `comparison.png`. Which image would somebody draw from memory? Which line could they actually read? Identify the biggest sacrifice in each direction. If the strongest idea has a fixable flaw, repair it and render again before choosing. If the underlying picture is interchangeable, redraw the premise. Preserve a surprising image through optical corrections.

Show the alternatives with a recommendation and one visible tradeoff each when a choice was requested. Otherwise select the strongest viable direction and proceed. Save the choice, asset provenance, output assumptions and two qualities to protect in `DESIGN.md`. Record short `Concept:`, `Silhouette:`, `Hierarchy:`, `Type:`, `Palette:` and `Motif:` lines. In a known collection run the advisory ledger. Similarities to past projects never block a design or export.

## 3. Refine the chosen sheet

Promote the selected design to `master.svg`. Establish physical margins, baseline relationships, type sizes, final crops, overprints or knockouts where relevant and the reading order. Make deliberate optical corrections to letter pairs, line ends and the distance between information groups. Recompose each requested ratio individually. For a series define what stays fixed and what varies.

**Make a visual edit.** Find the weakest reading distance. Predict one change that might improve it, then use `rival.svg` to test a different relationship at the same trim, with the same copy. Move a whole group, reverse the emphasis or change how the image and type complete each other. Small cosmetic changes are polish. Set `focus` in `poster.json` to the key of a vulnerable line when there is one. Run `edit`. Compare the distant silhouettes, then the whole sheets and the tight crops. If the two pictures still tell the same story, try a more ambitious edit. Point to a visible gain and a loss. Keep the more compelling sheet as `master.svg`. If a direction is already approved, preserve it and stay within the requested edit.

Run `proof` on the chosen master and inspect the studies.

| Study | Question |
|---|---|
| `distance.png` | What single shape and message survive a short glance? |
| `room.png` | What can the viewer recognise on approach? Can they connect the subject to the practical information? |
| `trim.png` | Does the actual cut preserve the gesture and every required detail? |
| `tone.png` | Does the hierarchy survive without hue? Where do letters dissolve into the image? |
| `guides.png` | Are critical details clear of trim and protected areas? Does the artwork reach the bleed on every intended edge? |

**Check the invitation.** At the middle distance, look away and say what the viewer could actually do, when and where. Use the real question for this sheet. If the most important practical line surfaced only on zoom, fix that relationship. Give it a useful neighbour, then test weight or size. Preserve the image that caught the eye. Render the repair and inspect it in colour and tone. A wordless print can ask what you discover on approach instead.

For a photo combined with lettering or drawing, follow the contour at output size. Check the actual contact, occlusion, lighting and crop. Does the visual idea still work when you look at what is really in the photo? Keep a stronger previous solution when a new one loses that contact. Check `detail.png` when a focus line is set. Inspect it at proof resolution and in context. Compare `report.json` with the approved copy sheet. Investigate ink warnings for covered or vanishing words. Positive pixel counts cannot prove legibility. Check the actual lettering, line endings and edge tension after every structural change.

## 4. Review and deliver

Use the [blind review](references/review.md) on unannotated proofs. For full work use a fresh reviewer when available. Label self-review accurately. Keep the factual and technical preflight separate. Confirm the smallest type at actual output size, and test any QR code against the approved destination on a rendered export. Mark physical checks pending if unavailable.

Run `export`. Inspect the exported file and its fresh proofs, including the actual PDF rendering for print. Compare them with the approved study. Check page boxes, embedded fonts, raster quality, legibility, spelling and requested colour handling. Rerun after any change. Never describe a generic RGB PDF as certified PDF/X or a thumbnail as a true viewing-distance test.

Hand off the clean poster, editable master with permitted resources, preview and concise production notes. State dimensions, bleed or pixel size, unresolved checks and any printer-specific steps still needed. For screen distribution provide a short text alternative with the essential facts. Keep guide overlays and comparison sheets out of print files. Do not place an order or distribute a poster unless requested.
