"""Hearthstone's ``GamePort`` (PLAN §1.3): the one way a bot sees or changes a Hearthstone game.

A seat acts only on its own turn, so every decision is the active seat's ``main``. ``legal`` lists
``legal_hearthstone_actions`` as ``Action``s, plus a disabled action for each hand card, attacker and
Hero Power that has no listed move, with the rule's reason. ``apply`` plays a listed action
synchronously through the one rule (``hearthstone_play``): End turn runs the turn manager's
``finish_turn`` and, unless the game is over, ``begin_turn`` for the next seat, so a fork plays on,
turn after turn, without the async turn manager.

The ``Action`` of a listed move:

    id          the list's stable id (``debug_id``): ``play:<card>[:<target>][:c<choice>][:s<slot>]``,
                ``hero_power[:<target>]``, ``attack:<attacker>:<target>``, ``attune:<card>``, ``end_turn``
    kind        ``play_card``, ``hero_power``, ``attack``, ``attune_card`` or ``end_turn``
    source      the card, the attacker or the Hero Power
    targets     the target, when the move names one
    modes       ``(choice,)`` for a Choose One option
    placement   ``str(slot)`` for a minion's place
    chance      ``is_chance`` (below)

A disabled action: ``play:<card>``, ``attack:<attacker>`` or ``hero_power`` with ``disabled_reason``,
the reason ``play_refusal`` (option 0 for a Choose One card), the first ``attack_refusal`` over the
enemy hero and then the enemy minions, or ``hero_power_refusal`` gives, as the server's
``client_fields`` computes them (``src/server/modes/hs.py``, HS-8). The planner ignores them.

The chance rule (PLAN §1.4 step 5). An action is chance when what follows it depends on something the
seat cannot see:

- End turn, always: the next turn starts with a draw.
- A play or Hero Power whose card is in ``CHANCE_PLAYS``: its resolution draws or reads the state's RNG.
- Any play or Hero Power while a card of ``CHANCE_ON_PLAY`` or ``CHANCE_SELF`` is on the battlefield, or, in a
  variant of ``CHANCE_FROZEN``, a frozen minion: a spell, a heal or a Battlecry may set off its trigger
  (Northshire Cleric, Volatilerift Mage, Loot Hoarder's Deathrattle, Riftclash's Frozen Tribute, which draws
  when a frozen minion dies).
- An attack whose attacker or target is a ``CHANCE_SELF`` card or, in a ``CHANCE_FROZEN`` variant, frozen.
- Any play, Hero Power or attack while the opponent has a Secret in play (it may fire) or a ``CHANCE_BOARD``
  card is on the battlefield (its trigger reads the RNG on any death or summon: Knife Juggler, Sylvanas).

The five sets are measured, not listed by hand: ``tests/ai/hearthstone/chance_census.py`` plays every
served card and Hero Power on reseeded forks, puts every served minion and weapon on the board under fixed
probes, and writes them; ``test_chance.py`` fails when a served card's measured chance differs from them.
"""
from __future__ import annotations

import functools
import random
from dataclasses import dataclass
from typing import Any, Callable, Iterable, Optional

from src.ai.core.fork import redeal_pools
from src.ai.core.planner import PortError
from src.ai.core.port import Action, Decision, Outcome, Result, View
from src.engine.hearthstone_legal_actions import legal_hearthstone_actions
from src.engine.hearthstone_play import attack, hero_power_refusal, play_card, play_refusal, use_hero_power
from src.engine.hearthstone_targets import spec_of
from src.engine.queries import get_power, get_toughness, has_ability
from src.engine.types import CardType, EventType, ZoneType

