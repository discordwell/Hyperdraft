#!/usr/bin/env python3
"""Generate images through a headless Codex session on the owner's own login.

  codex_image.py gen   --prompt TEXT --out PATH [--ref PATH ...] [--transparent]
  codex_image.py batch JOBS.json [-j 3]
  codex_image.py matte IN.png OUT.png [--key auto|#rrggbb] [--tol N] [--holes N] [--contract 1]

gen runs one `codex local exec` session that calls the image tool once, moves the
PNG to --out, and writes provenance to <out>.json. It exits 2 when no image was
made, and 3 when the tool did not get the references, the transparency flag or the
prompt (whitespace aside) that the call asked for.

batch reads a JSON list of {"prompt", "out", "refs"?, "transparent"?}; relative
paths resolve against the JSON file's folder. Jobs whose out exists are skipped,
so a batch stopped half way is run again whole. After --stop-after jobs in a row
fail (default 3: a usage limit, or a session with no image tool), the rest are
not started and the batch exits 1 saying why, rather than spending every job.

gen and batch hold the machine's image lock (YARD_IMAGE_LOCK, default
<tmp>/yard-codex-image.lock) while they run, so one batch runs at a time on the
owner's plan, three images at once at most, whichever run or lane starts it. A
second one waits, and says so; with --no-wait it exits 4 instead.

matte writes an RGBA PNG and prints QC numbers as JSON. It needs Pillow. An image
with real alpha (5% or more fully clear) keeps it: alpha under 16 becomes 0 and
250 or more becomes 255. Otherwise it flood-fills the flat key from the border,
also keys enclosed near-key regions (gaps between arm and body), and contracts the
edge by one pixel. A saturated key gets tolerance 40 and keys every enclosed region;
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
import shutil
import struct
import subprocess
import sys
import tempfile
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from pathlib import Path

CODEX_HOME = Path.home() / ".codex"
INSTRUCTION = """Make exactly one image with the built-in image generation tool, then stop.

Call the image generation tool exactly once, with exactly these arguments (JSON). Pass every value verbatim: do not reword, shorten or extend the prompt, and do not add or drop reference paths.

{args}

