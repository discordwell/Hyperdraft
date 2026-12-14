"""The Magic cast path (MTG-6b): flash read once, a hand-tapped land's spend
restriction, modal spells offered only when castable, Spree as printed, warp
end to end, a land played from exile, the costs a person pays by hand, and
waterbend's help.

Each test drives the engine's own path, as a session or a bot does:
``PrioritySystem.get_legal_actions``, ``_execute_action``, the priority loop
and ``Game.submit_choice``, through the Magic card tests' table
(tests/cards/mtg/mtg_card_kit.py).
"""
from __future__ import annotations

import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent / "cards" / "mtg"))

from mtg_card_kit import Table  # noqa: E402
from src.engine import ActionType, PlayerAction  # noqa: E402
from src.engine.types import ZoneType  # noqa: E402

EOE = "src.cards.edge_of_eternities"
LCI = "src.cards.lost_caverns_ixalan"
TLA = "src.cards.avatar_tla"


def _casts(t: Table, obj, player=None) -> list:
    return [la for la in t.legal(player) if la.type == ActionType.CAST_SPELL and la.card_id == obj.id]


def _execute(t: Table, player, **action) -> list:
    return t._run(t.game.priority_system._execute_action(PlayerAction(player_id=player.id, **action)))


# ---------------------------------------------------------------------------
# Step 2: one reading of flash and of a hand-tapped land's restriction
# ---------------------------------------------------------------------------


def test_a_card_that_prints_flash_is_offered_at_instant_speed_and_one_that_does_not_is_not():
    """A guard: both hold at the base too. Flash is read once, from the
    printed keyword line (queries.printed_keywords)."""
    t = Table()
    iceberg = t.card(TLA, "Aang's Iceberg", ZoneType.HAND)  # "Flash" on its own line
    ascension = t.card(TLA, "Airbender Ascension", ZoneType.HAND)  # no flash
    t.lands("Plains", 3)
    t.game.turn_manager.turn_state.active_player_id = t.opp.id  # the opponent's turn
    t.state.active_player = t.opp.id
    assert _casts(t, iceberg)
    assert _casts(t, ascension) == []


def test_cavern_of_souls_tapped_by_hand_pays_for_a_creature_spell_of_its_chosen_type_only():
    t = Table()
    cavern = t.card(LCI, "Cavern of Souls")
    cavern.state.chosen_type = "Elf"
    elf = t.any_card("Llanowar Elves", ZoneType.HAND)
    insect = t.card(EOE, "Gene Pollinator", ZoneType.HAND)
    t.activate(cavern, "Add {G}")
    assert _casts(t, insect) == []
    assert _casts(t, elf), [la.description for la in t.legal()]
    t.cast(elf)
    t.resolve()
    assert elf.zone == ZoneType.BATTLEFIELD


# ---------------------------------------------------------------------------
# Step 3: a modal spell is offered only when it can be cast
# ---------------------------------------------------------------------------

FDN = "src.cards.foundations"
DSK = "src.cards.duskmourn"
_EVERY_MODE_TARGETS = [(FDN, "Abrade"), (EOE, "Archenemy's Charm"), (DSK, "Get Out")]


def _modal_table(module: str, name: str):
    t = Table()
    spell = t.card(module, name, ZoneType.HAND)
    for basic in ("Plains", "Island", "Swamp", "Mountain", "Forest"):
        t.lands(basic, 3)
    return t, spell


@pytest.mark.parametrize(("module", "name"), _EVERY_MODE_TARGETS)
def test_a_modal_spell_whose_every_mode_targets_is_not_offered_with_nothing_to_target(module, name):
    t, spell = _modal_table(module, name)
    assert _casts(t, spell) == []


@pytest.mark.parametrize(("module", "name"), _EVERY_MODE_TARGETS)
def test_a_modal_spell_is_offered_once_one_mode_has_a_target(module, name):
    """A guard (the base offered it always): the other side of the rule."""
    t, spell = _modal_table(module, name)
    t.any_card("Grizzly Bears")  # a creature you own and control
    assert [la.description for la in _casts(t, spell)] == [f"Cast {name}"]


def test_a_modal_spell_with_an_untargeted_mode_is_offered_with_nothing_to_target():
    """A guard: it holds at the base too. Iroh's Demonstration's "1 damage to
    each creature your opponents control" needs no target."""
    t, spell = _modal_table(TLA, "Iroh's Demonstration")
    assert [la.description for la in _casts(t, spell)] == ["Cast Iroh's Demonstration"]


