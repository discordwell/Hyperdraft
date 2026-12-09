"""Copying the site's runs here (scripts/roguelike/fetch-runs.sh; docs/yard/site/DESIGN.md 6).

On archives made as the run log service's volume holds its files: a new run is
copied in, a run that grew replaces the start held here, a host copy that
differs otherwise is kept beside and named, nothing here is deleted; and an
archive holding anything but the store's own files is refused whole.
"""

import io
import subprocess
import tarfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FETCH = ROOT / "scripts" / "roguelike" / "fetch-runs.sh"


def _archive(path: Path, files: dict[str, bytes], extra: list[tarfile.TarInfo] | None = None) -> Path:
    with tarfile.open(path, "w:gz") as t:
        d = tarfile.TarInfo("runlogs")
        d.type = tarfile.DIRTYPE
        d.mode = 0o755
        t.addfile(d)
        for name, data in files.items():
            info = tarfile.TarInfo(name)
            info.size = len(data)
            t.addfile(info, io.BytesIO(data))
        for info in extra or []:
            t.addfile(info, io.BytesIO(b"x" * info.size) if info.isfile() else None)
    return path


def _fetch(archive: Path, here: Path) -> subprocess.CompletedProcess:
    return subprocess.run(["bash", str(FETCH), "--from-archive", str(archive), str(here)], capture_output=True, text=True, timeout=60)


def test_new_runs_are_copied_grown_ones_replace_their_start_and_a_differing_one_is_kept_beside(tmp_path):
    here = tmp_path / "hosted"
    (here / "runlogs").mkdir(parents=True)
    (here / "runlogs" / "r-grown-01.jsonl").write_bytes(b'{"t":"head"}\n')
    (here / "runlogs" / "r-same-001.jsonl").write_bytes(b'{"t":"head"}\n')
    (here / "runlogs" / "r-other-01.jsonl").write_bytes(b'{"t":"head","x":1}\n')
    (here / "runlogs" / "r-only-here.jsonl").write_bytes(b"kept\n")
    archive = _archive(tmp_path / "a.tgz", {
        "runlogs/r-new-0001.jsonl": b'{"t":"head"}\n',
        "runlogs/r-grown-01.jsonl": b'{"t":"head"}\n{"t":"act","n":1}\n',
        "runlogs/r-same-001.jsonl": b'{"t":"head"}\n',
        "runlogs/r-other-01.jsonl": b'{"t":"head","x":2}\n',
        "builds.jsonl": b'{"id":"four-dollars"}\n',
        "today.json": b'{"date":"2026-12-08","newRuns":3,"bytes":99}\n',
    })
    r = _fetch(archive, here)
    assert r.returncode == 0, r.stderr
    assert "fetched 4 runs: 1 new, 1 grown, 1 unchanged" in r.stdout
    assert "kept beside as <run>.jsonl.host: r-other-01.jsonl" in r.stdout
    assert (here / "runlogs" / "r-new-0001.jsonl").read_bytes() == b'{"t":"head"}\n'
    assert (here / "runlogs" / "r-grown-01.jsonl").read_bytes().count(b"\n") == 2
    assert (here / "runlogs" / "r-other-01.jsonl").read_bytes() == b'{"t":"head","x":1}\n'
    assert (here / "runlogs" / "r-other-01.jsonl.host").read_bytes() == b'{"t":"head","x":2}\n'
    assert (here / "runlogs" / "r-only-here.jsonl").read_bytes() == b"kept\n"
    assert (here / "today.json").read_text().startswith('{"date":"2026-12-08"')
    assert "0% of its cap" in r.stdout


def test_an_archive_with_anything_else_is_refused_whole(tmp_path):
    here = tmp_path / "hosted"
    for name, extra in [
        ("dotdot", tarfile.TarInfo("runlogs/../../evil.jsonl")),
        ("absolute", tarfile.TarInfo("/tmp/evil.jsonl")),
        ("script", tarfile.TarInfo("runlogs/r-12345678.sh")),
        ("link", tarfile.TarInfo("runlogs/r-link-0001.jsonl")),
    ]:
        if name == "link":
            extra.type = tarfile.SYMTYPE
            extra.linkname = "/etc/passwd"
        else:
            extra.size = 1
        archive = _archive(tmp_path / f"{name}.tgz", {"runlogs/r-good-001.jsonl": b"{}\n"}, [extra])
        r = _fetch(archive, here)
        assert r.returncode == 1, (name, r.stdout, r.stderr)
        assert "nothing was copied" in r.stderr, name
        assert not (here / "runlogs" / "r-good-001.jsonl").exists(), name


# Regression (the site2 check, 2026-12-08): the run log service stores a run under any id of 8 to 64 letters, digits
# or dashes (@yard/protocol ID_PATTERN); browsers name theirs r-<uuid>, but anyone can post a chunk naming another.
# One such chunk on the host made every later fetch refuse the whole archive, so no run could be fetched until the
# file was deleted on the host by hand. A name the service can write is a run file here too.
def test_a_run_the_service_stored_under_any_id_it_takes_is_fetched(tmp_path):
    here = tmp_path / "hosted"
    archive = _archive(tmp_path / "a.tgz", {
        "runlogs/r-good-001.jsonl": b'{"t":"head"}\n',
        "runlogs/forged00.jsonl": b'{"t":"head"}\n',
        "runlogs/" + "A" * 64 + ".jsonl": b'{"t":"head"}\n',
    })
    r = _fetch(archive, here)
    assert r.returncode == 0, r.stderr
    assert "fetched 3 runs: 3 new" in r.stdout
    assert "3 runs in" in r.stdout
    assert (here / "runlogs" / "r-good-001.jsonl").exists()
    # Names the service never writes are still refused whole.
    for name in ["runlogs/short.jsonl", "runlogs/" + "A" * 65 + ".jsonl", "runlogs/r_under_score.jsonl"]:
        archive = _archive(tmp_path / "b.tgz", {"runlogs/r-good-002.jsonl": b"{}\n", name: b"{}\n"})
        r = _fetch(archive, tmp_path / "other")
        assert r.returncode == 1, (name, r.stdout)
        assert "nothing was copied" in r.stderr, name


def test_warns_past_three_quarters_of_the_cap(tmp_path):
    archive = _archive(tmp_path / "a.tgz", {"runlogs/r-big-0001.jsonl": b"x" * 800})
    r = subprocess.run(["bash", str(FETCH), "--from-archive", str(archive), str(tmp_path / "hosted")], capture_output=True, text=True, timeout=60, env={"PATH": "/usr/bin:/bin", "RUNLOG_MAX_BYTES": "1000", "HOME": str(tmp_path)})
    assert r.returncode == 0, r.stderr
    assert "80% of its cap (1000)" in r.stdout
    assert "WARN: the host's run store is past 75% of its cap" in r.stdout
