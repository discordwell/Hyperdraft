"""The image runs the rules compiled (``scripts/compile_cores.py``). 22 December 2026: Finance was on the list and not in the image's stage, which cost
every game its compiled files; and a compiled class keeps no ``__dict__``, so no card of Nine Fires could be made there."""
import re
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Callable

from src.engine import faults

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))


def test_the_image_copies_every_module_it_compiles():
    from compile_cores import CORES
    stage = (ROOT / "Dockerfile").read_text().split(" AS cores\n")[1].split("\nFROM ")[0]
    copied = [source for line in re.findall(r"^COPY (.*)$", stage, re.M) for source in line.split()[:-1]]
    assert [m for modules in CORES.values() for m in modules if not any(m == c or m.startswith(f"{c}/") for c in copied)] == []


def test_a_card_of_a_compiled_core_can_be_guarded():
    @dataclass
    class Compiled:
        __slots__ = ("play",)
        play: Callable

    del Compiled.__slots__
    card = Compiled(lambda g: None)
    assert not hasattr(card, "__dict__") and hasattr(faults.spare(card, "A card").play, "skips")