# ---------------------------------------------------------------------------
# Step 4: Spree as printed
# ---------------------------------------------------------------------------

OTJ = "src.cards.outlaws_thunder_junction"


def _test_spree(*, with_player_mode: bool = False):
    """A Spree sorcery for these tests, {R}: "+ {1} — Draw a card." and
    "+ {1} — Test Spree deals 2 damage to target creature." (and, with
    ``with_player_mode``, "+ {1} — Target player loses 1 life.")."""
    from src.cards.card_factories import make_sorcery
    from src.engine import Event, EventType
    from src.engine.spree import SpreeMode, make_spree_resolve, make_spree_setup

    def draw(spell, st, targets):
        return [Event(type=EventType.DRAW, payload={"player": spell.controller, "amount": 1}, source=spell.id)]

    def damage(spell, st, targets):
        return [Event(type=EventType.DAMAGE, payload={"target": tid, "amount": 2, "source": spell.id,
                                                      "is_combat": False}, source=spell.id) for tid in targets]

    def lose(spell, st, targets):
        return [Event(type=EventType.LIFE_CHANGE, payload={"player": tid, "amount": -1}, source=spell.id)
                for tid in targets]

    modes = [
        SpreeMode(name="Draw", extra_cost="{1}", effect_fn=draw, description="Draw a card."),
        SpreeMode(name="Damage", extra_cost="{1}", effect_fn=damage, targets_required=1, target_kind="creature",
                  description="Test Spree deals 2 damage to target creature."),
    ]
    if with_player_mode:
        modes.append(SpreeMode(name="Lose", extra_cost="{1}", effect_fn=lose, targets_required=1,
                               target_kind="player", description="Target player loses 1 life."))
    return make_sorcery(
        name="Test Spree", mana_cost="{R}", colors=set(),
        text="Spree\n" + "\n".join(f"+ {{1}} — {m.description}" for m in modes),
        setup_interceptors=lambda obj, state: make_spree_setup(obj, base_modes=modes),
        resolve=make_spree_resolve(modes),
    )


def _spree_table(card_def, mountains: int):
    t = Table()
    for _ in range(5):
        t.any_card("Mountain", ZoneType.LIBRARY)
    spell = t.game.create_object(name=card_def.name, owner_id=t.you.id, zone=ZoneType.HAND,
                                 characteristics=card_def.characteristics, card_def=card_def)
    return t, spell, t.lands("Mountain", mountains)


def _ids(choice) -> list:
    return [o["id"] for o in choice.options]


def test_a_spree_spells_modes_carry_ids_and_labels_and_a_mode_with_no_target_is_not_offered():
    t, spell, _ = _spree_table(_test_spree(), 3)
    t.cast(spell)
    choice = t.state.pending_choice
    assert choice.choice_type == "spree"
    assert choice.options == [{"id": "0", "index": 0, "label": "+ {1} — Draw a card.", "mode_cost": "{1}"}]


def test_a_spree_modes_target_is_asked_before_mana_is_paid_and_takes_the_effect():
    t, spell, mountains = _spree_table(_test_spree(), 3)
    bear = t.any_card("Grizzly Bears", owner=t.opp)
    t.cast(spell)
    assert _ids(t.state.pending_choice) == ["0", "1"]
    t.answer(["1"])
    choice = t.state.pending_choice
    assert choice.choice_type == "target" and _ids(choice) == [bear.id]
    assert not any(m.state.tapped for m in mountains), "no mana is paid before the target is chosen"
    t.answer([bear.id])
    assert spell.zone == ZoneType.STACK
    assert sum(m.state.tapped for m in mountains) == 2
    t.resolve()
    assert bear.state.damage == 2
    assert spell.zone == ZoneType.GRAVEYARD


def test_a_spree_spell_whose_only_target_left_does_nothing():
    """CR 608.2b: every target illegal, the spell does not resolve, so its
    draw mode does not happen either."""
    t, spell, _ = _spree_table(_test_spree(), 3)
    bear = t.any_card("Grizzly Bears", owner=t.opp)
    hand = len(t.hand())
    t.cast(spell)
    t.answer(["0", "1"], [bear.id])
    t.game.emit(_destroy(bear))
    t.resolve()
    assert bear.zone == ZoneType.GRAVEYARD
    assert len(t.hand()) == hand - 1  # the spell left; nothing was drawn
    assert spell.zone == ZoneType.GRAVEYARD


