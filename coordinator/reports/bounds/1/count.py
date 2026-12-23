"""count.py TREE   Makes the cores of the four games in TREE count the positions they copy: ``COPIES[0]``."""
import re, sys
from pathlib import Path
WHERE = {"scp": '    def clone(self) -> "Site":\n', "clankers": "def clone(s: State) -> State:\n", "depths": '    def copy(self) -> "Sea":\n',
         "finance": '    def copy(self) -> "Floor":\n'}
for game, line in WHERE.items():
    at = Path(sys.argv[1]) / f"src/engine/{game}_core.py"
    text = at.read_text()
    if "COPIES" in text:
        continue
    assert text.count(line) == 1, game
    pad = "    " * (1 + line.startswith("    "))
    rest = text.split(line)[1]
    doc = re.match(r'\s*""".*?"""\n', rest, re.S)
    head = line + (doc[0] if doc else "")
    text = text.replace(head, head + pad + "COPIES[0] += 1\n")
    text = text.replace("from src.engine import faults\n", "from src.engine import faults\n\nCOPIES: list[int] = [0]\n", 1)
    assert "COPIES: list" in text
    at.write_text(text)
