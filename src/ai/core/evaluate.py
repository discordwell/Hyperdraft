"""A position's score for one seat: a weighted sum of per-game features (PLAN §1.5).

``LinearEval(features, weights)``: ``features`` maps a name to
``f(game, seat) -> float`` and ``weights`` maps the same names to floats; the
two key sets must be equal. Calling it gives Σ weight × feature, summed in the
features' order. ``vector(game, seat)`` gives the feature values the offline
fit of §1.5 reads.

Weights live in JSON, one set per deck plan::

    {"weights": {"default": {"<feature>": <weight>, ...}, "<deck plan>": {...}},
     "fit": {...}}

``"fit"`` is optional and free-form: the seed list and the count of positions
a tuning run used. ``LinearEval.load(path, features, plan="default")`` reads
one plan; any other top-level key, or a plan the file lacks, raises
``ValueError``.
"""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Callable, Mapping, Union

Feature = Callable[[Any, str], float]
_TOP_LEVEL = {"weights", "fit"}


class LinearEval:
    def __init__(self, features: Mapping[str, Feature], weights: Mapping[str, float]):
        missing = [name for name in features if name not in weights]
        extra = [name for name in weights if name not in features]
        if missing or extra:
            raise ValueError(f"weights must name every feature and no other: missing {missing}, extra {extra}")
        self.features = dict(features)
        self.weights = {name: float(weights[name]) for name in features}

    def __call__(self, game: Any, seat: str) -> float:
        total = 0.0
        for name, value in self.vector(game, seat).items():
            total += self.weights[name] * value
        return total

    def vector(self, game: Any, seat: str) -> dict[str, float]:
        return {name: float(f(game, seat)) for name, f in self.features.items()}

    @classmethod
    def load(cls, path: Union[str, Path], features: Mapping[str, Feature], plan: str = "default") -> LinearEval:
        data = json.loads(Path(path).read_text())
        unknown = sorted(set(data) - _TOP_LEVEL)
        if unknown or "weights" not in data:
            raise ValueError(f"{path}: top-level keys are 'weights' and an optional 'fit'; found {sorted(data)}")
        if plan not in data["weights"]:
            raise ValueError(f"{path} has no weight plan {plan!r}; it has {sorted(data['weights'])}")
        return cls(features, data["weights"][plan])
