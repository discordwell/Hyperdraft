"""The steps of a deploy and a publish that run on the production host, run here on a scratch folder.

A publish's art check (scripts/roguelike/check-art.sh): the finals folder a
game's client reads must be whole on the host (as many files as git holds for
it, none still a Git LFS pointer) before the version that names it is live.
publish.sh stops on its exit status, so a folder the seed never wrote, or wrote
halfway, leaves the version before it live.
"""

import os
import subprocess
import time
from pathlib import Path

from roguelike_shelf import put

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


def test_a_folder_never_seeded_is_refused(tmp_path):
    r = check_art(tmp_path, "art-runs/x/final/B-frozen", "3")
    assert r.returncode == 1
    assert "missing (0 of 3 files)" in r.stdout


def test_a_folder_seeded_halfway_is_refused(tmp_path):
    folder(tmp_path, "art-runs/x/final/B-frozen", {"a.webp": "a"})
    r = check_art(tmp_path, "art-runs/x/final/B-frozen", "3")
    assert r.returncode == 1
    assert "1 of 3 files, 0 still LFS pointers" in r.stdout


def test_a_pointer_left_is_refused(tmp_path):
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


# Step 5 (scripts/deploy/compose-up.sh): `compose up -d --build` hung twice on this machine after both images were
# built (docs/yard/site/CHECK.md 5), and the maintainer could not tell whether the old site was still up. Now the build
# and the swap run apart, each under a time limit, and the last lines always say which site container runs. A fake
# docker stands in: its build and its `up` can hang (exec sleep, so the limit's SIGTERM reaches it), fail or succeed,
# and its state file is the site container's id.
FAKE_DOCKER = r"""#!/bin/bash
state="$FAKE_STATE"
echo "$*" >> "$state.calls"
args=" $* "
case "$args" in
  *" ps -q "*|*" ps --format "*)
    # FAKE_PS=hang: every ps hangs, as when the daemon does not answer; hang-after-build: once a build has run.
    if [ "$FAKE_PS" = hang ] || { [ "$FAKE_PS" = hang-after-build ] && [ -e "$state.built" ]; }; then exec sleep 600; fi
    case "$args" in
      *" ps -q "*) cat "$state" 2>/dev/null ;;
      *) [ -s "$state" ] && echo "  hyperdraft: running (Up), created now" ;;
    esac
    exit 0 ;;
  " inspect "*) [ -s "$state" ] && echo true; exit 0 ;;
  *" build "*|*" build") : > "$state.built"; case "$FAKE_BUILD" in hang) exec sleep 600 ;; fail) exit 3 ;; *) exit 0 ;; esac ;;
  *" up "*) case "$FAKE_UP" in
      hang) exec sleep 600 ;;
      hang-after-stop) : > "$state"; exec sleep 600 ;;
      fail) exit 4 ;;
      *) echo new0123456789ab > "$state"; exit 0 ;;
    esac ;;
esac
exit 0
"""


def compose_up(tmp_path: Path, build: str = "ok", up: str = "ok", ps: str = "ok", published: bool = True) -> tuple[subprocess.CompletedProcess, list[str]]:
    docker = tmp_path / "docker"
    docker.write_text(FAKE_DOCKER)
    docker.chmod(0o755)
    state = tmp_path / "state"
    state.write_text("old0123456789ab\n")
    # The tree as deployed, with a game published in it, and no site answering yet.
    (tmp_path / "scripts").symlink_to(ROOT / "scripts")
    if published:
        put(tmp_path / "storage" / "roguelike", "beast")
    env = {**subprocess.os.environ, "COMPOSE_SITE": "http://127.0.0.1:9", "DOCKER": str(docker), "FAKE_STATE": str(state), "FAKE_BUILD": build, "FAKE_UP": up, "FAKE_PS": ps, "COMPOSE_BUILD_TIMEOUT": "2", "COMPOSE_UP_TIMEOUT": "2", "COMPOSE_PS_TIMEOUT": "2"}
    r = subprocess.run(["bash", str(ROOT / "scripts" / "deploy" / "compose-up.sh"), "-f", "docker-compose.prod.yml", "-p", "hyperdraft"], cwd=tmp_path, env=env, capture_output=True, text=True, timeout=60)
    calls = (tmp_path / "state.calls").read_text().splitlines() if (tmp_path / "state.calls").exists() else []
    return r, calls


