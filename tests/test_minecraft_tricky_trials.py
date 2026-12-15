from src.engine.game import Game
from src.engine.types import CardType, Event, EventType, ZoneType
from src.engine import minecraft as mc
from src.cards.minecraft import (
    ALPHA_CARDS,
    HORROR_CARDS,
    MINECRAFT_CARDS,
    MINECRAFT_STARTER_DECKS,
    MCT_CARDS,
    PHYREXIA_CARDS,
)


def _build_game():
    game = Game(mode="minecraft")
    p1 = game.add_player("MCT Pilot")
    p2 = game.add_player("Baseline")
    game.setup_minecraft_player(p1, [])
    game.setup_minecraft_player(p2, [])
    return game, p1, p2


def _hand_card(game, player_id, card_def):
    obj = game.create_object(
        name=card_def.name,
        owner_id=player_id,
        zone=ZoneType.HAND,
        characteristics=card_def.characteristics,
        card_def=card_def,
    )
    obj.controller = player_id
    return obj


def _battlefield_card(game, player_id, card_def):
    obj = game.create_object(
        name=card_def.name,
        owner_id=player_id,
        zone=ZoneType.BATTLEFIELD,
        characteristics=card_def.characteristics,
        card_def=card_def,
    )
    obj.controller = player_id
    return obj


def test_mct_set_size_and_starter_decks_are_registered():
    assert len(MCT_CARDS) == 200
    assert all(getattr(card, "mc_set_code", None) == "MCT" for card in MCT_CARDS.values())

    for name in [
        "trial_chambers",
        "tamed_trails",
        "copper_pulse",
        "deep_dark_echo",
        "bastion_raid",
        "end_voyage",
    ]:
        deck = MINECRAFT_STARTER_DECKS[name]()
        assert len(deck) == 50
        assert len({card.name for card in deck}) == 25


def test_ender_warboss_midrange_is_registered_legal_and_cross_set():
    deck = MINECRAFT_STARTER_DECKS["ender_warboss_midrange"]()
    names = [card.name for card in deck]
    unique_names = set(names)
    old_names = set(ALPHA_CARDS) | set(PHYREXIA_CARDS) | set(HORROR_CARDS)

    assert len(deck) == 50
    assert len(unique_names) == 25
    assert all(names.count(name) == 2 for name in unique_names)
    assert unique_names & old_names
    assert unique_names & set(MCT_CARDS)


def test_trial_reward_turns_on_with_trial_permanent():
    game, p1, _p2 = _build_game()
    _battlefield_card(game, p1.id, MINECRAFT_CARDS["Trial Spawner"])
    p1.mc_materials.update({"iron": 1})

    card = _hand_card(game, p1.id, MINECRAFT_CARDS["Chamber Rewards"])
    ok, message, events = mc.play_card(game, p1.id, card.id)

    assert ok, message
    assert p1.mc_materials["wood"] == 1
    assert p1.mc_materials["stone"] == 1
    assert any(event.type == EventType.DRAW for event in events)


def test_pulse_reacts_to_redstone_spend():
    game, p1, _p2 = _build_game()
    _battlefield_card(game, p1.id, MINECRAFT_CARDS["Copper Bulb"])

    game.emit(Event(
        type=EventType.MC_MATERIAL_SPEND,
        payload={"player": p1.id, "materials": {"redstone": 1}},
        source="test",
    ))

    assert any(event.type == EventType.DRAW for event in game.state.event_log)


def test_echo_reacts_to_mob_death_with_token():
    game, p1, p2 = _build_game()
    _battlefield_card(game, p1.id, MINECRAFT_CARDS["Echo Shrieker"])
    victim = _battlefield_card(game, p2.id, MINECRAFT_CARDS["Zombie"])

    game.emit(Event(
        type=EventType.OBJECT_DESTROYED,
        payload={"object_id": victim.id, "reason": "test"},
        source="test",
    ))

    assert any(event.type == EventType.CREATE_TOKEN for event in game.state.event_log)


def test_tame_pack_bonus_counts_unique_friends_once():
    game, p1, _p2 = _build_game()
    leader = _battlefield_card(game, p1.id, MINECRAFT_CARDS["Pack Leader"])
    _battlefield_card(game, p1.id, MINECRAFT_CARDS["Wolf Companion"])
    _battlefield_card(game, p1.id, MINECRAFT_CARDS["Cat Familiar"])

    assert mc._mob_attack_power(leader, game.state) == 4


def test_end_voyage_dynamic_bonus_scales_with_end_board_and_diamonds():
    game, p1, _p2 = _build_game()
    p1.mc_materials["diamond"] = 2
    sovereign = _battlefield_card(game, p1.id, MINECRAFT_CARDS["Ender Sovereign"])
    _battlefield_card(game, p1.id, MINECRAFT_CARDS["Enderling"])
    _battlefield_card(game, p1.id, MINECRAFT_CARDS["End Scout"])

    assert CardType.MC_MOB in sovereign.characteristics.types
    assert mc._mob_attack_power(sovereign, game.state) == 11


def test_mct_damage_target_short_circuits_when_no_opponent():
    """No live opponent → no-op (empty events, no pending choice)."""
    from src.cards.minecraft.effects import damage_target

    game, p1, p2 = _build_game()
    p2.has_lost = True  # opponent eliminated
    game.state.pending_choice = None

    source = _battlefield_card(game, p1.id, MINECRAFT_CARDS["Trial Spawner"])
    events = damage_target(2)(source, game.state, target_id=None)
    assert events == []
    assert game.state.pending_choice is None


def test_mct_damage_target_uses_preresolved_target_id_without_choice():
    """When ``play_card`` already resolved ``target_id`` from ``target_column``
    on the frontend, the effect bypasses the PendingChoice path and emits
    DAMAGE directly. Preserves the existing column-target flow."""
    from src.cards.minecraft.effects import damage_target

    game, p1, p2 = _build_game()
    target_mob = _battlefield_card(game, p2.id, MINECRAFT_CARDS["Zombie"])
    target_mob.state.mc_grid_x = 1
    target_mob.state.mc_grid_y = 2
    game.state.minecraft_grid[p2.id][2][1] = target_mob.id
    game.state.pending_choice = None

    source = _battlefield_card(game, p1.id, MINECRAFT_CARDS["Trial Spawner"])
    events = damage_target(4)(source, game.state, target_id=target_mob.id)

    assert game.state.pending_choice is None
    assert len(events) == 1
    assert events[0].type == EventType.DAMAGE
    assert events[0].payload["target"] == target_mob.id
    assert events[0].payload["amount"] == 4