def test_a_spree_target_that_left_takes_nothing_while_the_other_modes_happen():
    t, spell, _ = _spree_table(_test_spree(with_player_mode=True), 4)
    bear = t.any_card("Grizzly Bears", owner=t.opp)
    hand = len(t.hand())
    t.cast(spell)
    t.answer(["0", "1", "2"], [bear.id], [t.opp.id])
    t.game.emit(_destroy(bear))
    t.resolve()
    assert len(t.hand()) == hand  # the spell left and a card was drawn
    assert t.life(t.opp) == 19
    assert bear.state.damage == 0


def _destroy(obj):
    from src.engine import Event, EventType
    return Event(type=EventType.ZONE_CHANGE, payload={
        "object_id": obj.id, "from_zone_type": ZoneType.BATTLEFIELD, "to_zone_type": ZoneType.GRAVEYARD})


def _avarice_table(swamps: int):
    t = Table()
    t.state.rng_seed = 7  # the library shuffles: one fixed order
    library = [t.any_card(name, ZoneType.LIBRARY) for name in ("Island", "Plains", "Forest", "Mountain", "Swamp")]
    avarice = t.card(OTJ, "Insatiable Avarice", ZoneType.HAND)
    t.lands("Swamp", swamps)
    return t, avarice, library


def _cast_avarice_search(t, avarice, wanted):
    t.cast(avarice)
    assert _ids(t.state.pending_choice) == ["0", "1"]
    t.answer(["0"])
    assert avarice.zone == ZoneType.STACK, "the search mode takes no target"
    t.resolve(answers=[[wanted.id]])


def test_insatiable_avarice_search_mode_needs_no_target_and_searches_the_library():
    t, avarice, library = _avarice_table(4)
    _cast_avarice_search(t, avarice, library[1])
    search = t.asked[-1]
    assert sorted(o["id"] if isinstance(o, dict) else o for o in search.options) == sorted(c.id for c in library)
    assert library[1].zone == ZoneType.LIBRARY


@pytest.mark.xfail(strict=True, reason=(
    "src/engine/library_search.py (_execute_library_search) puts the card on top and then shuffles the "
    "library, so the card is lost; it should shuffle first. No wave-4 unit owns the file (reported)."))
def test_insatiable_avarice_search_mode_puts_the_card_searched_on_top():
    from src.engine import Event, EventType
    t, avarice, library = _avarice_table(4)
    _cast_avarice_search(t, avarice, library[1])
    t.game.emit(Event(type=EventType.DRAW, payload={"player": t.you.id, "amount": 1}))
    assert library[1] in t.hand()


def test_insatiable_avarice_draw_mode_asks_a_target_player_who_draws_three_and_loses_3():
    t, avarice, _ = _avarice_table(4)
    for _ in range(3):
        t.any_card("Island", ZoneType.LIBRARY, owner=t.opp)
    t.cast(avarice)
    t.answer(["1"])
    choice = t.state.pending_choice
    assert choice.choice_type == "target" and set(_ids(choice)) == {t.you.id, t.opp.id}
    t.answer([t.opp.id])
    t.resolve()
    assert len(t.hand(t.opp)) == 3
    assert t.life(t.opp) == 17


def test_insatiable_avarice_is_not_offered_when_no_mode_is_affordable():
    t, avarice, _ = _avarice_table(1)
    assert _casts(t, avarice) == []


def test_three_steps_ahead_casts_a_mode_that_needs_no_target_and_resolves_it(monkeypatch):
    """Mode-agnostic: MTG-18 corrects the card's modes this wave. Every
    option is labelled, and a mode that needs no target reaches the stack
    and runs its own effect."""
    from src.engine.spree import get_spree_modes
    t = Table()
    for _ in range(5):
        t.any_card("Island", ZoneType.LIBRARY)
    tsa = t.card(OTJ, "Three Steps Ahead", ZoneType.HAND)
    t.lands("Island", 7)
    modes = get_spree_modes(tsa)
    t.cast(tsa)
    options = t.state.pending_choice.options
    assert options and all(o["label"].startswith("+ {") and o["id"] == str(o["index"]) for o in options)
    untargeted = next(o for o in options if modes[o["index"]].targets_required == 0)
    mode = modes[untargeted["index"]]
    ran = []
    original = mode.effect_fn
    monkeypatch.setattr(mode, "effect_fn", lambda spell, st, targets: ran.append(list(targets)) or original(spell, st, targets))
    t.answer([untargeted["id"]])
    assert tsa.zone == ZoneType.STACK
    _resolve_answering_any_choice(t)
    assert ran == [[]]