# The image holds no roguelikes since 2026-12-21. A deploy of it to a host whose published folder is still empty, by
# this deploy.sh or by an older checkout's, would bring the site up with none of the seven.
def test_a_host_with_no_published_roguelikes_keeps_its_old_site(tmp_path):
    r, calls = compose_up(tmp_path, published=False)
    assert r.returncode == 1 and calls == []
    assert "no game is published" in r.stderr
    assert "Nothing was built or replaced" in r.stdout and "scripts/roguelike/first-switch.sh" in r.stdout


def test_a_build_that_hangs_is_stopped_and_the_old_site_stays_up(tmp_path):
    r, calls = compose_up(tmp_path, build="hang")
    assert r.returncode == 1
    assert "the image build did not finish in 2 s and was stopped. Nothing was replaced." in r.stdout
    assert "The old site is still up: its container (old012345678) was not replaced." in r.stdout
    assert not any(" up " in f" {c} " for c in calls), "no container is touched after a build that did not finish"


def test_a_build_that_fails_replaces_nothing(tmp_path):
    r, _ = compose_up(tmp_path, build="fail")
    assert r.returncode == 1
    assert "the image build failed (exit 3). Nothing was replaced." in r.stdout
    assert "The old site is still up" in r.stdout


def test_up_never_builds_and_a_hang_there_says_what_runs(tmp_path):
    r, calls = compose_up(tmp_path, up="hang")
    assert r.returncode == 1
    assert "docker compose up did not finish in 2 s and was stopped." in r.stdout
    assert "The old site is still up" in r.stdout
    assert [c for c in calls if " up " in f" {c} "] == ["compose -f docker-compose.prod.yml -p hyperdraft up -d --no-build"]


def test_a_hang_after_the_old_container_went_says_the_site_is_down(tmp_path):
    r, _ = compose_up(tmp_path, up="hang-after-stop")
    assert r.returncode == 1
    assert "No site container is running: the site is down. Start it with: docker compose -f docker-compose.prod.yml -p hyperdraft up -d --no-build" in r.stdout


def test_a_good_deploy_builds_then_swaps_and_says_the_new_site_runs(tmp_path):
    r, calls = compose_up(tmp_path)
    assert r.returncode == 0, r.stdout + r.stderr
    assert "A new site container (new012345678) is running in place of the old one." in r.stdout
    steps = [c.split(" -p hyperdraft ")[1] for c in calls if " -p hyperdraft " in c and ("build" in c or " up " in f" {c} ")]
    assert steps == ["build", "up -d --no-build"]


def test_the_images_earlier_deploys_left_go_before_the_build_and_nobody_elses(tmp_path):
    """The host's disk was full of what deploys leave behind, and runs were refused with 507 (2026-12-24)."""
    r, calls = compose_up(tmp_path)
    prunes = [c for c in calls if "prune" in c]
    assert prunes == ["image prune -f --filter label=com.docker.compose.project=hyperdraft"]
    assert calls.index(prunes[0]) < next(n for n, c in enumerate(calls) if c.endswith(" build"))
    assert "GB free where the site lies" in r.stdout.splitlines()[-1] or "What takes it" in r.stdout


def test_a_short_disk_says_what_takes_it(tmp_path):
    (tmp_path / "storage" / "roguelike").mkdir(parents=True)
    run = lambda least: subprocess.run(["bash", str(ROOT / "scripts" / "deploy" / "room.sh")], cwd=tmp_path, capture_output=True, text=True, timeout=60,
                                       env={**os.environ, "ROOM_SHORT_GB": least, "DOCKER": "false", "DOCKER_DIR": str(tmp_path)})
    enough, short = run("0"), run("9999999")
    assert (enough.returncode, len(enough.stdout.splitlines())) == (0, 1)
    assert short.returncode == 0 and "What takes it:" in short.stdout and short.stdout.rstrip().endswith("storage/roguelike")


