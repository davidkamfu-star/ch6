The reader fetches the worked explanation only after a student checks an answer (or reopens a checked question). A multiple-choice result uses the reviewed override, if present, then the starter or archive key. Written answers are self-assessed. Most explanations also link to the original annotated PDF. Standalone lessons explain the concepts without an additional source walkthrough.

The source of a teaching note is the matching row of teaching-notes.json (unit, zero-based index, and printed exam reference). A “why” note supplies a solution; a “lead” introduces the worked steps. For the remaining entries the build selects an approach and transcribes the corresponding annotated working from the checked-in PDF packs. Chemistry notation, tables and diagrams use the same selectable-text renderer as the student questions. Preserve the source markings when correcting an error: record the correction in a note, with a key override if the grade changes. For CE/04/II/37 the explanatory key is B; the original archive marks C.

To regenerate from the repository root with PyMuPDF and Pillow installed:

    python tools/build_legacy_explanations.py
    node tests/legacy-explanations.cjs

Commit the complete explanations directory along with any changed notes. The index uses content-hashed names so a cached file cannot be confused with a different revision. To run the browser journeys, serve the repository root and set PRACTICE_URL to the legacy-practice/ URL; run both legacy-explanations.cjs and legacy-reader.cjs with Playwright Chromium installed.
