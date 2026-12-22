"""Cats on the server: one pure-core game per session, every move one ``cats_core.apply``.

The session holds its Cats game in attributes this module sets; tests and
routes read them through ``cats_state`` and ``seat_of``:

- ``_cats_state``: the core state (``src/engine/cats_core.py``);
- ``_cats_seats``: the player ids in seat order (seat ``i`` is ``session.player_ids[i]``;
  against the bot the person is seat 0, which leads the odd rounds);
- ``_cats_cards`` and ``_cats_commanders``: each card id's definition and each
  seat's Commander definition, for the rules text and flavor sent to the client;
- ``_cats_last_trick``: the last ``TrickResolved`` and the ``Claimed`` that followed it;
- ``_cats_bots``: the bot of each bot seat, by player id (``src.ai.cats.bot.Bot``):
  Regular at Easy and Medium, Hard at Hard and Ultra.

The shared ``session.game`` stays the session's shell (players, ``start_game``,
the turn manager); nothing here reads its zones. The core's seed is one draw
from the shared game's RNG (``_get_rng``), so a seeded ``state.rng_seed`` replays
the game (unseeded, that RNG takes its seed once from Python's global generator).
Each bot's generator comes from the core's seed and its seat (``seed_for``), so
the bots replay too.

A seat's bot is built once and kept for the whole game: Hard keeps what its
seat has seen. At each of that seat's decisions it is handed a ``CatsGame``
around the session's state (``_bot_game``: the state only, no reference to the
session), it answers with an action the port lists, and that action is taken
through ``_take`` as a person's move is. The server alone gives Hard a wall
ceiling (``hard.SERVER_CEILING_S``).

A person's request is refused before the core is asked when another seat owes
the move; otherwise the core's ``check`` is the answer. A taken move writes one
log line per core event (``log_line``), then the bot seats move until a person
owes the move or the game is over. When ``to_move`` is None the loser is marked
lost on the shared players and the session is finished.
"""

from __future__ import annotations

import asyncio
import dataclasses
import time
from typing import TYPE_CHECKING, Any, Optional

from src.ai.cats import hard
from src.ai.cats.bot import Bot
from src.ai.cats.port import PORT, SEATS, CatsGame, core_action
from src.ai.core.seeds import bot_rng, seed_for
from src.engine import cats_core as C
from src.server.bot_room import give_way
from src.server.models import GameLogEntry

from .base import ModeAdapter, broadcast_state, fits_log_line

if TYPE_CHECKING:
    from src.server.models import PlayerActionRequest
    from src.server.session import GameSession


# The bot each requested level seats: Regular at Easy and Medium, Hard at Hard
# and Ultra. Ultra seats no external agent in Cats; it plays Hard in-process.
_BOT_LOGIC_FOR_LEVEL = {"easy": "regular", "medium": "regular", "hard": "hard", "ultra": "hard"}


def _bot_logic(level: Any) -> str:
    name = str(getattr(level, "value", level)).strip().lower()
    if name not in _BOT_LOGIC_FOR_LEVEL:
        raise ValueError(f"Unknown Cats difficulty: {level!r}")
    return _BOT_LOGIC_FOR_LEVEL[name]


# ── The session's game ──────────────────────────────────────────────────────


def cats_state(session: "GameSession") -> Optional[C.CatsState]:
    """The session's core state; None before ``setup_game``."""
    return getattr(session, "_cats_state", None)


def seat_of(session: "GameSession", player_id: Optional[str]) -> Optional[int]:
    """The seat (0 or 1) a player id sits in; None for anyone else."""
    seats = getattr(session, "_cats_seats", ())
    return seats.index(player_id) if player_id in seats else None


def _take(session: "GameSession", action: C.Action) -> None:
    """Apply one action, keep the last trick and write its log lines. A refused action is a bug."""
    before = session._cats_state
    step = C.apply(before, action)
    if not step.ok:
        raise RuntimeError(f"Cats refused {action}: {step.reason}")
    session._cats_state = step.state
    round_now = before.round
    for event in step.events:
        if isinstance(event, C.TrickResolved):
            session._cats_last_trick = (event, None)
        elif isinstance(event, C.Claimed):
            session._cats_last_trick = (session._cats_last_trick[0], event)
        line = log_line(session, event, round=round_now)
        if line is not None:
            session._game_log.append(line)
        if isinstance(event, C.RoundEnded):
            round_now = event.round + 1


