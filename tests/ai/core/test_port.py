"""The port's values stay frozen, hashable and JSON-able with every field set; old positional builds stay valid."""
from __future__ import annotations

import dataclasses
import json
from typing import get_args

from src.ai.core.port import Action, DecisionKind


def test_an_action_with_every_field_set_is_json_able_and_hashable():
    a = Action("atk", "attack with two", "attack", source="s1", targets=("t1",), modes=(0, 2), placement="left",
               x=3, disabled_reason=None, chance=True, attackers=("u1", "u2"), blocks=(("b1", "u1"), ("b2", "u2")))

    data = json.loads(json.dumps(dataclasses.asdict(a)))

    assert data["chance"] is True
    assert data["attackers"] == ["u1", "u2"]
    assert data["blocks"] == [["b1", "u1"], ["b2", "u2"]]
    assert hash(a) == hash(dataclasses.replace(a)) and {a: 1}[dataclasses.replace(a)] == 1


def test_the_new_fields_come_last_with_defaults():
    names = [f.name for f in dataclasses.fields(Action)]
    plain = Action("take1", "take 1", "take", None, (), (), None, 1, None)

    assert names[:9] == ["id", "label", "kind", "source", "targets", "modes", "placement", "x", "disabled_reason"]
    assert names[9:] == ["chance", "attackers", "blocks"]
    assert (plain.chance, plain.attackers, plain.blocks) == (False, (), ())
    assert len(get_args(DecisionKind)) == 9