# Written by ``python3 -m tests.ai.hearthstone.chance_census`` (the measurement is the source).
CHANCE_PLAYS: frozenset[str] = frozenset({
    'Absolute Zero',
    'Analyze Formula',
    'Ancient of Lore',
    'Animal Companion',
    'Apprentice Caster',
    'Arcane Intellect',
    'Arcane Missiles',
    'Aureole Wayfinder',
    'Avenging Wrath',
    'Azure Drake',
    'Blood Sigil',
    'Brawl',
    'Chain Lightning',
    'Crystal Archive',
    'Doomguard',
    'Fan of Knives',
    'Forked Lightning',
    'Frost Spike',
    'Glacial Insight',
    'Glacial Tomb',
    'Gold Curse',
    'Golden Rain',
    'Grimoire Archive',
    "Heiter's Benediction",
    'Heiter, Priest of the Goddess',
    'Inferno Wave',
    'Kraft, Roadside Monk',
    'Lay on Hands',
    'Life Tap',
    'Lightning Storm',
    'Mass Dispel',
    'Mortal Coil',
    'Multi-Shot',
    'Nourish',
    'Power Word: Shield',
    'Pyroclasm',
    'Rift Bolt',
    'Rift Firehound',
    'Rift Sight',
    'Rift Walker',
    'Searing Rift',
    'Shield Block',
    'Singe',
    'Slam',
    'Soulfire',
    'Spell Echo',
    'Sprint',
    'Starfire',
    'Stark, Breakthrough',
    'Starving Buzzard',
    'Stormrift Apex Dragon',
    'Succubus',
    'Thoughtsteal',
    'Totemic Call',
    'Tracking',
    'Void Barrier',
    'Void Drain',
    'Void Seer',
    'Voidfrost Dragon',
    'Whiteout Protocol',
    'Wrath',
})
CHANCE_BOARD: frozenset[str] = frozenset({
    'Knife Juggler',
})
CHANCE_SELF: frozenset[str] = frozenset({
    'Abyssal Lurker',
    'Frost Wisp',
    'Loot Hoarder',
    'Sylvanas Windrunner',
    'Void Sprite',
})
CHANCE_ON_PLAY: frozenset[str] = frozenset({
    'Blizzard Golem',
    'Ember Channeler',
    'Glacial Hourglass',
    'Glacial Sentinel',
    "Glaciel's Avatar",
    'Ignis Ascendant',
    'Kindling Imp',
    'Northshire Cleric',
    'Pyroclasm Adept',
    'Pyroclasm Drake',
    'Rift Behemoth',
    'Rift Berserker',
    'Rift Colossus',
    'Rift Firehound',
    'Rift Spark Elemental',
    'Rift Walker',
    'Rift Watcher',
    'Riftborn Phoenix',
    'Storm Acolyte',
    'Storm Herald',
    'Stormrift Apex Dragon',
    'Stormrift Phoenix',
    'Void Anchor',
    'Void Seer',
    'Voidcrystal Golem',
    'Voidfrost Dragon',
    'Volatilerift Mage',
})
CHANCE_FROZEN: frozenset[str] = frozenset({
    'riftclash',
})

KINDS = ("play_card", "hero_power", "attack", "attune_card", "end_turn")
# The keywords a seat sees on a minion, in this order.
KEYWORDS = ("taunt", "divine_shield", "windfury", "stealth", "charge", "rush", "lifesteal", "poisonous", "deathrattle")
# Zones whose cards both seats see: a card the opponent's hand takes from one is known.
_PUBLIC = (ZoneType.BATTLEFIELD, ZoneType.GRAVEYARD, ZoneType.EXILE)


# ---------------------------------------------------------------------------
# The served decks
# ---------------------------------------------------------------------------

@dataclass(frozen=True)
class Served:
    """One served deck: its label, its variant's name, its hero and Hero Power, its 30 cards, and the
    variant's ``install_<variant>_modifiers`` (None for Vanilla)."""

    label: str
    variant: str
    hero: Any
    power: Any
    cards: tuple
    install: Optional[Callable[[Any], None]]


