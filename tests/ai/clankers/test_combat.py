"""The Clankers combat model against the core (the differential, PLAN §1.6), and the block solver and attack chooser."""
from __future__ import annotations

import random
from collections import Counter

from src.ai.clankers import combat as C
from src.ai.clankers.port import PORT, ClankersGame
from src.ai.core.fork import fork_for_seat
from src.ai.core.port import Decision
from src.ai.core.seeds import bot_rng
from src.engine import clankers_core as core
from tests.ai.clankers.seeded import enabled, game
from tests.cards.clankers.core_setup import build, seat

# Named here, not read from the registry, so CLK-5's MIRTH does not join the differential on the merged head.
DIFFERENTIAL_DECKS = ("CLAN_forge", "CLAN_ethos")


def core_combat(state: core.State, attackers, blocks, rng: random.Random) -> tuple[core.State, list[dict]]:
    """Apply an attack (from an attack decision) or blocks (from a block decision) and the confirms to a clone; answer
    a choice a host-attacks trigger asks with a random option. Return the clone and every event from the confirm on."""
    s = core.clone(state)
    events: list[dict] = []

    def do(action_id: str, kind: str) -> None:
        step = core.apply(s, core.Action(action_id, "", kind))
        assert step.ok, (action_id, step.reason)
        events.extend(step.events)

    if s.phase == core.ATTACK:
        for a in attackers:
            if a not in s.attackers:
                do(f"declare_attacker {a}", "declare_attacker")
        do("confirm_attack", "confirm_attack")
        while (p := core.pending(s)) is not None and p.kind == "choice":
            choice = rng.choice(core.legal_actions(s, p.seat))
            do(choice.id, "choose")
        if core.pending(s) is None or core.pending(s).kind != "block":
            return s, events
    for b, a in blocks:
        if s.blocks.get(a) != b:
            do(f"declare_blocker {b} >{a}", "declare_blocker")
    do("confirm_blocks", "confirm_blocks")
    return s, events


def random_blocks(snap: C.Snapshot, defender: str, attackers, rng: random.Random) -> tuple:
    """Random blocks for the open attackers: each takes a random free ready unit of the defender's, or none."""
    blocks = list(snap.blocks)
    used = {b for b, _ in blocks}
    blocked = {a for _, a in blocks}
    free = [u.id for u in snap.units if u.owner == defender and u.ready and u.id not in used]
    for a in attackers:
        if a in blocked or not free or rng.random() < 0.3:
            continue
        b = rng.choice(free)
        free.remove(b)
        blocks.append((b, a))
    return tuple(blocks)


def differential(games: int = 24, seed: int = 0) -> tuple[Counter, list]:
    """Model against core on every attack decision with a ready unit and every block decision with an open attacker
    and a ready blocker of `games` random games of the FORGE and ETHOS pairings (module docstring of `combat`)."""
    counts, faults = Counter(), []
    for i in range(games):
        g = game(seed + i)
        rng = random.Random(10_000 + seed + i)
        while (d := PORT.decision(g)) is not None:
            state = g.state
            if d.kind in ("attack", "block"):
                snap = C.snapshot(state)
                cases = []
                if d.kind == "attack":
                    ready = [u.id for u in snap.units if u.owner == d.seat and u.ready]
                    if ready:
                        counts["attack positions"] += 1
                        for _ in range(5):
                            subset = [o for o in ready if o in snap.attackers or rng.random() < 0.6]
                            cases.append((subset, random_blocks(snap, snap.other(d.seat), subset, rng)))
                else:
                    attackers, blockers = C._open(snap, d.seat)
                    if attackers and blockers:
                        counts["block positions"] += 1
                        cases.append((list(snap.attackers), C.best_blocks(snap, d.seat)))
                        cases += [(list(snap.attackers), random_blocks(snap, d.seat, snap.attackers, rng))
                                  for _ in range(5)]
                for attackers, blocks in cases:
                    after, events = core_combat(state, attackers, blocks, rng)
                    model = C.resolve(snap, attackers, blocks)
                    real = C.core_result(state, after, events)
                    counts["cases"] += 1
                    counts["armor"] += bool(real.armor)
                    counts["shields"] += bool(real.shields)
                    counts["cascade"] += any(state.objects[o].parts for o in real.destroyed
                                             if state.objects[o].host is None)
                    counts["attack trigger"] += snap.phase == core.ATTACK and any(
                        snap.unit(a).attack_power or snap.unit(a).attack_bonus for a in attackers)
                    if model != real:
                        faults.append((seed + i, state.turn, d.kind, attackers, blocks, model, real))
            assert PORT.apply(g, rng.choice(enabled(g, d))).ok
    return counts, faults