def _resolve_answering_any_choice(t: Table) -> None:
    """Both players pass until the stack is empty; a choice the mode asks
    (what it asks is the card's) takes its first options."""
    def first(choice):
        return [o["id"] if isinstance(o, dict) else o for o in choice.options][:max(choice.min_choices, 0)]

    async def act(player_id, legal):
        choice = t.state.pending_choice
        if choice is not None:
            t.game.submit_choice(choice.id, choice.player, first(choice))
        return PlayerAction(type=ActionType.PASS, player_id=player_id)

    t.game.priority_system.get_human_action = act
    t._run(t.game.priority_system.run_priority_loop())
    while t.state.pending_choice is not None:
        choice = t.state.pending_choice
        t.game.submit_choice(choice.id, choice.player, first(choice))
        t._run(t.game.priority_system.run_priority_loop())


# ---------------------------------------------------------------------------
# Step 5: warp end to end
# ---------------------------------------------------------------------------


def _warp(t: Table, card) -> None:
    offers = [la for la in _casts(t, card) if la.ability_id == "hand:warp"]
    assert [la.description for la in offers] == [f"Cast {card.name} (warp {{2}}{{R}})"]
    _execute(t, t.you, type=ActionType.CAST_SPELL, card_id=card.id, ability_id="hand:warp")
    t.resolve()


def _end_step(t: Table) -> None:
    t._run(t.game.turn_manager._run_ending_phase())


def _a_later_turn(t: Table, mountains: int) -> None:
    from src.engine.turn import Phase, Step
    t.state.turn_number += 1
    ts = t.game.turn_manager.turn_state
    ts.turn_number, ts.phase, ts.step = t.state.turn_number, Phase.PRECOMBAT_MAIN, Step.MAIN
    for obj in t.battlefield(t.you):
        obj.state.tapped = False
    t.lands("Mountain", mountains)


def test_a_warped_nova_hellkite_is_exiled_at_the_next_end_step():
    """A guard: it holds at the base too."""
    t = Table()
    hellkite = t.card(EOE, "Nova Hellkite", ZoneType.HAND)
    t.lands("Mountain", 3)
    _warp(t, hellkite)
    assert hellkite.zone == ZoneType.BATTLEFIELD
    _end_step(t)
    assert hellkite.zone == ZoneType.EXILE


def test_a_warped_hellkite_is_offered_from_exile_on_a_later_turn_for_its_mana_cost():
    t = Table()
    hellkite = t.card(EOE, "Nova Hellkite", ZoneType.HAND)
    t.lands("Mountain", 3)
    _warp(t, hellkite)
    _end_step(t)
    for obj in t.battlefield(t.you):
        obj.state.tapped = False
    t.lands("Mountain", 2)
    assert _casts(t, hellkite) == [], "not the turn it was exiled"
    _a_later_turn(t, 0)
    offers = _casts(t, hellkite)
    assert [(la.description, la.ability_id, la.mana_cost.to_string()) for la in offers] == [
        ("Cast Nova Hellkite (from exile)", None, "{3}{R}{R}")]
    t.cast(hellkite)
    t.resolve()
    assert hellkite.zone == ZoneType.BATTLEFIELD
    _end_step(t)
    assert hellkite.zone == ZoneType.BATTLEFIELD, "cast from exile for its mana cost, it stays"


def test_a_hellkite_cast_for_its_mana_cost_is_not_exiled():
    """A guard: it holds at the base too."""
    t = Table()
    hellkite = t.card(EOE, "Nova Hellkite", ZoneType.HAND)
    t.lands("Mountain", 5)
    t.cast(hellkite)
    t.resolve()
    _end_step(t)
    assert hellkite.zone == ZoneType.BATTLEFIELD