@functools.lru_cache(maxsize=1)
def served() -> dict[str, Served]:
    """The 15 served decks by label: the 9 Vanilla classes (``Mage`` ...), then ``Riftclash Pyromancer``,
    ``Riftclash Cryomancer``, ``Stormrift Pyromancer``, ``Stormrift Cryomancer``, ``Frierenrift Frieren``
    and ``Frierenrift Macht``, as ``src/server/routes/match.py`` deals them."""
    from src.cards.hearthstone import frierenrift, riftclash, stormrift
    from src.cards.hearthstone.decks import HEARTHSTONE_DECKS
    from src.cards.hearthstone.hero_powers import HERO_POWERS
    from src.cards.hearthstone.heroes import HEROES

    decks = {k: Served(k, "vanilla", HEROES[k], HERO_POWERS[k], tuple(cards), None)
             for k, cards in HEARTHSTONE_DECKS.items()}
    for variant, heroes, powers, lists, install in (
        ("riftclash", riftclash.RIFTCLASH_HEROES, riftclash.RIFTCLASH_HERO_POWERS, riftclash.RIFTCLASH_DECKS,
         riftclash.install_riftclash_modifiers),
        ("stormrift", stormrift.STORMRIFT_HEROES, stormrift.STORMRIFT_HERO_POWERS, stormrift.STORMRIFT_DECKS,
         stormrift.install_stormrift_modifiers),
        ("frierenrift", frierenrift.FRIERENRIFT_HEROES, frierenrift.FRIERENRIFT_HERO_POWERS,
         frierenrift.FRIERENRIFT_DECKS, frierenrift.install_frierenrift_modifiers),
    ):
        for k, cards in lists.items():
            label = f"{variant.capitalize()} {k}"
            decks[label] = Served(label, variant, heroes[k], powers[k], tuple(cards), install)
    return decks


@functools.lru_cache(maxsize=1)
def by_hero() -> dict[str, Served]:
    """Each served deck by its hero's name. Every served hero is the only one of its name, so the hero a seat
    sees names the opponent's list (``test_port.py`` holds it)."""
    return {deck.hero.name: deck for deck in served().values()}


def deck_of(game: Any, pid: str) -> Optional[Served]:
    """The served deck of ``pid``'s hero, or None for a hero no served deck has."""
    player = game.state.players[pid]
    hero = game.state.objects.get(player.hero_id) if player.hero_id else None
    return by_hero().get(hero.name) if hero is not None else None


def variant_of(game: Any) -> str:
    """The variant the game's heroes are served in ("vanilla" when no hero is a served one)."""
    for pid in game.state.players:
        deck = deck_of(game, pid)
        if deck is not None:
            return deck.variant
    return "vanilla"


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def run_sync(coroutine: Any) -> Any:
    """Run an engine coroutine that never suspends to its end; raise ``PortError`` if it suspends.

    ``Game.attune_card`` and ``Game.start_game`` are coroutines that await nothing that waits, so one
    ``send(None)`` finishes them (``test_port.py`` holds it for attune)."""
    try:
        coroutine.send(None)
    except StopIteration as stop:
        return stop.value
    coroutine.close()
    raise PortError("an engine coroutine suspended: the port runs only steps that wait on nobody")


def opponent(game: Any, seat: str) -> str:
    return next(pid for pid in game.state.players if pid != seat)


def _is(obj: Any, kind: CardType) -> bool:
    return kind in obj.characteristics.types


def battlefield(game: Any) -> list[Any]:
    state = game.state
    return [state.objects[oid] for oid in state.zones["battlefield"].objects if oid in state.objects]


def minions(game: Any, pid: Optional[str] = None) -> list[Any]:
    return [o for o in battlefield(game) if _is(o, CardType.MINION) and (pid is None or o.controller == pid)]


def secrets(game: Any, pid: str) -> list[Any]:
    return [o for o in battlefield(game) if _is(o, CardType.SECRET) and o.controller == pid]


def keywords(obj: Any, state: Any) -> list[str]:
    """The keywords a seat sees on ``obj``, in ``KEYWORDS`` order."""
    shown = []
    for kw in KEYWORDS:
        if kw in ("divine_shield", "stealth", "windfury") and getattr(obj.state, kw, False):
            shown.append(kw)
        elif kw == "deathrattle":
            if "deathrattle" in str(obj.card_def.text if obj.card_def else "").lower():
                shown.append(kw)
        elif has_ability(obj, kw, state):
            shown.append(kw)
    return shown


