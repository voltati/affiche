# Affiche

An agent skill for designing posters from the first sketch to the exported sheet. Compare three directions at two distances, refine one editable master and inspect the actual print or screen output.

<img src="examples/tide/master.svg" alt="Tide, a fictional listening session poster with blue waves crossing an orange field" width="300">

## Install

```bash
git clone https://github.com/voltati/affiche.git .agents/skills/affiche
cd .agents/skills/affiche
npm ci
npm run browser
node scripts/proof.mjs proof examples/tide
```

Use Node 22+. If Chromium is already installed, set `CHROME` to its executable and skip `npm run browser`. The PDF export and full test suite also need `pdftoppm` and `pdffonts` from Poppler.

```bash
node scripts/proof.mjs export examples/tide
npm test
```

The sample is a fictional A3 job with 3 mm bleed. Open the directory printed by the command to see the colour, distance, greyscale and guide proofs. Export adds an editable SVG and a PDF with explicit trim and bleed boxes. Screen jobs produce exact-size PNGs. For PDF/X, CMYK profiles or spot colours, finish in a dedicated prepress tool.

## Try it

> Use $affiche to design an A2 concert poster from the attached billing sheet. Give me three directions that still read across a station platform.

> Use $affiche to recompose the selected design at 1080 × 1350. Keep the date legible at feed size and check every name against the lineup.

The optional ledger flags repeated design decisions within a local collection. Reuse never blocks export.

Read the [workflow](SKILL.md), [production guide](references/production.md) and [blind review rubric](references/review.md).
