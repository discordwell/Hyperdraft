"""`make seed-yard-art` seeds a host whose copy of the repository is not a checkout.

Regression (2026-12-09, the one tuning's deploy): the production host's
/opt/hyperdraft is an rsync with no .git. The seed ran `git lfs install
--local` and `git lfs smudge` there, and git-lfs refuses both outside a
repository ("Not in a Git repository."), so a pinned art folder could not be
seeded and deploy.sh's step 4 stopped. The script now smudges in a scratch
repository that holds only the host's .lfsconfig.

The stand-in `git-lfs` here behaves as the real one does on the point that
matters: it fails outside a repository. No network is used.
"""

import io
import os
import stat
import subprocess
import tarfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "scripts" / "roguelike" / "seed-yard-art.sh"
POINTER = b"version https://git-lfs.github.com/spec/v1\noid sha256:" + b"0" * 64 + b"\nsize 7\n"

STUB = """#!/bin/sh
# git-lfs, as far as the seed uses it: refuses outside a repository; smudge answers with a picture.
git rev-parse --git-dir >/dev/null 2>&1 || { echo "Not in a Git repository." >&2; exit 128; }
case "$1" in
  smudge) cat >/dev/null; [ -f "$(git rev-parse --show-toplevel)/.lfsconfig" ] || { echo "no lfs url" >&2; exit 2; }; printf PICTURE ;;
  *) : ;;
esac
"""


def seed(host: Path, tar_bytes: bytes, folder: str, stub_dir: Path) -> subprocess.CompletedProcess:
    env = {**os.environ, "PATH": f"{stub_dir}{os.pathsep}{os.environ['PATH']}", "GIT_CONFIG_GLOBAL": os.devnull, "GIT_CONFIG_SYSTEM": os.devnull}
    env.pop("GIT_DIR", None)
    return subprocess.run(["sh", str(SCRIPT), folder], cwd=host, input=tar_bytes, capture_output=True, env=env)


def archive(files: dict[str, bytes]) -> bytes:
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode="w") as tar:
        for name, data in files.items():
            info = tarfile.TarInfo(name)
            info.size = len(data)
            tar.addfile(info, io.BytesIO(data))
    return buf.getvalue()


def test_a_host_that_is_no_checkout_gets_its_pictures(tmp_path: Path) -> None:
    stub_dir = tmp_path / "bin"
    stub_dir.mkdir()
    stub = stub_dir / "git-lfs"
    stub.write_text(STUB)
    stub.chmod(stub.stat().st_mode | stat.S_IXUSR)

    host = tmp_path / "host"
    host.mkdir()
    (host / ".lfsconfig").write_text('[lfs]\n\turl = "https://example.invalid/lfs"\n')
    assert not (host / ".git").exists()

    folder = "art-runs/a-run/final/x"
    got = seed(host, archive({f"{folder}/a.webp": POINTER, f"{folder}/sub/b.json": b"{}"}), folder, stub_dir)

    assert got.returncode == 0, got.stderr.decode()
    assert (host / folder / "a.webp").read_bytes() == b"PICTURE"
    assert (host / folder / "sub" / "b.json").read_bytes() == b"{}"
    assert not (host / ".git").exists(), "the seed leaves the host's folder as it found it: no repository made there"
    assert b"2 files" in got.stdout


def test_the_make_target_runs_no_git_lfs_in_the_hosts_folder() -> None:
    lines = [l for l in (ROOT / "Makefile").read_text().splitlines() if "seed-yard-art.sh $$dir" in l]
    assert lines, "the seed targets call the script"
    assert all("git lfs install" not in l for l in lines)
