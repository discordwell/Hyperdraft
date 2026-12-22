import sys
sys.path.insert(0,'/tmp/mtg/tools')
from edit import edit
M='src/table/match.py'
edit(M,
("""    moves: int
    step: dict[str, int]
""","""    moves: int
    step: dict[str, int]
    seat: str  # whose move it was
"""),
("""        self.seen: dict[str, list[Step]] = {self.you: []}
        if self.guest is not None:
            self.seen.setdefault(self.guest, [])
""","""        self._seen: dict[str, list[Step]] = {self.you: []}  # ``seen``, with the steps of the move being made
        if self.guest is not None:
            self._seen.setdefault(self.guest, [])
        self.seen: dict[str, list[Step]] = {}  # what each reader has been shown: whole moves only
"""),
("""        self._add(None, "deal", "The cards are dealt")
        self._settle()

""","""        self._add(None, "deal", "The cards are dealt")
        self._settle()
        self._publish()

"""),
("""        return None if self._past and self.ended is None else self._undo_refusal
""","""        if not self._past or self.ended is not None:
            return self._undo_refusal
        return "The other side is to move" if self.bot_to_move else None
"""),
("""        worlds, moves = [self._deal_again(me, 0)], []
""","""        worlds, moves, certain = [self._deal_again(me, 0)], [], True
"""),
("""            if move.chance and len(worlds) == 1:  # from here on the deals may part
                for world in range(1, PREVIEW_WORLDS):
                    worlds.append(self._deal_again(me, world))
                    for made in moves:
                        self._make(worlds[-1], made)
            before = [(fork(game), ids.copy()) for game, ids in worlds]
            there = [self._in(world, me, move_id) for world in worlds]
            refusals = [self._make(world, here) if here else "Something hidden decides that"
                        for world, here in zip(worlds, there)]
            reason = next((r for r in refusals if r), None)
            if reason:
                worlds = before
                break
            moves.append(move)
""","""            if move.chance and len(worlds) == 1:
                worlds += self._other_deals(me, moves)
            before = [(fork(game), ids.copy()) for game, ids in worlds]
            made = [self._make(world, me, move_id) for world in worlds]
            if len(worlds) == 1 and not made[0][0] and self.rules.shows(before[0][0], worlds[0][0], me):
                others = self._other_deals(me, moves)  # it turned something up: see what the other deals say
                before += [(fork(game), ids.copy()) for game, ids in others]
                made += [self._make(world, me, move_id) for world in others]
                worlds += others
            reason = next((refusal for refusal, _ in made if refusal), None)
            if reason:
                worlds = before
                break
            certain = certain and all(sure for _, sure in made)
            moves.append(move)
"""),
("""        return {"played": len(moves), "reason": reason, "sure": len(worlds) == 1, "moves": moves, "board": agreed(boards)}
""","""        return {"played": len(moves), "reason": reason, "sure": certain and len(worlds) == 1, "moves": moves,
                "board": agreed(boards)}
"""),
("""            move = self._in(world, seat, move_id)
            if move is None or self._make(world, move):
                return []
""","""            if self._make(world, seat, move_id)[0]:
                return []
"""),
("""    def _in(self, world: tuple[Any, Counter],""","""    def _other_deals(self, seat: str, moves: list[Action]) -> list[tuple[Any, Counter]]:
        \"\"\"The further deals a preview looks at, with ``moves`` made in each.\"\"\"
        worlds = [self._deal_again(seat, n) for n in range(1, PREVIEW_WORLDS)]
        for world in worlds:
            for made in moves:
                self._make(world, seat, made.id)
        return worlds

    def _in(self, world: tuple[Any, Counter],"""),
("""    def _make(self, world: tuple[Any, Counter], move: Action) -> Optional[str]:
        with counted(world[1]):
            try:
                result = self.rules.hand.apply(world[0], move)
            except Exception:  # the move itself will say so if it is made
                log.exception("preview of %s broke in match %s", move.id, self.id)
                return "This move cannot be shown"
        return None if result.ok else result.reason
""","""    def _make(self, world: tuple[Any, Counter], seat: str, move_id: str) -> tuple[Optional[str], bool]:
        \"\"\"Make a move there: why it is refused, or None; and whether what came of it is sure.\"\"\"
        move = self._in(world, seat, move_id)
        if move is None:
            return "Something hidden decides that", False
        with counted(world[1]):
            try:
                result, sure = self.rules.foresee(world[0], move, seat)
            except Exception:  # the move itself will say so if it is made
                log.exception("preview of %s broke in match %s", move.id, self.id)
                return "This move cannot be shown", False
        return None if result.ok else result.reason, sure
"""),
("""        with self._hand_on:
            return self._take(move, self.rules.port.decision(self.game).seat)
""","""        with self._hand_on:
            refused = self._take(move, self.rules.port.decision(self.game).seat)
            self._publish()
            return refused
"""),
("""            move = choices[-1]
        with self._hand_on:
""","""            move = choices[-1]
        move = next((a for a in choices if a.id == move.id), move)  # in the table's words, not the bot's
        with self._hand_on:
"""),
("""                self._bar(move.id)  # refused: it must not be asked for again
        return True
""","""                self._bar(move.id)  # refused: it must not be asked for again
            self._publish()
        return True
"""),
("""        past = _Past(before, ids_before, len(self.moves), {who: len(steps) for who, steps in self.seen.items()})
        self.moves.append(move.id)
        self.log.append(move.id)
        self._add(seat, move.kind, move.label, move, before)
        shown = self._settle() or move.chance
        if seat not in self.bots and not shown and self.mover == seat:
            self._past.append(past)
        else:
            self._past.clear()
            self._undo_refusal = "Something hidden was shown" if self.mover == seat else "The other side has moved"
        return None
""","""        past = _Past(before, ids_before, len(self.moves), {who: len(steps) for who, steps in self._seen.items()}, seat)
        self.moves.append(move.id)
        self.log.append(move.id)
        quiet = seat in self.bots and self.rules.quiet(move)
        for who in self._seen:
            self._show(who, seat, move, before, quiet)
        eyes = self._past[-1].seat if quiet and self._past else seat
        shown = self._settle() or move.chance or self.rules.shows(before, self.game, eyes)
        for who, steps in self._seen.items():
            steps[-1].board = self.board(seat=who)
        if shown:
            self._no_undo("Something hidden was shown")
        elif seat in self.bots or self.mover not in (seat, *self.bots):
            if not quiet:
                self._no_undo("The other side has moved")
        else:
            self._past.append(past)
        return None

    def _show(self, who: str, seat: str, move: Action, before: Any, quiet: bool) -> None:
        \"\"\"The steps ``who`` reads of a move of ``seat``: the move, then what happened inside it.\"\"\"
        steps, by, told = self._seen[who], "you" if who == seat else "foe", self.rules.during(self.game, who)
        own = told.pop(0) if told and told[0].kind == "move" else None
        if not quiet:
            label = own.label if own else move.label if who == seat else self.rules.heard(before, move)
            steps.append(Step(
                len(steps), by, move.kind, label, source=move.source, targets=tuple(move.targets), placement=move.placement,
                board=own.board if own and own.board else self.board(seat=who),
                beats=self.rules.beats(before, self.game, move, who)))
        for h in told:
            steps.append(Step(len(steps), h.by, h.kind, h.label, source=h.source, targets=h.targets, board=h.board))
        if quiet and not told and (now := self.board(seat=who)) != steps[-1].board:
            steps.append(Step(len(steps), None, "still", "", board=now))

    def _no_undo(self, why: str) -> None:
        self._past.clear()
        self._undo_refusal = why
"""),
("""        if not self._past:
            self._undo_refusal = "Nothing to undo"
        return None
""","""        if not self._past:
            self._undo_refusal = "Nothing to undo"
        self._publish()
        return None
"""),
("""                self._end(Outcome(next(s for s in self.seats if s != seat), "conceded", 0))
""","""                self._end(Outcome(next(s for s in self.seats if s != seat), "conceded", 0))
                self._publish()
"""),
("""    def _settle(self) -> bool:
""","""    def _publish(self) -> None:
        self.seen = {who: list(steps) for who, steps in self._seen.items()}

    def _settle(self) -> bool:
"""),
("""            shown = shown or move.chance
            for who, steps in self.seen.items():
                steps[-1].board = self.board(seat=who)
""","""            shown = shown or move.chance
"""),
("""    def _add(self, by: Optional[str], kind: str, label: str, move: Optional[Action] = None, before: Any = None, *,
             undoes: Optional[dict[str, int]] = None) -> None:
        \"\"\"One more step for everybody who reads this match. ``by`` is the seat that moved.\"\"\"
        for who, steps in self.seen.items():
            told = label if move is None or by == who else self.rules.heard(before, move)
            steps.append(Step(
                len(steps), None if by is None else "you" if by == who else "foe", kind, told,
                source=move.source if move else None, targets=tuple(move.targets) if move else (),
                placement=move.placement if move else None, board=self.board(seat=who),
                beats=self.rules.beats(before, self.game, move, who) if move else [],
                undoes=undoes[who] if undoes else None))
""","""    def _add(self, by: Optional[str], kind: str, label: str, *, undoes: Optional[dict[str, int]] = None) -> None:
        \"\"\"One more step of the table's own for everybody who reads this match. ``by`` is the seat it is about.\"\"\"
        for who, steps in self._seen.items():
            steps.append(Step(len(steps), None if by is None else "you" if by == who else "foe", kind, label,
                              board=self.board(seat=who), undoes=undoes[who] if undoes else None))
"""),
("""            else:
                match._again(entry)
        return match
""","""            else:
                match._again(entry)
        match._publish()
        return match
"""),
)
G='src/table/game.py'
edit(G,("from src.ai.core.port import Action, Decision, GamePort\n","from src.ai.core.port import Action, Decision, GamePort, Result\n"),
("""class TableGame:
    \"\"\"Subclass per game.""","""@dataclass(frozen=True)
class Happening:
    \"\"\"One thing that happened inside a move, with the board as it stood then: it is a step of its own.\"\"\"

    kind: str
    label: str
    board: Optional[dict[str, Any]]
    by: Optional[str] = None  # "you", "foe", or None
    source: Optional[str] = None
    targets: tuple[str, ...] = ()


class TableGame:
    \"\"\"Subclass per game."""),
("""    def heard(self, game: Any, action: Action) -> str:
""","""    def during(self, game: Any, seat: str) -> list[Happening]:
        \"\"\"What happened inside the move just applied, in order, as ``seat`` sees it: each is a step of its own after
        the move's (a spell put on the stack and then resolved; blocks, then damage). The first may be of kind "move": it
        gives the move's own step its label and its board (None: as the move leaves it). The last step always shows the
        board as it stands.\"\"\"
        return []

    def quiet(self, action: Action) -> bool:
        \"\"\"A bot's move that is no news (Magic: it lets something happen). Only what it brought about is a step, and
        the person may still take back what they did before it.\"\"\"
        return False

    def shows(self, before: Any, after: Any, seat: str) -> bool:
        \"\"\"Something hidden from ``seat`` was turned up between the two: the move cannot be taken back, and its preview
        is made in several deals. ``Action.chance`` says the same of a move beforehand; this looks.\"\"\"
        return False

    def foresee(self, game: Any, action: Action, seat: str) -> tuple[Result, bool]:
        \"\"\"Make the move on a copy for a preview: the result, and whether it is sure. A game whose other side may
        answer carries on as if it did not, and is not sure.\"\"\"
        return self.hand.apply(game, action), True

    def heard(self, game: Any, action: Action) -> str:
"""))
