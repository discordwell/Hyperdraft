"""The wiki's frame is yardkit's, in `yard/`, and the client is made of it: the image's build sees only what the `Dockerfile` copies, and that only what `.dockerignore` lets through."""
from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OURS = [ROOT / "frontend/src/wiki" / name for name in ("frame.ts", "room.ts", "entries.ts")]
IMPORT = re.compile(r"""(?:from|import)\s*\(?["'](\.[^"']+)["']""")


def reached() -> set[str]:
    """Every file of `yard/` that ours reach, over whatever they import."""
    seen: set[Path] = set()
    left = list(OURS)
    while left:
        file = left.pop()
        if file in seen:
            continue
        seen.add(file)
        for to in IMPORT.findall(file.read_text(encoding="utf-8")):
            at = (file.parent / to).resolve()
            left += [f for f in (at, Path(f"{at}.ts"), Path(f"{at}.tsx")) if f.suffix in (".ts", ".tsx") and f.is_file()][:1]
    return {p for f in seen if (p := f.relative_to(ROOT).as_posix()).startswith("yard/")}


def test_the_image_gets_every_file_the_frame_is_made_of():
    lets = [line[1:] for line in (ROOT / ".dockerignore").read_text().splitlines() if line.startswith("!yard/")]
    copies = re.findall(r"^COPY (yard/\S+?)/? ", (ROOT / "Dockerfile").read_text(), re.M)
    # A folder that is let in only so that one inside it is does not count.
    lets = [a for a in lets if not any(b.startswith(f"{a}/") for b in lets)]
    within = lambda folders, file: any(file == a or file.startswith(f"{a}/") for a in folders)
    files = reached()
    assert len(files) > 20
    assert [f for f in sorted(files) if not within(lets, f)] == []
    assert [f for f in sorted(files) if not within(copies, f)] == []
