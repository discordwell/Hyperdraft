# The whole house, small, for the strip beside the map (client/building.tsx `WholeHouse`): forty floors made of the four painted galleries of the map, each `F` px high, the roof left out.
# python3 games/put-it-down/art/tower.py, from yard/. Laid out at a third of its size.
from pathlib import Path
from PIL import Image, ImageEnhance
HERE = Path(__file__).resolve().parent
FLOORS, F, W = 40, 16, 288
rows = Image.open(HERE / "map.floors.webp").convert("RGB")
tall = rows.height // 4
out = Image.new("RGB", (W, FLOORS * F))
for n in range(FLOORS):
    one = rows.crop((0, (n % 4) * tall, rows.width, (n % 4 + 1) * tall))
    # Twice as wide as they were painted, and half gone in the haze: so near together they were confetti.
    one = one.resize((round(2 * one.width * F / tall), F), Image.LANCZOS)
    one = Image.blend(one, Image.new("RGB", one.size, (118, 128, 140)), 0.42)
    row, x = Image.new("RGB", (W, F)), -((n * 53) % one.width)
    while x < W:
        row.paste(one, (x, 0))
        x += one.width
    # A line of light under each, or forty floors are one grey wall from afar.
    row.paste((238, 224, 196), (0, F - 5, W, F))
    out.paste(row, (0, (FLOORS - 1 - n) * F))
out = ImageEnhance.Contrast(out).enhance(1.08)
out.save(HERE / "map.house.webp", quality=88, method=6)
print(out.size, (HERE / "map.house.webp").stat().st_size)
