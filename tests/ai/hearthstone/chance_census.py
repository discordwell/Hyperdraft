"""Which served cards are chance, measured on forks (HS-9 step 3; the rule is ``src/ai/hearthstone/port.py``'s).

An action is chance when what follows it depends on something its seat cannot see. Each measurement takes one
position, deals two worlds of it for the acting seat (``fork_for_seat``: the libraries, the opponent's hand and
the state's RNG dealt again from two seeds), applies the action in each, and calls it chance when, in either
world, it read the state's RNG (a spy counts every call) or emitted a DRAW, or when the seat's view after it
differs between the two worlds.

- ``plays``: each served card and Hero Power, put in the acting seat's hand (the Hero Power as it is) and
  played at up to ``VARIANTS`` of its listed moves (targets, options, places), spread over the list.
- ``board``: each served minion and weapon, on either side of the board (a weapon is played, on the acting
  side only), with the probes: every attack into it or by it, a vanilla attack that kills an enemy minion,
  one that loses a friendly minion and one at the enemy hero, a Wisp played, an Arcane Shot at it and at
  the enemy hero, and a Circle of Healing (which heals the damaged Yeti). A card is in ``board`` when a probe is
  chance with it there and not in the same position without it, unless every such probe is an attack by it or
  into it, or a spell probe (the Arcane Shot or the Circle of Healing): then it is in ``self`` (any play, and an
  attack that names it, are chance: Loot Hoarder's Deathrattle) or, with spell probes only, in ``on_play`` (plays
  and Hero Powers are chance, attacks not). A card the Wisp's summon makes chance is in ``board``: a Deathrattle
  an attack sets off may summon.
- ``frozen``'s rule in the port is the same shape: an attack that names a frozen minion, and any play.
- ``frozen``: each variant in which an attack that kills a frozen vanilla minion is chance.
- ``engines`` (for ``src/ai/hearthstone/features.py``): each served minion that, on either side of the board
  (without a random effect), changes the other minions it stands beside (an aura), or changes what a probe that
  does not name it does, or changes itself on such a probe (Mana Wyrm); with every minion of ``board``. The
  probe minions' own names are left out.

The position (``position``): the deck's seat at its own turn of a seeded deal against its served opponent,
10 mana (and 9 of each Frierenrift shard), its board an Ogre, a Yeti with 1 damage, a Wisp and a Raptor ready to
attack, the enemy's a Yeti with 2 damage, a
River Crocolisk, an Ogre and a Wisp; the variant's modifiers installed.

``python3 -m tests.ai.hearthstone.chance_census`` prints the four sets, to write into the port, and the engines,
to write into the features.
"""
from __future__ import annotations

import copy
import functools
import random
from typing import Any, Iterable

from src.ai.core.fork import fork, fork_for_seat
from src.ai.core.port import Action
from src.ai.hearthstone.port import PORT, opponent, served
from src.ai.hearthstone.registry import deal, partner
from src.engine.types import CardType, ZoneType

SEED = 4
VARIANTS = 6
WORLDS = (101, 202)


class CountingRandom(random.Random):
    """A ``random.Random`` that counts the draws made from it."""

    calls = 0

    def random(self) -> float:
        self.calls += 1
        return super().random()

    def getrandbits(self, k: int) -> int:
        self.calls += 1
        return super().getrandbits(k)


def _put(game: Any, card: Any, owner: str, zone: ZoneType = ZoneType.BATTLEFIELD) -> Any:
    obj = game.create_object(card.name, owner, zone, characteristics=copy.deepcopy(card.characteristics),
                             card_def=card)
    obj.state.summoning_sickness = False
    return obj


