"""A table for the Magic card behavior tests.

Two players in the first one's precombat main phase. Cards are put where they
act with `Game.create_object`, spells are cast and abilities activated through
`PrioritySystem._execute_action` (the call a session or a bot makes), and the
stack resolves through `PrioritySystem.run_priority_loop` with both players
passing. A choice the engine asks for is answered from the test's queue
through `Game.submit_choice`, as a session answers it; an unexpected choice
fails the test.

    t = Table()
    rip = t.card(EOE, "Seam Rip", ZoneType.HAND)
    t.lands("Plains", 1)
    t.cast(rip)
    with play(t.game):
        t.resolve(answers=[[claw.id]])

Not a test file: no test is collected here (the folder has no package file,
so this name must be unique across the suite).
"""

from __future__ import annotations

import asyncio
import importlib
from collections.abc import Callable, Iterable

from src.cards import ALL_CARDS
from src.engine import ActionType, Event, EventType, Game, PlayerAction
from src.engine.stack import TriggeredStackItem, process_pending_triggers
from src.engine.turn import Phase, Step
from src.engine.types import ZoneType

_REGISTRIES = {
    "src.cards.aetherdrift": "AETHERDRIFT_CARDS",
    "src.cards.avatar_tla": "AVATAR_TLA_CARDS",
    "src.cards.bloomburrow": "BLOOMBURROW_CARDS",
    "src.cards.duskmourn": "DUSKMOURN_CARDS",
    "src.cards.edge_of_eternities": "EDGE_OF_ETERNITIES_CARDS",
    "src.cards.final_fantasy": "FINAL_FANTASY_CARDS",
    "src.cards.foundations": "FOUNDATIONS_CARDS",
    "src.cards.lorwyn_eclipsed": "LORWYN_ECLIPSED_CARDS",
    "src.cards.lost_caverns_ixalan": "LOST_CAVERNS_IXALAN_CARDS",
    "src.cards.murders_karlov_manor": "MURDERS_KARLOV_MANOR_CARDS",
    "src.cards.outlaws_thunder_junction": "OUTLAWS_THUNDER_JUNCTION_CARDS",
    "src.cards.spider_man": "SPIDER_MAN_CARDS",
    "src.cards.tarkir_dragonstorm": "TARKIR_DRAGONSTORM_CARDS",
    "src.cards.the_big_score": "THE_BIG_SCORE_CARDS",
    "src.cards.wilds_of_eldraine": "WILDS_OF_ELDRAINE_CARDS",
}


def definition(module: str, name: str):
    """The definition `module` registers as `name`. A card a served deck deals
    must be the one `ALL_CARDS` keeps, so that is checked when it holds the name."""
    cards = getattr(importlib.import_module(module), _REGISTRIES[module])
    card_def = cards[name]
    if name in ALL_CARDS and ALL_CARDS[name].text == card_def.text:
        assert ALL_CARDS[name] is card_def, f"{name}: ALL_CARDS deals another definition than {module}'s"
    return card_def


Answer = list | Callable[[object], list]


