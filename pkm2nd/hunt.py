"""A match whose last Prize card can fall to Phantom Dive's counters: prints seed, foe deck and the moves up to there."""
import json, random, sys, time
from src.ai.pokemon.bot import Bot
from src.table.game import Setup
from src.table.match import Match
from src.ai.pokemon.port import SEATS
from src.ai.core.seeds import bot_rng
out, start, until = [], int(sys.argv[1]), time.time() + float(sys.argv[2])
seed = start
while time.time() < until and len(out) < 4:
    foe = ("Gardevoir", "Chien-Pao", "Charizard", "Dragapult")[(seed // 2) % 4]
    m = Match("m", Setup("pokemon", ("Dragapult", foe), 0, "regular", seed)); bot = Bot(SEATS[0], "regular", random.Random(seed)); mine = []
    while not m.ended and len(m.steps) < 500 and time.time() < until:
        if m.bot_to_move:
            m.foe_step(); continue
        g = m.game; b = m.board(); legal = [a for a in m.legal() if not a.disabled_reason]
        if any(a.kind == "attack" and "Phantom Dive" in a.label for a in legal) and len(b["foe"]["bench"]) > 1:
            act = b["cards"][b["foe"]["active"]]; worth = lambda c: 2 if c["name"].endswith((" ex", " V")) else 1
            need = b["you"]["prizes_left"] - (worth(act) if act["hp_left"] <= 200 and act["name"] != "Mimikyu" else 0)
            hurt = [c for c in (b["cards"][i] for i in b["foe"]["bench"]) if worth(c) >= need and c["hp_left"] < 60]
            if need >= 1 and hurt:
                out.append({"seed": seed, "foe": foe, "moves": mine, "need": need, "hurt": [(c["name"], c["hp_left"]) for c in hurt]}); print(json.dumps(out[-1]), flush=True); break
        mv = bot.decide(g, None, None)
        mine.append(mv.id); m.act(mv.id)
    seed += 2
print("seeds to", seed, file=sys.stderr)