@functools.lru_cache(maxsize=None)
def position(label: str) -> tuple[Any, str]:
    """The census position of ``label``'s deck (module docstring) and its acting seat."""
    from src.cards.hearthstone.classic import BLOODFEN_RAPTOR, BOULDERFIST_OGRE, CHILLWIND_YETI, WISP
    from src.cards.hearthstone.basic import RIVER_CROCOLISK

    game = deal(SEED, label, partner(label))
    PORT.start(game)
    seat = list(game.state.players)[0]
    if PORT.decision(game).seat != seat:
        PORT.apply(game, _end(game))
    other = opponent(game, seat)
    for card in (BOULDERFIST_OGRE, CHILLWIND_YETI, WISP, BLOODFEN_RAPTOR):
        _put(game, card, seat)
    next(game.state.objects[o] for o in game.state.zones["battlefield"].objects
         if game.state.objects[o].name == "Chillwind Yeti").state.damage = 1
    yeti = _put(game, CHILLWIND_YETI, other)
    yeti.state.damage = 2
    for card in (RIVER_CROCOLISK, BOULDERFIST_OGRE, WISP):
        _put(game, card, other)
    player = game.state.players[seat]
    player.mana_crystals = player.mana_crystals_available = 10
    player.overloaded_mana = 0
    shards = getattr(player, "variant_resources", None)
    if shards:  # Frierenrift's affinity: enough of each shard for any card
        player.variant_resources = {kind: 9 for kind in shards}
    return game, seat


def _end(game: Any) -> Action:
    d = PORT.decision(game)
    return next(a for a in PORT.legal(game, d) if a.kind == "end_turn")


def enabled(game: Any) -> list[Action]:
    d = PORT.decision(game)
    return [a for a in PORT.legal(game, d) if a.disabled_reason is None]


def measured(game: Any, seat: str, action: Action, worlds: Iterable[int] = WORLDS) -> bool:
    """Whether ``action`` is chance in ``game`` (module docstring)."""
    views = set()
    for seed in worlds:
        world = fork_for_seat(game, seat, PORT, random.Random(seed))
        spy = CountingRandom()
        spy.setstate(world.state._rng.getstate())
        world.state._rng = spy
        result = PORT.apply(world, action)
        assert result.ok, (action.id, action.label, result.reason)
        if spy.calls or "DRAW" in result.events:
            return True
        views.add(PORT.view(world, seat).facts)
    return len(views) > 1


def _spread(actions: list[Action], n: int) -> list[Action]:
    if len(actions) <= n:
        return actions
    return [actions[round(i * (len(actions) - 1) / (n - 1))] for i in range(n)]


def _plays(label: str) -> tuple[set[str], set[str]]:
    """``label``'s chance plays and the cards it could not play in the position."""
    game, seat = position(label)
    chance, unplayed = set(), set()
    power = game.state.objects[game.state.players[seat].hero_power_id]
    if any(measured(game, seat, a) for a in _spread([a for a in enabled(game) if a.kind == "hero_power"], VARIANTS)):
        chance.add(power.name)
    for card in {c.name: c for c in served()[label].cards}.values():
        g = fork(game)
        obj = _put(g, card, seat, ZoneType.HAND)
        moves = [a for a in enabled(g) if a.kind == "play_card" and a.source == obj.id]
        if not moves:
            unplayed.add(card.name)
        elif any(measured(g, seat, a) for a in _spread(moves, VARIANTS)):
            chance.add(card.name)
    return chance, unplayed