def _bot_game(session: "GameSession") -> CatsGame:
    """What a bot is handed at its decision: the port's game around the session's state, and nothing else."""
    return CatsGame(session._cats_state)


def _bot_move(session: "GameSession") -> bool:
    """The bot seat that owes the move makes it; False when a person owes it or the game is over."""
    turn = C.to_move(session._cats_state)
    if turn is None:
        return False
    bot = session._cats_bots.get(session._cats_seats[turn[0]])
    if bot is None:
        return False
    game = _bot_game(session)
    action = core_action(game.state, bot.decide(game, PORT.decision(game), PORT))
    if isinstance(action, str):
        raise RuntimeError(f"Cats bot {bot.seat} named no move: {action}")
    _take(session, action)
    return True


def _finish_if_over(session: "GameSession") -> None:
    """Once the core's game is over: the loser is marked lost (nobody on a draw), then the match finishes."""
    state = session._cats_state
    if session.is_finished or C.to_move(state) is not None:
        return
    winner = C.outcome(state).winner
    if winner is not None:
        session.game.state.players[session._cats_seats[1 - winner]].has_lost = True
    session.finish_match()


def _drive_bots(session: "GameSession") -> None:
    while _bot_move(session):
        pass
    _finish_if_over(session)


def _action(request: "PlayerActionRequest", seat: int) -> C.Action | str:
    """The core action a request asks for, or the reason it names none."""
    if request.action_type == "CATS_PLAY_CARD":
        if not request.card_id:
            return "Choose a card to play."
        return C.Action(C.PLAY, seat, card=request.card_id)
    if request.action_type == "CATS_CHOOSE_PILE":
        name = request.pile_name or ""
        pile = name.removeprefix("pile_")
        if pile not in C.PILES:
            return f"There is no pile called {name!r}."
        return C.Action(C.CLAIM_PILE, seat, pile=pile)
    return f"Unknown Cats action: {request.action_type}"


def _wait_words(session: "GameSession", seat: int, phase: str) -> str:
    """What a person reads when another seat owes the move."""
    other = session._cats_seats[seat]
    who = "your opponent" if other in session.human_players else "the bot"
    if phase == C.CLAIM:
        return f"Wait for {who} to claim the trick."
    return f"Wait for {who}'s card."


# ── The log ─────────────────────────────────────────────────────────────────

_PILE_WORD = {C.TERRITORY: "Territory", C.NAP: "Nap", C.SNACK: "Snack", C.ATTENTION: "Attention"}
_TEST_WORDS = {C.LOWEST: "lowest Value", C.HIGHEST: "highest Value", C.FEWER_HAND: "fewer cards in hand",
               C.MORE_PILES: "more pile cards", C.FEWER_PILES: "fewer pile cards"}


def _fit(*texts: str) -> str:
    """The first text that fits a log line (8 words); the last one otherwise."""
    return next((t for t in texts if fits_log_line(t)), texts[-1])


def _plural(n: int, word: str) -> str:
    return f"{n} {word}" if n == 1 else f"{n} {word}s"


