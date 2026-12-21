"""Seeds are the same in every process, and the core never draws from the global random."""
from __future__ import annotations

import ast
import os
import subprocess
import sys
from pathlib import Path

from src.ai.core.seeds import bot_rng, seed_for

REPO = Path(__file__).resolve().parents[3]
PROBE = (
    "from src.ai.core.seeds import bot_rng, seed_for\n"
    "seeds = [seed_for(7, m, i) for m in ('mono_red_aggro~dimir_control', ('Mage', 'Warrior')) for i in range(5)]\n"
    "print(repr((seeds, [bot_rng(s).random() for s in seeds])))\n"
)


def test_seed_for_is_the_same_under_any_hash_seed():
    runs = [
        subprocess.run([sys.executable, "-c", PROBE], cwd=REPO, capture_output=True, text=True, check=True,
                       env={**os.environ, "PYTHONPATH": str(REPO), "PYTHONHASHSEED": hash_seed}).stdout.splitlines()[-1]
        for hash_seed in ("1", "2")
    ]
    seeds = [seed_for(7, m, i) for m in ("mono_red_aggro~dimir_control", ("Mage", "Warrior")) for i in range(5)]

    assert runs[0] == runs[1] == repr((seeds, [bot_rng(s).random() for s in seeds]))
    assert len(set(seeds)) == len(seeds)


def test_core_never_calls_the_global_random():
    offenders = []
    for path in sorted((REPO / "src/ai/core").glob("*.py")):
        for node in ast.walk(ast.parse(path.read_text())):
            if (isinstance(node, ast.Attribute) and isinstance(node.value, ast.Name)
                    and node.value.id == "random" and node.attr != "Random"):
                offenders.append(f"{path.name}:{node.lineno} random.{node.attr}")
            if isinstance(node, ast.ImportFrom) and node.module == "random":
                offenders += [f"{path.name}:{node.lineno} from random import {a.name}" for a in node.names if a.name != "Random"]

    assert offenders == []
