"""Run from any directory with PyMuPDF and Pillow installed."""
import json
from collections import Counter
from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
from build_legacy_explanations import teaching_note

DATA = ROOT / "legacy-practice"

def read(filename):
    return json.loads((DATA / filename).read_text())

class TeachingNotes(unittest.TestCase):
    def test_all_generated_rows_have_the_right_note(self):
        notes, mapping = read("teaching-notes.json"), read("player-map.json")
        counts = Counter()
        for unit, chunks in read("explanations/index.json").items():
            for _, name in chunks:
                for i, row in read("explanations/" + name).items():
                    note = teaching_note(notes, f"{unit}:{i}", row["ref"])
                    for field in ("lesson", "optionsReview", "markingReview", "sourceNote"):
                        self.assertEqual(row.get(field), note.get(field))
                    self.assertEqual(row.get("why") or row.get("guide"), note.get("why") or note["lead"])
                    kind = mapping[unit][int(i)][2]
                    counts[kind] += 1
                    if kind == "mc":
                        self.assertTrue(all(t.strip() for t in row["optionsReview"]))
                        self.assertTrue(row["optionsReview"])
                    else:
                        self.assertTrue(row.get("work") or row.get("markingReview"))
        self.assertEqual(counts, {"mc": 599, "written": 305})
        self.assertEqual(len(notes), sum(counts.values()))

    def test_missing_misplaced_and_blank_notes_fail(self):
        for notes in ({}, {"u:1": {"ref": "another", "why": "x"}}, {"u:1": {"ref": "target", "lead": " "}}):
            with self.assertRaises(ValueError):
                teaching_note(notes, "u:1", "target")

    def test_reported_questions_and_duplicate_reference(self):
        notes = read("teaching-notes.json")
        for uid, ref, clue in (("10 & 11:5","CE/95/II/18","Y < Z < X"),
                               ("10 & 11:10","CE/91/II/8","Z > Y > X"),
                               ("6:4","CE/09/II/18","halogens")):
            note = teaching_note(notes, uid, ref)
            self.assertIn(clue.lower(), str(note["lesson"]).lower())
            self.assertEqual(len(note["optionsReview"]), 3)
        first = teaching_note(notes, "19:1", "CE/91/II/6")
        second = teaching_note(notes, "32:12", "CE/91/II/6")
        self.assertNotEqual(first.get("why") or first["lead"], second.get("why") or second["lead"])
        self.assertIn("separate IDs", first["sourceNote"])
        self.assertIn("separate IDs", second["sourceNote"])

if __name__ == "__main__":
    unittest.main()
