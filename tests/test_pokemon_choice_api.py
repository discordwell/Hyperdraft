"""``open_choice``, the one way a Pokémon rule or card asks a seat to choose.

A choice for a seat that is not a bot stays open on ``state.pending_choice``
and is answered through ``game.submit_choice`` by option id, by index or by
option dict. A choice with one possible answer, or none, is not asked.
"""

from __future__ import annotations

import pytest

from src.engine.game import Game
from src.engine.pokemon_choices import PokemonChoice, choice_kind, chosen_ids, default_answer, open_choice
from src.engine.types import Event, EventType, PendingChoice

OPTIONS = [("a", "Lapras"), ("b", "Pidgey"), ("c", "Squirtle")]


def _game():
    game = Game(mode="pokemon")
    me = game.add_player("Me").id
    game.add_player("Them")
    return game, me


def _open(game, me, *, options=OPTIONS, pick=(1, 1), default=("a",), kind=PokemonChoice.SWITCH):
    answers = []

    def resolve(ids, state):
        answers.append(ids)
        return [Event(type=EventType.PKM_SWITCH, payload={"ids": ids})]

    events = open_choice(game.state, kind, me, "Choose.", list(options), pick=pick,
                         default=list(default), resolve=resolve, source="Switch")
    return events, answers


@pytest.mark.parametrize("answer", [[1], ["b"], [{"id": "b"}]], ids=["index", "id", "dict"])
def test_an_open_choice_takes_an_index_an_id_or_an_option(answer):
    game, me = _game()
    events, answers = _open(game, me)
    choice = game.state.pending_choice
    assert events == [] and answers == []
    assert choice.options == [{"id": "a", "index": 0, "label": "Lapras"},
                              {"id": "b", "index": 1, "label": "Pidgey"},
                              {"id": "c", "index": 2, "label": "Squirtle"}]
    assert (choice.choice_type, choice.source_id, choice.min_choices, choice.max_choices) == ("target", "Switch", 1, 1)
    assert choice_kind(choice) is PokemonChoice.SWITCH

    ok, reason, answered = game.submit_choice(choice.id, me, answer)

    assert (ok, reason) == (True, "")
    assert answers == [["b"]]
    assert [e.payload["ids"] for e in answered] == [["b"]]
    assert game.state.pending_choice is None


def test_a_pick_of_more_than_one_is_a_select_and_takes_each_option_once():
    game, me = _game()
    _open(game, me, pick=(2, 2), default=("a", "b"), kind=PokemonChoice.ULTRA_BALL_DISCARD)
    choice = game.state.pending_choice
    assert choice.choice_type == "pkm_select"

    assert game.submit_choice(choice.id, me, ["a", 0])[:2] == (False, "Choose each option once.")
    assert game.submit_choice(choice.id, me, ["a"])[0] is False
    assert game.submit_choice(choice.id, me, ["c", 0])[:2] == (True, "")


def test_one_possible_answer_is_not_asked():
    game, me = _game()
    events, answers = _open(game, me, options=OPTIONS[:2], pick=(2, 2), default=("b", "a"))
    assert answers == [["b", "a"]]  # the default's order
    assert len(events) == 1
    assert game.state.pending_choice is None

    events, answers = _open(game, me, options=OPTIONS[:1])
    assert answers == [["a"]]
    assert game.state.pending_choice is None


def test_no_option_resolves_none_or_is_a_callers_mistake():
    game, me = _game()
    events, answers = _open(game, me, options=[], pick=(0, 1), default=())
    assert answers == [[]]
    assert game.state.pending_choice is None
    with pytest.raises(ValueError):
        _open(game, me, options=[], pick=(1, 1), default=())


def test_a_choice_that_allows_none_is_asked_with_one_option():
    game, me = _game()
    _open(game, me, options=OPTIONS[:1], pick=(0, 1), default=("a",), kind=PokemonChoice.NEST_BALL)
    choice = game.state.pending_choice
    assert choice is not None

    assert game.submit_choice(choice.id, me, [])[:2] == (True, "")


def test_default_answer_is_the_cards_pick_else_the_first_options():
    game, me = _game()
    _open(game, me, default=("c",))
    assert default_answer(game.state.pending_choice) == ["c"]

    game.state.pending_choice.callback_data.pop("heuristic_pick")
    assert default_answer(game.state.pending_choice) == ["a"]


def test_chosen_ids_reads_each_form():
    game, me = _game()
    _open(game, me, pick=(0, 3))
    choice = game.state.pending_choice
    assert chosen_ids(choice, [2, "a", {"id": "b"}]) == ["c", "a", "b"]


def test_a_choice_of_another_game_has_no_kind():
    game, me = _game()
    choice = PendingChoice(choice_type="target", player=me, prompt="?", options=["x"], source_id="x")
    assert choice_kind(choice) is None
    assert choice_kind(None) is None
