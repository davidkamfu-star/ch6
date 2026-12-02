# HKCEE and HKALE worked explanations

After a student checks or reopens an answer, the reader fetches a content-hashed explanation chunk. Each entry must have a teaching note in teaching-notes.json with its stable unit:index ID, matching printed reference and an authored why or lead. The build fails on a missing, empty or mismatched note. Some different entries share a printed reference. Keep their IDs distinct.

The reader shows a structured lesson where available, or a reason or guide. optionsReview discusses distractors. Written answers use the annotated parts and diagrams or markingReview checkpoints for standalone lessons. sourceNote explains specific archive errata and ambiguities. Printed credits are archive credits. Teacher-written checkpoints carry no invented mark allocation.

The grading precedence is the note key override, the starter answer and then the archive key. For CE/04/II/37 the existing override grades B and the archive marks C. Written answers are self-assessed. Student progress is stored by the original entry ID.

To rebuild offline with PyMuPDF and Pillow installed, run:

    python tools/build_legacy_explanations.py
    python tests/legacy-topic-notes.py
    node tests/legacy-explanations.cjs

Commit the complete explanations directory along with changed notes. To run the browser checks, serve the repository root, set PRACTICE_URL to the legacy-practice/ URL, and run tests/legacy-topic-review.cjs, tests/legacy-explanations.cjs and tests/legacy-reader.cjs with Node and Playwright Chromium. CHROMIUM_PATH can select a local executable.
