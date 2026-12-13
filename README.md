# Affiche

An agent skill for designing posters from the first sketch to the exported sheet. Compare three directions at three distances, challenge the winner with a full-sheet edit and inspect the actual print or screen output.

<img src="examples/tide/master.svg" alt="Tide in navy type reflected as broken orange ripples, with the location, date and time together underneath" width="300"> <img src="examples/tide/rival.svg" alt="Alternative with an independent band of blue waves on orange, with venue at the top" width="300">

In the **Tide** example, the left sheet uses one editable word to draw both the title and its reflection. The right sheet gives the waves their own space. Which image stays with you? Can you find the venue in both?

## Install

```bash
git clone https://github.com/voltati/affiche.git .agents/skills/affiche
cd .agents/skills/affiche
npm ci
npm run browser
node scripts/proof.mjs edit examples/tide
```

Use Node 22+. If Chromium is already installed, set `CHROME` to its executable and skip `npm run browser`. The PDF export and full test suite also need `pdftoppm` and `pdffonts` from Poppler.

```bash
node scripts/proof.mjs export examples/tide
npm test
```

The sample is a fictional A3 job with 3 mm bleed. Open the directory printed by `edit`. Compare `distance-pair.png` first, then `comparison.png` and `detail-pair.png`. The last one follows the venue line. Each design also has a trimmed proof, a tone study and guides. The report flags marked text that contributes no visible pixels. Review the actual letters and spacing yourself. Export adds an editable SVG and a PDF with explicit trim and bleed boxes. Screen jobs produce exact-size PNGs. For PDF/X, CMYK profiles or spot colours, finish in a dedicated prepress tool.

For a fresh critique, start with the numbered images under `critique/` in the comparison folder. They keep related views together and hide the source labels until you look up the key in `report.json`.

## Try it

> Use $affiche to design an A2 concert poster from the attached billing sheet. Give me three directions that still read across a station platform.

> Use $affiche to recompose the selected design at 1080 × 1350. Keep the date legible at feed size and check every name against the lineup.

The optional ledger flags repeated design decisions within a local collection. Reuse never blocks export.

Read the [workflow](SKILL.md), [production guide](references/production.md) and [blind review rubric](references/review.md).
