"""LinearEval: a weight per feature, read from JSON by deck plan, and the vector the fit reads."""
from __future__ import annotations

import json

import pytest

from src.ai.core.evaluate import LinearEval

FEATURES = {
    "life": lambda game, seat: game[seat]["life"],
    "cards": lambda game, seat: game[seat]["cards"],
    "board": lambda game, seat: game[seat]["board"],
}
POSITION = {"me": {"life": 7, "cards": 3, "board": 2}}


def write(tmp_path, data) -> str:
    path = tmp_path / "weights.json"
    path.write_text(json.dumps(data))
    return str(path)


def test_load_reads_the_plan_and_vector_agrees_with_the_score(tmp_path):
    path = write(tmp_path, {"weights": {"default": {"life": 1.0, "cards": 0.5, "board": 2.0},
                                        "aggro": {"life": 0.25, "cards": 0.0, "board": 3.0}},
                            "fit": {"seeds": [1, 2], "positions": 40}})

    default, aggro = LinearEval.load(path, FEATURES), LinearEval.load(path, FEATURES, plan="aggro")

    assert default.vector(POSITION, "me") == {"life": 7.0, "cards": 3.0, "board": 2.0}
    assert default(POSITION, "me") == 7 + 1.5 + 4.0
    assert aggro(POSITION, "me") == 1.75 + 6.0
    vector = aggro.vector(POSITION, "me")
    assert aggro(POSITION, "me") == sum(aggro.weights[name] * vector[name] for name in FEATURES)


@pytest.mark.parametrize("weights, named", [
    ({"life": 1.0, "cards": 1.0}, "missing ['board']"),
    ({"life": 1.0, "cards": 1.0, "board": 1.0, "tempo": 1.0}, "extra ['tempo']"),
])
def test_a_missing_or_extra_weight_raises_naming_it(weights, named):
    with pytest.raises(ValueError, match=named.replace("[", r"\[").replace("]", r"\]")):
        LinearEval(FEATURES, weights)


def test_an_unknown_top_level_key_or_a_missing_plan_raises(tmp_path):
    good = {"life": 1.0, "cards": 1.0, "board": 1.0}
    with pytest.raises(ValueError, match="top-level"):
        LinearEval.load(write(tmp_path, {"weights": {"default": good}, "notes": "hand-set"}), FEATURES)
    with pytest.raises(ValueError, match="no weight plan 'control'"):
        LinearEval.load(write(tmp_path, {"weights": {"default": good}}), FEATURES, plan="control")
