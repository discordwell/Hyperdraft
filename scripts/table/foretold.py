"""What the table shows of a fight before it, against what then comes, in matches between bots.

    python scripts/table/foretold.py draft 100 [--bot regular|quick] [--procs 3] [--show 20]
    python scripts/table/foretold.py mtg 100

Each attack is looked at as the attacker saw it when it was laid out, each block as the defender did. A fight in which
somebody casts or uses something after that is left out: the table says how it ends if nobody does. ``lives`` counts
fights whose lives came out other than shown (outside the range, where a range was shown), ``dead`` those in which others
died, ``open`` those shown as a range or with a death that may be, and ``killed`` the ones that ended a match which the
table had not shown to end."""
from __future__ import annotations

import argparse
import random
import sys
from collections import Counter
from multiprocessing import Pool
from pathlib import Path
from typing import Any, Callable, Iterator, Optional

ROOT = Path(__file__).resolve().parents[2]
sys.path[:0] = [str(ROOT), str(ROOT / "scripts" / "cube")]
NOTHING = ("pass", "attack", "block", "choose", "pick", "keep", "mulligan")     # what leaves a fight to itself


class Shown:
    """A fight as ``seat`` was shown it."""

    def __init__(self, view: str, seat: Any, fight: dict[str, Any], stood: Any, names: dict[str, str]):
        self.view, self.seat, self.fight, self.stood, self.names = view, seat, fight, stood, names

    def against(self, you: int, foe: int, dead: set[str], over: bool) -> dict[str, Any]:
        """What was shown wrong, by its kind; {} where all of it came."""
        result, wrong = self.fight["result"], {}
        for who, n in (("you", you), ("foe", foe)):
            if who == "you" and over and foe <= 0:
                continue    # no life is shown for a match that is won
            least, most = result.get("between", {}).get(who, (result[who], result[who]))
            if not least <= n <= most and not (n <= 0 and least <= 0):
                wrong["lives"] = {**wrong.get("lives", {}), who: (f"{least}-{most}" if most > least else least, n)}
        sure, maybe = set(result["dies"]), {i for lane in self.fight["lanes"] for i in lane.get("maybe", ())} | set(result.get("maybe", ()))
        blocked = self.view == "attack that was blocked"    # how they block is not foretold, only the range of the lives
        if (sure - dead or dead - sure - maybe) and not over and not blocked:
            wrong["dead"] = {"shown and lived": sorted(self.names[i] for i in sure - dead), "died unshown": sorted(self.names[i] for i in dead - sure - maybe)}
        if over and result["you"] > 0 and result["foe"] > 0 and not any(least <= 0 for least, _ in result.get("between", {}).values()):
            wrong["killed"] = True
        return wrong

    @property
    def open(self) -> bool:
        return bool(self.fight["result"].get("between") or self.fight["result"].get("maybe") or any(lane.get("maybe") or lane.get("most") for lane in self.fight["lanes"]))


def draft(seed: int, bot: str) -> Iterator[tuple[Shown, Callable[[], tuple]]]:
    from src.ai.core.seeds import bot_rng
    from src.ai.draft import quick, registry
    from src.ai.draft.port import SEATS, DraftGame
    from src.engine import draft_core as D
    from src.table.games import _draft_board as board
    dice = random.Random(seed)
    if bot == "quick":
        from play import drafted, whole
        lists = [whole(names, lands) for names, lands, _ in drafted(seed, 14, 2, 1.0, ("regular",))][:2]
        g, players = D.new_game((lists[0], lists[1]), seed), None
    else:
        g = D.new_game([registry.deck_list(d) for d in dice.choice(registry.pairings())], seed)
        players = [registry.BOTS[bot](seed, "")(s).player for s in SEATS]
    g.log = None

    def shown(view: str, seat: int, placed: list) -> Shown:
        table = DraftGame(D.clone(g), (seat,), placed)
        return Shown(view, seat, board.fight(table, seat, lambda i: i), D.clone(g), {i: g.obj[i].card.name for i in g.bf})

    def came(s: Shown) -> tuple:
        dead = {i for i in s.stood.bf if board.died(s.stood, g, i)}
        return g.life[s.seat], g.life[1 - s.seat], dead, g.over is not None

    waiting: list[Shown] = []
    while g.over is None and g.turn < 60:
        seat, kind = g.ask.seat, g.ask.kind
        move = quick.move(g, dice) if players is None else players[seat].move(g)
        if move[0] not in NOTHING or move[0] == "pick" and isinstance(move[1], tuple) and move[1][0] == "cast":
            waiting = []
        if kind == "attack" and move[1]:
            waiting = [shown("attack", seat, [(i, SEATS[1 - seat]) for i in move[1]])]
        elif kind == "block":
            for s in waiting if move[1] else ():
                s.view = "attack that was blocked"
            waiting.append(shown("block" if move[1] else "no block", seat, list(move[1])))
        D.apply(g, move)
        if waiting and (g.over is not None or g.ask.kind == "main" and g.step == "main2" or g.ask.kind == "mulligan"):
            for s in waiting:
                yield s, came(s)
            waiting = []