# Regression (the site2 check, 2026-12-08, CHECK2.md 5): the site's container was asked for (`compose ps`) with no time
# limit, before the build and after it. With a docker daemon that did not answer, the deploy hung at step 5 for good and
# printed nothing, not even "Building the images", so the maintainer could not tell what ran.
def test_a_daemon_that_does_not_answer_stops_the_step_before_anything_is_touched(tmp_path):
    r, calls = compose_up(tmp_path, ps="hang")
    assert r.returncode == 1
    assert "ERROR: docker did not answer (compose ps) in 2 s. Nothing was built or replaced" in r.stdout
    assert not any(" build" in f" {c} " or " up " in f" {c} " for c in calls)


def test_a_daemon_that_stops_answering_after_the_build_is_said_so(tmp_path):
    r, _ = compose_up(tmp_path, build="hang", ps="hang-after-build")
    assert r.returncode == 1
    assert "the image build did not finish in 2 s and was stopped. Nothing was replaced." in r.stdout
    assert "docker did not answer in 2 s, so which site container runs is not known." in r.stdout


def test_stages_a_crash_left_behind_go_and_the_search_never_stops_a_deploy(tmp_path):
    """Two deploys stopped here: the search had met another program's folder that was gone by then (2026-12-22)."""
    for name, hours in (("tmp.crashed", 5), ("tmp.running", 0)):
        stamp = tmp_path / name / "DEPLOYED_SHA"
        stamp.parent.mkdir()
        stamp.write_text("0" * 40)
        os.utime(stamp, (time.time() - hours * 3600,) * 2)
    shut = tmp_path / "somebody-elses"
    shut.mkdir()
    shut.chmod(0)   # a folder the search cannot look into ends it with an error, as one that vanished does
    try:
        step = f'bash "{ROOT}/scripts/deploy/clear-old-stages.sh" "{tmp_path}"; echo went on'
        r = subprocess.run(["bash", "-euo", "pipefail", "-c", step], capture_output=True, text=True, timeout=30)
        assert (r.returncode, r.stdout) == (0, "went on\n")
        assert sorted(p.name for p in tmp_path.iterdir()) == ["somebody-elses", "tmp.running"]
    finally:
        shut.chmod(0o700)


# Step 6 (scripts/deploy/line.sh): the new site was up when the line to the host broke at the copy of caddy.conf ("scp: Connection closed"), and the deploy
# was told as failed (2026-12-29).
def last_steps(tmp_path: Path, breaks: int, run: str) -> tuple[subprocess.CompletedProcess, list[str]]:
    """``run`` with an ssh and an scp whose first ``breaks`` calls break off."""
    calls = tmp_path / "calls"
    for name in ("ssh", "scp"):
        fake = tmp_path / name
        fake.write_text(f'#!/bin/bash\necho {name} >> {calls}\n[ "$(wc -l < {calls})" -gt {breaks} ] || {{ echo "{name}: Connection closed" >&2; exit 255; }}\n'
                        '[ "$1" != false ] || exit 1\n')
        fake.chmod(0o755)
    script = f'set -euo pipefail; SSH=({tmp_path}/ssh) SCP=({tmp_path}/scp) SSH_HOST=host; . {ROOT}/scripts/deploy/line.sh; {run}'
    r = subprocess.run(["bash", "-c", script], capture_output=True, text=True, timeout=30, env={**os.environ, "AGAIN_AFTER": "0 0 0"})
    return r, calls.read_text().split()


def test_a_line_that_breaks_after_the_site_is_up_does_not_fail_the_deploy(tmp_path):
    r, calls = last_steps(tmp_path, 1, "again site_settings caddy.conf site")
    assert (r.returncode, calls) == (0, ["scp", "scp", "ssh"])
    r, calls = last_steps(tmp_path, 9, "again site_settings caddy.conf site")
    assert r.returncode == 255  # a host that stays away is still told


def test_what_a_command_itself_answers_is_not_asked_again(tmp_path):
    r, calls = last_steps(tmp_path, 0, 'again "${SSH[@]}" false')
    assert (r.returncode, calls) == (1, ["ssh"])
