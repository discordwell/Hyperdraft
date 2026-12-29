"""lay.py STAGE [SEED] [LEVEL]: lays down a draft that stands at STAGE where the server whose matches lie in MATCHES (~/hands/matches) finds it, and prints its id.

STAGE: pick:N (N picks made), build, spoils (first match won), build1 (one won, a card taken), spoils2, build2, lost1, over:W (W of three won).
The person's cards are picked by the same drafter as the others'."""
import json
import os
import sys
import uuid
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from src.ai.draft.drafter import EYES, Drafter  # noqa: E402
from src.ai.draft.run import Drafting, Run  # noqa: E402

FOLDER = Path(os.environ.get("MATCHES", Path.home() / "hands/matches")) / "runs"


def main() -> None:
    stage, seed, level = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 5, sys.argv[3] if len(sys.argv) > 3 else "regular"
    d = Drafting(Run(uuid.uuid4().hex[:16], seed, level))
    me = Drafter(f"{seed} me", eye=EYES["hard"])
    n = int(stage[5:]) if stage.startswith("pick:") else 99
    while d.phase == "pick" and n > 0:
        got = me.choose(list(d.pod.pack), min(d.pod.take, len(d.pod.pack)), d.pod.part, d.pod.number)
        for card in got:
            me.take(card)
        d.pick(got)
        n -= 1

    def play(won: bool) -> None:
        d.began(uuid.uuid4().hex[:16])
        d.ended(won)

    def take() -> None:
        d.take(max(d.beaten(), key=EYES["hard"].at_once))

    if stage == "spoils":
        play(True)
    elif stage == "build1":
        play(True), take()
    elif stage == "spoils2":
        play(True), take(), play(True)
    elif stage == "build2":
        play(True), take(), play(True), take()
    elif stage == "lost1":
        play(False)
    elif stage.startswith("over:"):
        w = int(stage[5:])
        for k in range(3):
            play(k < w)
            if d.phase == "spoils":
                take()
    FOLDER.mkdir(parents=True, exist_ok=True)
    (FOLDER / f"{d.run.id}.json").write_text(json.dumps(d.run.kept()))
    print(d.run.id)


main()
