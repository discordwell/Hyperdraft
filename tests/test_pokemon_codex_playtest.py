import asyncio
import json
import subprocess
import sys

from src.cards.pokemon.sv_starter import LAPRAS, PIDGEY, SWITCH
from src.engine.types import Characteristics, PendingChoice, ZoneType
from src.engine.pokemon_legal_actions import (
    legal_pokemon_actions,
    validate_pokemon_action,
)
from scripts.play.pokemon_codex_match import (
    answer_open_choices,
    apply_action_id,
    current_packet,
    initialize_referee,
    parse_player_json,
    run_fallback_match,
)


def _referee():
    return asyncio.run(initialize_referee(
        p1_deck="svs:fire",
        p2_deck="svs:water",
        seed=123,
    ))


def test_pokemon_codex_packet_hides_opponent_hand_library_and_prizes():
    referee = _referee()
    p1, p2 = referee.player_ids
    referee.game.create_object(
        name="OPPONENT SECRET DO NOT LEAK",
        owner_id=p2,
        zone=ZoneType.HAND,
        characteristics=Characteristics(),
    )
    referee.game.create_object(
        name="OPPONENT PRIZE SECRET DO NOT LEAK",
        owner_id=p2,
        zone=ZoneType.PRIZE_CARDS,
        characteristics=Characteristics(),
    )

    packet = current_packet(referee)
    raw = json.dumps(packet)

    assert packet["seat"] == p1
    assert "OPPONENT SECRET DO NOT LEAK" not in raw
    assert "OPPONENT PRIZE SECRET DO NOT LEAK" not in raw
    assert "hand_count" in packet["opponent"]
    assert "library_count" in packet["opponent"]
    assert "hand" not in packet["opponent"]


def test_pokemon_codex_legal_actions_validate_and_apply():
    referee = _referee()
    p1 = referee.player_ids[0]
    current_packet(referee)
    actions = legal_pokemon_actions(referee.game, p1)

    assert actions
    assert actions[-1]["type"] == "PKM_END_TURN"
    assert validate_pokemon_action(referee.game, p1, actions[0]["id"])["ok"]
    assert not validate_pokemon_action(referee.game, p1, "missing")["ok"]

    action = next((a for a in actions if a["type"] != "PKM_END_TURN"), actions[-1])
    entry = asyncio.run(apply_action_id(referee, action["id"], rationale="test"))

    assert entry["validation"] is True
    assert entry["engine_ok"] is True
    assert entry["action"]["type"] == action["type"]


def test_pokemon_codex_invalid_player_json_has_fallback_path():
    referee = _referee()
    packet = current_packet(referee)

    action_id, rationale, error = parse_player_json("not json", packet["legal_actions"])
    assert action_id is None
    assert error and "Invalid JSON" in error

    action_id, rationale, error = parse_player_json('{"action_id":"missing","rationale":"x"}', packet["legal_actions"])
    assert action_id == "missing"
    assert error and "Illegal action_id" in error


def test_pokemon_codex_fallback_match_is_deterministic():
    left = asyncio.run(run_fallback_match(
        p1_deck="svs:fire",
        p2_deck="svs:water",
        seed=999,
        max_actions=8,
    ))
    right = asyncio.run(run_fallback_match(
        p1_deck="svs:fire",
        p2_deck="svs:water",
        seed=999,
        max_actions=8,
    ))

    left_actions = [(entry["deck"], entry["selected_action_id"], entry["action"]["label"]) for entry in left.transcript]
    right_actions = [(entry["deck"], entry["selected_action_id"], entry["action"]["label"]) for entry in right.transcript]
    assert left_actions == right_actions
    assert len(left.transcript) == 8


def test_pokemon_codex_smoke_script_writes_transcript(tmp_path):
    out = tmp_path / "pokemon_codex_smoke.json"
    result = subprocess.run(
        [
            sys.executable,
            "-m",
            "scripts.play.pokemon_codex_match",
            "smoke",
            "--p1-deck",
            "svs:fire",
            "--p2-deck",
            "svs:water",
            "--seed",
            "321",
            "--max-actions",
            "4",
            "--out",
            str(out),
        ],
        text=True,
        capture_output=True,
        check=True,
    )

    assert out.exists()
    report = json.loads(out.read_text())
    assert report["schema_version"] == "hyperdraft.pokemon_codex_match.v1"
    assert len(report["transcript"]) == 4
    assert "summary" in result.stdout


def test_the_referee_answers_a_trainers_choice_with_the_cards_pick():
    """The referee's players choose moves, not a Trainer's target: a Switch
    played for a seat used to leave its choice open for the rest of the game.
    The referee answers it with the card's own pick (the most HP) and records
    the answer in the transcript."""
    referee = _referee()
    game = referee.game
    current_packet(referee)
    seat = referee.player_ids[referee.active_index]
    bench = game.state.zones[f"bench_{seat}"]
    for obj_id in list(bench.objects):
        bench.objects.remove(obj_id)
        game.state.objects.pop(obj_id)
    lapras, pidgey, switch = (
        game.create_object(name=d.name, owner_id=seat, zone=zone, characteristics=d.characteristics, card_def=d)
        for d, zone in ((LAPRAS, ZoneType.BENCH), (PIDGEY, ZoneType.BENCH), (SWITCH, ZoneType.HAND))
    )
    play = next(a for a in legal_pokemon_actions(game, seat) if a["payload"].get("card_id") == switch.id)

    entry = asyncio.run(apply_action_id(referee, play["id"], rationale="test"))

    assert game.state.pending_choice is None
    assert game.state.zones[f"active_spot_{seat}"].objects == [lapras.id]
    assert pidgey.id in bench.objects
    assert entry["engine_ok"] is True
    assert [(c["player"], c["kind"], c["chosen"]) for c in entry.get("choices", [])] == [(seat, "switch", ["Lapras"])]


def test_the_referee_answers_another_sets_choice_or_leaves_it_open():
    """A Beyond Ravnica choice carries plain option strings and a single
    heuristic pick, a target id or an index. The referee answers one it can
    answer and leaves the other open, as before, and does not stop."""
    referee = _referee()
    game = referee.game
    seat = referee.player_ids[0]
    answered = []

    def plain_choice(pick):
        return PendingChoice(
            choice_type="pkm_target_choice", player=seat, prompt="Choose a target.", options=["t-one", "t-two"],
            source_id="brv", callback_data={"heuristic_pick": pick,
                                            "handler": lambda choice, selected, state: answered.append(selected) or []})

    game.state.pending_choice = plain_choice("t-two")
    _events, answers = answer_open_choices(game)

    assert answered == [["t-two"]]
    assert game.state.pending_choice is None
    assert answers == [{"player": seat, "kind": "pkm_target_choice", "prompt": "Choose a target.", "chosen": ["t-two"]}]

    stuck = game.state.pending_choice = plain_choice(1)
    _events, answers = answer_open_choices(game)

    assert answers == []
    assert game.state.pending_choice is stuck