def test_the_model_resolves_every_combat_as_the_core_does():
    counts, faults = differential()
    print(f"\ndifferential: {counts['attack positions'] + counts['block positions']} positions "
          f"({counts['attack positions']} attack, {counts['block positions']} block), {counts['cases']} cases; "
          f"with armor {counts['armor']}, shields {counts['shields']}, a cascade {counts['cascade']}, "
          f"an attack trigger's number {counts['attack trigger']}")
    assert not faults, faults[:3]
    assert counts["attack positions"] + counts["block positions"] >= 200
    assert min(counts[k] for k in ("armor", "cascade", "attack trigger")) > 0


def model_and_core(pos, attackers, blocks) -> tuple[C.CombatResult, C.CombatResult]:
    snap = C.snapshot(pos.state)
    after, events = core_combat(pos.state, attackers, blocks, random.Random(0))
    return C.resolve(snap, attackers, blocks), C.core_result(pos.state, after, events)


def test_shields_prevent_first_then_armor_in_object_id_order():
    pos = build(seat(floor=["Apex Hulk"]),
                seat(floor=[{"card": "Bulwark Frame", "counters": {core.COUNTER_SHIELD: 2},
                             "parts": ["Containment Lattice", "Logic Buffer"]}]), turn=5, phase=core.ATTACK)
    model, real = model_and_core(pos, [pos["Apex Hulk"]], [(pos["Bulwark Frame"], pos["Apex Hulk"])])
    assert model == real
    # 7 power: 2 stopped by the shields, then the Lattice stops 2 and the Buffer 3; nothing is marked.
    assert model.shields == ((pos["Bulwark Frame"], 2),)
    assert model.armor == {pos["Containment Lattice"], pos["Logic Buffer"]}
    assert dict(model.damage)[pos["Bulwark Frame"]] == 0 and not model.destroyed


def test_armor_that_exhausts_leaves_its_host_alive_as_the_core_does():
    """The core's row 51 (CLK-6): Workshop Prototype with Thick Hide (2/6) blocks 5 power, takes 3, and is still a
    2/6. At the base it was then a 2/3, destroyed."""
    pos = build(seat(floor=["Heavy Assembly"]),
                seat(floor=[{"card": "Workshop Prototype", "parts": ["Thick Hide"]}]), turn=5, phase=core.ATTACK)
    model, real = model_and_core(pos, [pos["Heavy Assembly"]], [(pos["Workshop Prototype"], pos["Heavy Assembly"])])
    assert model == real and not model.destroyed and dict(model.damage)[pos["Workshop Prototype"]] == 3


def test_every_hit_is_computed_before_any_is_dealt_so_a_dying_blocker_still_hits_back():
    pos = build(seat(floor=[{"card": "Ironclad Foreman", "damage": 2}]), seat(floor=["Bulwark Frame"]), turn=5,
                phase=core.ATTACK)
    model, real = model_and_core(pos, [pos["Ironclad Foreman"]], [(pos["Bulwark Frame"], pos["Ironclad Foreman"])])
    assert model == real and model.destroyed == {pos["Ironclad Foreman"]}  # the Frame's 3 meets 2 marked damage


def test_marked_damage_counts_and_a_cascade_takes_the_parts():
    # 3 marked + 5 of the Hulk's 7 past the Lattice reach the Frame's 6 + 2 (the exhausted Lattice keeps its +2).
    pos = build(seat(floor=["Apex Hulk"]),
                seat(floor=[{"card": "Bulwark Frame", "damage": 3, "parts": ["Logic Lance", "Containment Lattice"]}]),
                turn=5, phase=core.ATTACK)
    model, real = model_and_core(pos, [pos["Apex Hulk"]], [(pos["Bulwark Frame"], pos["Apex Hulk"])])
    assert model == real
    assert model.destroyed == {pos["Bulwark Frame"], pos["Logic Lance"], pos["Containment Lattice"]}


def test_an_attack_triggers_numbers_and_an_unblocked_hit_reach_the_core():
    pos = build(seat(floor=[{"card": "Heavy Assembly", "parts": ["Foundry Bracer", "Anvil Drone"]}]),
                seat(integrity=20), turn=5, phase=core.ATTACK)
    model, real = model_and_core(pos, [pos["Heavy Assembly"]], [])
    # 5 + Bracer 1 + Drone 3 power, then the Bracer's +1 power and the Drone's +1 combat damage when it attacks.
    assert model == real and dict(model.cores)["p2"] == 20 - 11


# ── the block solver and the attack chooser ──────────────────────────────────


