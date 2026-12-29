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
             it you know), creatures, lands, others, graveyard, exile: [id], exile_face_down: n, pool: {"R": 1} (mana already made),
             mana: {total, "W": n, ...} (what the untapped sources can still make), land_drop: bool,
             speed: 0 (none) to 4}
    Card    {name, cost: "{1}{R}" (to cast it now), printed (when that differs), value, line, types: [str], colors: [str], text,
             power, toughness, base: [p, t], damage, counters: {name: n}, keywords: [str], tapped, sick, loyalty,
             token, ward ("2 life", "{4}": what the other side pays more to aim at it), level (of a Class, or how many doors of a room are open: 2 or more), room (the card's own name, where it goes by its open doors'), on (what it is attached to), held: [id] (what it keeps in exile, or counts there), modes: [text],
             also: [{how: "warp|adventure|door|spree", cost, name}] (what else a card in your hand can be cast for),
             warped: "{2}{R}" (what it was cast for: it leaves at end of turn, and may be cast from exile later), art, face}     absent means none or no
    Item    {id (a spell's is its card's), card, name, by: "you" | "foe", kind: "spell|ability|trigger", text, targets: [id], x}
    Combat  {by: "you" | "foe", stage: "placing|attacked|blocked|done",
             lanes: [{attacker, at: id of a player or planeswalker, blockers: [id], dies: bool, kills: [id], through: n}],   through: null and result: null while how it ends is not told
             result: {you: life, foe: life, dies: [id]}     once it is over, if nobody does anything more
             (the draft adds, where something is still open: lanes most, maybe, open; result between, maybe, comes)
             strikes: [{step: 1 | 2, from, to, amount}]     how it gets there
             could: [{blocker, attacker, blocker_dies, attacker_dies}]}     every single block there could be, while placing: in your first main phase too, with no lanes as long as nobody is sent
    Ask     {kind: "mulligan|main|attack|block|respond|choice|target|divide", prompt, source: id | null, about: id (the card it asks about, which lies nowhere on the table),
             options: [{id, label, card}], picked: [option id], least, most,
             (the draft adds, where one question takes several answers) lay: {of: how many, got: [id], again: they are counters, and one creature
             may be given several, more: and gets so many besides}}

Kinds of move (``src/ai/mtg/hand.py`` says what each does): keep, mulligan | land, cast, act, mana (and special, adventure,
left, right, crew, cycle) | send, home, send_all, attack, combat, end | guard, unguard, block | pass | choose, pick,
drop, done, first | stop, hold. A ``pick`` names its option after the colon, as JSON; a ``send`` or ``guard`` has the
creature as its source. Its target is the planeswalker or attacker it is put before; one sent at the player goes to the
place ``front``, and one called back to ``home``.

