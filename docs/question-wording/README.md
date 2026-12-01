# HKCEE and HKALE question wording

[The question-by-question CSV](archive-audit.csv) lists all 804 HKCEE entries and 100 HKALE entries. Repeated exam references in different topics are separate entries. Each row identifies the unit, printed question, student PDF, page, response type, any wording correction and any context added to the reader. Links use the stable ID, for example [AL/09/II/4c](https://davidkamfu-star.github.io/ch6/legacy-practice/?question=54%20%26%2055%3A24).

## What was compared

The source check locates printed exam headers in all 36 student PDFs independently of the practice player's cropping map. It checks that each extractable source line occurs in the base transcription and compares character counts. It also checks the text of shared information for all 29 entries that use it. The 36 repository PDFs were compared page by page with the student PDFs in the supplied CE/AL ZIP; their extracted text matched. This checks the supplied topic extracts, not the completeness of every official exam paper.

901 base transcriptions matched. Three had existing editorial differences, recorded in the CSV: **CE/99/II/1** (missing symbols in the original legend; the source does not establish the nitrogen/oxygen mapping), **CE/05/II/38** (“carbonic acid”), and **CE/93/II/2** (“sodium to chlorine”). “Match” describes the underlying transcription *before* a documented display correction. Whitespace, Unicode compatibility forms and equivalent dash glyphs are normalized. This comparison alone cannot establish visual alignment, the meaning of every diagram, or the order of table columns.

## What changed in the reader

- 14 wording edits across 13 entries, with the before/after text under **Wording corrections**. The original PDFs remain available. AL/09/II/4c also has a labelled stoichiometric context note from the annotated pack; this makes the atom-economy question answerable without revealing the calculation.
- 74 previously letter-only choice sets have selectable wording or labelled diagrams on the buttons. Two additional questions whose options are embedded entirely in artwork have new answer labels. Twenty questions show individual source illustrations on all four buttons. Printed equations, underlines, aligned tables and shared diagrams remain above the controls.
- Six entries now accept and grade A–D choices: CE/95/II/39, CE/05/II/27, CE/01/II/5, CE/03/II/9, CE/08/II/39 and AL/08/I/3aiii. Keys were checked against the annotated pack. In CE/06/II/16 the supplied drawings C and D are identical; the reader flags the duplication rather than inventing a different distractor.

## Recheck

With PyMuPDF installed, run `python tools/audit_archive_wording.py` from the checkout. Pass `--original-zip PATH` to additionally compare the supplied student pack. With the repository served locally, set `PRACTICE_URL` to its `legacy-practice/` URL and run `node tests/archive-wording.cjs` with Playwright Chromium installed. It opens every entry at 375 px with touch emulation, checks the prompt, all four answer labels where applicable, image loading, corrections and horizontal overflow. It does not test Safari, physical phones or every illustration by eye.