def _probes(game: Any, seat: str, watcher: str | None) -> list[Action]:
    """The probe actions of ``game`` (module docstring), the Wisp and the Arcane Shot put in the hand first."""
    from src.cards.hearthstone.classic import WISP
    from src.cards.hearthstone.hunter import ARCANE_SHOT
    from src.cards.hearthstone.priest import CIRCLE_OF_HEALING

    state = game.state
    other = opponent(game, seat)
    wisp = _put(game, WISP, seat, ZoneType.HAND)
    shot = _put(game, ARCANE_SHOT, seat, ZoneType.HAND)
    circle = _put(game, CIRCLE_OF_HEALING, seat, ZoneType.HAND)
    by_name = {}
    for oid in state.zones["battlefield"].objects:
        obj = state.objects[oid]
        by_name.setdefault((obj.controller, obj.name), oid)
    enemy_hero = state.players[other].hero_id
    wanted = {
        ("attack", by_name.get((seat, "Boulderfist Ogre")), by_name.get((other, "Chillwind Yeti"))),
        ("attack", by_name.get((seat, "Wisp")), by_name.get((other, "Boulderfist Ogre"))),
        ("attack", by_name.get((seat, "Chillwind Yeti")), enemy_hero),
        ("play_card", shot.id, enemy_hero),
        ("play_card", circle.id, None),
    }
    probes = []
    for a in enabled(game):
        target = a.targets[0] if a.targets else None
        if (a.kind, a.source, target) in wanted:
            probes.append(a)
        elif watcher is not None and a.kind == "attack" and watcher in (a.source, target):
            probes.append(a)
        elif watcher is not None and a.kind == "play_card" and a.source == shot.id and target == watcher:
            probes.append(a)
    places = [a for a in enabled(game) if a.source == wisp.id]
    return probes + places[-1:]


def _signature(game: Any, action: Action) -> tuple:
    """An action by its kind and the names and sides of its source and target, the same in two positions."""
    def named(oid):
        obj = game.state.objects.get(oid) if oid else None
        return (obj.name, obj.controller) if obj is not None else None
    return action.kind, named(action.source), named(action.targets[0] if action.targets else None)


_PROBE_MINIONS = ("Boulderfist Ogre", "Chillwind Yeti", "Wisp", "Bloodfen Raptor", "River Crocolisk")


def _board_without(view: dict, name: str, controller: int) -> tuple[list, Any]:
    """The view's board with the last entry of ``name`` under ``controller`` taken out, and that entry."""
    board = list(view["board"])
    at = max(i for i, m in enumerate(board) if m["card"] == name and m["controller"] == controller)
    return board[:at] + board[at + 1:], board[at]


def _engine(g: Any, plain: Any, seat: str, side: str, name: str) -> bool:
    """Whether the minion ``name`` that ``g`` holds on ``side`` and ``plain`` lacks changes what the others are,
    or what the probes that do not name it do, or changes itself on such a probe (module docstring)."""
    index = list(g.state.players).index(side)
    others, own = _board_without(PORT.view(g, seat).data, name, index)
    if others != PORT.view(plain, seat).data["board"]:
        return True
    a_g, a_plain = fork(g), fork(plain)
    probes_g = {_signature(a_g, a): a for a in _probes(a_g, seat, None)}
    probes_plain = {_signature(a_plain, a): a for a in _probes(a_plain, seat, None)}
    for key, action in probes_g.items():
        if key not in probes_plain:
            continue
        with_it, without = fork(a_g), fork(a_plain)
        assert PORT.apply(with_it, action).ok and PORT.apply(without, probes_plain[key]).ok
        view = PORT.view(with_it, seat).data
        if not any(m["card"] == name and m["controller"] == index for m in view["board"]):
            continue
        others_after, own_after = _board_without(view, name, index)
        if others_after != PORT.view(without, seat).data["board"] or own_after != own:
            return True
        if {k: v for k, v in view.items() if k != "board"} != {
                k: v for k, v in PORT.view(without, seat).data.items() if k != "board"}:
            return True
    return False


def _spell_probe(game: Any, action: Action) -> bool:
    """Whether ``action`` is one of the spell probes (the Arcane Shot at any target, the Circle of Healing)."""
    source = game.state.objects.get(action.source)
    return action.kind == "play_card" and source is not None and source.name in ("Arcane Shot", "Circle of Healing")