def blocking(p1: dict, p2: dict, attackers: list[str]):
    """A position at p2's block decision: p1 attacked with `attackers` (labels) on turn 5."""
    pos = build(p1, p2, turn=5, phase=core.ATTACK)
    g = ClankersGame(pos.state)
    for label in attackers:
        assert PORT.apply(g, next(a for a in PORT.legal(g, PORT.decision(g)) if a.source == pos[label])).ok
    assert PORT.apply(g, next(a for a in PORT.legal(g, PORT.decision(g)) if a.kind == "confirm_attack")).ok
    assert PORT.decision(g) == Decision("p2", "block")
    return pos, g


def blocks_by_label(pos, blocks) -> dict:
    label = {oid: name for name, oid in pos.ids.items()}
    return {label[b]: label[a] for b, a in blocks}


def test_a_free_kill_is_blocked():
    pos, g = blocking(seat(floor=[{"card": "Ironclad Foreman", "damage": 2}]),
                      seat("ETHOS-7", floor=["Bulwark Frame", "Heuristic Sentry"], integrity=18), ["Ironclad Foreman"])
    assert blocks_by_label(pos, C.best_blocks(C.snapshot(g.state), "p2")) == {"Bulwark Frame": "Ironclad Foreman"}


def test_a_loaded_chassis_does_not_chump_out_of_lethal_range():
    pos, g = blocking(seat(floor=["Apex Hulk"]),
                      seat("ETHOS-7", floor=[{"card": "Bulwark Frame", "parts": ["Logic Lance"]}], integrity=18),
                      ["Apex Hulk"])
    snap = C.snapshot(g.state)
    assert C.rank_blocks(snap, "p2")[0].blocks == ()
    chump = ((pos["Bulwark Frame"], pos["Apex Hulk"]),)
    score = C.block_score(snap, "p2", C.resolve(snap, snap.attackers, chump), chump)
    assert score.chump == 6 and score.survives  # the Frame (4) and its Lance (2) would go, and 7 does not kill


def test_at_lethal_the_cheapest_chump_is_chosen():
    pos, g = blocking(seat(floor=["Apex Hulk"]),
                      seat("ETHOS-7", floor=[{"card": "Bulwark Frame", "parts": ["Logic Lance"]}, "Decoder Spike"],
                           integrity=6), ["Apex Hulk"])
    best = C.rank_blocks(C.snapshot(g.state), "p2")[0]
    assert blocks_by_label(pos, best.blocks) == {"Decoder Spike": "Apex Hulk"}
    assert best.score.survives and best.score.chump == 1


def test_an_attack_triggers_numbers_are_counted_foundry_bracer_makes_lethal():
    """Heavy Assembly with Foundry Bracer is 6 power on the board and 7 once it attacks: lethal into 7."""
    pos = build(seat(floor=[{"card": "Heavy Assembly", "parts": ["Foundry Bracer"]}]),
                seat("ETHOS-7", integrity=7), turn=5, phase=core.ATTACK)
    snap = C.snapshot(pos.state)
    assert snap.unit(pos["Heavy Assembly"]).power == 6 and snap.unit(pos["Heavy Assembly"]).attack_power == 1
    best = C.best_attack(snap, "p1")
    assert best.wins and best.attackers == (pos["Heavy Assembly"],)


def test_armor_takes_nothing_from_its_host_thick_hides_host_blocks_a_5():
    """The core's row 51 (CLK-6): Workshop Prototype with Thick Hide is 2/6, and its armor exhausting takes nothing
    (`loss` 0). Blocking a 5 marks 3 and keeps 5 off the Core, so the solver's fourth rule blocks. At the base the
    armor took 3 integrity, the block was a chump, and the solver did not block."""
    pos, g = blocking(seat(floor=["Heavy Assembly"]),
                      seat("ETHOS-7", floor=[{"card": "Workshop Prototype", "parts": ["Thick Hide"]}], integrity=20),
                      ["Heavy Assembly"])
    snap = C.snapshot(g.state)
    prototype = snap.unit(pos["Workshop Prototype"])
    assert prototype.integrity == 6 and prototype.armor == (C.Armor(pos["Thick Hide"], 2, 0),)
    block = ((pos["Workshop Prototype"], pos["Heavy Assembly"]),)
    assert C.rank_blocks(snap, "p2")[0].blocks == block
    score = C.block_score(snap, "p2", C.resolve(snap, snap.attackers, block), block)
    assert (score.chump, score.gain, score.cost) == (0, 0, 3)


