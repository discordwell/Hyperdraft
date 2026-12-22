import re
from pathlib import Path
def sub(path, pairs):
    p = Path(path); s = p.read_text()
    for a, b in pairs:
        assert s.count(a) == 1, (path, s.count(a), a[:80]); s = s.replace(a, b)
    p.write_text(s)

sub("src/table/match.py", [
('''    def same(self, kept: dict[str, Any]) -> bool:
        """Whether this is the match that was written down as ``kept``, to the last card nobody has seen."""
        mine = json.loads(json.dumps(self.written()[1]))
        return all(mine[k] == kept[k] for k in ("moves", "ids", "mover", "ended", "steps", "position", "digest"))
''', '''    def same(self, kept: dict[str, Any]) -> bool:
        """Whether this is the match that was written down as ``kept``, to the last card nobody has seen."""
        mine = json.loads(json.dumps(self.written()[1]))
        return mark(mine) == kept["mark"] if "mark" in kept else (
            mine["steps"] == kept["steps"] and all(mine[k] == kept[k] for k in PLACE))
'''),
('''def _lying(board: dict[str, Any])''', '''def mark(written: dict[str, Any]) -> str:
    """Where a match stands, in a few letters, for a file that no longer holds its position."""
    return hashlib.sha256(json.dumps([written[k] for k in PLACE], sort_keys=True).encode()).hexdigest()


def _lying(board: dict[str, Any])'''),
])
s = Path("src/table/match.py").read_text()
print(s[:s.index("class Standing")][-2600:])
