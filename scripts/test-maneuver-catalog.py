#!/usr/bin/env python3
"""Check coverage, source glyphs and fail-closed classification without Android."""
import importlib.util
import json
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("sync_catalog", ROOT / "scripts/sync-maneuver-catalog.py")
sync = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sync)
APP = ROOT / "artifacts/beeline-navigator"


class CatalogTests(unittest.TestCase):
    def test_every_official_type_is_classified_once(self):
        reference = json.loads((ROOT / "docs/navigation/google-maneuvers-reference.json").read_text())
        names = [item["name"] for item in reference["maneuvers"]]
        self.assertEqual(len(names), 66)
        self.assertEqual(len(set(names)), 66)
        catalog = json.loads((APP / "lib/maneuver-catalog.json").read_text())["maneuvers"]
        for name in names:
            target, note = sync.official_target(name)
            self.assertTrue(note)
            self.assertTrue(target is None or target in catalog, name)

    def test_new_official_types_cannot_silently_become_straight(self):
        with self.assertRaises(ValueError):
            sync.official_target("NEW_OFFICIAL_MANEUVER")
        for name in ("UNKNOWN", "TURN_SHARP_LEFT", "TURN_U_TURN_CLOCKWISE",
                     "ROUNDABOUT_RIGHT_COUNTERCLOCKWISE", "FERRY_BOAT"):
            self.assertIsNone(sync.official_target(name)[0])

    def test_every_glyph_is_in_the_user_supplied_font(self):
        source = json.loads((APP / "firmware/font-source/selection.json").read_text())
        names = {item["properties"]["name"] for item in source["icons"]}
        catalog = json.loads((APP / "lib/maneuver-catalog.json").read_text())["maneuvers"]
        self.assertEqual(len(catalog), 20)
        for item in catalog.values():
            self.assertTrue(item["glyph"] is None or item["glyph"] in names)
        self.assertIsNone(catalog["merge"]["glyph"])

    def test_samples_contain_no_route_text_and_only_confirmed_types(self):
        data = json.loads((ROOT / "docs/navigation/maps-arrow-samples.json").read_text())
        self.assertEqual(len(data["samples"]), 11)
        self.assertEqual(len({item["maneuver"] for item in data["samples"]}), 10)
        for item in data["samples"]:
            self.assertEqual(set(item), {"maneuver", "mask"})
            self.assertEqual(len(item["mask"]), 144)
            int(item["mask"], 16)

    def test_generated_docs_and_native_catalog_are_current(self):
        for path, content in sync.outputs().items():
            self.assertEqual(path.read_text(), content, str(path))


if __name__ == "__main__":
    unittest.main(verbosity=2)
