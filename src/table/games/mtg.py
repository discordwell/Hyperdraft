"""Magic on the table: the eight tournament decks, and what a seat sees of a match.

The board (``MagicTable.board``; the drafted game's has the same shape and move kinds, so one screen draws both)::

    {turn, active: "you" | "foe",
     step: "mulligan|upkeep|draw|main1|begin|attackers|blockers|damage|end_combat|main2|end|cleanup",
     you: Side, foe: Side,
     stack: [Item],          what waits to happen, the next one first
     combat: Combat | null, ask: Ask | null,
     stops: {hold: bool, you: [step], foe: [step]},
     cards: {id: Card}}

    Side    {id, life, hand: [id] (the foe's: those you have seen), hand_size, library: n, top: [id] (the cards on top of
             it you know), creatures, lands, others, graveyard, exile: [id], pool: {"R": 1} (mana already made),
             mana: {total, "W": n, ...} (what the untapped sources can still make), land_drop: bool}
    Card    {name, cost: "{1}{R}" (to cast it now), printed (when that differs), value, line, types: [str], colors: [str], text,
             power, toughness, base: [p, t], damage, counters: {name: n}, keywords: [str], tapped, sick, loyalty,
             token, on (what it is attached to), modes: [text], art, face}     absent means none or no
    Item    {id (a spell's is its card's), card, name, by: "you" | "foe", kind: "spell|ability|trigger", text, targets: [id], x}
    Combat  {by: "you" | "foe", stage: "placing|attacked|blocked|done",
             lanes: [{attacker, at: id of a player or planeswalker, blockers: [id], dies: bool, kills: [id], through: n}],
             result: {you: life, foe: life, dies: [id]}     once it is over, if nobody does anything more
             strikes: [{step: 1 | 2, from, to, amount}]     how it gets there
             could: [{blocker, attacker, blocker_dies, attacker_dies}]}     every single block there could be, while placing
    Ask     {kind: "mulligan|main|attack|block|respond|choice|target|divide", prompt, source: id | null,
             options: [{id, label, card}], picked: [option id], least, most}

Kinds of move (``src/ai/mtg/hand.py`` says what each does): keep, mulligan | land, cast, act, mana (and special, adventure,
left, right, crew, cycle) | send, home, send_all, attack, combat, end | guard, unguard, block | pass | choose, pick,
drop, done, first | stop, hold. A ``pick`` names its option after the colon, as JSON; a ``send`` or ``guard`` has the
creature as its source and what it is put before as its target.

Steps the table adds inside a move: trigger (an ability has gone on the stack), resolve, attack, block, damage, turn.
"""
from __future__ import annotations

import json
import random
from typing import Any, Optional

from src.ai.core.port import Action, Result
from src.ai.mtg import port as P
from src.ai.mtg import quick
from src.ai.mtg import registry
from src.ai.mtg.hand import PLACING, HandPort, person, sit
from src.ai.mtg.stops import step_name
from src.ai.mtg.words import Words, plain
from src.table.game import Dealt, Deck, Happening, Setup, TableGame
from src.table.games import _mtg_board as view
from src.table.games._ladder import deal_from
from src.table.games._mtg_tell import tell

_WORLD = "_core_world_seat"  # a copy the bots or a preview look into (``src/ai/core/fork.py``): nobody watches it
_TOLD = "_table_told"
_OWN_AFFAIR = (*PLACING, "first", "mana")  # what a person does with their own things before it is a move
_LETS_GO = ("pass", "go:end", "go:combat")  # moves that do nothing themselves: their step shows the board as it was

