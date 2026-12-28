"""SCP: what the thieves are told must not change when what they cannot see is dealt anew; and how long a board and a preview take."""
import random, sys, time
sys.path.insert(0, "~/wt/look-road")
from src.ai.core.fork import fork_for_seat
from src.table.game import Setup, table_game
from src.table.games import scp
from src.table.match import Match

rules = table_game("scp")
sites = [d.id for d in rules.decks() if d.side == "guards"]
crews = [d.id for d in rules.decks() if d.side == "thieves"]
worst = {"night": 0.0, "found": 0, "board": 0.0, "preview": 0.0}
wrong = {"night": 0, "cost": 0, "unseen": 0, "boards": 0}
real_night, sizes = scp.night, []


def timed(s):
    t = time.perf_counter(); out = real_night(s); worst["night"] = max(worst["night"], time.perf_counter() - t); return out


scp.night = timed
until, n = time.monotonic() + 200, 0
while time.monotonic() < until:
    site, crew = sites[n % len(sites)], crews[n // len(sites) % len(crews)]
    dice = random.Random(n); n += 1
    thief = 1 - rules.seat_for(site)
    decks = (site, crew) if thief == 1 else (crew, site)
    match = Match("0" * 16, Setup("scp", decks, thief, "regular", n, {}, None))
    for _ in range(60):
        if match.ended or time.monotonic() > until:
            break
        if match.bot_to_move:
            moves = [a for a in match.now.moves if not a.disabled_reason]
            with match._hand_on:
                match._take(dice.choice(moves))
            continue
        me = match.you
        t = time.perf_counter(); here = rules.board(match.game, me); worst["board"] = max(worst["board"], time.perf_counter() - t)
        for k in range(4):
            other = rules.board(fork_for_seat(match.game, me, rules.hand, random.Random(k)), me)
            wrong["boards"] += 1
            if here.get("night") != other.get("night"):
                wrong["night"] += 1
                if wrong["night"] < 4:
                    print("NIGHT differs", decks, here.get("night"), other.get("night"))
            costs = lambda b: [(b["cards"][d].get("cost"), b["cards"][d].get("cost_by")) for c in [b["office"], *b["cells"]] for d in c["doors"]]
            if costs(here) != costs(other):
                wrong["cost"] += 1
                if wrong["cost"] < 4:
                    print("COST differs", decks, costs(here), costs(other))
            wrong["unseen"] += here["unseen"] != other["unseen"]
        moves = [a for a in match.legal() if not a.disabled_reason]
        if dice.random() < 0.3:
            pick = dice.choice(moves)
            t = time.perf_counter(); match.preview(pick.id); took = time.perf_counter() - t
            if took > worst["preview"]:
                worst["preview"] = took
        match.act(dice.choice(moves).id)
print("matches", n, "worst seconds", worst, "wrong", wrong)
