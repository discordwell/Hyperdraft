"""Roads that stand at every state, laid into a server's folder: python stand.py PORT [GAME] [DECK]. Prints name and id."""
import json
import os
import time
import sys
from pathlib import Path

sys.path.insert(0, os.getcwd())  # whichever worktree one stands in
from src.table.game import table_game  # noqa: E402
from src.table.road import Road, Walk, lying, worths  # noqa: E402

port, game, deck = (sys.argv[1:] + ["hearthstone", None][len(sys.argv) - 2:])[:3]
rules = table_game(game)
deck = deck or rules.decks()[0].id
folder = Path(f"/tmp/hd-table-{port}/roads")
folder.mkdir(parents=True, exist_ok=True)
BASE = int(time.time()) << 8
(folder.parent / "base").write_text(str(BASE))


def stand(n: int, name: str, wins: int, then: str = "") -> None:
    walk = Walk(Road(id=f"{BASE + n:016x}", seed=11, game=game, deck=deck), rules)
    walk.run.level = "regular"

    def fight(won: bool, foe: int = 0) -> None:
        walk.began(foe, "0" * 16)
        by = max((c for c, _ in walk.deck()), key=lambda c: worths(game).get(c, 0))
        walk.struck(rules.way.face(by)["name"])
        walk.ended(won)
    for k in range(wins):
        fight(True, k % 2)
        if walk.phase == "take" and not (k == wins - 1 and then == "take"):
            stop = walk.run.stops[-1]
            walk.take(walk.best([c for c, _ in walk.deck()], lying(walk._beaten(stop))["cards"]))
    for mark in then.split():
        if mark == "lost":
            fight(False)
    if wins == 0 and not then:
        walk.run.level = None
    (folder / f"{walk.run.id}.json").write_text(json.dumps(walk.run.kept()))
    print(name, walk.run.id, walk.phase, walk.record)


stand(1, "first", 0)
stand(2, "take1", 1, "take")
stand(3, "meet2", 1)
stand(4, "meet4lost", 3, "lost")
stand(5, "take5", 5, "take")
stand(6, "meet6", 5)
stand(7, "won", 6)
stand(8, "over3", 3, "lost lost")
stand(9, "over0", 0, "lost lost")
stand(10, "meet5", 4, "lost")
