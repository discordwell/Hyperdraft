#!/usr/bin/env python3
"""Generate images through a headless Codex session on the owner's own login.

  codex_image.py gen   --prompt TEXT --out PATH [--ref PATH ...] [--transparent] [--about-light]
  codex_image.py batch JOBS.json [-j 3]
  codex_image.py matte IN.png OUT.png [--key auto|#rrggbb] [--tol N] [--holes N] [--contract 1]

gen runs one `codex local exec` session that calls the image tool once, moves the
PNG to --out, and writes provenance to <out>.json, every path in it from the
repository's root and the home folder as ~ (paths.py), since the repository is
public. It exits 2 when no image was
made, and 3 when the tool did not get the references, the transparency flag or the
prompt (whitespace aside) that the call asked for.

Every order ends with a sentence on plain light (PLAIN_LIGHT), which nobody has to
write. A picture whose subject is its light goes without it: --about-light, or
"about_light": true in a job.

batch reads a JSON list of {"prompt", "out", "refs"?, "transparent"?, "about_light"?}; relative
paths resolve against the JSON file's folder. Jobs whose out exists are skipped,
so a batch stopped half way is run again whole. The game's key picture
(yard/games/<id>/key.png) goes first among the references of every job, with a
sentence that says to paint in its hand (`with_key`): the game is --game's, or
the one whose folder (games/<id>, art-runs/yard-<id>) the JSON file stands in.
A job with "key": false is painted without it: the key pictures themselves are.
Five orders or more
that are the same words with another thing in them (`same_words`) are refused, for they
come back as one picture; a table (`yard picture --set` gives each a "row") or a
reason ("same": "poses of one figure") lets them through. A set that is painted gets
a sheet of its pictures, small and side by side (JOBS.sheet.jpg). After --stop-after jobs in a row
fail (default 3: a usage limit, or a session with no image tool), the rest are
not started and the batch exits 1 saying why, rather than spending every job.

gen and batch paint on the plan's allowance and on nothing else: with it used up (FULL), no
picture is begun until its five hours, or its week, start anew. Before every picture they read
what is used from the newest record of any session on the same login, and keep it beside the lock
(codex-allowance.json). While somebody else draws on the plan too, they stop earlier (SHARED).

gen and batch hold the machine's image lock (YARD_IMAGE_LOCK, default
~/.cache/yard/codex-image.lock, whatever TMPDIR is) while they run, so one batch runs at a time on the
owner's plan, three images at once at most, whichever run or lane starts it. A
second one waits, and says so; with --no-wait it exits 4 instead.

Each session runs in a process group of its own. Stopped (SIGTERM or SIGINT),
gen and batch stop the sessions they started and nothing else, release the lock,
print {"stopped_by", "sessions_stopped", "lock"} and exit 128 + the signal. A run
that finds image sessions it did not start (a run killed outright leaves its own)
says so and leaves them.

matte writes an RGBA PNG and prints QC numbers as JSON. It needs Pillow. An image
with real alpha (5% or more fully clear) keeps it: alpha under 16 becomes 0 and
250 or more becomes 255. Otherwise it flood-fills the flat key from the border,
also keys enclosed near-key regions (gaps between arm and body), and contracts the
edge by one pixel; what is left of a saturated key in curls and narrow gaps is taken
out of their colour and alpha. A saturated key gets tolerance 40 and keys every enclosed region;
a neutral one gets 16 and keys enclosed regions of 64 px or more. Both drop pieces
under 64 px.
"""
import argparse
import base64
import fcntl
import glob
import hashlib
import json
import os
import re
import shutil
import signal
import struct
import subprocess
import sys
import tempfile
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from paths import shown  # noqa: E402

CODEX_HOME = Path(os.environ.get("CODEX_HOME") or Path.home() / ".codex")
INSTRUCTION = """Make exactly one image with the built-in image generation tool, then stop.

Call the image generation tool exactly once, with exactly these arguments (JSON). Pass every value verbatim: do not reword, shorten or extend the prompt, and do not add or drop reference paths.

{args}

The image tool may want a reference to be viewed first: then view the reference files that are listed above, once each, and nothing else. Do not read skill files, run shell commands, write code that draws, or create, copy or edit any file. The tool saves the image itself. If the call fails, do not retry: reply with the error. After a successful call, reply with only: DONE"""


class GenError(Exception):
    def __init__(self, code, msg):
        super().__init__(msg)
        self.code = code


