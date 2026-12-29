"""lay.py STAGE [SEED] [LEVEL]: lays down a draft that stands at STAGE where the server whose matches lie in MATCHES (~/hands/matches) finds it, and prints its id.

STAGE: pick:N (N picks made), build, spoils (first match won), build1 (one won, a card taken), spoils2, build2, lost1, over:W (W of three won),
ends:W (one turn before the person wins the match after W won ones: prints the draft's id, and the match's with it, whose last moves lie in HANDS/lines for play.mjs).
The person's cards are picked by the same drafter as the others'."""
import json
import os
import random
import sys
import time
import uuid
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from src.ai.draft.drafter import EYES, Drafter  # noqa: E402
from src.ai.draft.run import NAMES, Drafting, Run  # noqa: E402
from src.table import store  # noqa: E402
from src.table.game import Setup  # noqa: E402
from src.table.match import Match  # noqa: E402

FOLDER = Path(os.environ.get("MATCHES", Path.home() / "hands/matches")) / "runs"


def ends(d: Drafting) -> str:
    """The next match of `d`, as it stands at the beginning of the turn in which the person wins it."""
    sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "table" / "lead"))
    from near_end import choose
    ask, until = d.next_match(), time.monotonic() + 200
    for seed in range(ask["seed"], ask["seed"] + 40):
        at = seed % 2
        order = (lambda a, b: (a, b)) if at == 0 else (lambda a, b: (b, a))
        setup = Setup("draft", order(*ask["decks"]), at, d.run.level, seed, {"lists": order(ask["yours"], ask["theirs"]), "prizes": order(*ask["prizes"]), "run": d.run.id, "called": order(None, NAMES[ask["foe"] - 1])})
        m = Match(uuid.uuid4().hex[:16], setup)
        bot, dice, begun, turn = m.rules.bot(m.you, setup.decks[at], "hard", seed), random.Random(seed), [], None
        while m.ended is None and time.monotonic() < until:
            if m.bot_to_move:
                m.foe_step()
                continue
            now = m.board()
            if now["active"] == "you" and now["turn"] != turn:
                turn = now["turn"]
                begun.append(len(m.log))
            m.act(choose(m, bot, dice).id)
        if m.ended is None:
            sys.exit("no match ended in time")
        if m.ended.winner == m.you:
            again = Match.replay(uuid.uuid4().hex[:16], setup, m.log[:begun[-1]])
            store.save(again, FOLDER.parent)
            lines = Path(os.environ.get("HANDS", Path.home() / "hands")) / "lines"
            lines.mkdir(parents=True, exist_ok=True)
            (lines / f"{again.id}.json").write_text(json.dumps(m.log[begun[-1]:]))
            return again.id
    sys.exit("won in none of forty")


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
    match = ""
    if stage.startswith("ends:"):
        for _ in range(int(stage[5:])):
            play(True), take()
        match = ends(d)
        d.began(match)
    FOLDER.mkdir(parents=True, exist_ok=True)
    (FOLDER / f"{d.run.id}.json").write_text(json.dumps(d.run.kept()))
    print(d.run.id, match)


main()