def test_every_copy_of_nova_hellkite_can_be_warped():
    """Warp has no limit per game: the four copies a deck holds share one
    CardDefinition, and the second is warped after the first."""
    t = Table()
    first = t.card(EOE, "Nova Hellkite", ZoneType.HAND)
    second = t.card(EOE, "Nova Hellkite", ZoneType.HAND)
    t.lands("Mountain", 3)
    _warp(t, first)
    _a_later_turn(t, 0)
    _warp(t, second)
    assert second.zone == ZoneType.BATTLEFIELD


# ---------------------------------------------------------------------------
# Step 6: a land you may play from exile
# ---------------------------------------------------------------------------

TDM = "src.cards.tarkir_dragonstorm"


def _tersa_exiles_a_land(t: Table):
    """Tersa Lightshatter attacks with seven lands in the graveyard, so the
    card she exiles at random is a land; back to the main phase after."""
    from src.engine import AttackDeclaration
    from src.engine.turn import Phase, Step
    tersa = t.card(TDM, "Tersa Lightshatter")
    for _ in range(7):
        t.any_card("Mountain", ZoneType.GRAVEYARD)
    t.game.set_attack_handler(lambda pid, legal: [AttackDeclaration(tersa.id, t.opp.id)])
    t.game.set_block_handler(lambda pid, attacks, legal: [])
    t._run(t.game.combat_manager.run_combat())
    ts = t.game.turn_manager.turn_state
    ts.phase, ts.step = Phase.POSTCOMBAT_MAIN, Step.MAIN
    (exiled,) = t.exile()
    return exiled



def test_a_land_tersa_exiles_can_be_played_that_turn():
    t = Table()
    land = _tersa_exiles_a_land(t)
    assert [la.description for la in t.offered(land)] == ["Play Mountain (from exile)"]
    t.play_land(land)
    assert land.zone == ZoneType.BATTLEFIELD and land.controller == t.you.id
    assert t.state.lands_played_this_turn == 1


def test_a_land_tersa_exiled_is_not_offered_the_next_turn():
    """A guard (the base never offered it): the permission lasts the turn."""
    t = Table()
    land = _tersa_exiles_a_land(t)
    t.state.turn_number += 1
    assert t.offered(land) == []


def test_a_land_tersa_exiles_is_not_offered_once_the_turns_land_is_played():
    """A guard (the base never offered it): it takes the turn's land play."""
    t = Table()
    land = _tersa_exiles_a_land(t)
    t.play_land(t.any_card("Mountain", ZoneType.HAND))
    assert t.offered(land) == []


# ---------------------------------------------------------------------------
# Step 7: costs a person pays by hand ask
# ---------------------------------------------------------------------------

LCL = "src.cards.lorwyn_eclipsed"


def _taps(t: Table) -> list:
    from src.engine import EventType
    return [(t.state.objects[e.payload["object_id"]].name, e.payload.get("for_mana", False))
            for e in t.state.event_log if e.type == EventType.TAP]


def test_gene_pollinator_tapped_by_hand_asks_which_permanent_and_taps_the_one_chosen():
    t = Table()
    forest = t.any_card("Forest")
    pollinator = t.card(EOE, "Gene Pollinator")
    bear = t.any_card("Grizzly Bears")
    t.activate(pollinator, "Add {U}")
    choice = t.state.pending_choice
    assert choice.choice_type == "tap" and sorted(_ids(choice)) == sorted([forest.id, bear.id])
    assert not pollinator.state.tapped, "nothing is paid before the choice"
    t.answer([bear.id])
    assert (pollinator.state.tapped, bear.state.tapped, forest.state.tapped) == (True, True, False)
    assert t.game.mana_system.get_pool(t.you.id).total() == 1


def test_gene_pollinator_with_one_permanent_to_tap_asks_nothing():
    """A guard (the base never asked): exactly as many candidates as the cost
    takes are tapped without asking."""
    t = Table()
    forest = t.any_card("Forest")
    pollinator = t.card(EOE, "Gene Pollinator")
    t.activate(pollinator, "Add {U}")
    assert t.state.pending_choice is None
    assert forest.state.tapped and pollinator.state.tapped


def test_a_land_animated_this_turn_pays_springleaf_drums_tap_an_untapped_creature():
    from src.cards.interceptor_helpers import becomes_creature
    t = Table()
    drum = t.card(LCL, "Springleaf Drum")
    forest = t.any_card("Forest")
    becomes_creature(forest, t.state, power=2, toughness=2)
    t.activate(drum, "Add {G}")
    assert forest.state.tapped and drum.state.tapped
    assert t.game.mana_system.get_pool(t.you.id).total() == 1