# Each deck's name, its one sentence, and the card whose painting stands for it.
DECKS = {
    "mono_red_netdeck": (
        "Mono-Red Aggro", "Quick lizards and goblins in front, burn behind them, a dragon to finish.", "Nova Hellkite"),
    "golgari_midrange_netdeck": (
        "Golgari Midrange", "Big plain creatures, cheap removal, and an extra card every turn.", "Sentinel of the Nameless City"),
    "simic_ouroboroid_netdeck": (
        "Simic Ouroboroid", "Mana creatures first, then a serpent that makes all of them grow every turn.", "Ouroboroid"),
    "sc32_2026_02_03_1st_mono_green_landfall_netdeck": (
        "Mono-Green Landfall", "Every land it plays makes something bigger.", "Mightform Harmonizer"),
    "sc32_2026_02_03_4th_izzet_lessons_netdeck": (
        "Izzet Lessons", "A stream of cheap lessons that burn, draw and wake its otters.", "Stormchaser's Talent"),
    "sc64_2026_02_02_7th_ub_netdeck": (
        "Dimir Excruciator", "Kills what you play, then a demon leaves both libraries with six cards.", "Doomsday Excruciator"),
    "azorius_simulacrum_netdeck": (
        "Azorius Control", "Counters and sweepers until a dragon or Ugin ends it.", "Marang River Regent"),
    "jeskai_control_netdeck": (
        "Jeskai Control", "An answer to everything, then a Revelation that burns, heals and refills the hand.", "Jeskai Revelation"),
}


class _Watched:
    """A port that, on the match's own game, keeps what happens inside a move for ``during``, as each reader sees it. A
    copy is not watched."""

    def apply(self, game: Any, a: Action) -> Result:
        if getattr(game, _WORLD, None) is not None:
            return super().apply(game, a)
        mover = P.PORT.decision(game).seat
        said = {seat: _said(game, seat, a, mover) for seat in _readers(game)}
        told: dict[str, list[Happening]] = {seat: [] for seat in said}
        own = {seat: view.board(game, seat) for seat in said} if a.id in _LETS_GO else {}

        def tell(g: Any, kind: str, source: Optional[str], **facts: Any) -> None:
            for seat in said:
                if kind != "did":
                    told[seat].append(view.happening(g, seat, kind, source, facts))
                elif seat not in own:
                    own[seat] = view.board(g, seat)

        with P.watching(tell):
            result = super().apply(game, a)
        for seat, things in told.items():
            first = things[0] if things else None
            if first is not None and _is_the_move(a, first):
                things[0] = Happening("move", first.label if first.kind in ("attack", "block") else said[seat], first.board)
            else:
                things.insert(0, Happening("move", said[seat], own.get(seat) if things else None))
        object.__setattr__(game, _TOLD, told)
        return result

    def legal(self, game: Any, d: Any) -> list[Action]:
        actions = super().legal(game, d)
        if getattr(game, _WORLD, None) is not None or isinstance(self, HandPort):
            return actions
        return Words(game, _readers(game)[0]).moves(actions, d.seat)


def _said(game: Any, reader: str, a: Action, mover: str) -> str:
    """The move in the reader's words; nothing for what only its mover needs to know."""
    if reader == mover or person(game, mover) is None:
        return plain(a.label)
    if a.kind in _OWN_AFFAIR:
        return ""
    if a.id in _LETS_GO:
        return {"go:end": "End turn", "go:combat": "Go to combat"}.get(a.id) or plain(Words(game, reader).passing())
    if a.kind == "done":
        a = Action("choose:" + json.dumps(person(game, mover)["picked"], separators=(",", ":")), "", "choose")
    raw = next((r for r in P.PORT.legal(game, P.PORT.decision(game)) if r.id == a.id), a)
    return plain(Words(game, reader).move(raw, mover))


def _is_the_move(a: Action, first: Happening) -> bool:
    """Whether the first thing that happened is the move itself: the spell it cast, the attack it declared."""
    kind = a.id.partition(":")[0]
    if first.kind in ("attack", "block"):
        return kind == first.kind or a.id == f"go:{first.kind}"
    return first.kind in ("cast", "act") and kind in P._TYPE_OF and first.source == a.source


class _BotPort(_Watched, P.MTGPort):
    pass


class _PersonPort(_Watched, HandPort):
    pass


def _readers(game: Any) -> list[str]:
    """Whose eyes the match is told through: the people's, or the first seat's in a match only watched."""
    seats = list(game.state.players)
    return [seat for seat in seats if person(game, seat) is not None] or seats[:1]


