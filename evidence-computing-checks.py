"""December 2026 portfolio checks for the unchanged Part A1 script.
Run with Python 3 alongside evidence-computing-drsmith_python.py.
These checks describe behaviour, including known limitations.
"""
import runpy
import unittest
from pathlib import Path

source = Path(__file__).with_name("evidence-computing-drsmith_python.py")
process = runpy.run_path(str(source))["process_names"]


class NameChecks(unittest.TestCase):
    def test_first_spelling(self):
        self.assertEqual(process(["Dr.Smith", "DR Smith", " Dr.  Smith "]), ["Dr.Smith"])

    def test_sort_by_key(self):
        self.assertEqual(process(["zoe", "Ada", "ZOe"]), ["Ada", "zoe"])

    def test_tabs_and_nonbreaking_spaces(self):
        self.assertEqual(process(["Ada Lee", "Ada\tLee", "Ada\u00a0Lee"]), ["Ada Lee"])

    def test_casefold(self):
        self.assertEqual(process(["Weiß", "WEISS"]), ["Weiß"])

    def test_accent_encodings_remain_distinct(self):
        self.assertEqual(process(["José", "Jose\u0301"]), ["Jose\u0301", "José"])

    def test_blank_retains_first_original(self):
        self.assertEqual(process(["  ", ""]), ["  "])

    def test_non_string(self):
        with self.assertRaises(TypeError):
            process([None])

    def test_dot_before_accented_letter(self):
        self.assertEqual(len(process(["Dr.Éva", "Dr. Éva"])), 2)


if __name__ == "__main__":
    unittest.main(verbosity=2)
