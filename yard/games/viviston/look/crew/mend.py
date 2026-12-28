"""Single figures painted again with one change: python3 mend.py writes b-mend.json"""
import json
from pathlib import Path
from PIL import Image
from crew import CREW, H, HAND
im = Image.open(CREW / "sheets/s1.png").convert("RGB"); ground = im.getpixel((4, 4))
g = Image.new("RGB", (860, 1146), ground); g.paste(im.crop((794, 0, 1536, 1024)), (59, 61)); g.save(CREW / "refs/bernadette-first.png")
words = """Draw exactly the figure of the first reference picture again, line for line, in the same place, the same size and the same colours, on the same single flat pale turquoise ground; the picture is upright, three to four. The same laughing face, the same grey-violet barrel of a body with its scars, the same two eyes on the shoulders, the same four tentacles with their three ends each and what each of them does, the same chain with rings and tags, the same huge hook with chipped yellow paint. Only one thing changes: she has no cap and no grey hair any more. In its place she has a lot of thick straw-blonde hair, which falls out in a loose tuft to one side over the forehead, held by a faded brick-red cotton headscarf that is wound round the head and tied with a knot and two short ends on top.

No floor, no shadow, no lettering, no border, no signature. Plain even daylight.

""" + HAND
job = {"prompt": words, "out": str(CREW / "sheets/bernadette.png"), "refs": [str(CREW / "refs/bernadette-first.png"), str(H / "people/later/four-later.png")], "key": False}
print(json.dumps(job)[:200])
import crew
(CREW / "orders/b4.json").write_text(json.dumps([crew.order("s8"), crew.order("s10"), job], indent=1))
