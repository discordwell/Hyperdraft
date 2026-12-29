"""Lays a set-up position down as a match, to film what is rare: a scene of tests/draft/scene.py, on the server whose matches lie in MATCHES (~/hands/matches).

    python scripts/cube/scene.py "hand=['Doom Blade'], theirs=['Adanto Vanguard'], colours='UB'" [--theirs 'Soul Warden'] [--line 'MOVE ID' ...]

The words in the first place are Scene's own: hand, mine, theirs, grave, their_hand, lands, their_lands, life, their_life ... `--theirs`: it is their turn and these attack. Only cards of the cube: Vorstclaw is known to the tests alone.
`--line`: moves play.mjs is to make first. Prints the id: MATCH=<id> FILM=1 node scripts/table/lead/play.mjs draft desk PORT, or /play/<id>."""
import argparse
import json
import os
import sys
import uuid
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from src.ai.draft.port import DraftGame  # noqa: E402
from src.table import store  # noqa: E402
from src.table.game import Setup  # noqa: E402
from src.table.ids import counted  # noqa: E402
from src.table.match import Match  # noqa: E402
from tests.draft.scene import Scene  # noqa: E402


def main() -> None:
    ask = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ask.add_argument("scene")
    ask.add_argument("--then", default="", help="done to the scene `s` before the match begins: s.obj('Adanto Vanguard').ekw = ('indestructible',)")
    ask.add_argument("--theirs", nargs="*")
    ask.add_argument("--line", nargs="*", default=[])
    how = ask.parse_args()
    scene = eval(f"Scene({how.scene})", {"Scene": Scene})  # what whoever films types himself
    exec(how.then, {"s": scene})
    if how.theirs:
        scene.their_turn(*how.theirs)
    match = Match(uuid.uuid4().hex[:16], Setup("draft", ("WB", "BR"), 0, "regular", 7))
    with counted(match.ids):
        match._game, match._seen = DraftGame(scene.g, (0,)), {match.you: []}
        match._add(None, "deal", "The position is laid down")
        match._settle([])
    match._publish()
    hands = Path(os.environ.get("HANDS") or Path.home() / "hands")
    folder = Path(os.environ.get("MATCHES") or hands / "matches")
    folder.mkdir(parents=True, exist_ok=True)
    store.save(match, folder)
    (hands / "lines").mkdir(parents=True, exist_ok=True)
    (hands / "lines" / f"{match.id}.json").write_text(json.dumps(how.line))
    print(match.id)
    for move in match.legal():
        print("  ", move.id, "|", move.label, file=sys.stderr)


if __name__ == "__main__":
    main()