def log_line(session: "GameSession", event: Any, round: Optional[int] = None) -> Optional[GameLogEntry]:
    """The log line for one core event: an icon key, at most 8 words, its numbers in the text.

    Seats are named by ``session.player_names``. No line names a card the other
    seat cannot see: a draw gives its count and its cause, a peek whose hand
    was seen. ``turn`` is the round (the event's own when it has one).
    Icon keys: ``play``, ``set``, ``discard``, ``draw`` and ``turn`` from the
    kit, and ``trick``, ``claim``, ``attention``, ``score``, ``peek``,
    ``shuffle`` and ``end``.
    """
    state = session._cats_state
    seats = session._cats_seats

    def pid(seat: Optional[int]) -> Optional[str]:
        return None if seat is None else seats[seat]

    def name(seat: int) -> str:
        return session.player_names.get(seats[seat], f"Seat {seat + 1}")

    def card(cid: str) -> str:
        return state.spec(cid).name

    def line(text: str, icon: str, seat: Optional[int], cards=()) -> GameLogEntry:
        turn = getattr(event, "round", None) or round or state.round
        return GameLogEntry(
            turn=min(turn, C.ROUNDS), text=text, event_type=type(event).__name__, player=pid(seat),
            timestamp=time.time(), icon=icon, card_ids=[c for c in cards if c],
        )

    if isinstance(event, C.CardPlayed):
        who, what = name(event.seat), card(event.card)
        return line(_fit(f"{who} played {what}.", f"{who}: {what}.", f"{what} was played."),
                    "play", event.seat, [event.card])

    if isinstance(event, C.TrinketPlayed):
        who, what, pile = name(event.seat), card(event.card), _PILE_WORD[event.pile]
        if event.attached:
            return line(_fit(f"{who} attached {what} to {pile}.", f"{who}: {what} on {pile}.",
                             f"{what} attached to {pile}."), "set", event.seat, [event.card])
        return line(_fit(f"{who} discarded {what}: {pile} holds no more Trinkets.",
                         f"{what} discarded: {pile} holds no more Trinkets."), "discard", event.seat, [event.card])

    if isinstance(event, C.TrickResolved):
        cards = [p[1] for p in (event.pounce, event.counter) if p is not None]
        if event.winner is None:
            text = "Two Trinkets: no one won the trick." if cards else "No cards left: no one won."
            return line(text, "trick", None, cards)
        who = name(event.winner)
        if event.forfeit:
            if len(cards) == 2:
                text = _fit(f"{who} won: a Trinket forfeits the trick.", f"{who} won: a Trinket forfeits.")
            else:
                text = _fit(f"{name(1 - event.winner)} had no card: {who} won.", f"{who} won: no card to beat.")
            return line(text, "trick", event.winner, cards)
        rule = event.rule if event.rule in C.CATEGORIES else _TEST_WORDS[event.rule]
        if event.tie:
            text = _fit(f"{who} won: {rule}, tie to {event.tie}.", f"{who} won the tie: {event.tie}.",
                        f"{who} won the trick.")
        else:
            won, lost = event.values if event.winner == event.pounce[0] else reversed(event.values)
            text = _fit(f"{who} won: {rule}, {won} vs {lost}.", f"{who} won the trick.")
        return line(text, "trick", event.winner, cards)

    if isinstance(event, C.Claimed):
        who, pile, points = name(event.seat), _PILE_WORD[event.pile], f"{event.points:+d}"
        texts = {
            None: (f"{who} claimed into {pile}: {points}.",),
            C.FORCED_BY_SNACK: (f"Own Snack forced {who} into Snack: {points}.",
                                f"Own Snack forced Snack: {points}."),
            C.FORCED_SNACK_FULL: (f"Snack full: {who}'s claim went to Attention.",
                                  "Snack full: the claim went to Attention."),
            C.FORCED_NO_ROOM: (f"No room: {who}'s claim went to Attention.",
                               "No room: the claim went to Attention."),
            C.FORCED_ONE_PILE: (f"Only {pile} had room: {who} claimed it, {points}.",
                                f"Only {pile} had room: {points}."),
        }[event.forced]
        return line(_fit(*texts), "claim", event.seat, event.cards)

    if isinstance(event, C.Drew):
        who, cards = name(event.seat), _plural(event.count, "card")
        if event.cause == "refill":
            return line(_fit(f"{who} drew {event.count} to refill.", f"Refill: {cards}."), "draw", event.seat)
        return line(_fit(f"{who} drew {event.count} ({event.cause}).", f"{who} drew {cards}."),
                    "draw", event.seat, [event.card])

    if isinstance(event, C.Shuffled):
        return line(_fit(f"{name(event.seat)} shuffled {event.count} discards into the library.",
                         f"{event.count} discards shuffled into the library."), "shuffle", event.seat)

    if isinstance(event, C.Marked):
        who = name(event.seat)
        return line(_fit(f"{who} gained {event.count} Attention ({event.cause}).",
                         f"{who} gained {event.count} Attention."), "attention", event.seat, [event.card])

    if isinstance(event, C.Scored):
        who, points = name(event.seat), _plural(event.points, "point")
        return line(_fit(f"{who} gained {points} ({event.cause}).", f"{who} gained {points}."),
                    "score", event.seat, [event.card])

    if isinstance(event, C.Peeked):
        who, other = name(event.seat), name(1 - event.seat)
        return line(_fit(f"{who} looked at {other}'s hand.", f"{who} looked at the other hand."),
                    "peek", event.seat, [event.card])

    if isinstance(event, C.RoundEnded):
        return line(f"Round {event.round} ended.", "turn", None)

    if isinstance(event, C.GameEnded):
        a, b = event.totals
        if event.winner is None:
            return line(f"Draw, {a} to {b}.", "end", None)
        won, lost = event.totals[event.winner], event.totals[1 - event.winner]
        who = name(event.winner)
        on = " on Attention" if won == lost else ""
        return line(_fit(f"{who} won{on}, {won} to {lost}.", f"{who} won the game."), "end", event.winner)

    return None