class MagicTable(TableGame):
    id, name, port, hand = "mtg", "Magic", _BotPort(), _PersonPort()
    asides = frozenset({"stop", "hold", "mana"})

    def decks(self) -> list[Deck]:
        return [Deck(key, name, line, view.picture("art", card)) for key, (name, line, card) in DECKS.items()]

    def first_match(self) -> tuple[str, str]:
        return "golgari_midrange_netdeck", "simic_ouroboroid_netdeck"

    def deal(self, setup: Setup) -> Dealt:
        def start(game: Any) -> None:
            game.state.options.auto_resolve_triggers = False  # an ability waits on the stack, where it can be answered
            P.PORT.start(game)
            for seat in {setup.you, setup.guest} - {None}:
                sit(game, list(game.state.players)[seat])

        return deal_from(registry, setup, start)

    def board(self, game: Any, seat: str) -> dict[str, Any]:
        return view.board(game, seat)

    def tell(self, board: dict[str, Any]) -> str:
        return tell(board)

    def lines(self, game: Any, seat: str, deck: str, seconds: float, seed: int) -> list[tuple[Action, ...]]:
        """The bot's line, its attack and its blocks put forward one creature at a time as a person does it."""
        return [tuple(step for a in line for step in _by_hand(a)) for line in super().lines(game, seat, deck, seconds, seed)]

    def play_out(self, game: Any, seat: str, seed: int) -> float:
        return quick.play_out(game, seat, seed)

    def during(self, game: Any, seat: str) -> list[Happening]:
        return (getattr(game, _TOLD, None) or {}).pop(seat, [])

    def quiet(self, action: Action) -> bool:
        return action.kind == "pass"

    def shows(self, before: Any, after: Any, seat: str, action: Action) -> bool:
        """A card that was hidden from the seat before is in its sight, or something was picked at random."""
        if getattr(after, _RANDOM, False):
            return True
        if getattr(after, _WORLD, None) is None and _dice(before) != _dice(after):
            return True
        was = view.in_sight(before, seat)
        return any(i in before.state.objects and i not in was for i in view.in_sight(after, seat))

    def foresee(self, game: Any, action: Action, seat: str) -> tuple[Result, bool]:
        """The move, and what it sets going if the other seat lets it all happen. Sure when that seat could not have
        answered: it had no card or no mana, or was never handed priority."""
        foe = P._other(game, seat)
        dice, moment, passed = _dice(game), _moment(game), []
        armed = bool(game.state.zones[f"hand_{foe}"].objects) and view.mana(game, foe)["total"] > 0
        with P.watching(lambda *_, **__: passed.append(1)):
            result = self.hand.apply(game, action)
        sure = not passed if armed else True
        for _ in range(100):
            d = P.PORT.decision(game)
            if not result.ok or d is None or d.seat == seat or d.kind != "respond" or game.stack.is_empty():
                break
            sure = False
            self.port.apply(game, Action("pass", "", "pass"))
        if _dice(game) != dice:
            object.__setattr__(game, _RANDOM, True)
        now = _moment(game)
        return result, sure and (now == moment or (not armed and now[0] == moment[0]))


def _by_hand(a: Action) -> list[Action]:
    """A move of the bots' port as the person's port takes it."""
    if a.kind == "attack":
        placed = [Action(f"send:{c}>{t}", "", "send", source=c, targets=(t,)) for c, t in zip(a.attackers, a.targets)]
        return [*placed, Action("go:attack", a.label, "attack")]
    if a.kind == "block":
        return [*(Action(f"guard:{b}>{c}", "", "guard", source=b, targets=(c,)) for b, c in a.blocks),
                Action("go:block", a.label, "block")]
    return [a]


def _moment(game: Any) -> tuple:
    return game.turn_manager.turn_number, step_name(game)


_RANDOM = "_table_random"


def _dice(game: Any) -> Any:
    rng = getattr(game.state, "_rng", None)
    return None if rng is None else rng.getstate()


GAME = MagicTable()
