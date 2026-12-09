"""deploy.sh's steps that run on the production host, run here on a scratch folder.

Step 4's art check (scripts/roguelike/check-art.sh): every finals folder a
release pin names must be whole on the host (as many files as git holds for
it, none still a Git LFS pointer) before step 5 replaces anything. deploy.sh
stops on its exit status, so a folder the seed never wrote, or wrote halfway,
stops the deploy with the old site up.
"""

import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
POINTER = "version https://git-lfs.github.com/spec/v1\noid sha256:00\nsize 1\n"


def check_art(root: Path, *pairs: str) -> subprocess.CompletedProcess:
    return subprocess.run(["sh", str(ROOT / "scripts" / "roguelike" / "check-art.sh"), str(root), *pairs], capture_output=True, text=True, timeout=30)


def folder(root: Path, name: str, files: dict[str, str]) -> None:
    d = root / name
    d.mkdir(parents=True)
    for f, text in files.items():
        (d / f).write_text(text)


def test_a_whole_folder_passes(tmp_path):
    folder(tmp_path, "art-runs/x/final/B-frozen", {"a.webp": "a", "b.webp": "b", "manifest.json": "{}"})
    r = check_art(tmp_path, "art-runs/x/final/B-frozen", "3")
    assert (r.returncode, r.stdout.strip()) == (0, "yard_art art-runs/x/final/B-frozen: 3 of 3 files")


def test_a_folder_never_seeded_stops_the_deploy(tmp_path):
    r = check_art(tmp_path, "art-runs/x/final/B-frozen", "3")
    assert r.returncode == 1
    assert "missing (0 of 3 files)" in r.stdout


def test_a_folder_seeded_halfway_stops_the_deploy(tmp_path):
    folder(tmp_path, "art-runs/x/final/B-frozen", {"a.webp": "a"})
    r = check_art(tmp_path, "art-runs/x/final/B-frozen", "3")
    assert r.returncode == 1
    assert "1 of 3 files, 0 still LFS pointers" in r.stdout


def test_a_pointer_left_stops_the_deploy(tmp_path):
    folder(tmp_path, "art-runs/x/final/B-frozen", {"a.webp": "a", "b.webp": POINTER})
    r = check_art(tmp_path, "art-runs/x/final/B-frozen", "2")
    assert r.returncode == 1
    assert "2 of 2 files, 1 still LFS pointers" in r.stdout


def test_every_pinned_folder_is_checked_and_none_outside_art_runs(tmp_path):
    folder(tmp_path, "art-runs/x/final/A", {"a.webp": "a"})
    r = check_art(tmp_path, "art-runs/x/final/A", "1", "art-runs/y/final/B", "4", "../etc", "1")
    assert r.returncode == 1
    assert r.stdout.splitlines() == [
        "yard_art art-runs/x/final/A: 1 of 1 files",
        "yard_art art-runs/y/final/B: missing (0 of 4 files)",
        "yard_art ../etc: not a folder under art-runs/",
    ]