# ── What the client is sent ─────────────────────────────────────────────────

_PHASE = {C.POUNCE: "pounce", C.COUNTER: "counter_pounce", C.CLAIM: "claim", C.OVER: "pounce"}
_CARD_TYPE = {C.CAT: "Cat", C.MOOD: "Mood", C.SNACK_CARD: "Snack", C.TRINKET: "Trinket", C.COMMANDER: "Commander"}


def _effect_dto(effect: Any) -> dict:
    """One of the core's effects as JSON: its type's name and its fields, a tuple as a list."""
    fields = dataclasses.asdict(effect)
    return {"type": type(effect).__name__,
            **{k: list(v) if isinstance(v, tuple) else v for k, v in fields.items()}}


def _card_dto(cid: str, spec: C.CardSpec, definition: Any) -> dict:
    """A visible card: its stats, its texts, and its effect data (``effects``; a Trinket's ``attaches``)."""
    dto = {
        "id": cid,
        "name": spec.name,
        "value": spec.value,
        "category": spec.category,
        "card_type": _CARD_TYPE[spec.kind],
        "text": definition.text,
        "tapped": False,
        "flavor": definition.flavor,
        "sneaky": spec.sneaky,
        "effects": [_effect_dto(e) for e in spec.effects],
    }
    if spec.pile is not None:
        dto["attaches"] = spec.pile  # the pile a Trinket attaches to
    return dto


def _hidden(index: int) -> dict:
    """A card of the other seat's hand that the viewer has not seen: its id names nothing."""
    return {"id": f"hidden-{index}", "name": "Hidden Cat", "value": 0, "card_type": "Cat", "tapped": False}


# ── The board's numbers, every one from the core's own functions ────────────

# ``cats_core.apply`` for a move that is only looked at, never taken. Bound once, apart from the
# ``C.apply`` that ``_take`` calls, so a test that watches ``C.apply`` sees taken moves only
# (``test_cats_server_core``'s ``recorded``).
_what_if = C.apply


def _scores(state: C.CatsState, seat: int) -> dict:
    """The seat's running score (``cats_core.score``) and each scoring pile's cap (``cats_core.cap``)."""
    s = C.score(state, seat)
    piles = {pile: {"points": getattr(s, pile), "cap": C.cap(state, seat, pile)} for pile in C.SCORING_PILES}
    return {**piles, "bonus": s.bonus, "attention": s.attention, "total": s.total}


def _laid(state: C.CatsState, seat: int, pile: str, cards: tuple[str, ...]) -> dict:
    """The pile, and what laying ``cards`` into it adds to the seat's total (``cats_core.score`` before and after)."""
    mine = state.seats[seat]
    index = C.PILES.index(pile)
    grown = dataclasses.replace(
        mine, piles=tuple(held + cards if i == index else held for i, held in enumerate(mine.piles)))
    after = dataclasses.replace(state, seats=tuple(grown if s == seat else state.seats[s] for s in (0, 1)))
    return {"pile": pile, "points": C.score(after, seat).total - C.score(state, seat).total}


def _forced_claim(state: C.CatsState, seat: int, cid: str) -> dict:
    """Where a trick the seat wins with its own Snack ``cid`` is claimed, and what that claim adds to its total.

    A win with an own Snack is always forced (rule 6: Snack while it has room,
    else Attention). The pile and the cards are ``cats_core.forced_claim``'s:
    at a Counter, the real Pounce card and ``cid`` (``cid`` alone after a
    Trinket Pounce), which is exact; at a Pounce, where the Counter is not
    known, two copies of ``cid``. As ``src/ai/cats/plans.py``'s
    ``_forced_gain`` does, those cards are laid into that pile and the score is
    read before and after: the pile's points and every standing effect, not the
    claimed cards' own effects as they enter.
    """
    pile, cards = C.forced_claim(state, seat, cid)
    return _laid(state, seat, pile, cards)


