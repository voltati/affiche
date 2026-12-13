# Production and proofs

Use Node 22+ and `npm ci` inside this skill. Run `npm run browser` there or set `CHROME` to a Chromium executable. For PDF export install Poppler's `pdffonts` and `pdftoppm`. Use a dedicated job folder with trusted static artwork. The CLI writes a new `_proofs/` subfolder for each successful run and prints its path.

## Job contract

Create `poster.json`. Use the actual trim size and printer's bleed and safety requirements. These numbers illustrate one A3 job.

```json
{
  "unit": "mm",
  "width": 297,
  "height": 420,
  "bleed": 3,
  "safe": 12,
  "focus": "venue",
  "copy": { "title": "TIDE", "venue": "PIER HALL" }
}
```

Screen example with exact output pixels and a chosen 54 px inset

```json
{"unit":"px","width":1080,"height":1350,"bleed":0,"safe":54,"copy":{"title":"TIDE"}}
```

Each SVG uses one coordinate unit per mm or pixel. The trim origin is (0,0). The viewBox begins at negative bleed and spans the trim plus twice the bleed. For the print example the root is `<svg xmlns="http://www.w3.org/2000/svg" width="303mm" height="426mm" viewBox="-3 -3 303 426">`. For the screen example use `width="1080" height="1350" viewBox="0 0 1080 1350"`. Extend intended edge colours and images through the bleed. Leave guide lines off the master.

- Use one `<text data-copy="title">TIDE</text>` per approved string. Position it with `x` and `y`. Key names are arbitrary but unique. Checks preserve case, accents, punctuation and order, collapsing whitespace. Keep a space between adjacent `tspan` runs when needed. Use separate keys for repeated words and independently positioned lines. For a print without lettering use `"copy": {}`.
- Optional `focus` names one approved copy key. Choose the most vulnerable line, such as a venue near a busy image. The renderer saves a crop around that same line in each version using the native pixels of its proof. Omit for a wordless print.
- Add `data-safe=""` to logos, QR groups and other protected elements. Marked copy is protected automatically. The checker uses rectangular bounds including font metrics. Inspect warnings about intersecting boxes visually. Check masks, strokes, negative space, actual ink coverage and decorative lettering by eye. A deliberately cropped title can have separate display lettering and a protected readable title.
- Embed permitted images as base64 PNG, JPEG or WebP data URLs. Embed permitted fonts in `@font-face` data URLs or use installed families with known fallbacks. Inspect reported PDF fonts for substitutions. Use static paths and text. Scripts, links, external assets and animations are unsupported. For a legible URL use plain text.
- For print images, estimate usable pixels after cropping divided by the placed dimension in inches. Optionally add `"minPpi": 250` if the printer sets that minimum. The script estimates density from the source pixels and placed bounding rectangle. Check transformed, masked or letterboxed images separately. Small SVG type may be rasterized by filters. Zoom in on the PDF.

## Commands

```bash
A=/absolute/path/to/affiche
P=/absolute/path/to/job
node "$A/scripts/proof.mjs" compare "$P" # a.svg, b.svg, c.svg in that order
node "$A/scripts/proof.mjs" edit "$P"    # master.svg, rival.svg
node "$A/scripts/proof.mjs" proof "$P"   # master.svg
node "$A/scripts/proof.mjs" export "$P"  # master.svg
```

Use `node "$A/scripts/ledger.mjs" "$(dirname "$P")" "$(basename "$P")"` when the parent is a known poster collection. This reads design notes in direct subfolders and reports matching fields without modifying files. Similarities are advisory. A byte-identical rendered trim within the same comparison or edit is a separate error.

## Reading the proofs

- `compare` and `edit` also put the unannotated proofs in shuffled numbered folders under `critique/`. Keep the different distances of one poster together. Start with `01/distance.png` and continue without seeing the sources, labels or scores. Use the `critiqueKey` in that run’s `report.json` to match each number to a source after the [concept review](review.md#concept-review).

- `compare` and `edit` keep separate subfolders in source order. Open `distance-pair.png`, then `comparison.png` and the optional `detail-pair.png`. Read each sheet left to right. A pair of focus crops preserves the relative size of the type. The command never changes the master. An edit does not need the three sketch files.
- Each study includes `distance.png` and `room.png` with long sides up to 180 and 640 pixels, the colour `trim.png`, greyscale `tone.png` and annotated `guides.png`. Pink marks trim and cyan marks the safe area. `detail.png` uses the focus line plus surrounding space. Screen previews and rasterized PDFs can differ in pixel density. Inspect the final export in its intended placement.
- `report.json` records input hashes, measurements, warnings and export metadata. The tool hides each marked text line in turn in Chromium, preserving its layout. It reports changed pixels and the greatest RGB channel change in the text box. Zero can mean opaque cover, invisible ink or another identical label. Very small differences deserve attention. These are diagnostic observations. They cannot certify contrast, a partially obscured word, PDF rendering, separations or paper legibility. Inspect the actual output. The report leaves visual review pending.
- Verify the fresh output after edits. An invalid job exits nonzero and preserves earlier runs.

## Final preflight

- **Screen** exports an opaque Chromium rendering as `poster.png` at the declared pixel size. Supply an explicit background. Inspect in the actual placement, including the thumbnail crop and any overlay. Use separate jobs for additional sizes.
- **Print** exports `poster.pdf` with one page and explicit MediaBox, BleedBox and TrimBox. The tool checks the boxes and font embedding, then rasterizes that file for the final proofs. It leaves out crop marks. Check page dimensions, corners, line weights, type, effective resolution and unexpected white edges.
- **Printer requirements** may include PDF/X, a supplied output profile, process or spot inks, overprint, ink coverage limits, trapping, marks or imposed sheets. The bundled exporter produces a general RGB-oriented PDF. Use an appropriate prepress application and the printer's profile where required. Identify any unverified requirement. Do not promise colour matching from a screen proof.
- **Handoff** includes the selected PDF or PNG, `master.svg` and suitable preview. Keep the approved copy contract for future edits. Send only the requested materials and only redistribute licensed assets.

The [fictional Tide master](../examples/tide/master.svg), [rival](../examples/tide/rival.svg) and [job](../examples/tide/poster.json) support `edit`, `proof` and `export`.