# ---------------------------------------------------------------------------
# Chance
# ---------------------------------------------------------------------------

class _Chance:
    """``is_chance`` for every action of one position: what the board says is read once."""

    def __init__(self, game: Any, seat: str):
        board = battlefield(game)
        frozen = variant_of(game) in CHANCE_FROZEN
        # The objects an attack is chance for naming, as attacker or target.
        self.named = {o.id for o in board if o.name in CHANCE_SELF
                      or (frozen and _is(o, CardType.MINION) and o.state.frozen)}
        self.watched = (any(_is(o, CardType.SECRET) and o.controller != seat for o in board)
                        or any(o.name in CHANCE_BOARD for o in board))
        self.plays_watched = self.watched or bool(self.named) or any(o.name in CHANCE_ON_PLAY for o in board)
        self.state = game.state

    def __call__(self, kind: str, source: Optional[str], targets: tuple = ()) -> bool:
        if kind == "end_turn":
            return True
        if kind in ("play_card", "hero_power"):
            obj = self.state.objects.get(source)
            return self.plays_watched or (obj is not None and obj.name in CHANCE_PLAYS)
        if kind == "attack":
            return self.watched or source in self.named or any(t in self.named for t in targets)
        return False


def is_chance(game: Any, seat: str, kind: str, source: Optional[str], targets: tuple = ()) -> bool:
    """The chance rule (module docstring) for one action of ``seat``'s."""
    return _Chance(game, seat)(kind, source, targets)


# ---------------------------------------------------------------------------
# The legal list as Actions
# ---------------------------------------------------------------------------

def _action(game: Any, seat: str, raw: dict, chance: _Chance) -> Action:
    payload = raw["payload"]
    kind = raw["type"].removeprefix("HS_").lower()
    if kind == "play_card" or kind == "attune_card":
        source = payload["card_id"]
    elif kind == "attack":
        source = payload["attacker_id"]
    elif kind == "hero_power":
        source = game.state.players[seat].hero_power_id
    else:
        source = None
    targets = tuple(payload.get("targets") or ()) or ((payload["target_id"],) if payload.get("target_id") else ())
    return Action(
        id=raw["debug_id"], label=raw["label"], kind=kind, source=source, targets=targets,
        modes=(payload["choice"],) if payload.get("choice") is not None else (),
        placement=str(payload["slot"]) if payload.get("slot") is not None else None,
        chance=chance(kind, source, targets),
    )


def _disabled(game: Any, seat: str, listed: list[dict]) -> list[Action]:
    """A disabled action for each hand card, attacker and Hero Power with no listed move (module docstring)."""
    state = game.state
    player = state.players[seat]
    offered = {a["payload"].get("card_id") for a in listed if a["type"] == "HS_PLAY_CARD"}
    offered |= {a["payload"].get("attacker_id") for a in listed if a["type"] == "HS_ATTACK"}
    out = []
    for oid in state.zones[f"hand_{seat}"].objects:
        if oid in offered or oid not in state.objects:
            continue
        card = state.objects[oid]
        spec = spec_of(card)
        reason = play_refusal(game, seat, oid, (), 0 if spec and spec.options else None)
        out.append(Action(f"play:{oid}", f"Play {card.name}", "play_card", source=oid,
                          disabled_reason=reason or "No legal move"))
    enemies = [state.players[opponent(game, seat)].hero_id] + [m.id for m in minions(game) if m.controller != seat]
    combat = game.combat_manager
    for attacker in [m.id for m in minions(game, seat)] + [player.hero_id]:
        if attacker in offered or attacker is None:
            continue
        reason = next((r for t in enemies if t and (r := combat.attack_refusal(attacker, t))), None)
        out.append(Action(f"attack:{attacker}", f"Attack with {state.objects[attacker].name}", "attack",
                          source=attacker, disabled_reason=reason or "No legal target"))
    if player.hero_power_id and not any(a["type"] == "HS_HERO_POWER" for a in listed):
        out.append(Action("hero_power", "Use hero power", "hero_power", source=player.hero_power_id,
                          disabled_reason=hero_power_refusal(game, seat) or "No legal target"))
    return out


