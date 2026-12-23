"""What the image compiles (``scripts/compile_cores.py``) is there for it to compile."""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))


def test_the_image_copies_every_module_it_compiles():
    """Finance was on the list and not in the stage, which cost every game its compiled files (2026-12-22)."""
    from compile_cores import CORES
    stage = (ROOT / "Dockerfile").read_text().split(" AS cores\n")[1].split("\nFROM ")[0]
    copied = [source for line in re.findall(r"^COPY (.*)$", stage, re.M) for source in line.split()[:-1]]
    missing = [m for modules in CORES.values() for m in modules if not any(m == c or m.startswith(f"{c}/") for c in copied)]
    assert not missing, f"the Dockerfile's stage cores does not copy {missing}"
