"""back.py MATCH N: a match on my server as it was after its first N moves, as a match of its own. Prints the id."""
import json
import sys
import uuid
from pathlib import Path

sys.path.insert(0, "~/wt/h-pokemon")
from src.table import store  # noqa: E402
from src.table.match import Match  # noqa: E402

from src.ai.pokemon import port  # noqa: E402,F401
import src.table.games.pokemon as seat  # noqa: E402

if len(sys.argv) > 3:  # a match begun when the only Basic was laid down by itself
    kind = next(v for v in vars(seat).values() if isinstance(v, type) and "only" in vars(v))
    new = kind.only

    def old(g):
        a = g.asked
        if a is not None and a.kind == "opening":
            answers = seat.C.moves(g)
            return answers[0] if len(answers) == 1 else None
        return new(g)
    kind.only = staticmethod(old)

folder = Path("/tmp/hd-table-8420")
record = json.loads((folder / f"{sys.argv[1]}.json").read_text())
match = Match.replay(uuid.uuid4().hex[:16], store.setup_of(sys.argv[1], folder), record["log"][:int(sys.argv[2])])
store.save(match, folder)
print(match.id)