# ---------------------------------------------------------------------------
# The port
# ---------------------------------------------------------------------------

class HearthstonePort:
    def start(self, game: Any) -> None:
        """Deal the opening hands (``Game.start_game``) and begin the first turn."""
        run_sync(game.start_game())
        game.turn_manager.begin_turn()

    def decision(self, game: Any) -> Optional[Decision]:
        """The active seat's ``main``; a pending choice's seat and ``choice`` (no served card opens one);
        None once the game is over."""
        if game.is_game_over():
            return None
        choice = game.state.pending_choice
        if choice is not None:
            return Decision(choice.player, "choice")
        return Decision(game.state.active_player, "main")

    def legal(self, game: Any, d: Decision) -> list[Action]:
        if d.kind != "main":
            return []
        listed = legal_hearthstone_actions(game, d.seat)
        chance = _Chance(game, d.seat)
        return [_action(game, d.seat, raw, chance) for raw in listed] + _disabled(game, d.seat, listed)

    def apply(self, game: Any, a: Action) -> Result:
        d = self.decision(game)
        if d is None:
            return Result(False, "The game is over")
        if a.disabled_reason is not None:
            return Result(False, a.disabled_reason)
        seat, state, turns = d.seat, game.state, game.turn_manager
        before = len(state.event_log)
        target = a.targets[0] if a.targets else None
        if a.kind == "play_card":
            ok, reason, _ = play_card(game, seat, a.source, list(a.targets), a.modes[0] if a.modes else None,
                                      int(a.placement) if a.placement is not None else None)
        elif a.kind == "hero_power":
            ok, reason, _ = use_hero_power(game, seat, target)
        elif a.kind == "attack":
            ok, reason, _ = attack(game, seat, a.source, target)
        elif a.kind == "attune_card":
            ok, reason = run_sync(game.attune_card(seat, a.source)), "You cannot attune that card now"
            if ok:
                turns.check_state_based_actions()
        elif a.kind == "end_turn":
            turns.finish_turn()
            if not game.is_game_over():
                turns.begin_turn()
            ok, reason = True, ""
        else:
            return Result(False, "Unknown action")
        if not ok:
            return Result(False, reason)
        return Result(True, "", tuple(e.type.name for e in state.event_log[before:]))

    def view(self, game: Any, seat: str) -> View:
        """What ``seat`` sees, with seats as indexes and no object id: the turn and the active seat; per seat
        its hero and Hero Power (names), life, armor, mana, Overload locked for next turn, weapon, Hero Power
        used, fatigue, cards played this turn, variant shards, hand (its own by name, the other's count),
        library count, graveyard in order, Secrets (its own by name, the other's count); the battlefield's
        minions in order with controller, current Attack and Health, damage, keywords, summoning sickness,
        attacks made and Freeze."""
        state = game.state
        index = {pid: i for i, pid in enumerate(state.players)}

        def names(key: str) -> list[str]:
            return [state.objects[o].name for o in state.zones[key].objects if o in state.objects]

        players = []
        for pid, player in state.players.items():
            hero = state.objects.get(player.hero_id) if player.hero_id else None
            power = state.objects.get(player.hero_power_id) if player.hero_power_id else None
            own = pid == seat
            players.append({
                "hero": hero.name if hero else None, "hero_power": power.name if power else None,
                "life": player.life, "armor": player.armor,
                "mana": [player.mana_crystals_available, player.mana_crystals], "overload": player.overloaded_mana,
                "weapon": [player.weapon_attack, player.weapon_durability],
                "hero_power_used": bool(player.hero_power_used), "fatigue": player.fatigue_damage,
                "played_this_turn": player.cards_played_this_turn,
                "shards": dict(sorted((getattr(player, "variant_resources", None) or {}).items())),
                "hand": names(f"hand_{pid}") if own else len(state.zones[f"hand_{pid}"].objects),
                "library": len(state.zones[f"library_{pid}"].objects),
                "graveyard": names(f"graveyard_{pid}"),
                "secrets": [o.name for o in secrets(game, pid)] if own else len(secrets(game, pid)),
            })
        board = [{
            "card": m.name, "controller": index.get(m.controller),
            "attack": get_power(m, state), "health": (get_toughness(m, state) or 0) - m.state.damage,
            "damage": m.state.damage, "keywords": keywords(m, state),
            "sick": bool(m.state.summoning_sickness), "attacks": m.state.attacks_this_turn,
            "frozen": bool(m.state.frozen),
        } for m in minions(game)]
        return View.of(seat, {"me": index[seat], "turn": state.turn_number,
                              "active": index.get(state.active_player), "players": players, "board": board})

    def outcome(self, game: Any) -> Optional[Outcome]:
        """The winner (None when both lost), the cause and the turn. The cause is "concession" for a
        PLAYER_LOSES whose reason says so, "fatigue" when the losing hero's last damage was fatigue, and
        "hero at 0" otherwise."""
        if not game.is_game_over():
            return None
        state = game.state
        losses = [e for e in state.event_log if e.type == EventType.PLAYER_LOSES]
        reason = str(losses[-1].payload.get("reason") or "") if losses else ""
        if "conce" in reason:
            cause = "concession"
        else:
            heroes = {p.hero_id for p in state.players.values() if p.has_lost}
            last = next((e for e in reversed(state.event_log)
                         if e.type == EventType.DAMAGE and e.payload.get("target") in heroes), None)
            cause = "fatigue" if last is not None and last.payload.get("source") == "fatigue" else "hero at 0"
        return Outcome(game.get_winner(), cause, state.turn_number)

    def known_lists(self, game: Any) -> dict[str, list[str]]:
        """Each seat's served list by card name (sorted), from its hero; ``[]`` for a hero no served deck has."""
        lists = {}
        for pid in game.state.players:
            deck = deck_of(game, pid)
            lists[pid] = sorted(card.name for card in deck.cards) if deck else []
        return lists

    def redeal(self, fork: Any, seat: str, rng: random.Random) -> None:
        """Deal again, in place, what ``seat`` cannot see, from ``rng`` alone.

        1. The opponent's Secrets in play: each slot takes a Secret from the opponent's unseen Secrets (in
           hand, library or play), pooled sorted by name and id and shuffled, no name twice; a displaced
           Secret takes the place of the one that went into play. Objects move between zones and keep their
           interceptors, which are live only on the battlefield.
        2. The seat's library, and the opponent's hand with its library, through ``redeal_pools``, which
           reseeds ``state._rng``.
        3. Pinned (stays where it is): an opponent's hand card the seat saw arrive there, from a public zone
           (a minion returned by Sap or Freezing Trap) or dealt before the game started (The Coin).
        """
        opp = opponent(fork, seat)
        pinned = _seen_in_hand(fork, opp)
        _deal_secrets(fork, opp, rng, pinned)
        redeal_pools(fork, seat, rng, [[f"library_{seat}"], [f"hand_{opp}", f"library_{opp}"]], pinned)

    def facts(self, game: Any) -> dict[str, Any]:
        """What ``state_digest`` does not read from objects and zones: the turn, the active seat and the next
        seat's index; per player its mana, Overload, fatigue, weapon, Hero Power used, cards played and
        attunes this turn, variant shards and cost modifiers; per battlefield object (in order) its printed
        stats and keywords, buffs, and the Hearthstone flags."""
        state = game.state
        index = {pid: i for i, pid in enumerate(state.players)}
        players = [[p.mana_crystals, p.mana_crystals_available, p.overloaded_mana, p.fatigue_damage,
                    p.weapon_attack, p.weapon_durability, bool(p.hero_power_used), p.cards_played_this_turn,
                    int(getattr(p, "attunements_this_turn", 0) or 0),
                    sorted((getattr(p, "variant_resources", None) or {}).items()),
                    _plain(p.cost_modifiers), bool(p.has_lost)] for p in state.players.values()]
        board = []
        for obj in battlefield(game):
            ch, st = obj.characteristics, obj.state
            board.append([ch.power, ch.toughness, sorted(str(k) for k in (ch.keywords or ())),
                          _plain(getattr(st, "pt_modifiers", [])), st.divine_shield, st.frozen, st.stealth,
                          st.windfury, st.attacks_this_turn, st.summoning_sickness, st.weapon_attack,
                          st.weapon_durability])
        return {"turn": state.turn_number, "active": index.get(state.active_player),
                "next": game.turn_manager.current_player_index, "players": players, "board": board}


