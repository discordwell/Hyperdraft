"""Fills the lists after the second landing."""
from pathlib import Path
c = Path("~/hands/scp.checked"); s = c.read_text()
scp, pile, table = "SCPHASH", "9406c9e7cc", "ce3f1c636d"
import subprocess
git = lambda *a: subprocess.run(["git", "-C", "~/wt/h-scp", *a], capture_output=True, text=True).stdout.strip()
scp = git("log", "--format=%h", "--grep=^SCP: before a break-in the page", "-1")
rows = [(p, scp) for p in "D7 D8 D9 D11 D12 W7 W8 W11 P4 P6 P8 P9 P10 P11 P12".split()] + [("D10", table)]
if s and not s.endswith("\n"): s += "\n"
for p, h in rows:
    if not any(l.startswith(p + " ") for l in s.splitlines()): s += f"{p} | mended in {h}\n"
c.write_text(s)
l = Path("~/hands/SHARED.md"); t = l.read_text().rstrip("\n")
t += f"\n| A look at a move before it is made: a pile that may get a card, and may not, shows the higher number as if it were sure (match.py `agreed`, kit/compare.ts) | SCP D11, D12; all | h-scp | {pile}, in f7ac78eb7a |"
t += f"\n| A card that needs no target can only be played by a button, \"Choose what it goes for\", while something of yours on the table would take it for a use of its own (kit/acting.ts `question`) | SCP D10; whoever gives a move twice in `game.moves` | h-scp | {table}, in f7ac78eb7a |\n"
l.write_text(t)
n = Path("$LEAD/reports/h-scp.notes.md")
n.write_text(n.read_text().rstrip("\n") + f"\n- 00:45 second batch landed f7ac78eb7a: D7-D12, W7, W8, W11, P4, P6, P8-P12. Cause of D11/D12: a preview drew three deals of what is hidden; SCP now lists its deals (`worlds`). Driver, stand, sheet.py as before; server and browser on 8414/9414.\n")
print(scp)