Steps the table adds inside a move: trigger (an ability has gone on the stack), resolve, part (the next thing a spell of several
does, with no words: its ``resolve`` has said it all), attack, block, damage, turn. A
``damage`` has a beat for each attacker: {kind: "blow", source, targets, blows: [[from, to, amount]]}, with what strikes back.
A step that leaves a creature on the table which nobody cast ends with {kind: "comes", shows: id}.
"""
from __future__ import annotations

import json
import random
import re
from dataclasses import replace
from typing import Any, Optional, Sequence

from src.ai.core.fork import fork_for_seat
from src.ai.core.port import Action, Result
from src.ai.core.uncollected import uncollected
from src.ai.mtg import advice, quick
from src.ai.mtg import port as P
from src.ai.mtg import registry
from src.ai.mtg.hand import PLACING, HandPort, open_choice, person, sit
from src.ai.mtg.stops import step_name
from src.ai.mtg.words import Words, plain
from src.cards.mtg import CARDS
from src.engine.mana import mana_value
from src.engine.queries import is_creature
from src.engine.types import EventLog, ZoneType
from src.table import telling
from src.table.game import Dealt, Deck, Happening, Setup, TableGame
from src.table.games import _mtg_board as view
from src.table.games._comes import shown_first
from src.table.games._ladder import deal_from
from src.table.games._mtg_outcome import came_of
from src.table.games._mtg_tell import tell

_WORLD = "_core_world_seat"  # a copy the bots or a preview look into (``src/ai/core/fork.py``): nobody watches it
_TOLD = "_table_told"
_OWN_AFFAIR = (*PLACING, "mark", "first", "mana")  # what a person does with their own things before it is a move
LINES = 7           # ways to play a turn it offers an AI to weigh
AHEAD = 1.5         # won tries that Hard's own line starts with when the lines are weighed (``trust``)
KEEPS = 3.0  # and its rule about the opening hand: of 470 sevens it sends back with two to four lands as many were won kept
_UNSAID = frozenset({*"WUBRGC", "pool", "land_drop", "tapped", "library", "sick", "cost", "printed"})  # of what a move changes
_GO, _TO_COMBAT, _END = (Action(f"go:{what}", "", kind) for what, kind in (("attack", "attack"), ("combat", "combat"), ("end", "end")))
_UNPLAYED = (ZoneType.LIBRARY, ZoneType.HAND, ZoneType.GRAVEYARD)
_LETS_GO = ("pass", "go:end", "go:combat")  # moves that do nothing themselves: their step shows the board as it was

# Each deck's name, its one sentence, and the card whose painting stands for it.
DECKS = {
    "mono_red_netdeck": (
        "Mono-Red Aggro", "Small quick creatures attack from the first turn on. Burn removes what blocks them, then hits the player.", "Nova Hellkite"),
    "golgari_midrange_netdeck": (
        "Golgari Midrange", "One strong creature a turn, and cheap spells that kill the other side's. It draws extra cards, so a long match suits it.", "Sentinel of the Nameless City"),
    "simic_ouroboroid_netdeck": (
        "Simic Ouroboroid", "Small creatures give mana, so that Ouroboroid comes early. It makes every creature beside it grow each turn.", "Ouroboroid"),
    "sc32_2026_02_03_1st_mono_green_landfall_netdeck": (
        "Mono-Green Landfall", "Its creatures grow whenever it plays a land, and it plays a land every turn, some turns two.", "Mightform Harmonizer"),
    "sc32_2026_02_03_4th_izzet_lessons_netdeck": (
        "Izzet Lessons", "Cheap burn kills the other side's first creatures while its own small ones hold on. Then a big flier wins the match.", "Stormchaser's Talent"),
    "sc64_2026_02_02_7th_ub_netdeck": (
        "Dimir Excruciator", "It kills whatever is played until it has six black mana. Then a 6/6 flier arrives and leaves both libraries with six cards.", "Doomsday Excruciator"),
    "azorius_simulacrum_netdeck": (
        "Azorius Control", "It counters spells, and destroys all creatures at once when there are too many. Late, one big card wins.", "Marang River Regent"),
    "jeskai_control_netdeck": (
        "Jeskai Control", "It stops everything until it has seven mana for Jeskai Revelation. The hardest of the eight decks to win with.", "Jeskai Revelation"),
}


def _one_by_one(happens: Happening, parts: list[dict[str, Any]]) -> list[Happening]:
    """A spell of several parts, a step for each: the first says it all, the others ("part") have no words. ``parts`` are the
    boards after each but the last. Whom it kills lies there from the first on, and so does its own card. One that ends the
    match is told at once."""
    end = happens.board
    if not parts or min(end["you"]["life"], end["foe"]["life"]) <= 0:
        return [happens]
    fell = {(who, pile): end[who][pile] for who in ("you", "foe") for pile in ("graveyard", "exile")}
    for board in parts:
        stood = {i for who in ("you", "foe") for row in ("creatures", "lands", "others") for i in board[who][row]} | {happens.source}
        for (who, pile), lie in fell.items():
            gone = stood.intersection(lie)
            for side in (board["you"], board["foe"]):
                side.update({row: [i for i in side[row] if i not in gone] for row in ("creatures", "lands", "others")})
            board[who][pile] = [i for i in lie if i in gone or i in board[who][pile]]
            board["cards"].update({i: end["cards"][i] for i in gone})
    first, *rest = [*parts, end]
    return [replace(happens, board=first), *(
        Happening("part", "", board, happens.by, beats=({"kind": "part"},)) for board in rest)]


def _struck_first(things: list[Happening]) -> list[Happening]:
    """What a spell or an ability does to somebody is a beat of its own on the board as it was ("falls"): it gets there, and only then has anybody lost
    life or fallen (two filmers, 2026-12-29: a number fell a third of a second before the bolt). ``item`` is the spell as it lay on the stack, ``targets``
    whom it strikes. Of a spell of several parts each strikes whom it changes, and the first also those it is aimed at and does nothing to."""
    out, was, at = list(things), None, 0
    while at < len(out):
        h = out[at]
        last = at + 1
        while h.kind == "resolve" and last < len(out) and out[last].kind == "part":
            last += 1
        if h.kind == "resolve" and was is not None and was["stack"]:
            item, boards = was["stack"][0], [was, *(step.board or was for step in out[at:last])]
            hits = [_changed_by(old, new, item["targets"]) for old, new in zip(boards, boards[1:])]
            there = {*was["cards"], was["you"]["id"], was["foe"]["id"]}
            hits[0] = [*(t for t in item["targets"] if t in there and not any(t in hit for hit in hits)), *hits[0]]
            for i, hit in enumerate(hits, at):
                if hit:
                    out[i] = replace(out[i], beats=({"kind": "falls", "source": h.source, "targets": hit, "item": item},))
        was, at = out[last - 1].board or was, last
    return out


def _grown(was: dict[str, Any], now: dict[str, Any]) -> list[str]:
    """Who has more +1/+1 counters than before."""
    def of(board: dict[str, Any], i: str) -> int:
        return (board["cards"][i].get("counters") or {}).get("+1/+1", 0)
    return [i for who in ("you", "foe") for i in was[who]["creatures"] if i in now[who]["creatures"] and of(now, i) > of(was, i)]


def _changed_by(was: dict[str, Any], now: dict[str, Any], aimed: Sequence[str]) -> list[str]:
    """Who has left the table between two boards or has been hurt there, who has lost life, and which of ``aimed`` is not what it was."""
    sides, rows = ("you", "foe"), ("creatures", "others", "lands")
    stands = {i for who in sides for row in rows for i in now[who][row]}
    fell = [i for who in sides for row in rows[:2] for i in was[who][row] if i not in stands]
    hurt = [i for who in sides for i in was[who]["creatures"] if i in stands and (now["cards"][i].get("damage") or 0) > (was["cards"][i].get("damage") or 0)]
    bled = [was[who]["id"] for who in sides if now[who]["life"] < was[who]["life"]]
    other = [t for t in aimed if t in was["cards"] and was["cards"][t] != now["cards"].get(t)]
    return list(dict.fromkeys([*(t for t in aimed if t in fell or t in bled or t in other), *fell, *hurt, *bled]))


class _Watched:
    """A port that, on the match's own game, keeps what happens inside a move for ``during``, as each reader sees it. A
    copy is not watched."""

    def apply(self, game: Any, a: Action) -> Result:
        if getattr(game, _WORLD, None) is not None:
            return super().apply(game, a)
        mover = P.PORT.decision(game).seat
        said = {seat: _said(game, seat, a, mover) for seat in _readers(game)}
        moves, asks, ids = dict(said), game.state.pending_choice, _chosen(game, a, mover)
        chosen = [game.state.objects[i].name.removesuffix(" Token") for i in ids or () if isinstance(i, str) and i in game.state.objects]
        told: dict[str, list[Happening]] = {seat: [] for seat in said}
        parts: dict[str, list[dict[str, Any]]] = {seat: [] for seat in said}
        own = {seat: view.board(game, seat) for seat in said} if a.id == "pass" or a.id.startswith("go:") else {}
        hung = {seat: _spells(view.board(game, seat)) for seat in said if seat != mover} if asks is not None else {}
        before = {seat: view.board(game, seat) for seat in said} if asks is not None else {}
        since, lay = len(game.state.event_log), [i for i, o in game.state.objects.items() if o.zone in _UNPLAYED]

        def tell(g: Any, kind: str, source: Optional[str], **facts: Any) -> None:
            for seat in said:
                if kind == "part":
                    parts[seat].append(view.board(g, seat))
                    continue
                if kind != "did":
                    happens = view.happening(g, seat, kind, source, facts)
                    told[seat] += _one_by_one(happens, parts[seat]) if kind == "resolve" else [happens]
                    if kind == "resolve":
                        parts[seat] = []
                    continue
                if asks is not None and ((move := moves[seat]).startswith(("Choose ", "Done: ")) or ids == [] or asks.choice_type == "counter_unless_paid"):
                    words = Words(g, seat)
                    what = came_of(words, g.state.event_log[since:])
                    if what:    # which were chosen is said once: here, or by what came of it
                        by_itself = words.sees(asks.source_id) and (_UNNAMED.match(move) or all(n in what for n in chosen))
                        said[seat] = f"{words.name(asks.source_id) if by_itself else move}: {what}"
                if seat not in own:
                    own[seat] = view.board(g, seat)

        with P.watching(tell):
            result = super().apply(game, a)
        played = {a.source, *(h.source for things in told.values() for h in things if h.kind == "cast")}
        came = [i for i in lay if i not in played and (o := game.state.objects.get(i)) is not None and o.zone == ZoneType.BATTLEFIELD
                and is_creature(o, game.state) and not o.state.face_down]
        for seat, things in told.items():
            first = things[0] if things else None
            if first is not None and _is_the_move(a, first):
                things[0] = Happening("move", first.label if first.kind in ("attack", "block") else said[seat], first.board)
            else:
                things.insert(0, Happening("move", said[seat], own.get(seat) if things else None))
            # "When you do, put a counter on target creature": it happens as it is answered, and was never on the stack; the counter was there from one picture to the next (a filmer, 2026-12-29).
            if seat in before and (grown := _grown(before[seat], things[0].board or view.board(game, seat))):
                item = {"id": f"{asks.source_id}-does", "card": asks.source_id, "name": "", "by": "you" if seat == mover else "foe", "kind": "ability", "text": things[0].label, "targets": grown, "x": None}
                things[0] = replace(things[0], beats=({"kind": "falls", "source": asks.source_id, "targets": grown, "item": item},))
            told[seat] = shown_first(_struck_first(things), came, lambda i: mana_value(game.state.objects[i], game.state))
            # A spell that something is chosen for as it is cast lies on the stack only now: nobody was shown it, and it killed the best creature on the table (Bitter Triumph, 2026-12-29).
            if seat in hung and (cast := [i for i in _spells(told[seat][0].board or view.board(game, seat)) if i not in hung[seat]]):
                told[seat][0] = replace(told[seat][0], ends="cast", source=cast[0][0], targets=cast[0][1])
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


def _spells(board: dict[str, Any]) -> list[tuple[str, tuple[str, ...]]]:
    return [(i["id"], tuple(i["targets"])) for i in board["stack"] if i["kind"] == "spell"]


_UNNAMED = re.compile(r"Choose (a card|\d+ cards)$")


def _chosen(game: Any, a: Action, mover: str) -> Optional[list]:
    """What an answer picks, nothing perhaps; None for a move that is no choice."""
    return list(person(game, mover)["picked"]) if a.kind == "done" else P.selection(a.id) if a.kind == "choose" else None


def _is_the_move(a: Action, first: Happening) -> bool:
    """Whether the first thing that happened is the move itself: the spell it cast, the attack it declared."""
    kind = a.id.partition(":")[0]
    if first.kind in ("attack", "block"):
        return kind == first.kind or a.id == f"go:{first.kind}"
    return first.kind in ("cast", "act") and kind in P._TYPE_OF and first.source == a.source


class _BotPort(_Watched, P.MTGPort):
    def named(self, game: Any, move_id: str) -> Optional[Action]:
        a = super().named(game, move_id)
        return a and Words(game, _readers(game)[0]).moves([a], P.PORT.decision(game).seat)[0]


class _PersonPort(_Watched, HandPort):
    pass


def _readers(game: Any) -> list[str]:
    """Whose eyes the match is told through: the people's, or the first seat's in a match only watched."""
    seats = list(game.state.players)
    return [seat for seat in seats if person(game, seat) is not None] or seats[:1]


class MagicTable(TableGame):
    id, name, port, hand = "mtg", "Magic", _BotPort(), _PersonPort()
    asides = frozenset({"stop", "hold", "mana"})
    waves = frozenset({"pass", "block:"})   # it lets a spell happen, and blocks nothing
    replies = 0         # what they do on their turn is in the matches played on
    #: Nothing in the rules reads what has happened longer ago than the move it happened in.
    passing = {"GameState.event_log": EventLog(), "Interceptors._by_priority": None, "PrioritySystem._zone_abilities": {}}

    def decks(self) -> list[Deck]:
        return [Deck(key, name, line, art=view.picture("art", card)) for key, (name, line, card) in DECKS.items()]

    def first_match(self) -> tuple[str, str]:
        return "mono_red_netdeck", "sc32_2026_02_03_4th_izzet_lessons_netdeck"  # Regular's red wins 35 of 40, against Golgari 17

    def printed(self) -> dict[str, Any]:
        return CARDS

    def deal(self, setup: Setup) -> Dealt:
        def start(game: Any) -> None:
            P.PORT.start(game)
            for seat in {setup.you, setup.guest} - {None}:
                sit(game, list(game.state.players)[seat])

        return deal_from(registry, setup, start)

    def board(self, game: Any, seat: str) -> dict[str, Any]:
        return view.board(game, seat)

    def tell(self, board: dict[str, Any]) -> str:
        return tell(board)

    def changes(self, before: dict[str, Any], after: dict[str, Any]) -> list[str]:
        return [said for said in telling.changes(before, after, _UNSAID) if not said.endswith("may leave your hand")]

    def line(self, moves: Sequence[Action]) -> list[str]:
        """Who attacks and who blocks is said once, when it is declared."""
        declared = any(a.id in ("go:attack", "go:block") for a in moves)
        return [a.label for a in moves if not declared or a.kind not in ("send", "home", "guard", "unguard")]

    def glance(self, game: Any, seat: str) -> float:
        """A match played on takes a tenth of a second here, and a main phase has the most ways to go."""
        d = P.PORT.decision(game)
        return 2.0 if d is not None and d.kind == "main" else 1.0

    def trust(self, game: Any, seat: str) -> float:
        d = P.PORT.decision(game)
        return KEEPS if d is not None and d.kind == "mulligan" else AHEAD

    def lines(self, game: Any, seat: str, deck: str, seconds: float, seed: int) -> list[tuple[Action, ...]]:
        """What Hard would do first, then the best other ways to go about it (``advice.ways``), as a person makes them."""
        me = person(game, seat)
        if me is not None and me["divide"]:     # our bots leave the order of their damage to the rules
            return [(a,) for a in self.hand.legal(game, self.hand.decision(game)) if a.kind == "first"]
        with uncollected():
            at = dict(P.placed(game, seat))
            lines: dict[frozenset, tuple[Action, ...]] = {}
            for way in advice.ways(game, seat, deck, seconds, seed, LINES):
                said = self._offered(game, seat, _by_hand(way, at), seed)
                if said:
                    lines.setdefault(frozenset(a.id for a in said), said)
            return list(lines.values())

    def _offered(self, game: Any, seat: str, line: Sequence[Action], seed: int) -> tuple[Action, ...]:
        """The line as the person at ``seat`` is offered it, move by move, as far as they are; what of it needs an answer of the
        other side is played as if that let it all happen."""
        world, said = fork_for_seat(game, seat, self.port, random.Random(seed)), []
        for wanted in line:
            _waved_on(world, seat)
            for a in _marked(world, seat, wanted):
                d = self.hand.decision(world)
                here = None if d is None or d.seat != seat else next((o for o in self.hand.legal(world, d) if o.id == a.id), None)
                if here is None or here.disabled_reason or not self.hand.apply(world, here).ok:
                    return tuple(said)
                said.append(here)
        return tuple(said)

    def play_line(self, game: Any, seat: str, line: Sequence[Action]) -> bool:
        for a in line:
            _waved_on(game, seat)
            d = self.hand.decision(game)
            if d is None or d.seat != seat or not self.hand.apply(game, a).ok:
                return False
        return True

    def play_out(self, game: Any, seat: str, seed: int) -> float:
        with uncollected():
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

    def prices(self, game: Any, action: Action, seat: str) -> list[str]:
        """A spell that is not on the stack yet asks which creature gets the counter, or which card goes: it killed its target whatever the answer, and nothing of that was shown (a filmer, 2026-12-29)."""
        asks = game.state.pending_choice
        spell = None if asks is None or asks.player != seat or action.kind != "cast" else game.state.objects.get(asks.source_id)
        if spell is None or spell.zone in (ZoneType.STACK, ZoneType.BATTLEFIELD):
            return []
        return [a.id for a in self.hand.legal(game, self.hand.decision(game)) if not a.disabled_reason][:8]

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
            if not result.ok or d is None or d.seat == seat or d.kind != "respond":
                break
            sure = False        # in this deal they hold something to answer with
            if game.stack.is_empty():
                break
            self.port.apply(game, Action("pass", "", "pass"))
        if _dice(game) != dice:
            object.__setattr__(game, _RANDOM, True)
        now = _moment(game)
        return result, sure and (now == moment or (not armed and now[0] == moment[0]))


def _waved_on(world: Any, seat: str) -> None:
    """The other side answers nothing that ``seat`` does, and blocks as the quick player blocks."""
    for _ in range(100):
        d = P.PORT.decision(world)
        if d is None or d.seat == seat or d.kind not in ("respond", "block"):
            return
        P.PORT.apply(world, quick.defends(world, d))


def _marked(world: Any, seat: str, a: Action) -> list[Action]:
    """A person chooses several things one by one, some of them already."""
    d = P.PORT.decision(world)
    if a.kind != "choose" or d is None or d.seat != seat or d.kind not in ("choice", "target") or open_choice(world, seat)[2] <= 1:
        return [a]
    wanted, picked = P.selection(a.id), person(world, seat)["picked"]
    marks = [("drop", i) for i in picked if i not in wanted] + [("pick", i) for i in wanted if i not in picked]
    return [Action(f"{verb}:{json.dumps(i, separators=(',', ':'))}", "", "mark") for verb, i in marks] + [Action("done", "", "done")]


def _by_hand(made: Sequence[tuple[str, Action]], placed: dict[str, str]) -> tuple[Action, ...]:
    """What the bot did at each kind of decision, as the person's port takes it: creatures are put forward one at a
    time beside those already ``placed``, and an attack or the end of the turn needs no pass before it."""
    line: list[Action] = []
    for i, (kind, a) in enumerate(made):
        later = [b for _, b in made[i + 1:]]
        if kind == "main" and a.id == "pass":
            if any(b.id != "pass" and b.kind != "choose" and (b.kind != "attack" or b.attackers) for b in later):
                line += [_TO_COMBAT] if later[0].kind == "attack" and not later[0].attackers else []
            else:
                return (*line, _END)
        elif kind == "attack":
            line += _put(("send", "home"), placed, dict(zip(a.attackers, a.targets)))
            line.append(_GO)
        elif kind == "block":
            line += _put(("guard", "unguard"), placed, dict(a.blocks))
            line.append(Action("go:block", "", "block"))
        else:
            line.append(a)
    return tuple(line)


def _put(verbs: tuple[str, str], placed: dict[str, str], wanted: dict[str, str]) -> list[Action]:
    """The moves from the creatures as ``placed`` to those ``wanted``: {creature: what it is put before}."""
    out, back = verbs
    return [Action(f"{out}:{c}>{t}", "", out, source=c, targets=(t,)) for c, t in wanted.items() if placed.get(c) != t] + [
        Action(f"{back}:{c}", "", back, source=c) for c in placed if c not in wanted]


def _moment(game: Any) -> tuple:
    return game.turn_manager.turn_number, step_name(game)


_RANDOM = "_table_random"


def _dice(game: Any) -> Any:
    rng = getattr(game.state, "_rng", None)
    return None if rng is None else rng.getstate()


GAME = MagicTable()