def _plain(value: Any) -> Any:
    if value is None or isinstance(value, (bool, int, float, str)):
        return value
    if isinstance(value, (list, tuple)):
        return [_plain(v) for v in value]
    if isinstance(value, dict):
        return {str(k): _plain(v) for k, v in value.items()}
    return str(value)


def _seen_in_hand(game: Any, opp: str) -> frozenset[str]:
    """The cards in ``opp``'s hand the other seat saw arrive there (``redeal``'s step 3)."""
    state = game.state
    hand = set(state.zones[f"hand_{opp}"].objects)
    last: dict[str, str] = {}
    game_start = None
    for event in state.event_log:
        if event.type == EventType.ZONE_CHANGE and event.payload.get("object_id") in hand:
            public = event.payload.get("from_zone_type") in _PUBLIC and event.payload.get("to_zone") == f"hand_{opp}"
            last[event.payload["object_id"]] = "public" if public else "hidden"
        elif event.type == EventType.DRAW:
            for oid in event.payload.get("drawn_card_ids") or ():
                if oid in hand:
                    last[oid] = "hidden"
        elif event.type == EventType.GAME_START and game_start is None:
            game_start = event.timestamp
    dealt_before_start = {oid for oid in hand if oid not in last and game_start is not None
                          and state.objects[oid].entered_zone_at < game_start}
    return frozenset({oid for oid, how in last.items() if how == "public"} | dealt_before_start)


