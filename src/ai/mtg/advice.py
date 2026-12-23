"""The ways to answer a seat's open question that are worth weighing against each other, for whoever sits there without
our bots' eyes (``TableGame.lines``).

The first is what Hard does. The others are the best of what its search looked at and left (``Bot.tried``), and for an
attack, a block, a choice or an opening hand the few answers next to its own. A way through a main phase goes on to the
end of the turn: the attack, what is cast after it, and the end; it stops where it turns up a card."""
from __future__ import annotations

import random
import time
from dataclasses import replace
from typing import Any, Iterable, Optional, Sequence

from src.ai.core.port import Action
from src.ai.mtg import opening, quick
from src.ai.mtg import port as P
from src.ai.mtg import worth as W
from src.ai.mtg.bot import TIERS, Bot

Way = list[tuple[str, Action]]      # (the kind of decision, the bots' move), one after the other

HARD = TIERS["hard"]
LIGHT = replace(HARD, nodes=12, width=1, depth=3, picks=4, attack=800, wins=(12, 2), worlds=0)   # carries on what another way began
OTHERS = 3          # sets of things to do beside Hard's own
CLOSE = 6.0         # what our search thinks a way may be worth less than the best and still be weighed
OWN_SHARE = 0.4     # of the time, what goes to the search for Hard's own turn
A_STEP = 0.15       # seconds for each decision after that
_PASS = Action("pass", "Pass", "pass")


def ways(game: Any, seat: str, deck: Optional[str], seconds: float, seed: int, most: int) -> list[Way]:
    """At most ``most`` ways, Hard's first."""
    d = P.PORT.decision(game)
    if d is None or d.seat != seat:
        return []
    until = time.monotonic() + seconds
    bot = _bot(seat, deck, seed, seconds * OWN_SHARE)
    bot.tried = []
    world = bot._world(game)
    d = P.PORT.decision(world)
    if d is None or d.seat != seat:
        return []
    first = bot.decide(world, d, P.PORT)
    tried, bot.tried = bot.tried, None
    if d.kind == "main":
        idle = bot._value(world, W.Eye.of(world, seat))
        bot.tier = replace(HARD, seconds=A_STEP, worlds=0)
        own = _carried_on(world, seat, bot, [], [first])
        fights, held = _other_fights(game, seat, bot, own, until), _held_back(game, seat, bot, until)
        return _apart([own, *fights, *_other_turns(tried, idle, seat, deck, seed, until), held])[:most]
    if d.kind == "attack":
        others = _attacks(world, seat, first)
    elif d.kind == "block":
        others = _blocks(world, seat, first)
    elif d.kind == "mulligan":
        others = [a for a in P.PORT.legal(world, d) if a.id != first.id]
    elif d.kind == "respond":
        others = [node.way[0] for node in sorted(tried, key=lambda n: -n.value)] + [_PASS]
    elif opening.in_bottom(world, d):
        others = []
    else:
        others = bot._selections(world, world.state.pending_choice, W.Eye.of(world, seat), most)
    return _apart([[(d.kind, a)] for a in [first, *others]])[:most]


def _bot(seat: str, deck: Optional[str], seed: int, seconds: float, tier: Any = HARD) -> Bot:
    bot = Bot(seat, "hard", random.Random(seed), deck)
    bot.tier, bot.clock = replace(tier, seconds=seconds), time.monotonic
    return bot


def _apart(found: Iterable[Way]) -> list[Way]:
    """Each way once, whatever order it does its things in."""
    met: dict[frozenset, Way] = {}
    for way in found:
        if way:
            met.setdefault(frozenset(a.id for _, a in way), way)
    return list(met.values())


def _other_fights(game: Any, seat: str, bot: Bot, own: Way, until: float) -> list[Way]:
    """``own`` with nobody sent to attack, and with everybody."""
    if (at := next((i for i, (kind, _) in enumerate(own) if kind == "attack"), None)) is None:
        return []
    told = [a for _, a in own[:at]]
    return [_carried_on(bot._world(game), seat, bot, [], told, everybody=everybody, until=until) for everybody in (False, True)]


def _their_answers(world: Any, seat: str) -> None:
    while (d := P.PORT.decision(world)) is not None and d.seat != seat and d.kind in ("respond", "block"):
        P.PORT.apply(world, quick.defends(world, d))