def _claim_preview(state: C.CatsState, seat: int) -> Optional[dict]:
    """What a claim would score for ``seat``; None unless it owes a claim or holds an own Snack at its card.

    - ``piles``, while the seat owes a claim: each pile's ``points`` (the
      seat's total after ``apply`` of that claim, minus its total before) or
      ``reason`` (``check``'s words, which the server answers that claim with).
    - ``forced``, while the seat owes a Pounce or a Counter and holds own Snack
      cards: by card id, the pile a win with it would force the claim into and
      the points that claim would add (``_forced_claim``).
    """
    turn = C.to_move(state)
    if turn is None or turn[0] != seat:
        return None
    if turn[1] == C.CLAIM:
        before = C.score(state, seat).total
        piles = {}
        for pile in C.PILES:
            action = C.Action(C.CLAIM_PILE, seat, pile=pile)
            reason = C.check(state, action)
            points = None if reason else C.score(_what_if(state, action).state, seat).total - before
            piles[pile] = {"points": points, "reason": reason}
        return {"piles": piles, "forced": None}
    snacks = [cid for cid in state.seats[seat].hand if state.spec(cid).kind == C.SNACK_CARD]
    if not snacks:
        return None
    return {"piles": None, "forced": {cid: _forced_claim(state, seat, cid) for cid in snacks}}