def sha256(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def png_info(path):
    """Width, height and colour mode from the PNG header, no Pillow needed."""
    data = Path(path).read_bytes()
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        raise GenError(2, f"{path} is not a PNG")
    w, h, depth, ctype = struct.unpack(">IIBB", data[16:26])
    return w, h, {0: "L", 2: "RGB", 3: "P", 4: "LA", 6: "RGBA"}.get(ctype, str(ctype))


def ts(stamp):
    return datetime.fromisoformat(stamp.replace("Z", "+00:00")).timestamp()


def find_rollout(workdir, since):
    """The rollout whose session ran in our unique workdir."""
    want = os.path.realpath(workdir)
    for f in glob.glob(str(CODEX_HOME / "sessions/*/*/*/rollout-*.jsonl")):
        try:
            if os.path.getmtime(f) < since - 5:
                continue
            with open(f) as fh:
                meta = json.loads(fh.readline() or "{}").get("payload", {})
        except FileNotFoundError:  # another picture's session, removed between the listing and the look (its run cleans up after itself)
            continue
        if os.path.realpath(meta.get("cwd", "")) == want:
            return Path(f)
    return None


def read_rollout(path):
    gens, call_at, last_msg, has_tool = {}, None, "", False
    with path.open() as fh:
        lines = fh.readlines()
    for line in lines:
        if "image_gen__imagegen(" in line:  # the tool's declaration, absent off the local route
            has_tool = True
        rec = json.loads(line)
        p = rec.get("payload") or {}
        item = p.get("item") if isinstance(p, dict) else None
        if isinstance(item, dict) and item.get("kind") == "image_gen.generation":
            gens[item["id"]] = (item, ts(rec["timestamp"]))
        elif isinstance(p, dict) and p.get("type") == "custom_tool_call" and "imagegen" in p.get("input", ""):
            call_at = call_at or ts(rec["timestamp"])
        elif isinstance(p, dict) and p.get("type") == "task_complete":
            last_msg = p.get("last_agent_message") or ""
    return list(gens.values()), call_at, last_msg, has_tool


def generate(prompt, out, refs=(), transparent=False, timeout=900):
    out = Path(out).resolve()
    refs = [Path(r).resolve() for r in refs]
    for r in refs:
        if not r.is_file():
            raise GenError(3, f"reference not found: {shown(r)}")
    want_refs = sorted((str(r), sha256(r)) for r in refs)
    args = {"prompt": prompt, "transparent_background": bool(transparent)}
    if refs:
        args["referenced_image_paths"] = [str(r) for r in refs]
    work = tempfile.mkdtemp(prefix="codex-image-")
    cmd = ["codex", "local", "exec", "--skip-git-repo-check", "-s", "workspace-write", "-C", work,
           INSTRUCTION.format(args=json.dumps(args, ensure_ascii=False, indent=1))]
    wait_for_allowance()
    t0 = time.time()
    proc = start_session(cmd)
    try:
        stdout, stderr = proc.communicate(timeout=timeout)
        tail = (stdout + stderr)[-800:]
    except subprocess.TimeoutExpired:
        stop_group(proc)
        proc.communicate()
        tail = f"timed out after {timeout}s"
    finally:
        end_session(proc)
    if STOPPING.is_set():
        raise GenError(5, "the run was stopped")
    wall = time.time() - t0
    rollout = find_rollout(work, t0)
    shutil.rmtree(work, ignore_errors=True)
    if rollout is None:
        raise GenError(2, f"no Codex rollout found (exit {proc.returncode}): {tail}")
    note_allowance(last_said(rollout), ours=1)
    gens, call_at, last_msg, has_tool = read_rollout(rollout)
    done = [(g, t) for g, t in gens if g.get("status") == "completed" and not g.get("failure")]
    if not done:
        why = "the session has no image tool (route not local?)" if not has_tool else (
            gens and gens[-1][0].get("failure") or last_msg or tail)
        raise GenError(2, f"no image made; {why} [{shown(rollout)}]")
    if len(gens) != 1:
        raise GenError(2, f"{len(gens)} image calls, expected exactly 1 [{shown(rollout)}]")
    gen, gen_at = done[0]
    got_refs = sorted((os.path.realpath(i["path"]), i["sha256"]) for i in gen.get("inputImages") or [])
    if got_refs != [(os.path.realpath(p), s) for p, s in want_refs]:
        raise GenError(3, f"references did not reach the tool: sent {[(shown(p), d) for p, d in want_refs]}, tool got {[(shown(p), d) for p, d in got_refs]} [{shown(rollout)}]")
    if bool(gen.get("transparentBackground")) != bool(transparent):
        raise GenError(3, f"transparent_background sent {transparent}, tool got {gen.get('transparentBackground')}")
    if " ".join((gen.get("revisedPrompt") or "").split()) != " ".join(prompt.split()):
        raise GenError(3, f"Codex changed the prompt; the tool got: {gen.get('revisedPrompt')!r} [{shown(rollout)}]")
    saved = Path(gen["savedPath"])
    digest = hashlib.sha256(base64.b64decode(gen["result"])).hexdigest()
    if sha256(saved) != digest:
        raise GenError(2, f"{shown(saved)} does not match the image in the rollout")
    out.parent.mkdir(parents=True, exist_ok=True)
    tmp = out.with_name(out.name + ".part")
    shutil.move(str(saved), tmp)
    os.replace(tmp, out)
    w, h, mode = png_info(out)
    meta = {
        "out": shown(out), "prompt": prompt, "transparent": bool(transparent),
        "refs": [{"path": shown(p), "sha256": s} for p, s in want_refs],
        "width": w, "height": h, "mode": mode, "sha256": digest,
        "generation_id": gen.get("generationId"), "session_rollout": shown(rollout), "raw_saved_path": shown(saved),
        "wall_seconds": round(wall, 1),
        "tool_seconds": round(gen_at - call_at, 1) if call_at else None,
    }
    Path(str(out) + ".json").write_text(json.dumps(meta, indent=1, ensure_ascii=False) + "\n")
    # Codex's record of the session holds the whole picture once more: 1,289 of them were 6.4 GB on 2026-12-22. What it proved is in the
    # provenance now, so it goes; a session that made no good picture keeps its record, to be read.
    rollout.unlink(missing_ok=True)
    return meta


LOCK_BUSY = 4

# ---- the sessions a run starts ---------------------------------------------
# Each Codex session runs in a process group of its own, and the run keeps its process (ask T6-batch-orphans: a batch
# stopped with SIGTERM left its three sessions running with no parent, outside the image lock, beside the next batch's
# three). A run that is stopped (SIGTERM, SIGINT) stops the groups it started and nothing else, releases the lock, and
# says what it stopped. The sessions it runs are recorded beside the lock, so the next run knows a session that is not
# its own (one left by a run killed outright) and leaves it, saying so.

STOPPING = threading.Event()
_LIVE = {}
# Reentrant: the stop runs in the main thread, which may hold it while it starts a session.
_LIVE_LOCK = threading.RLock()
_HELD = {"lock": None, "handlers": {}}


def _record_path():
    return Path(str(lock_path()) + ".sessions.json")


def _write_record():
    """The sessions this run has running, beside the lock: {"run": pid, "sessions": [pid, ...]}."""
    try:
        _record_path().write_text(json.dumps({"run": os.getpid(), "sessions": sorted(_LIVE)}) + "\n")
    except OSError:
        pass


def start_session(cmd):
    """Starts one session in a process group of its own and keeps it; none once the run is being stopped."""
    with _LIVE_LOCK:
        if STOPPING.is_set():
            raise GenError(5, "the run was stopped")
        proc = subprocess.Popen(cmd, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, errors="replace", start_new_session=True)
        _LIVE[proc.pid] = proc
        _write_record()
    return proc


def end_session(proc):
    with _LIVE_LOCK:
        _LIVE.pop(proc.pid, None)
        _write_record()


def stop_group(proc, grace=5.0):
    """Stops one session's process group: SIGTERM, then SIGKILL after `grace` seconds. Its group is its own pid."""
    for sig in (signal.SIGTERM, signal.SIGKILL):
        try:
            os.killpg(proc.pid, sig)
        except (ProcessLookupError, PermissionError):
            return
        try:
            proc.wait(timeout=grace)
            return
        except subprocess.TimeoutExpired:
            continue


def _alive(pid):
    try:
        os.kill(pid, 0)
        return True
    except ProcessLookupError:
        return False
    except PermissionError:
        return True


def foreign_sessions():
    """Sessions this run did not start that are running: those a record beside the lock names, and every `codex`
    process whose folder is an image session's (codex-image-*). Read only: they are reported, never stopped."""
    found = set()
    try:
        rec = json.loads(_record_path().read_text())
        if rec.get("run") != os.getpid():
            found.update(p for p in rec.get("sessions", []) if isinstance(p, int) and _alive(p))
    except (OSError, ValueError):
        pass
    try:
        listing = subprocess.run(["ps", "-A", "-o", "pid=,command="], capture_output=True, text=True, errors="replace", timeout=10).stdout
    except (OSError, subprocess.TimeoutExpired):
        listing = ""
    for line in listing.splitlines():
        pid, _, command = line.strip().partition(" ")
        words = command.split()
        if pid.isdigit() and int(pid) not in _LIVE and "exec" in words and any(Path(w).name == "codex" for w in words) and any(Path(w).name.startswith("codex-image-") for w in words):
            found.add(int(pid))
    return sorted(found)


def _stop_run(signum, _frame):
    """A stopped run: stop the groups it started, release the lock, say what it stopped, exit 128 + the signal."""
    STOPPING.set()
    with _LIVE_LOCK:
        procs = list(_LIVE.values())
    for p in procs:
        stop_group(p)
    with _LIVE_LOCK:
        _LIVE.clear()
        _write_record()
    if _HELD["lock"] is not None:
        _HELD["lock"].close()
        _HELD["lock"] = None
    name = signal.Signals(signum).name
    print(json.dumps({"stopped_by": name, "sessions_stopped": sorted(p.pid for p in procs), "lock": "released"}), flush=True)
    sys.stderr.flush()
    os._exit(128 + signum)


def guard_run(lock):
    """Holds `lock` for this run and stops what it starts on SIGTERM and SIGINT; says which sessions it leaves."""
    _HELD["lock"] = lock
    if threading.current_thread() is threading.main_thread():
        for sig in (signal.SIGTERM, signal.SIGINT):
            _HELD["handlers"][sig] = signal.signal(sig, _stop_run)
    others = foreign_sessions()
    if others:
        print(f"codex_image: {len(others)} image {'session' if len(others) == 1 else 'sessions'} this run did not start "
              f"{'is' if len(others) == 1 else 'are'} running (pid {', '.join(map(str, others))}); it leaves them as they are",
              file=sys.stderr, flush=True)
    return others


def release_run():
    """Releases the lock and puts back the signal handlers the run found."""
    if _HELD["lock"] is not None:
        _HELD["lock"].close()
        _HELD["lock"] = None
    for sig, handler in _HELD["handlers"].items():
        signal.signal(sig, handler)
    _HELD["handlers"] = {}


def lock_path():
    """YARD_IMAGE_LOCK, or ~/.cache/yard/codex-image.lock beside the machine's worker lock (packages/lock): never the
    temporary folder, which follows TMPDIR, so a seat with a scratch TMPDIR held a lock of its own (ask T6-image-lock)."""
    named = os.environ.get("YARD_IMAGE_LOCK")
    if named:
        return Path(named)
    folder = Path.home() / ".cache" / "yard"
    folder.mkdir(parents=True, exist_ok=True)
    return folder / "codex-image.lock"


# With the plan's allowance used up, Codex paints on from the credits the login holds and says nothing (seen on 27 December 2026).
# So no picture is begun with this much used, in percent; one takes about 1 of the five hours, and three are painted at once.
FULL = {"primary": 94, "secondary": 97}


def allowance_path():
    return lock_path().with_name("codex-allowance.json")


# The plan is not ours alone. On 28 December 2026 three sessions of another project took it from 34 to 100 in a quarter of an hour, and a
# picture of ours that began at 88 ended on the credits. So while it rises by more than our own pictures take of it (`EACH` at the most),
# and for `QUIET` seconds after, none is begun from `SHARED` on.
SHARED, EACH, QUIET = 85, 3, 600
_LOOK = threading.Lock()


def last_said(record, tail=None):
    """What a session was told last of the plan its login has: how much is used, when it starts anew, and when that was said. None where nothing was."""
    with open(record, "rb") as fh:
        if tail:
            fh.seek(max(0, os.fstat(fh.fileno()).st_size - tail))
        lines = fh.read().decode(errors="replace").splitlines()
    for line in reversed(lines):
        if '"rate_limits"' not in line or '"used_percent"' not in line:
            continue
        try:
            rec = json.loads(line)
        except ValueError:  # the line the tail begins in
            continue
        limits = (rec.get("payload") or {}).get("rate_limits") or {}
        return {k: {"used": limits[k]["used_percent"], "anew": limits[k]["resets_at"], "at": ts(rec["timestamp"])} for k in FULL if limits.get(k)}
    return None


def noted_allowance():
    try:
        return json.loads(allowance_path().read_text())
    except (OSError, ValueError):
        return None


def note_allowance(said, ours=0):
    """Keeps `said` if it is newer than what is kept, and whether the plan rose by more than our own pictures since then take: `ours` are done now, and others run."""
    if not said:
        return
    with _LOOK:
        was = noted_allowance() or {}
        five, before = said.get("primary"), was.get("primary") or {}
        if five:
            ours += before.get("ours", 0)
            if five["at"] <= before.get("at", 0):
                said = {**was, "primary": {**before, "ours": ours}}
            else:
                rise = five["used"] - (before["used"] if before and abs(before["anew"] - five["anew"]) < 120 else 0)
                five["others"] = five["at"] if before and rise > EACH * (ours + len(_LIVE)) else before.get("others", 0)
        path = allowance_path()
        path.parent.mkdir(parents=True, exist_ok=True)
        tmp = path.with_name(f"{path.name}.{os.getpid()}.{threading.get_ident()}")
        tmp.write_text(json.dumps(said))
        os.replace(tmp, path)


def look_at_allowance():
    """What is used now: what our last picture was told, or what any other session on the same login has been told since. A login is known by when its plan starts anew."""
    noted = noted_allowance()
    if noted is None:
        return None
    since, newest = max((noted.get("primary") or {}).get("at", 0), time.time() - 3600), None
    for record in glob.glob(str(CODEX_HOME / "sessions/*/*/*/rollout-*.jsonl")):
        try:
            said = last_said(record, 1_000_000) if os.path.getmtime(record) > since else None
        except OSError:  # gone since it was listed
            continue
        if said and "primary" in said and any(k in said and k in noted and abs(said[k]["anew"] - noted[k]["anew"]) < 120 for k in FULL):
            newest = max(newest or said, said, key=lambda x: x["primary"]["at"])
    note_allowance(newest)
    return noted_allowance()


def wait_for_allowance():
    """Returns when the plan has room for one more picture."""
    said = None
    while not STOPPING.is_set():
        noted = look_at_allowance()
        if noted is None:
            return
        shared = time.time() - (noted.get("primary") or {}).get("others", 0) < QUIET
        full = {**FULL, "primary": SHARED} if shared else FULL
        until = max((w["anew"] for k, w in noted.items() if w["used"] >= full[k]), default=0)
        left = until - time.time()
        if left <= 0:
            return
        if said != until:
            said = until
            why = "somebody else draws on the plan too, and its allowance is nearly used up" if shared else "the plan's allowance is used up"
            print(f"codex_image: {why}; no picture is begun before {datetime.fromtimestamp(until):%d %b %H:%M}{', or before nobody else has drawn on it for a while' if shared else ''}, and none is painted on credits", file=sys.stderr, flush=True)
        STOPPING.wait(min(left + 1, 30))


def in_line(path):
    """The tickets of the runs that wait for the lock `path`, whoever came first in front; a ticket whose run is gone goes."""
    tickets = []
    for ticket in sorted(path.with_name(path.name + ".line").glob("*-*")):
        if alive(ticket.name.rpartition("-")[2]):
            tickets.append(ticket)
        else:
            ticket.unlink(missing_ok=True)
    return tickets


def stand_in_line(fh, path):
    """Takes the lock on `fh` when it is this run's turn: whoever has waited longest goes next.

    Regression (2026-12-24): four painters waited on the lock itself, the system woke them all when it came free, and
    whoever was quickest had it: one waited twenty minutes while others who had come later went before it. Each run that
    waits leaves a ticket beside the lock, named by when it came; only the first in line takes the lock."""
    line = path.with_name(path.name + ".line")
    line.mkdir(parents=True, exist_ok=True)
    mine = line / f"{time.time_ns():020d}-{os.getpid()}"
    mine.write_text(" ".join(sys.argv[1:3]))
    try:
        while True:
            tickets = in_line(path)
            if not tickets or tickets[0] == mine:
                try:
                    return fcntl.flock(fh, fcntl.LOCK_EX | fcntl.LOCK_NB)
                except BlockingIOError:
                    pass
            time.sleep(0.5)
    finally:
        mine.unlink(missing_ok=True)


def alive(pid):
    try:
        os.kill(int(pid), 0)
    except (ProcessLookupError, ValueError):
        return False
    except PermissionError:
        pass
    return True


def image_lock(wait=True):
    """The machine's image lock, held until the returned file is closed; None when it is busy and wait is False."""
    path = lock_path()
    fh = open(path, "a+")
    try:
        if wait and in_line(path):  # somebody waits already: whoever comes now goes behind them, free or not
            raise BlockingIOError
        fcntl.flock(fh, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except BlockingIOError:
        fh.seek(0)
        holder = fh.read().strip() or "another process"
        if not wait:
            fh.close()
            return None
        print(f"codex_image: waiting for the image tool: {holder} holds {path}", file=sys.stderr, flush=True)
        stand_in_line(fh, path)
    fh.seek(0)
    fh.truncate()
    fh.write(f"pid {os.getpid()} ({' '.join(sys.argv[1:3])})")
    fh.flush()
    return fh


# "I do think that agents do too much with light" (the owner, 2026-12-25, BRIEF 5.177). All eight orders for the hero he said it of had
# let light come out of a parcel, and a rule in a document has to be thought of by whoever writes the next order. The tool says it.
PLAIN_LIGHT = ("Ordinary light: daylight, or the lamps, windows and fires that are in the picture, and they light it as such things do. "
               "Nobody and nothing glows, shines or throws a beam because it matters.")


def in_plain_light(prompt, about_light=False):
    """An order with the sentence on its light at the end. One whose subject is its light stays as it was written."""
    return prompt if about_light or prompt.endswith(PLAIN_LIGHT) else f"{prompt}\n\n{PLAIN_LIGHT}"


def cmd_gen(a):
    prompt = in_plain_light(Path(a.prompt_file).read_text().strip() if a.prompt_file else a.prompt, a.about_light)
    lock = image_lock(not a.no_wait)
    if lock is None:
        print("codex_image: another run holds the image tool (--no-wait)", file=sys.stderr)
        return LOCK_BUSY
    guard_run(lock)
    try:
        meta = generate(prompt, a.out, a.ref, a.transparent, a.timeout)
    except GenError as e:
        print(f"codex_image: {e}", file=sys.stderr)
        return e.code
    finally:
        release_run()
    print(json.dumps({k: meta[k] for k in ("out", "mode", "width", "height", "wall_seconds", "tool_seconds")}))
    return 0


# What a job is told of the key picture. One hand for all of a screen, and nothing of what the picture shows: eight fights
# painted from a picture of a fish all came back as fish (2026-12-23).
HAND = ("The first reference is a finished picture of this game. Paint what follows with the same hand: the same marks, the "
        "same colours, the same light, the same finish. Take nothing it shows: not its things, not its place, not where they stand.")


def key_picture(jobs_file, game=None):
    """The key picture of the game a jobs file is for, or None: `game`'s, else that of the folder the file stands in."""
    games = Path(__file__).resolve().parents[2] / "games"
    parts = Path(jobs_file).resolve().parent.parts
    ids = [game] if game else [p[5:] if p.startswith("yard-") else p for at, p in zip(("", *parts), parts) if p.startswith("yard-") or at == "games"]
    return next((games / i / "key.png" for i in reversed(ids) if (games / i / "key.png").is_file()), None)


def with_key(job, key, base):
    """A job's prompt and references, the key picture first among them."""
    refs = [(base / r).resolve() for r in job.get("refs", [])]
    if key is None or job.get("key") is False:
        return job["prompt"], refs
    return f"{HAND}\n\n{job['prompt']}", [key, *(r for r in refs if r != key)]


SET = 4  # more orders than this are a set, and a set has to differ in more than the thing in the middle


def same_words(jobs):
    """The orders of a set most of whose words stand in more than SET of them: the camera, the light and the hand said once for all, and one sentence of their own."""
    parts = [[s for s in re.split(r"(?<=[.:;])\s+|\n+", j["prompt"]) if s.strip()] for j in jobs]
    held = Counter(s for p in parts for s in set(p))
    return [j for j, p in zip(jobs, parts) if sum(len(s) for s in p if held[s] > SET) > 0.6 * max(1, sum(map(len, p)))]


def contact_sheet(jobs, base, jobs_file):
    """All pictures of a set small and side by side, the way whoever plays meets them one after another; None without Pillow or with too few."""
    try:
        from PIL import Image
    except ImportError:
        return None
    small = []
    for p in ((base / j["out"]) for j in jobs):
        try:
            with Image.open(p) as im:
                im = im.convert("RGB")
                im.thumbnail((340, 340))
                small.append(im)
        except OSError:  # not painted, or no picture
            continue
    if len(small) <= SET:
        return None
    wide, high = max(i.width for i in small) + 6, max(i.height for i in small) + 6
    sheet = Image.new("RGB", (4 * wide, -(-len(small) // 4) * high), (12, 12, 12))
    for n, im in enumerate(small):
        sheet.paste(im, (n % 4 * wide, n // 4 * high))
    to = Path(jobs_file).with_suffix(".sheet.jpg")
    sheet.save(to, quality=85)
    return to


def cmd_batch(a):
    base = Path(a.jobs).resolve().parent
    jobs = json.loads(Path(a.jobs).read_text())
    key = key_picture(a.jobs, a.game)
    if a.game and key is None:
        print(f"codex_image: yard/games/{a.game}/key.png is not there; settle the game's key picture first (docs/yard/HOW.md, 4)", file=sys.stderr)
        return 2
    print(f"codex_image: {'no key picture: each job is painted as it says' if key is None or all(j.get('key') is False for j in jobs) else 'every job in the hand of ' + shown(key)}", file=sys.stderr)
    alike = same_words([j for j in jobs if "row" not in j and not (base / j["out"]).exists()])
    if len(alike) > SET and not any(j.get("same") for j in jobs):
        print(f"codex_image: {len(alike)} of these {len(jobs)} orders are the same words with another thing in them. They come back as one picture {len(alike)} times (sixteen rooms of one game, "
              f"28 December 2026: \"samey\"). Give each its own place of the eye, kind of space, light and colour (`pnpm yard picture --set` makes the table; docs/yard/HOW.md, 4), or say in one of them "
              f"why they are alike on purpose: \"same\": \"poses of one figure\". Nothing was painted.", file=sys.stderr)
        return 2
    lock = image_lock(not a.no_wait)
    if lock is None:
        print("codex_image: another run holds the image tool (--no-wait)", file=sys.stderr)
        return LOCK_BUSY
    guard_run(lock)
    gate = threading.Lock()
    state = {"in_a_row": 0, "stopped": None}

    def run(job):
        out = base / job["out"]
        if out.exists():
            return {"out": shown(out), "status": "skipped"}
        if state["stopped"] is not None:
            return {"out": shown(out), "status": "not started"}
        try:
            prompt, refs = with_key(job, key, base)
            meta = generate(in_plain_light(prompt, job.get("about_light") is True), out, refs, job.get("transparent", False), a.timeout)
            res = {"out": shown(out), "status": "ok", "mode": meta["mode"], "wall_seconds": meta["wall_seconds"],
                   "tool_seconds": meta["tool_seconds"]}
        except Exception as e:  # one bad job must not stop the batch
            res = {"out": shown(out), "status": "failed", "code": getattr(e, "code", 1), "error": str(e)}
        with gate:
            state["in_a_row"] = state["in_a_row"] + 1 if res["status"] == "failed" else 0
            if a.stop_after > 0 and state["in_a_row"] >= a.stop_after and state["stopped"] is None:
                state["stopped"] = res["error"]
        print(json.dumps(res), flush=True)
        return res

    try:
        with ThreadPoolExecutor(max_workers=a.j) as pool:
            results = list(pool.map(run, jobs))
    finally:
        release_run()
    failed = sum(r["status"] == "failed" for r in results)
    not_started = sum(r["status"] == "not started" for r in results)
    summary = {"jobs": len(results), "failed": failed, "skipped": sum(r["status"] == "skipped" for r in results)}
    if state["stopped"] is not None:
        summary.update(not_started=not_started, stopped=f"{a.stop_after} jobs in a row failed; the last: {state['stopped']}")
    print(json.dumps(summary))
    sheet = contact_sheet(jobs, base, a.jobs)
    if sheet is not None:
        print(f"codex_image: the set small and side by side: {shown(sheet)}. Look at it before anybody else does: which two could change places unnoticed?", file=sys.stderr)
    if a.game and summary["skipped"] + failed < len(results):
        print(f"codex_image: once they are in the game: `pnpm yard art people {a.game} [<name>]` shows who is in every picture of it, whoever is named nowhere first; "
              f"`pnpm yard film seams {a.game} run` has somebody who knows nothing go through a whole run", file=sys.stderr)
    return 1 if failed or not_started else 0


# ---- matte -------------------------------------------------------------

def border_median(im, band=4):
    w, h = im.size
    boxes = ((0, 0, w, band), (0, h - band, w, h), (0, band, band, h - band), (w - band, band, w, h - band))
    raw = b"".join(im.crop(box).tobytes() for box in boxes)
    return tuple(sorted(raw[c::3])[len(raw) // 6] for c in range(3))


def flood(mask, w, h, seeds, seen):
    """4-connected fill over non-zero mask pixels from the seeds; marks seen, returns the filled indices."""
    stack = [i for i in seeds if mask[i] and not seen[i]]
    for i in stack:
        seen[i] = 1
    filled, last = list(stack), w * (h - 1)
    while stack:
        i = stack.pop()
        x = i % w
        for j in (i - 1 if x else -1, i + 1 if x < w - 1 else -1, i - w, i + w if i < last else -1):
            if j >= 0 and mask[j] and not seen[j]:
                seen[j] = 1
                filled.append(j)
                stack.append(j)
    return filled


def regions(mask, w, h, seen):
    """Each 4-connected region of non-zero, unseen mask pixels, as a list of indices."""
    for i in range(w * h):
        if mask[i] and not seen[i]:
            yield flood(mask, w, h, [i], seen)


def rings(mask, n):
    """Pixel rings inward from the edge of a binary L mask, ring 1 outermost."""
    from PIL import ImageChops, ImageFilter
    out, inner = [], mask
    for _ in range(n):
        nxt = inner.filter(ImageFilter.MinFilter(3))
        out.append(ImageChops.subtract(inner, nxt))
        inner = nxt
    return out


def share(ring, hit):
    from PIL import ImageChops
    n = ring.histogram()[255]
    return ImageChops.multiply(ring, hit).histogram()[255] / n if n else 0.0


def unmix(im, mask, key):
    """Takes the key's colour out of the pixels at a cut edge that hold some of it: curls, the gap between two arms.

    A pixel leans to the key by the least of the key's strong channels less the most of its weak ones. What the figure leans
    by itself just inside the edge is its own (a green dress on a green ground); the rest is key showing through, and that
    share leaves the colour and the alpha. A pixel that is mostly key is a gap too small to be cut, and counts as an edge."""
    from PIL import ImageChops, ImageFilter
    EDGE, REACH = 4, 8  # px: how far in the key shows through, and from how far inside the figure's own colour is asked
    strong = [i for i in range(3) if key[i] >= 128]
    weak = [i for i in range(3) if key[i] < 128]
    whole = min((key[i] for i in strong), default=0) - max((key[i] for i in weak), default=0)
    if whole < 128:
        return 0
    bands = im.split()

    def all_of(which, chop):
        out = bands[which[0]]
        for k in which[1:]:
            out = chop(out, bands[k])
        return out

    def grown(m, n):
        for _ in range(n):
            m = m.filter(ImageFilter.MaxFilter(3))
        return m

    lean = ImageChops.subtract(all_of(strong, ImageChops.darker), all_of(weak, ImageChops.lighter))
    edge = grown(ImageChops.lighter(ImageChops.invert(mask), lean.point(lambda v: 255 if v > whole / 2 else 0)), EDGE)
    own = grown(ImageChops.multiply(lean.point(lambda v: v if v <= whole / 3 else 0), ImageChops.invert(edge)), REACH).load()
    band = ImageChops.multiply(edge, mask).tobytes()
    px, al, le, w, mended = im.load(), mask.load(), lean.load(), im.width, 0
    i = band.find(255)
    while i >= 0:
        at = (i % w, i // w)
        f = (le[at] - own[at]) / (whole - own[at])
        if f > 0:
            left = max(1 - f, 0.01)
            px[at] = tuple(min(255, max(0, round((v - f * k) / left))) for v, k in zip(px[at], key))
            al[at] = max(0, round(255 * (1 - f)))
            mended += 1
        i = band.find(255, i + 1)
    return mended


def matte(src, dst, key="auto", tol=None, contract=1, holes=None, alpha_floor=16, speck=64):
    """Real alpha is cleaned and kept; otherwise the flat key is flood-filled from the border.

    Choose a saturated key the art never uses; then every near-key pixel is background,
    so tol is 40 and every enclosed region is keyed. A neutral key can match figure
    pixels, so tol is 16 and only enclosed regions of 64 px or more are keyed."""
    from PIL import Image, ImageChops, ImageFilter, ImageStat
    im = Image.open(src)
    w, h = im.size
    rep = {"src": str(src), "dst": str(dst)}
    alpha = im.convert("RGBA").getchannel("A") if "A" in im.getbands() or "transparency" in im.info else None
    if alpha is not None and alpha.histogram()[0] >= 0.05 * w * h:
        rep.update(alpha="real", alpha_floor=alpha_floor)
        out = im.convert("RGBA")
        mask = alpha.point(lambda v: 0 if v < alpha_floor else 255 if v >= 250 else v)
    else:
        out = im.convert("RGB")
        key = border_median(out) if key == "auto" else tuple(int(key.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4))
        saturated = max(key) - min(key) >= 128
        tol = tol if tol is not None else 40 if saturated else 16
        holes = holes if holes is not None else 1 if saturated else 64
        r, g, b = ImageChops.difference(out, Image.new("RGB", im.size, key)).split()
        dist = ImageChops.lighter(ImageChops.lighter(r, g), b)  # max channel distance to the key
        near = dist.point(lambda v: 255 if v <= tol else 0).tobytes()
        edge = list(range(w)) + list(range(w * (h - 1), w * h)) + [y * w for y in range(h)] + [y * w + w - 1 for y in range(h)]
        bg = bytearray(w * h)
        flood(near, w, h, edge, bg)
        enclosed = keyed_holes = 0  # near-key regions the border fill cannot reach: big ones are holes, small ones figure
        for reg in regions(near, w, h, bytearray(bg)):
            if holes and len(reg) >= holes:
                keyed_holes += len(reg)
                for j in reg:
                    bg[j] = 1
            else:
                enclosed += len(reg)
        mask = Image.frombytes("L", im.size, bytes(bg).translate(bytes([255, 0] + [0] * 254)))
        for _ in range(contract):
            mask = mask.filter(ImageFilter.MinFilter(3))
        rep.update(alpha="keyed", key="#%02x%02x%02x" % key, tol=tol, holes=holes, contract=contract,
                   border_within6=round(sum(1 for i in edge if dist.getpixel((i % w, i // w)) <= 6) / len(edge), 4),
                   holes_keyed_px=keyed_holes, enclosed_key_px=enclosed)
    fg, dropped, sizes = bytearray(mask.tobytes()), 0, []
    for reg in regions(fg, w, h, bytearray(w * h)):
        if len(reg) < speck:
            dropped += len(reg)
            for j in reg:
                fg[j] = 0
        else:
            sizes.append(len(reg))
    mask = Image.frombytes("L", im.size, bytes(fg))
    if rep["alpha"] == "keyed":
        rep["unmixed_px"] = unmix(out, mask, key)
    out.putalpha(mask)
    out.save(dst)
    solid = mask.point(lambda v: 255 if v else 0)
    rs = rings(solid, 6)
    if rep["alpha"] == "real":  # soft edge: outer rings that are mostly partial alpha
        shares = [share(r, mask.point(lambda v: 255 if 0 < v < 250 else 0)) for r in rs[:3]]
        fringe = next((k for k, s in enumerate(shares) if s <= 0.5), 3)
    else:  # key-blended: closer to the key than half the body's typical distance (rings 4-6)
        body = ImageChops.add(ImageChops.add(rs[3], rs[4]), rs[5])
        body_d = ImageStat.Stat(dist, body).median[0] if body.getbbox() else 0
        shares = [share(r, dist.point(lambda v: 255 if v < body_d / 2 else 0)) for r in rs[:3]]
        fringe = next((k for k, s in enumerate(shares) if s <= 0.2), 3)
    fg_px = w * h - fg.count(0)
    rep.update(background_share=round(1 - fg_px / (w * h), 4), components=len(sizes),
               largest_share=round(max(sizes) / fg_px, 4) if sizes else 0.0, specks_dropped_px=dropped,
               fringe_px=fringe, edge_ring_shares=[round(s, 3) for s in shares])
    return rep


def cmd_matte(a):
    try:
        import PIL  # noqa: F401
    except ImportError:
        print("codex_image: matte needs Pillow (pip install pillow)", file=sys.stderr)
        return 1
    print(json.dumps(matte(a.src, a.dst, a.key, a.tol, a.contract, a.holes, a.alpha_floor, a.speck)))
    return 0


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    g = sub.add_parser("gen", help="one image")
    src = g.add_mutually_exclusive_group(required=True)
    src.add_argument("--prompt")
    src.add_argument("--prompt-file")
    g.add_argument("--out", required=True)
    g.add_argument("--ref", action="append", default=[], help="reference image path, repeatable")
    g.add_argument("--transparent", action="store_true", help="set transparent_background: true")
    g.add_argument("--about-light", action="store_true", help="its light is what the picture is about: the order goes without the sentence on plain light")
    g.add_argument("--timeout", type=int, default=900)
    g.add_argument("--no-wait", action="store_true", help="exit 4 when another run holds the image tool")
    b = sub.add_parser("batch", help="a JSON list of jobs")
    b.add_argument("jobs")
    b.add_argument("--game", help="the game whose key picture leads every job (default: the one the file's folder names)")
    b.add_argument("-j", type=int, default=3, help="sessions at once (default 3)")
    b.add_argument("--timeout", type=int, default=900)
    b.add_argument("--stop-after", type=int, default=3, help="start no more jobs after this many fail in a row (0: never stop)")
    b.add_argument("--no-wait", action="store_true", help="exit 4 when another run holds the image tool")
    m = sub.add_parser("matte", help="flat key to alpha")
    m.add_argument("src")
    m.add_argument("dst")
    m.add_argument("--key", default="auto", help="auto (border median) or #rrggbb")
    m.add_argument("--tol", type=int, help="max channel distance to the key (default 40 for a saturated key, else 16)")
    m.add_argument("--contract", type=int, default=1, help="pixels to erode from a keyed edge (default 1)")
    m.add_argument("--holes", type=int,
                   help="also key enclosed near-key regions of at least this many px "
                        "(default 1 for a saturated key, else 64; 0 keeps them)")
    m.add_argument("--alpha-floor", type=int, default=16, help="real alpha below this becomes 0 (default 16)")
    m.add_argument("--speck", type=int, default=64, help="drop foreground pieces smaller than this (default 64 px)")
    a = ap.parse_args(argv)
    return {"gen": cmd_gen, "batch": cmd_batch, "matte": cmd_matte}[a.cmd](a)


if __name__ == "__main__":
    sys.exit(main())