def _other_turns(tried: list, idle: float, seat: str, deck: Optional[str], seed: int, until: float) -> list[Way]:
    """The best other sets of things to do that the search looked at, each carried on to the end of the turn: none that it
    thinks worse than to do nothing (``idle``)."""
    out: list[Way] = []
    order = sorted(tried, key=lambda n: -n.value)
    for node in order:
        if len(out) > OTHERS or time.monotonic() > until or node.value < max(idle, order[0].value - CLOSE):
            break
        made = [("choice" if a.kind == "choose" else "main", a) for a in node.way]
        out.append(made if node.blind else _carried_on(node.world, seat, _bot(seat, deck, seed, A_STEP, LIGHT), made, until=until))
    return out


def _held_back(game: Any, seat: str, bot: Bot, until: float) -> Way:
    """Nothing but the attack."""
    return _carried_on(bot._world(game), seat, bot, [], [_PASS], ends=True, until=until)


def _carried_on(world: Any, seat: str, bot: Bot, made: Way, told: Sequence[Action] = (), ends: bool = False,
                everybody: Optional[bool] = None, until: Optional[float] = None) -> Way:
    """``made``, then what ``bot`` does from here to the end of the turn, first what it is ``told``; up to the first card
    turned up. ``ends``: it casts nothing more. ``everybody``: whether all attack or nobody, if not as it likes. The other
    side blocks as the quick player does. ``world`` is used up. Nothing when it is not done by ``until``: among many creatures
    one attack takes seconds."""
    turn, made, told = world.state.turn_number, list(made), list(told)
    for _ in range(60):
        if until is not None and time.monotonic() > until:
            return []
        _their_answers(world, seat)
        d = P.PORT.decision(world)
        if d is None or d.seat != seat or world.state.turn_number != turn:
            break
        if d.kind == "respond":     # in a rush it is asked at every step: a person is not
            P.PORT.apply(world, _PASS)
            continue
        if told:
            a = told.pop(0)
        elif d.kind == "attack" and everybody is not None:
            a = _attacks(world, seat, None)[0 if everybody else 1]
        else:
            a = _PASS if ends and d.kind == "main" else bot.decide(world, d, P.PORT)
        held = set(world.state.zones[f"hand_{seat}"].objects)
        picked = set(map(P.option_id, P.selection(a.id))) if a.kind == "choose" else set()
        made.append((d.kind, a))
        if not P.PORT.apply(world, a).ok:
            break
        P.let_it_happen(world)
        if a.kind != "pass" and set(world.state.zones[f"hand_{seat}"].objects) - held - picked and world.state.turn_number == turn:
            break
        if _shown(world, seat):
            break
    return made


def _shown(world: Any, seat: str) -> bool:
    """Whether the seat is asked about cards on top of a library, which this world only guesses."""
    choice = world.state.pending_choice
    if choice is None or choice.player != seat or choice.choice_type == "library_search":
        return False
    objects = world.state.objects
    return any(i in objects and objects[i].zone.name == "LIBRARY" for i in map(P.option_id, choice.options or []) if isinstance(i, str))


def _attacks(world: Any, seat: str, first: Optional[Action]) -> list[Action]:
    """Everybody, nobody, and the bot's attack less one."""
    foe = P._other(world, seat)
    able = [(a, foe) for a in world.combat_manager._get_legal_attackers(seat)]
    pairs = list(zip(first.attackers, first.targets)) if first is not None else []
    others = [able, []] + [[p for p in pairs if p != left] for left in pairs[:4] if len(pairs) > 1]
    return [Action("attack:" + ",".join(f"{a}>{t}" for a, t in way), "", "attack", attackers=tuple(a for a, _ in way),
                   targets=tuple(t for _, t in way)) for way in others]


def _blocks(world: Any, seat: str, first: Action) -> list[Action]:
    """None, the bot's less one, and each creature alone before each attacker it can stop, the hardest hitters first."""
    pairs = list(first.blocks)
    others = [[]] + [[p for p in pairs if p != left] for left in pairs[:3] if len(pairs) > 1]
    power = {a.attacker_id: P.get_power(world.state.objects[a.attacker_id], world.state) for a in world.combat_manager.combat_state.attackers}
    alone = sorted(P._block_pairs(world, seat), key=lambda p: -power.get(p[1], 0))
    others += [[*pairs, p] for p in alone if p[0] not in dict(pairs)][:3]
    return [Action("block:" + ",".join(f"{b}>{a}" for b, a in way), "", "block", blocks=tuple(map(tuple, way))) for way in others
            if not world.combat_manager.check_blocks(seat, [P.BlockDeclaration(b, a) for b, a in way])[1]]
