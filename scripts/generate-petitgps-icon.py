#!/usr/bin/env python3
"""Rasterize the app header's existing Feather navigation mark for launchers."""
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / "artifacts/beeline-navigator"
VENDOR = APP / "node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons"
glyphs = json.loads((VENDOR / "glyphmaps/Feather.json").read_text())
font = ImageFont.truetype(str(VENDOR / "Fonts/Feather.ttf"), 512)
glyph = chr(glyphs["navigation"])
bounds = font.getbbox(glyph)
position = (
    (1024 - (bounds[2] - bounds[0])) / 2 - bounds[0],
    (1024 - (bounds[3] - bounds[1])) / 2 - bounds[1],
)
for filename, background in (
    ("icon.png", "#f7d742"),
    ("adaptive-icon.png", (0, 0, 0, 0)),
):
    image = Image.new("RGBA", (1024, 1024), background)
    ImageDraw.Draw(image).text(position, glyph, font=font, fill="#000000")
    if filename == "icon.png":
        image = image.convert("RGB")
    image.save(APP / "assets/images" / filename)
    print(f"Generated {filename}")