def _deal_secrets(game: Any, opp: str, rng: random.Random, pinned: Iterable[str]) -> None:
    """``redeal``'s step 1."""
    state = game.state
    field = state.zones["battlefield"]
    slots = [i for i, oid in enumerate(field.objects)
             if _is(state.objects[oid], CardType.SECRET) and state.objects[oid].controller == opp]
    if not slots:
        return
    pinned = set(pinned)
    unseen = [(key, i) for key in (f"hand_{opp}", f"library_{opp}")
              for i, oid in enumerate(state.zones[key].objects)
              if oid not in pinned and _is(state.objects[oid], CardType.SECRET)]
    pool = sorted([state.zones[key].objects[i] for key, i in unseen] + [field.objects[i] for i in slots],
                  key=lambda oid: (state.objects[oid].name, oid))
    rng.shuffle(pool)
    dealt, taken = [], set()
    for oid in pool:
        if len(dealt) == len(slots):
            break
        if state.objects[oid].name not in taken:
            dealt.append(oid)
            taken.add(state.objects[oid].name)
    if len(dealt) < len(slots):  # fewer distinct unseen Secrets than slots: keep the true ones
        return
    displaced = sorted((field.objects[i] for i in slots if field.objects[i] not in dealt),
                       key=lambda oid: (state.objects[oid].name, oid))
    vacated = [(key, i) for key, i in unseen if state.zones[key].objects[i] in dealt]
    for (key, i), oid in zip(vacated, displaced):
        state.zones[key].objects[i] = oid
        state.objects[oid].zone = state.zones[key].type
    for i, oid in zip(slots, dealt):
        field.objects[i] = oid
        state.objects[oid].zone = ZoneType.BATTLEFIELD
        state.objects[oid].controller = opp


PORT = HearthstonePort()