def mtg(seed: int, bot: str) -> Iterator[tuple[Shown, tuple]]:
    from src.ai.core.fork import fork
    from src.ai.mtg import hand, port as P, registry
    from src.table.games import _mtg_board as board
    dice = random.Random(seed)
    a, b = dice.choice([(a, b) for a in registry._decks() for b in registry._decks()])
    match = registry.build_match(seed, a, b, registry.BOTS[bot](seed, a), registry.BOTS[bot](seed + 1, b))
    game, bots = match.game, match.bots
    P.PORT.start(game)

    def shown(view: str, seat: str, placed: list) -> Shown:
        table = fork(game)
        hand.sit(table, seat)
        hand.person(table, seat)["placed"] = placed
        objects, there = game.state.objects, game.state.zones["battlefield"].objects
        return Shown(view, seat, board._combat(table, seat, {seat: "you", P._other(game, seat): "foe"}, lambda i: i),
                     {i: objects[i].entered_zone_at for i in there}, {i: objects[i].name for i in there})

    def came(s: Shown) -> tuple:
        objects, there, players = game.state.objects, game.state.zones["battlefield"].objects, game.state.players
        dead = {i for i, at in s.stood.items() if i not in there or objects[i].entered_zone_at != at}
        return players[s.seat].life, players[P._other(game, s.seat)].life, dead, game.is_game_over()

    waiting: list[Shown] = []
    ended: list[tuple] = []
    segment = P._segment_step

    def watched(at: Any) -> bool:
        if at is game and waiting and (P._cursor(game)["seg"] == "after_combat" or game.is_game_over()):
            ended.extend((s, came(s)) for s in waiting)
            waiting.clear()
        return segment(at)

    P._segment_step = watched
    try:
        while (d := P.PORT.decision(game)) is not None and game.state.turn_number < 40:
            a = bots[d.seat].decide(game, d, P.PORT)
            if a.kind not in NOTHING:
                waiting.clear()
            pairs = P._paired(a.id) if d.kind in ("attack", "block") else []
            if d.kind == "attack" and pairs:
                waiting[:] = [shown("attack", d.seat, pairs)]
            elif d.kind == "block":
                for s in waiting if pairs else ():
                    s.view = "attack that was blocked"
                waiting.append(shown("block" if pairs else "no block", d.seat, pairs))
            assert P.PORT.apply(game, a).ok
            yield from ended
            ended.clear()
        for s in waiting:
            yield s, came(s)
    finally:
        P._segment_step = segment


def one(task: tuple[str, int, str]) -> tuple[Counter, list[str]]:
    game, seed, bot = task
    n: Counter = Counter()
    said = []
    for s, (you, foe, dead, over) in {"draft": draft, "mtg": mtg}[game](seed, bot):
        if game == "mtg" and s.view == "attack that was blocked":
            continue        # Magic shows an attack as it ends if nobody blocks, and says so
        n[s.view, "fights"] += 1
        n[s.view, "open"] += s.open
        wrong = s.against(you, foe, dead, over)
        n[s.view, "wrong"] += bool(wrong)
        for what in wrong:
            n[s.view, what] += 1
        if wrong:
            fighting = sorted({s.names.get(i, "?") for lane in s.fight["lanes"] for i in (lane["attacker"], *lane["blockers"])})
            said.append(f"seed {seed}, {s.view}: {wrong}; in it: {', '.join(fighting)}")
    return n, said


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("game", choices=("draft", "mtg"))
    p.add_argument("matches", type=int)
    p.add_argument("--bot", default="regular")
    p.add_argument("--procs", type=int, default=3)
    p.add_argument("--first", type=int, default=1)
    p.add_argument("--show", type=int, default=20)
    a = p.parse_args()
    total: Counter = Counter()
    said: list[str] = []
    with Pool(a.procs) as pool:
        for n, lines in pool.imap_unordered(one, [(a.game, seed, a.bot) for seed in range(a.first, a.first + a.matches)]):
            total.update(n)
            said += lines
    kinds = ("fights", "wrong", "lives", "dead", "killed", "open")
    views = ("attack", "attack that was blocked", "no block", "block")
    print(f"{a.matches} matches of {a.game}, {a.bot}\n{'':26}" + "".join(f"{k:>9}" for k in kinds))
    for view in (*views, None):
        row = [sum(total[v, k] for v in views) if view is None else total[view, k] for k in kinds]
        print(f"{view or 'all':26}" + "".join(f"{n:>9}" for n in row))
    print(*random.Random(1).sample(said, min(len(said), a.show)), sep="\n")


if __name__ == "__main__":
    main()