class Table:
    def __init__(self, phase: Phase = Phase.PRECOMBAT_MAIN, step: Step = Step.MAIN):
        self.game = Game()
        self.you = self.game.add_player("You")
        self.opp = self.game.add_player("Opponent")
        ts = self.game.turn_manager.turn_state
        ts.active_player_id = self.you.id
        ts.phase = phase
        ts.step = step
        self.game.state.active_player = self.you.id
        self._answers: list[Answer] = []
        self.asked: list = []  # every choice the engine asked, in order
        self.game.priority_system.get_human_action = self._act

    @property
    def state(self):
        return self.game.state

    # --- putting cards ---------------------------------------------------

    def card(self, module: str, name: str, zone: ZoneType = ZoneType.BATTLEFIELD, owner=None):
        card_def = definition(module, name)
        return self._create(card_def, zone, owner)

    def any_card(self, name: str, zone: ZoneType = ZoneType.BATTLEFIELD, owner=None):
        """A card by its `ALL_CARDS` name: a basic land, or a bystander."""
        return self._create(ALL_CARDS[name], zone, owner)

    def _create(self, card_def, zone, owner):
        owner_id = (owner or self.you).id
        obj = self.game.create_object(name=card_def.name, owner_id=owner_id, zone=zone,
                                      characteristics=card_def.characteristics, card_def=card_def)
        if zone == ZoneType.BATTLEFIELD:
            obj.entered_zone_at = -1  # here since before this turn
            obj.state.summoning_sickness = False
        return obj

    def lands(self, name: str, n: int, owner=None) -> list:
        return [self.any_card(name, ZoneType.BATTLEFIELD, owner) for _ in range(n)]

    def enter(self, obj, from_zone: ZoneType | None = None) -> list:
        """Move `obj` onto the battlefield with the engine's ZONE_CHANGE, and let what that triggers happen."""
        return self.happen(Event(type=EventType.ZONE_CHANGE, payload={
            "object_id": obj.id, "from_zone_type": from_zone or obj.zone,
            "to_zone_type": ZoneType.BATTLEFIELD}))

    def happen(self, event: Event) -> list:
        """The engine's event, and then what it triggers."""
        return self.game.emit(event) + self.settle()

    def settle(self) -> list:
        """The abilities that wait go on the stack and both players pass on each, down to the first choice. A spell or
        an activated ability on the stack stays there."""
        events, stack = [], self.game.stack
        while self.state.pending_choice is None:
            process_pending_triggers(self.state, stack)
            if not stack.items or not isinstance(stack.items[-1], TriggeredStackItem):
                break
            for event in stack.resolve_top():
                events += self.game.emit(event)
        return events

    # --- zones -----------------------------------------------------------

    def zone(self, kind: str, player=None) -> list:
        zone = self.state.zones[f"{kind}_{(player or self.you).id}"]
        return [self.state.objects[oid] for oid in zone.objects]

    def hand(self, player=None) -> list:
        return self.zone("hand", player)

    def graveyard(self, player=None) -> list:
        return self.zone("graveyard", player)

    def library(self, player=None) -> list:
        return self.zone("library", player)

    def exile(self) -> list:
        return [o for o in self.state.objects.values() if o.zone == ZoneType.EXILE]

    def battlefield(self, player=None) -> list:
        objs = [o for o in self.state.objects.values() if o.zone == ZoneType.BATTLEFIELD]
        return objs if player is None else [o for o in objs if o.controller == player.id]

    def life(self, player=None) -> int:
        return self.state.players[(player or self.you).id].life

    # --- acting ----------------------------------------------------------

    def legal(self, player=None) -> list:
        return self.game.priority_system.get_legal_actions((player or self.you).id)

    def offered(self, obj, player=None) -> list:
        return [la for la in self.legal(player) if obj.id in (la.card_id, la.source_id)]

    def cast(self, obj, *targets: Iterable[str], player=None, ability_id: str | None = None, **data) -> list:
        """Cast `obj` with one list of target ids per target requirement: its
        first cast offered, or the one whose `ability_id` is given (a kicked
        cast is "hand:kicker"). The engine must offer the cast and the spell
        must reach the stack, or ask a choice on the way."""
        pid = (player or self.you).id
        offers = [la for la in self.legal(player) if la.type == ActionType.CAST_SPELL and la.card_id == obj.id
                  and (ability_id is None or la.ability_id == ability_id)]
        assert offers, f"{obj.name} is not offered: {[la.description for la in self.legal(player)]}"
        action = PlayerAction(type=ActionType.CAST_SPELL, player_id=pid, card_id=obj.id,
                              ability_id=offers[0].ability_id, x_value=data.pop("x", 0) or 0,
                              targets=[list(t) for t in targets], data=data)
        events = self._run(self.game.priority_system._execute_action(action))
        on_stack = obj.zone == ZoneType.STACK or any(
            item.card_id == obj.id for item in self.game.priority_system.stack.get_items()
            if hasattr(item, "card_id"))
        assert on_stack or self.state.pending_choice is not None, f"{obj.name} did not reach the stack"
        return events

    def play_land(self, obj, player=None) -> list:
        """Play `obj` as the turn's land, through the engine's PLAY_LAND."""
        pid = (player or self.you).id
        offers = [la for la in self.legal(player) if la.type == ActionType.PLAY_LAND and la.card_id == obj.id]
        assert offers, f"{obj.name} is not offered as a land play"
        action = PlayerAction(type=ActionType.PLAY_LAND, player_id=pid, card_id=obj.id)
        return self._run(self.game.priority_system._execute_action(action))

    def activate(self, obj, starts: str = "", *targets: Iterable[str], player=None) -> list:
        """Activate the ability of `obj` whose description holds `starts`."""
        pid = (player or self.you).id
        offers = [la for la in self.offered(obj, player)
                  if la.type == ActionType.ACTIVATE_ABILITY and starts in (la.description or "")]
        assert offers, f"no ability of {obj.name} with {starts!r}: {[la.description for la in self.offered(obj, player)]}"
        la = offers[0]
        action = PlayerAction(type=la.type, player_id=pid, source_id=la.source_id, card_id=la.card_id,
                              ability_id=la.ability_id, targets=[list(t) for t in targets])
        return self._run(self.game.priority_system._execute_action(action))

    def resolve(self, answers: Iterable[Answer] = ()) -> None:
        """Both players pass until the stack is empty; each choice the engine
        asks takes the next answer (a list of option ids, or a function of the
        choice). Every answer must be used."""
        self._answers = list(answers)
        if self.state.pending_choice is not None:
            self._answer(self.state.pending_choice)
        self._run(self.game.priority_system.run_priority_loop())
        while self.state.pending_choice is not None:
            self._answer(self.state.pending_choice)
            self._run(self.game.priority_system.run_priority_loop())
        # A choice answered as the last player passed leaves its effect before
        # the next state-based check; a game makes that check at its next priority.
        self._run(self.game.priority_system._check_state_based_actions())
        assert not self._answers, f"answers left unused: {self._answers}"

    def answer(self, *answers: Answer) -> None:
        """Answer the choices pending now and those of the abilities that wait, outside a priority loop."""
        self._answers = list(answers)
        self.settle()
        while self.state.pending_choice is not None and self._answers:
            self._answer(self.state.pending_choice)
            self.settle()
        assert not self._answers, f"answers left unused: {self._answers}"

    def _answer(self, choice) -> None:
        self.asked.append(choice)
        assert self._answers, f"unexpected choice: {choice.prompt!r} {choice.options}"
        answer = self._answers.pop(0)
        selected = answer(choice) if callable(answer) else answer
        ok, error, _ = self.game.submit_choice(choice.id, choice.player, list(selected))
        assert ok, f"choice {choice.prompt!r} refused {selected}: {error}"

    async def _act(self, player_id, legal):
        if self.state.pending_choice is not None:
            self._answer(self.state.pending_choice)
        return PlayerAction(type=ActionType.PASS, player_id=player_id)

    @staticmethod
    def _run(coroutine):
        return asyncio.run(coroutine)
