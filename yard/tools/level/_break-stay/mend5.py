import pathlib, sys
p = pathlib.Path(__file__).resolve().parents[4] / "docs/yard/four-dollars/staying.md"
t = p.read_text()
for a, b in (
  ("on 12 boards other than those and up to three turns past the first one that could close:",
   "on 14 strong boards with up to three first hands each, and up to three turns past the first one that could close:"),
  ("a turn more had 2 to 8 more max health on six of the ten that could be closed. Mostly it cost 12 to 32 health. On one it cost 6 for 8 (Regular, 27 of 78 on turn 3, 21 of 86 on turn 4).",
   "a turn or two more had 2 to 8 more max health in five of the ten fights that could be closed. In four of them it cost 12 to 32 health. In one it cost 6 for 8 (Regular, 27 of 78 on turn 3, 21 of 86 on turn 4)."),
):
    if t.count(a) != 1: sys.exit(a)
    t = t.replace(a, b)
p.write_text(t)