def test_the_block_solver_steps_through_its_declaration_and_confirms():
    pos, g = blocking(seat(floor=[{"card": "Ironclad Foreman", "damage": 2}, "Apex Hulk"]),
                      seat("ETHOS-7", floor=["Bulwark Frame", "Heuristic Sentry"], integrity=7),
                      ["Ironclad Foreman", "Apex Hulk"])
    steps = []
    while True:
        d = PORT.decision(g)
        a = C.block_solver(g, d, PORT)
        steps.append(a.label)
        assert PORT.apply(g, a).ok
        if a.kind == "confirm_blocks":
            break
    # 11 incoming at 7: the Frame kills the damaged Foreman, the Sentry chumps the Hulk.
    assert steps == ["Block Ironclad Foreman with Bulwark Frame", "Block Apex Hulk with Heuristic Sentry",
                     "Confirm the blocks"]


def test_the_clone_confirmation_never_changed_the_models_pick_on_the_differentials_block_positions():
    before = C.CONFIRMATIONS.copy()
    positions = 0
    for i in range(24):
        g = game(i)
        rng = random.Random(10_000 + i)
        while (d := PORT.decision(g)) is not None:
            if d.kind == "block":
                snap = C.snapshot(g.state)
                attackers, blockers = C._open(snap, d.seat)
                if attackers and blockers:
                    ranked = C.rank_blocks(snap, d.seat, top=C.CONFIRM)
                    assert C.confirm_blocks(g.state, snap, d.seat, ranked) is ranked[0]
                    positions += 1
            assert PORT.apply(g, rng.choice(enabled(g, d))).ok
    done = C.CONFIRMATIONS - before
    print(f"\nclone confirmation: {done['decisions']} block positions confirmed, the pick changed {done['changed']}")
    assert positions > 100 and done["decisions"] == positions and done["changed"] == 0


def test_same_view_same_choice_after_a_redeal_with_another_seed():
    """CORE-3's test (e): 50 attack and 50 block decisions; a world redealt with another seed gives the same view
    and the same solver action."""
    seen = Counter()
    i = 0
    while min(seen["attack"], seen["block"]) < 50:
        g = game(100 + i)
        rng = random.Random(100 + i)
        i += 1
        while (d := PORT.decision(g)) is not None:
            if d.kind in ("attack", "block") and seen[d.kind] < 50:
                solver = C.attack_solver if d.kind == "attack" else C.block_solver
                one = fork_for_seat(g, d.seat, PORT, bot_rng(1))
                two = fork_for_seat(g, d.seat, PORT, bot_rng(2))
                assert PORT.view(one, d.seat) == PORT.view(two, d.seat) == PORT.view(g, d.seat)
                assert solver(one, d, PORT).id == solver(two, d, PORT).id == solver(g, d, PORT).id
                seen[d.kind] += 1
            assert PORT.apply(g, rng.choice(enabled(g, d))).ok
    assert seen == {"attack": 50, "block": 50}


def test_the_solvers_draw_no_random_number(monkeypatch):
    def refuse(*args, **kwargs):
        raise AssertionError("a solver drew a random number")

    g = game(7)
    rng = random.Random(7)
    asked = Counter()
    while (d := PORT.decision(g)) is not None and sum(asked.values()) < 40:
        if d.kind in ("attack", "block"):
            with monkeypatch.context() as m:
                for name in ("random", "randint", "randrange", "choice", "shuffle", "sample", "getrandbits"):
                    m.setattr(random.Random, name, refuse)
                    m.setattr(random, name, refuse)
                (C.attack_solver if d.kind == "attack" else C.block_solver)(g, d, PORT)
            asked[d.kind] += 1
        assert PORT.apply(g, rng.choice(enabled(g, d))).ok
    assert asked["attack"] > 0 and asked["block"] > 0


def test_the_attack_solver_declares_only_an_enabled_attacker():
    """CLK-6: the plan's model does not know "can't attack", so it names Heavy Assembly with Heavy Watchpost, whose
    declaration the core offers disabled. The solver passes it and declares the Prototype, then confirms; at the base
    it returned the disabled declaration, which the port refuses."""
    pos = build(seat(floor=[{"card": "Heavy Assembly", "parts": ["Heavy Watchpost"]}, "Workshop Prototype"]),
                seat(integrity=9), turn=5, phase=core.ATTACK)
    g = ClankersGame(pos.state)
    heavy, proto = pos["Heavy Assembly"], pos["Workshop Prototype"]
    d = PORT.decision(g)
    assert C.best_attack(C.snapshot(g.state), "p1").attackers == (heavy, proto)  # 7 + 2 is lethal, by the model
    assert next(a for a in PORT.legal(g, d) if a.source == heavy).disabled_reason == "Can't attack: Heavy Watchpost"
    steps = []
    while PORT.decision(g) is not None and PORT.decision(g).kind == "attack":
        a = C.attack_solver(g, PORT.decision(g), PORT)
        steps.append((a.kind, a.source))
        assert PORT.apply(g, a).ok, a
    assert steps == [("declare_attacker", proto), ("confirm_attack", None)]