def test_a_hand_tapped_mana_sources_tap_carries_for_mana_and_a_cost_tap_does_not():
    t = Table()
    t.any_card("Forest")
    pollinator = t.card(EOE, "Gene Pollinator")
    t.activate(pollinator, "Add {U}")
    assert _taps(t) == [("Gene Pollinator", True), ("Forest", False)]
    plains = t.any_card("Plains")
    t.activate(plains, "Add {W}")
    assert _taps(t)[-1] == ("Plains", True)


# ---------------------------------------------------------------------------
# Step 8: waterbend's help
# ---------------------------------------------------------------------------


def _iceberg_table(plains: int, bears: int):
    t = Table()
    for _ in range(5):
        t.any_card("Island", ZoneType.LIBRARY)
    iceberg = t.card(TLA, "Aang's Iceberg")
    return t, iceberg, t.lands("Plains", plains), [t.any_card("Grizzly Bears") for _ in range(bears)]


def _waterbend_offered(t: Table, iceberg) -> list:
    return [la for la in t.offered(iceberg) if "Waterbend {3}" in la.description]


def test_aangs_icebergs_waterbend_lets_creatures_help_pay():
    from src.engine import EventType
    t, iceberg, (plains,), bears = _iceberg_table(1, 2)
    assert _waterbend_offered(t, iceberg)
    t.activate(iceberg, "Waterbend {3}")
    choice = t.state.pending_choice
    assert choice.choice_type == "tap" and sorted(_ids(choice)) == sorted(b.id for b in bears)
    assert (choice.min_choices, choice.max_choices) == (0, 2)
    ok, error, _ = t.game.submit_choice(choice.id, t.you.id, [bears[0].id])
    assert not ok and "tap more" in error, "one helper leaves {2} for one Plains"
    t.answer([b.id for b in bears])
    assert all(b.state.tapped for b in bears) and plains.state.tapped
    t.resolve(answers=[lambda scry: []])
    assert iceberg.zone == ZoneType.GRAVEYARD
    markers = [e for e in t.state.event_log if e.type == EventType.BENDING_WATERBEND]
    assert [e.payload["amount"] for e in markers] == [3]


def test_aangs_icebergs_waterbend_with_no_artifact_or_creature_needs_three_mana():
    """A guard (the base paid every waterbend cost in mana)."""
    t, iceberg, _, _ = _iceberg_table(2, 0)
    assert _waterbend_offered(t, iceberg) == []
    t, iceberg, plains, _ = _iceberg_table(3, 0)
    t.activate(iceberg, "Waterbend {3}")
    assert t.state.pending_choice is None, "nothing can help, so nothing is asked"
    assert all(p.state.tapped for p in plains)


def test_a_bot_waterbends_with_what_makes_no_mana_first():
    t, iceberg, _, bears = _iceberg_table(0, 3)
    elves = t.any_card("Llanowar Elves")
    t.game.priority_system.set_ai_player(t.you.id)
    t.activate(iceberg, "Waterbend {3}")
    assert t.state.pending_choice is None, "a bot seat is answered at once"
    assert all(b.state.tapped for b in bears) and not elves.state.tapped
    assert len(t.game.priority_system.stack.get_items()) == 1


# ---------------------------------------------------------------------------
# Found by proof 4: an ability with nothing to target
# ---------------------------------------------------------------------------

BLB = "src.cards.bloomburrow"


def test_an_ability_whose_target_cannot_be_chosen_is_not_offered():
    """Keen-Eyed Curator's "{1}: Exile target card from a graveyard." was
    offered with every graveyard empty, and its activation then changed
    nothing and was refused (the bot games of proof 4 hit it)."""
    t = Table()
    curator = t.card(BLB, "Keen-Eyed Curator")
    t.lands("Forest", 2)
    assert [la for la in t.offered(curator) if "Exile target card" in la.description] == []
    t.any_card("Forest", ZoneType.GRAVEYARD, owner=t.opp)
    assert [la.description for la in t.offered(curator) if "Exile target card" in la.description] == [
        "Activate Keen-Eyed Curator: Exile target card from a graveyard"]