class CatsModeAdapter(ModeAdapter):
    """Cats: the core game, a bot on each bot seat, the ``cats`` payload and ``last_trick``."""

    async def setup_game(self, session: "GameSession") -> None:
        from src.cards.cats.CATS.decks import CATS_DECKS
        from src.engine.turn_state import _get_rng

        seats = list(session.player_ids)
        decks = tuple(CATS_DECKS[session.deck_id_by_player[pid]] for pid in seats)
        session._cats_seats = seats
        session._cats_commanders = tuple(commander for commander, _ in decks)
        session._cats_cards = {
            C.card_id(seat, index): definition
            for seat, (_, cards) in enumerate(decks)
            for index, definition in enumerate(cards)
        }
        session._cats_last_trick = None
        seed = _get_rng(session.game.state).getrandbits(32)
        session._cats_state = C.new_game(decks, seed)

        bots: dict[str, Bot] = {}
        for seat, pid in enumerate(seats):
            if pid in session.human_players:
                continue
            profile = session.ai_profiles_by_player.get(pid) or {}
            level = profile.get("difficulty") or session.ai_difficulty or "medium"
            bots[pid] = Bot(SEATS[seat], _bot_logic(level), bot_rng(seed_for(seed, "cats bot", seat)),
                            ceiling=hard.SERVER_CEILING_S)
        session._cats_bots = bots

        if session.mode == "human_vs_bot":
            _drive_bots(session)  # the bot's round-1 Pounce

    async def run_game_loop(self, session: "GameSession") -> None:
        """Bot against bot: play round by round, one ``CATS_ROUND_END`` frame per round.

        Against a person: send the first state and return; ``handle_action``
        moves the game from there.
        """
        if session.mode != "bot_vs_bot":
            if session.on_state_change:
                for pid in session.human_players:
                    if session.player_sockets.get(pid):
                        await session.on_state_change(pid, session.get_client_state(pid).model_dump())
            return

        while not session.is_finished:
            played = session._cats_state.round
            while not session.is_finished and session._cats_state.round == played and _bot_move(session):
                pass
            _finish_if_over(session)
            if session.record_actions_for_replay:
                for round_number in range(played, min(session._cats_state.round, C.ROUNDS + 1)):
                    session._record_frame(action={
                        "kind": "action_processed",
                        "action_type": "CATS_ROUND_END",
                        "data": {"round_number": round_number},
                    })
            await broadcast_state(session)
            if not session.is_finished and session.spectator_delay_ms > 0:
                await asyncio.sleep(session.spectator_delay_ms / 1000.0)
            await give_way(session)

    async def handle_action(self, session: "GameSession", request: "PlayerActionRequest") -> tuple[bool, str]:
        """Take a person's ``CATS_PLAY_CARD`` or ``CATS_CHOOSE_PILE``, or refuse it with a reason."""
        state = cats_state(session)
        if state is None:
            return False, "The game has not started."
        seat = seat_of(session, request.player_id)
        if seat is None:
            return False, "You are not playing in this match."
        turn = C.to_move(state)
        if turn is None:
            return False, "The game is over."
        if turn[0] != seat:
            return False, _wait_words(session, *turn)
        action = _action(request, seat)
        if isinstance(action, str):
            return False, action
        reason = C.check(state, action)
        if reason is not None:
            return False, reason
        # No await from reading the state to storing the last bot move.
        _take(session, action)
        _drive_bots(session)
        session._record_frame(action=request.model_dump())
        await broadcast_state(session)
        return True, "Action accepted"

    def client_fields(self, session: "GameSession", game_state: Any, viewer_id: Optional[str]) -> dict[str, Any]:
        """The ``cats`` payload and ``mode_state`` (the shapes ``games/catsView.ts`` reads).

        ``mode_state`` holds ``last_trick``, and the board's numbers: ``scores``
        (each seat's running score and caps), ``trinkets`` (each seat's attached
        Trinkets by pile, and its Trinket cap), ``marks`` (each seat's Attention
        marks) and ``claim`` (``_claim_preview``, for the viewer's seat).
        Seats are relative to the viewer; a viewer who is not seated (a Watch
        spectator) sees seat 0 as "me". The other seat's hand is one
        placeholder per card, except the cards the viewer has seen.
        """
        state = cats_state(session)
        if state is None:
            return {}
        me = seat_of(session, viewer_id)
        me = 0 if me is None else me
        seats = session._cats_seats

        def rel(seat: Optional[int]) -> Optional[str]:
            return None if seat is None else ("me" if seat == me else "opponent")

        def card(cid: str) -> dict:
            return _card_dto(cid, state.spec(cid), session._cats_cards[cid])

        def seat_payload(seat: int) -> dict:
            s = state.seats[seat]
            known = () if seat == me else state.seats[me].known
            commander = session._cats_commanders[seat]
            return {
                "hand": [card(cid) if seat == me or cid in known else _hidden(i) for i, cid in enumerate(s.hand)],
                "hand_size": len(s.hand),
                "piles": {pile: [card(cid) for cid in s.pile(pile)] for pile in C.PILES},
                "commander": None if commander is None else _card_dto(f"commander-{seat}", s.commander, commander),
            }

        trick = state.trick
        pounce_spec = state.spec(trick.pounce) if trick.pounce else None
        installed = None
        if pounce_spec is not None and pounce_spec.kind != C.TRINKET:
            installed = pounce_spec.category or "Sleek"
        game_over = state.phase == C.OVER or session.is_finished
        cats: dict[str, Any] = {
            "round_number": min(state.round, C.ROUNDS),
            "phase": _PHASE[state.phase],
            "lead_player": rel(state.lead),
            "current_trick": {
                "pounce_card": card(trick.pounce) if trick.pounce else None,
                "counter_card": card(trick.counter) if trick.counter else None,
                "winner": rel(trick.winner),
                "installed_rule": installed,
            },
            "player": seat_payload(me),
            "opponent": seat_payload(1 - me),
            "game_over": game_over,
        }
        if game_over:
            scores = [C.score(state, seat) for seat in (0, 1)]
            cats["final_scores"] = {
                rel(seat): {"territory": s.territory, "nap": s.nap, "snack": s.snack, "attention": s.attention,
                            "total": s.total, "bonus": s.bonus}
                for seat, s in enumerate(scores)
            }

        last_trick = None
        if session._cats_last_trick is not None:
            done, claim = session._cats_last_trick

            def play(p):
                return None if p is None else {"seat": rel(p[0]), "card": card(p[1])}

            last_trick = {
                "round": done.round,
                "pounce": play(done.pounce),
                "counter": play(done.counter),
                "rule": done.rule,
                "set_by": done.set_by,
                "values": list(done.values) if done.values is not None else None,
                "tie": done.tie,
                "winner": rel(done.winner),
                "forfeit": done.forfeit,
                "pile": claim.pile if claim else None,
                "points": claim.points if claim else None,
                "forced": claim.forced if claim else None,
            }

        def by_seat(value) -> dict:
            return {"me": value(me), "opponent": value(1 - me)}

        def trinkets(seat: int) -> dict:
            s = state.seats[seat]
            return {"piles": {pile: [card(cid) for cid in s.trinkets(pile)] for pile in C.PILES},
                    "cap": C.trinket_cap(state, seat)}

        return {
            "cats": cats,
            "mode_state": {
                "last_trick": last_trick,
                "scores": by_seat(lambda seat: _scores(state, seat)),
                "trinkets": by_seat(trinkets),
                "marks": by_seat(lambda seat: state.seats[seat].marks),
                "claim": _claim_preview(state, me),
            },
            "player_fields": {
                pid: {"hand_size": len(state.seats[seat].hand), "library_size": len(state.seats[seat].library)}
                for seat, pid in enumerate(seats)
            },
        }