Do not read skill files, open or view any image, run shell commands, write code that draws, or create, copy or edit any file. The tool saves the image itself. If the call fails, do not retry: reply with the error. After a successful call, reply with only: DONE"""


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
        if os.path.getmtime(f) < since - 5:
            continue
        with open(f) as fh:
            meta = json.loads(fh.readline()).get("payload", {})
        if os.path.realpath(meta.get("cwd", "")) == want:
            return Path(f)
    return None


def read_rollout(path):
    gens, call_at, last_msg, has_tool = {}, None, "", False
    for line in path.open():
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
            raise GenError(3, f"reference not found: {r}")
    want_refs = sorted((str(r), sha256(r)) for r in refs)
    args = {"prompt": prompt, "transparent_background": bool(transparent)}
    if refs:
        args["referenced_image_paths"] = [str(r) for r in refs]
    work = tempfile.mkdtemp(prefix="codex-image-")
    cmd = ["codex", "local", "exec", "--skip-git-repo-check", "-s", "workspace-write", "-C", work,
           INSTRUCTION.format(args=json.dumps(args, ensure_ascii=False, indent=1))]
    t0 = time.time()
    try:
        proc = subprocess.run(cmd, stdin=subprocess.DEVNULL, capture_output=True, text=True, timeout=timeout)
        tail = (proc.stdout + proc.stderr)[-800:]
    except subprocess.TimeoutExpired:
        proc, tail = None, f"timed out after {timeout}s"
    wall = time.time() - t0
    rollout = find_rollout(work, t0)
    shutil.rmtree(work, ignore_errors=True)
    if rollout is None:
        raise GenError(2, f"no Codex rollout found (exit {proc and proc.returncode}): {tail}")
    gens, call_at, last_msg, has_tool = read_rollout(rollout)
    done = [(g, t) for g, t in gens if g.get("status") == "completed" and not g.get("failure")]
    if not done:
        why = "the session has no image tool (route not local?)" if not has_tool else (
            gens and gens[-1][0].get("failure") or last_msg or tail)
        raise GenError(2, f"no image made; {why} [{rollout}]")
    if len(gens) != 1:
        raise GenError(2, f"{len(gens)} image calls, expected exactly 1 [{rollout}]")
    gen, gen_at = done[0]
    got_refs = sorted((os.path.realpath(i["path"]), i["sha256"]) for i in gen.get("inputImages") or [])
    if got_refs != [(os.path.realpath(p), s) for p, s in want_refs]:
        raise GenError(3, f"references did not reach the tool: sent {want_refs}, tool got {got_refs} [{rollout}]")
    if bool(gen.get("transparentBackground")) != bool(transparent):
        raise GenError(3, f"transparent_background sent {transparent}, tool got {gen.get('transparentBackground')}")
    if " ".join((gen.get("revisedPrompt") or "").split()) != " ".join(prompt.split()):
        raise GenError(3, f"Codex changed the prompt; the tool got: {gen.get('revisedPrompt')!r} [{rollout}]")
    saved = Path(gen["savedPath"])
    digest = hashlib.sha256(base64.b64decode(gen["result"])).hexdigest()
    if sha256(saved) != digest:
        raise GenError(2, f"{saved} does not match the image in the rollout")
    out.parent.mkdir(parents=True, exist_ok=True)
    tmp = out.with_name(out.name + ".part")
    shutil.move(str(saved), tmp)
    os.replace(tmp, out)
    w, h, mode = png_info(out)
    meta = {
        "out": str(out), "prompt": prompt, "transparent": bool(transparent),
        "refs": [{"path": p, "sha256": s} for p, s in want_refs],
        "width": w, "height": h, "mode": mode, "sha256": digest,
        "generation_id": gen.get("generationId"), "session_rollout": str(rollout), "raw_saved_path": str(saved),
        "wall_seconds": round(wall, 1),
        "tool_seconds": round(gen_at - call_at, 1) if call_at else None,
    }
    Path(str(out) + ".json").write_text(json.dumps(meta, indent=1, ensure_ascii=False) + "\n")
    return meta


LOCK_BUSY = 4


def image_lock(wait=True):
    """The machine's image lock, held until the returned file is closed; None when it is busy and wait is False."""
    path = Path(os.environ.get("YARD_IMAGE_LOCK") or Path(tempfile.gettempdir()) / "yard-codex-image.lock")
    fh = open(path, "a+")
    try:
        fcntl.flock(fh, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except BlockingIOError:
        fh.seek(0)
        holder = fh.read().strip() or "another process"
        if not wait:
            fh.close()
            return None
        print(f"codex_image: waiting for the image tool: {holder} holds {path}", file=sys.stderr, flush=True)
        fcntl.flock(fh, fcntl.LOCK_EX)
    fh.seek(0)
    fh.truncate()
    fh.write(f"pid {os.getpid()} ({' '.join(sys.argv[1:3])})")
    fh.flush()
    return fh


def cmd_gen(a):
    prompt = Path(a.prompt_file).read_text().strip() if a.prompt_file else a.prompt
    lock = image_lock(not a.no_wait)
    if lock is None:
        print("codex_image: another run holds the image tool (--no-wait)", file=sys.stderr)
        return LOCK_BUSY
    try:
        meta = generate(prompt, a.out, a.ref, a.transparent, a.timeout)
    except GenError as e:
        print(f"codex_image: {e}", file=sys.stderr)
        return e.code
    finally:
        lock.close()
    print(json.dumps({k: meta[k] for k in ("out", "mode", "width", "height", "wall_seconds", "tool_seconds")}))
    return 0


def cmd_batch(a):
    base = Path(a.jobs).resolve().parent
    jobs = json.loads(Path(a.jobs).read_text())
    lock = image_lock(not a.no_wait)
    if lock is None:
        print("codex_image: another run holds the image tool (--no-wait)", file=sys.stderr)
        return LOCK_BUSY
    gate = threading.Lock()
    state = {"in_a_row": 0, "stopped": None}

    def run(job):
        out = base / job["out"]
        if out.exists():
            return {"out": str(out), "status": "skipped"}
        if state["stopped"] is not None:
            return {"out": str(out), "status": "not started"}
        try:
            meta = generate(job["prompt"], out, [base / r for r in job.get("refs", [])],
                            job.get("transparent", False), a.timeout)
            res = {"out": str(out), "status": "ok", "mode": meta["mode"], "wall_seconds": meta["wall_seconds"],
                   "tool_seconds": meta["tool_seconds"]}
        except Exception as e:  # one bad job must not stop the batch
            res = {"out": str(out), "status": "failed", "code": getattr(e, "code", 1), "error": str(e)}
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
        lock.close()
    failed = sum(r["status"] == "failed" for r in results)
    not_started = sum(r["status"] == "not started" for r in results)
    summary = {"jobs": len(results), "failed": failed, "skipped": sum(r["status"] == "skipped" for r in results)}
    if state["stopped"] is not None:
        summary.update(not_started=not_started, stopped=f"{a.stop_after} jobs in a row failed; the last: {state['stopped']}")
    print(json.dumps(summary))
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
    g.add_argument("--timeout", type=int, default=900)
    g.add_argument("--no-wait", action="store_true", help="exit 4 when another run holds the image tool")
    b = sub.add_parser("batch", help="a JSON list of jobs")
    b.add_argument("jobs")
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