def _board(label: str) -> tuple[set[str], set[str], set[str], set[str]]:
    """``label``'s minions and weapons by how their presence makes a probe chance: any probe that does not name
    them (``board``), only probes that name them, as attacker or target (``self``), only the spell probes
    (``on_play``); and its engines."""
    game, seat = position(label)
    other = opponent(game, seat)
    plain, probed = fork(game), fork(game)
    baseline = {_signature(probed, a) for a in _probes(probed, seat, None) if measured(probed, seat, a)}
    chance, own, on_play, engines = set(), set(), set(), set()
    for card in {c.name: c for c in served()[label].cards}.values():
        types = card.characteristics.types
        sides = (seat, other) if CardType.MINION in types else (seat,) if CardType.WEAPON in types else ()
        for side in sides:
            g = fork(game)
            if CardType.WEAPON in types:
                weapon = _put(g, card, seat, ZoneType.HAND)
                PORT.apply(g, next(a for a in enabled(g) if a.source == weapon.id))
                watcher = g.state.players[seat].hero_id
            else:
                watcher = _put(g, card, side).id
                if card.name not in _PROBE_MINIONS and card.name not in engines and _engine(g, plain, seat, side,
                                                                                            card.name):
                    engines.add(card.name)
            if card.name in chance:
                continue
            for a in _probes(g, seat, watcher):
                if _signature(g, a) in baseline or not measured(g, seat, a):
                    continue
                if _spell_probe(g, a):
                    on_play.add(card.name)
                elif a.kind == "attack" and watcher in (a.source, *a.targets):
                    own.add(card.name)
                else:
                    chance.add(card.name)
                    break
    minions = {c.name for c in served()[label].cards if CardType.MINION in c.characteristics.types}
    own -= chance
    return chance, own, on_play - chance - own, engines | ((chance | own | on_play) & minions)


def _frozen(label: str) -> bool:
    """Whether, in ``label``'s variant, an attack that kills a frozen vanilla minion is chance."""
    game, seat = position(label)
    g = fork(game)
    other = opponent(g, seat)
    state = g.state
    yeti = next(state.objects[o] for o in state.zones["battlefield"].objects
                if state.objects[o].controller == other and state.objects[o].name == "Chillwind Yeti")
    ogre = next(state.objects[o] for o in state.zones["battlefield"].objects
                if state.objects[o].controller == seat and state.objects[o].name == "Boulderfist Ogre")
    hit = next(a for a in enabled(g) if a.kind == "attack" and a.source == ogre.id and a.targets == (yeti.id,))
    if measured(g, seat, hit):
        return False  # not the Freeze: the attack is chance anyway
    yeti.state.frozen = True
    return measured(g, seat, hit)


def measure() -> dict[str, Any]:
    """The three sets, and per deck the cards the position could not play (module docstring)."""
    plays, board, selves, spell, engines, frozen, unplayed = set(), set(), set(), set(), set(), set(), {}
    variants_done = set()
    for label, deck in served().items():
        chance, missed = _plays(label)
        plays |= chance
        if missed:
            unplayed[label] = sorted(missed)
        watched, own, on_play, moving = _board(label)
        board |= watched
        selves |= own
        spell |= on_play
        engines |= moving
        if deck.variant not in variants_done:
            variants_done.add(deck.variant)
            if _frozen(label):
                frozen.add(deck.variant)
    return {"plays": frozenset(plays), "board": frozenset(board), "self": frozenset(selves - board),
            "on_play": frozenset(spell - board - selves),
            "frozen": frozenset(frozen), "engines": frozenset(engines), "unplayed": unplayed}


def _literal(name: str, values: frozenset[str]) -> str:
    body = "".join(f"    {v!r},\n" for v in sorted(values))
    return f"{name}: frozenset[str] = frozenset({{\n{body}}})" if values else f"{name}: frozenset[str] = frozenset()"


if __name__ == "__main__":
    result = measure()
    print(_literal("CHANCE_PLAYS", result["plays"]))
    print(_literal("CHANCE_BOARD", result["board"]))
    print(_literal("CHANCE_SELF", result["self"]))
    print(_literal("CHANCE_ON_PLAY", result["on_play"]))
    print(_literal("CHANCE_FROZEN", result["frozen"]))
    print("# for src/ai/hearthstone/features.py:")
    print(_literal("ENGINES", result["engines"]))
    print("# not playable in the census position:", result["unplayed"])
