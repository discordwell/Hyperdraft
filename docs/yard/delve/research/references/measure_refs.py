#!/usr/bin/env python3
"""delve's visual references: fetch the pictures sources.json names, measure them with the art check's own measure.py,
and print look.md's tables from the result.

  measure_refs.py fetch   SOURCES [--cache DIR] [--thumbs]
  measure_refs.py measure SOURCES --out REFERENCES [--cache DIR] [-j N] [--only ID,ID] [--thumbs]
  measure_refs.py table   REFERENCES [--orange] [--ids ID,ID]
  measure_refs.py compare REFERENCES [--control THUMBS]
  measure_refs.py counts  REFERENCES

sources.json is written by hand; references.json is written by `measure` and never by hand. Pictures are not kept in
the repository: they live in the cache, $DELVE_REF_CACHE or <tempdir>/yard-delve-refs, and a second run fetches nothing
the cache already holds. `measure` fetches whatever is missing, so it regenerates references.json from the list alone.

A picture source is one of
  {"kind": "steam", "appid": N, "id": N, "file": "ss_<hash>"}   a screenshot in the store's appdetails list, fetched
      at its full size. `id` is its position in that list when it was written; `file` pins the picture itself, since
      the store renumbers its list when it changes.
  {"kind": "commons", "title": "File:..."}   a Wikimedia Commons file, fetched 1920 px wide, or the original if smaller.
  {"kind": "page", "site": ..., "page": ..., "image": URL}      a picture on a public page (an official site, a store).
A reference may carry "medium": "photographs" or "prints"; without it, it is a game.

measure: each picture gets two measure.py jobs, run unchanged as a subprocess: kind "picture" (its colour, and its edge
share at 300 px wide) and kind "plate" (the edge share of the whole 1920 x 1080 cover-cropped frame and of rows 430 to
880, where figures stand); a picture enlarged by more than 5% to cover that frame is marked upscaled, since its plate
edges read low. The orange split (brown L* < 45; tan L* >= 45 and C* < 35; vivid L* >= 45 and C* >= 35, as
shares of all pixels) is read with measure.py's own functions on the same pixels. A reference's means weigh its
pictures alike; the summary weighs references alike. Every picture not fetched or not read is listed in `failed`.

--thumbs measures the picture sizes round 0 read (the store's 600 x 338 thumbnails, Commons at 640 px) as a control,
so `compare --control` can tell a changed picture list from a changed picture size.
"""
import argparse
import hashlib
import importlib.util
import json
import math
import os
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANDS = ["red", "orange", "yellow", "lime", "green", "emerald", "cyan", "azure", "blue", "violet", "magenta", "rose"]
FAMILIES = ["block and voxel", "dig and night", "the founder", "dioramas, toys, low-poly", "paper, print, wood", "card and tactics"]
UA = "yard-delve-refs/1.0 (research script)"
COMMONS_API = "https://commons.wikimedia.org/w/api.php"
STEAM_API = "https://store.steampowered.com/api/appdetails"
FULL_WIDTH, THUMB_WIDTH = 1920, 640
DARK = 0.445  # look.md's "45% or more near-black", as round 0 counted it (44.5% and up)
UPSCALE = 1.05  # a picture enlarged by more than this to cover 1920 x 1080 has its plate edges read low; a few rows short is not


def find_measure_py() -> Path:
    for d in [HERE, *HERE.parents]:
        p = d / "yard" / "tools" / "art" / "check" / "measure.py"
        if p.exists():
            return p
    raise SystemExit("measure.py not found above " + str(HERE))


MEASURE_PY = find_measure_py()
ROUND_ZERO = HERE / "round-zero.json"
FOUR_DOLLARS = MEASURE_PY.parent / "references" / "four-dollars.json"


def method(path: Path = MEASURE_PY) -> str:
    """pixels.ts method(): sha256 of measure.py, first 12 hex."""
    return hashlib.sha256(path.read_bytes()).hexdigest()[:12]


def default_cache() -> Path:
    return Path(os.environ.get("DELVE_REF_CACHE") or Path(tempfile.gettempdir()) / "yard-delve-refs")


# ---- small numbers (rules.ts, ported) ---------------------------------------------------------------------------


def spread(xs):
    """rules.ts spread(): mean, and p10, median, p90 by linear interpolation between order statistics."""
    s = sorted(xs)
    if not s:
        return {"mean": math.nan, "p10": math.nan, "median": math.nan, "p90": math.nan}

    def q(p):
        i = (len(s) - 1) * p
        lo, hi = math.floor(i), math.ceil(i)
        return s[lo] + (s[hi] - s[lo]) * (i - lo)

    return {"mean": sum(s) / len(s), "p10": q(0.1), "median": q(0.5), "p90": q(0.9)}


def dominant(bands) -> str:
    """rules.ts dominant(): the first band with the largest share."""
    best = BANDS[0]
    for b in BANDS:
        if bands[b] > bands[best]:
            best = b
    return best


def hue_spread(bands) -> float:
    """exp(Shannon entropy) of the saturated pixels' band shares: 1 is one band, 12 is all twelve alike."""
    tot = sum(bands[b] for b in BANDS)
    if tot <= 0:
        return 0.0
    ps = [bands[b] / tot for b in BANDS if bands[b] > 0]
    return math.exp(-sum(p * math.log(p) for p in ps))


def mean(xs):
    xs = list(xs)
    return sum(xs) / len(xs) if xs else math.nan


# ---- fetching ---------------------------------------------------------------------------------------------------


class FetchError(Exception):
    pass


def cache_key(src, thumbs=False) -> str:
    k = src["kind"]
    if k == "steam":
        key = f"steam-{src['appid']}-{src.get('file') or 'id' + str(src['id'])}"
    elif k == "commons":
        key = "commons-" + hashlib.sha1(src["title"].encode()).hexdigest()[:16]
    elif k == "page":
        key = "page-" + hashlib.sha1(src["image"].encode()).hexdigest()[:16]
    else:
        raise ValueError(f"unknown picture kind {k!r}")
    return key + ("-thumb" if thumbs else "")


def picture_path(cache: Path, src, thumbs=False) -> Path:
    return cache / "pictures" / cache_key(src, thumbs)


def describe(src) -> str:
    k = src["kind"]
    if k == "steam":
        return f"steam app {src['appid']} screenshot {src.get('file') or '#' + str(src['id'])}"
    if k == "commons":
        return src["title"]
    return src["image"]


class Fetcher:
    def __init__(self, cache: Path, pause: float = 1.0, tries: int = 6, log=sys.stderr):
        self.cache = cache
        self.pause = pause
        self.tries = tries
        self.log = log
        self.steam_lists = {}
        (cache / "pictures").mkdir(parents=True, exist_ok=True)
        (cache / "lists").mkdir(parents=True, exist_ok=True)

    def get(self, url: str) -> bytes:
        """The body at url. Retries a rate limit (429, waiting as long as Retry-After asks, at most two minutes), a
        server error or a dropped connection; any other HTTP error fails at once."""
        last = None
        for t in range(self.tries):
            wait = self.pause * 3 * 2 ** t
            try:
                req = urllib.request.Request(url, headers={"User-Agent": UA})
                with urllib.request.urlopen(req, timeout=60) as r:
                    return r.read()
            except urllib.error.HTTPError as e:
                last = f"HTTP {e.code}"
                if e.code not in (429, 500, 502, 503, 504):
                    break
                after = e.headers.get("Retry-After", "") if e.headers else ""
                if after.isdigit():
                    wait = max(wait, min(120, int(after)))
            except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
                last = f"{type(e).__name__}: {getattr(e, 'reason', e)}"
            if t < self.tries - 1:
                time.sleep(wait)
        raise FetchError(f"{url}: {last}")

    def steam_list(self, appid: int, fresh=False):
        f = self.cache / "lists" / f"steam-{appid}.json"
        if not fresh and appid in self.steam_lists:
            return self.steam_lists[appid]
        if not fresh and f.exists():
            shots = json.loads(f.read_text())
        else:
            d = json.loads(self.get(f"{STEAM_API}?appids={appid}&l=english&cc=us"))
            x = d.get(str(appid)) or {}
            if not x.get("success"):
                raise FetchError(f"steam app {appid}: appdetails has no data")
            shots = x["data"].get("screenshots", [])
            f.write_text(json.dumps(shots))
            time.sleep(self.pause)
        self.steam_lists[appid] = shots
        return shots

    def steam_url(self, src, thumbs: bool) -> str:
        field = "path_thumbnail" if thumbs else "path_full"
        want = src.get("file")
        for fresh in (False, True):
            shots = self.steam_list(src["appid"], fresh=fresh)
            for s in shots:
                if (want and f"/{want}." in s[field]) or (not want and s["id"] == src["id"]):
                    return s[field]
        raise FetchError(f"steam app {src['appid']}: screenshot {want or '#' + str(src['id'])} is no longer listed")

    def commons_url(self, title: str, width: int) -> str:
        q = urllib.parse.urlencode({"action": "query", "format": "json", "prop": "imageinfo", "iiprop": "url|size", "iiurlwidth": width, "titles": title})
        d = json.loads(self.get(f"{COMMONS_API}?{q}"))
        time.sleep(self.pause)
        page = next(iter(d.get("query", {}).get("pages", {}).values()), {})
        info = (page.get("imageinfo") or [None])[0]
        if info is None:
            raise FetchError(f"{title}: no such file on Commons")
        return info["thumburl"] if info.get("width", 0) > width and info.get("thumburl") else info["url"]

    def url_of(self, src, thumbs=False) -> str:
        k = src["kind"]
        if k == "steam":
            return self.steam_url(src, thumbs)
        if k == "commons":
            return self.commons_url(src["title"], THUMB_WIDTH if thumbs else FULL_WIDTH)
        return src["image"]

    def fetch(self, src, thumbs=False) -> Path:
        """The picture's file in the cache, fetched if it is not there yet. Raises FetchError."""
        out = picture_path(self.cache, src, thumbs)
        if out.exists():
            return out
        data = self.get(self.url_of(src, thumbs))
        if src["kind"] == "commons":
            time.sleep(self.pause)  # Commons rate-limits anonymous clients
        tmp = out.with_suffix(".part")
        tmp.write_bytes(data)
        try:
            from PIL import Image

            with Image.open(tmp) as im:
                im.verify()
        except Exception as e:
            tmp.unlink(missing_ok=True)
            raise FetchError(f"{describe(src)}: not a picture ({type(e).__name__})") from e
        os.replace(tmp, out)
        print(f"fetched {describe(src)}", file=self.log)
        return out


def fetch_all(sources, fetcher: Fetcher, thumbs=False):
    """(paths by (ref id, picture index), failed list). With thumbs, only the references round 0 measured."""
    got, failed = {}, []
    r0 = round_zero() if thumbs else {}
    for ref in sources["refs"]:
        if thumbs and ref["id"] not in r0:
            continue
        for i, src in enumerate(ref["pictures"]):
            try:
                got[(ref["id"], i)] = fetcher.fetch(src, thumbs)
            except FetchError as e:
                failed.append({"id": ref["id"], "source": src, "why": str(e)})
    return got, failed


# ---- measuring --------------------------------------------------------------------------------------------------


def run_measure_py(jobs, workers: int):
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as f:
        json.dump(jobs, f)
        name = f.name
    try:
        r = subprocess.run([sys.executable, "-I", str(MEASURE_PY), "measure", name, "-j", str(max(1, workers))], capture_output=True, text=True)
    finally:
        os.unlink(name)
    if r.returncode != 0:
        raise SystemExit(f"measure.py failed (exit {r.returncode}): {r.stderr.strip()[-400:]}")
    lines = [json.loads(line) for line in r.stdout.splitlines() if line.strip()]
    if len(lines) != len(jobs):
        raise SystemExit(f"measure.py: {len(lines)} results for {len(jobs)} jobs")
    return lines


_MOD = None


def measure_module():
    """measure.py itself, imported (not copied), for the orange split's per-pixel reading."""
    global _MOD
    if _MOD is None:
        spec = importlib.util.spec_from_file_location("yard_art_measure", MEASURE_PY)
        _MOD = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(_MOD)
    return _MOD


def orange_split(path: Path):
    """The orange band's pixels as brown, tan and vivid, each a share of all measured pixels (measure.py's pixels)."""
    import numpy as np

    m = measure_module()
    im, alpha = m.open_image(path)
    px = m.colour_pixels(im, alpha, (0, 1, 0, 1), False)
    L = m.lab(px)
    C = np.hypot(L[:, 1], L[:, 2])
    l = L[:, 0]
    sat = (C >= 20) & (l >= 20) & ~((l > 88) & (C < 15))
    orange = sat & (m.band_of(m.hsv_hue(px)) == BANDS.index("orange"))
    n = max(1, len(px))
    r = lambda v: round(float(v) / n, 4)  # noqa: E731
    return {"brown": r((orange & (l < 45)).sum()), "tan": r((orange & (l >= 45) & (C < 35)).sum()), "vivid": r((orange & (l >= 45) & (C >= 35)).sum())}


def picture_measures(paths, workers: int):
    """{key: PictureMeasure fields or {"error": ...}} for every path in `paths` ({key: path})."""
    keys = list(paths)
    jobs = []
    for k in keys:
        jobs += [{"path": str(paths[k]), "kind": "picture"}, {"path": str(paths[k]), "kind": "plate"}]
    lines = run_measure_py(jobs, workers) if jobs else []
    out = {}
    for n, k in enumerate(keys):
        pic, plate = lines[2 * n], lines[2 * n + 1]
        err = pic.get("error") or plate.get("error")
        if err:
            out[k] = {"error": err}
            continue
        w, h = pic["size"]
        out[k] = {
            "size": [w, h],
            "colour": pic["colour"],
            "orange": orange_split(paths[k]),
            "edges": {"picture": pic["edges"]["edge_share"], "plate": plate["edges"]["edge_share"], "band": plate["edges"]["edge_share_band"]},
            "upscaled": max(FULL_WIDTH / w, 1080 / h) > UPSCALE,
        }
    return out


def ref_mean(pictures):
    cs = [p["colour"] for p in pictures]
    bands = {b: round(mean(c["bands"][b] for c in cs), 4) for b in BANDS}
    r4 = lambda v: round(v, 4)  # noqa: E731
    return {
        "bands": bands,
        "saturated": r4(mean(c["saturated"] for c in cs)),
        "black": r4(mean(c["black"] for c in cs)),
        "chroma": round(mean(c["chroma"] for c in cs), 2),
        "L_mean": round(mean(c["L_mean"] for c in cs), 2),
        "redOrange": r4(mean(c["bands"]["red"] + c["bands"]["orange"] for c in cs)),
        "orange": {k: r4(mean(p["orange"][k] for p in pictures)) for k in ("brown", "tan", "vivid")},
        "dominant": dominant(bands),
        "spread": round(hue_spread(bands), 2),
        "edges": {k: r4(mean(p["edges"][k] for p in pictures)) for k in ("picture", "plate", "band")},
    }


def summarise(refs):
    """Over references, each weighed alike, not over pictures."""
    ms = [r["mean"] for r in refs]
    return {
        "n": len(refs),
        "bands": {b: spread([m["bands"][b] for m in ms]) for b in BANDS},
        "redOrange": spread([m["redOrange"] for m in ms]),
        "chroma": spread([m["chroma"] for m in ms]),
        "saturated": spread([m["saturated"] for m in ms]),
        "black": spread([m["black"] for m in ms]),
        "edgePicture": spread([m["edges"]["picture"] for m in ms]),
        "edgePlate": spread([m["edges"]["plate"] for m in ms]),
        "edgeBand": spread([m["edges"]["band"] for m in ms]),
    }


def round_zero():
    if not ROUND_ZERO.exists():
        return {}
    return json.loads(ROUND_ZERO.read_text())["refs"]


def measure_sources(sources, cache: Path, workers=2, only=None, thumbs=False, fetcher=None, today=None):
    fetcher = fetcher or Fetcher(cache)
    if only:
        unknown = set(only) - {r["id"] for r in sources["refs"]}
        if unknown:
            raise SystemExit(f"--only names no reference: {', '.join(sorted(unknown))}")
        sources = {**sources, "refs": [r for r in sources["refs"] if r["id"] in only]}
    paths, failed = fetch_all(sources, fetcher, thumbs)
    got = picture_measures(paths, workers)
    r0 = round_zero()
    refs = []
    for ref in sources["refs"]:
        pics = []
        for i, src in enumerate(ref["pictures"]):
            m = got.get((ref["id"], i))
            if m is None:
                continue
            if "error" in m:
                failed.append({"id": ref["id"], "source": src, "why": f"measure.py could not read it: {m['error']}"})
                continue
            pics.append({"source": src, **m})
        if not pics:
            continue
        z = r0.get(ref["id"])
        out = {k: v for k, v in ref.items() if k != "pictures"}
        out.update(n=len(pics), pictures=pics, mean=ref_mean(pics),
                   roundZero=None if z is None else {"dominant": z["dominant"], "redOrange": z["redOrange"], "black": z["black"], "L_mean": z["L_mean"]})
        refs.append(out)
    return {
        "game": "delve",
        "method": method(),
        "measured": today or datetime.now(timezone.utc).date().isoformat(),
        "pictures": "round 0's sizes (store thumbnails 600 x 338, Commons 640 px wide)" if thumbs else "full size (store path_full, Commons 1920 px wide or the original if smaller, pages as served)",
        "refs": refs,
        "summary": summarise(refs),
        "failed": failed,
    }


def write_json(path: Path, data):
    path.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n")


# ---- tables -----------------------------------------------------------------------------------------------------

FAMILY_LABEL = {
    "block and voxel": "Block and voxel", "dig and night": "Dig and night", "the founder": "The founder",
    "dioramas, toys, low-poly": "Dioramas, toys, low-poly", "paper, print, wood": "Paper, print, wood", "card and tactics": "Card and tactics",
}
KIND_LABEL = {"steam": "store", "commons": "Commons", "page": "site"}


def spread_label(s: float) -> str:
    return f"{s:.1f} ({'narrow' if s < 3 else 'middling' if s < 6 else 'wide'})"


def top_three(bands) -> str:
    tot = sum(bands[b] for b in BANDS) or 1
    order = sorted(BANDS, key=lambda b: (-bands[b], BANDS.index(b)))[:3]
    return "; ".join(f"{b} {round(100 * bands[b] / tot)}" for b in order)


def pc(x) -> str:
    return f"{round(100 * x)}%"


def ordered(refs):
    return sorted(refs, key=lambda r: FAMILIES.index(r["family"]))


def pictures_label(r) -> str:
    kinds = sorted({p["source"]["kind"] for p in r["pictures"]})
    up = "*" if any(p["upscaled"] for p in r["pictures"]) else ""
    return f"{r['n']} {'/'.join(KIND_LABEL[k] for k in kinds)}{up}"


def four_dollars_row():
    if not FOUR_DOLLARS.exists():
        return None
    d = json.loads(FOUR_DOLLARS.read_text())
    cs = [m["colour"] for m in d["covers"]["measures"]]
    bands = {b: mean(c["bands"][b] for c in cs) for b in BANDS}
    ro = mean(c["bands"]["red"] + c["bands"]["orange"] for c in cs)
    return (f"| The first game | Four Dollars' {len(cs)} pulp covers [R11] | {len(cs)} Commons | {dominant(bands)} | {top_three(bands)} | "
            f"{spread_label(hue_spread(bands))} | {pc(ro)} | {pc(mean(c['black'] for c in cs))} | {round(mean(c['L_mean'] for c in cs))} | "
            f"{mean(c['chroma'] for c in cs):.1f} | - |")


def table(data) -> str:
    head = ["| Family | Reference | Pictures | Dominant | Top three of the saturated pixels (%) | Spread | Red + orange | Near-black | Mean L* | Chroma | Edges: picture / plate / band (%) |",
            "|---|---|---|---|---|---|---|---|---|---|---|"]
    rows = []
    for r in ordered(data["refs"]):
        m = r["mean"]
        e = m["edges"]
        rows.append(f"| {FAMILY_LABEL[r['family']]} | {r['name']} [{r['cite']}] | {pictures_label(r)} | {m['dominant']} | {top_three(m['bands'])} | "
                    f"{spread_label(m['spread'])} | {pc(m['redOrange'])} | {pc(m['black'])} | {round(m['L_mean'])} | {m['chroma']:.1f} | "
                    f"{100 * e['picture']:.1f} / {100 * e['plate']:.1f} / {100 * e['band']:.1f} |")
    fd = four_dollars_row()
    if fd:
        rows.append(fd)
    s = data["summary"]
    foot = [
        f"\nOver the {s['n']} references, each weighed alike: red plus orange {pc(s['redOrange']['mean'])} (median {pc(s['redOrange']['median'])}, p10 to p90 "
        f"{pc(s['redOrange']['p10'])} to {pc(s['redOrange']['p90'])}); chroma {s['chroma']['mean']:.1f} (p10 to p90 {s['chroma']['p10']:.1f} to {s['chroma']['p90']:.1f}); "
        f"near-black {pc(s['black']['mean'])}; edges in the figure band {100 * s['edgeBand']['mean']:.1f}% (p10 to p90 {100 * s['edgeBand']['p10']:.1f}% to {100 * s['edgeBand']['p90']:.1f}%) [counted].",
    ]
    if any(p["upscaled"] for r in data["refs"] for p in r["pictures"]):
        foot.append("A * after the picture count: at least one picture is enlarged by more than 5% to cover 1920 x 1080, so its plate and band edges read low [counted].")
    if data["failed"]:
        foot.append(f"Not measured: {len(data['failed'])} pictures (references.json `failed`) [counted].")
    return "\n".join(head + rows + ["\n\n".join(foot)])


def orange_table(data, ids=None) -> str:
    rows = ["| Reference | Brown | Tan | Vivid | Orange band |", "|---|---|---|---|---|"]
    for r in ordered(data["refs"]):
        if ids and r["id"] not in ids:
            continue
        o = r["mean"]["orange"]
        rows.append(f"| {r['name']} | {round(100 * o['brown'])} | {round(100 * o['tan'])} | {round(100 * o['vivid'])} | {round(100 * r['mean']['bands']['orange'])} |")
    return "\n".join(rows)


def compare(data, control=None) -> str:
    """Round 0's values beside this round's, for every reference round 0 measured; flagged when the dominant band
    changed or red plus orange or near-black moved by more than 3 points."""
    ctl = {r["id"]: r["mean"] for r in (control or {}).get("refs", [])}
    head = "| Reference | Dominant | Red + orange | Near-black | Mean L* |" + (" Round 0's sizes now: dominant, R+O, near-black |" if ctl else "") + " Flag |"
    rows = [head, "|---|---|---|---|---|" + ("---|" if ctl else "") + "---|"]
    flagged = 0
    for r in ordered(data["refs"]):
        z = r.get("roundZero")
        if z is None:
            continue
        m = r["mean"]
        dro, dbl = m["redOrange"] - z["redOrange"], m["black"] - z["black"]
        flags = [f for f, hit in (("dominant", m["dominant"] != z["dominant"]), ("red+orange", abs(dro) > 0.03), ("near-black", abs(dbl) > 0.03)) if hit]
        flagged += bool(flags)
        c = ctl.get(r["id"])
        cc = f" {c['dominant']}, {pc(c['redOrange'])}, {pc(c['black'])} |" if c else (" - |" if ctl else "")
        rows.append(f"| {r['name']} | {z['dominant']} → {m['dominant']} | {pc(z['redOrange'])} → {pc(m['redOrange'])} ({100 * dro:+.0f}) | "
                    f"{pc(z['black'])} → {pc(m['black'])} ({100 * dbl:+.0f}) | {z['L_mean']} → {round(m['L_mean'])} |{cc} {', '.join(flags) or '-'} |")
    rows.append("")
    rows.append(f"{flagged} of {sum(1 for r in data['refs'] if r.get('roundZero'))} flagged.")
    return "\n".join(rows)


WARM, COOL = {"red", "orange"}, {"cyan", "azure", "blue"}


def counts(data) -> str:
    refs = data["refs"]
    games = [r for r in refs if "medium" not in r]
    warm = [r for r in games if r["mean"]["dominant"] in WARM]
    dark = [r for r in games if r["mean"]["black"] >= DARK]
    cards = [r for r in games if r["family"] == "card and tactics"]
    cool = [r for r in refs if r["mean"]["dominant"] in COOL]
    ro = [r["mean"]["redOrange"] for r in games]
    names = lambda rs: ", ".join(sorted(r["name"] for r in rs))  # noqa: E731
    out = [
        f"references {len(refs)}: games {len(games)}, photograph and print sets {len(refs) - len(games)}; pictures {sum(r['n'] for r in refs)}; failed {len(data['failed'])}",
        f"warm-led games (dominant red or orange): {len(warm)} of {len(games)}: {names(warm)}",
        f"dark games (near-black {100 * DARK:.1f}% or more): {len(dark)} of {len(games)}, {sum(r in warm for r in dark)} of them warm-led: {names(dark)}",
        f"card and tactics: {sum(r in warm for r in cards)} of {len(cards)} warm-led; {sum(r in dark for r in cards)} of {len(cards)} dark",
        f"cool-led references (cyan, azure or blue): {names(cool)}",
        f"games' red plus orange: mean {100 * mean(ro):.1f}%, median {100 * spread(ro)['median']:.1f}%; games' mean spread {mean(r['mean']['spread'] for r in games):.1f}",
    ]
    for d in "ABCDE":
        rs = [r for r in refs if d in r["directions"]]
        if rs:
            out.append(f"direction {d}'s {len(rs)} references: red plus orange {100 * mean(r['mean']['redOrange'] for r in rs):.1f}%, "
                       f"figure-band edges {100 * mean(r['mean']['edges']['band'] for r in rs):.1f}%: {names(rs)}")
    out.append("one ground a picture (median per-picture spread; distinct dominant bands over its pictures):")
    rows = []
    for r in refs:
        sp = sorted(hue_spread(p["colour"]["bands"]) for p in r["pictures"])
        doms = {dominant(p["colour"]["bands"]) for p in r["pictures"]}
        rows.append((spread(sp)["median"], r["name"], len(doms), r["n"]))
    for med, name, nd, n in sorted(rows):
        out.append(f"  {name}: {med:.1f}; {nd} of {n}")
    return "\n".join(out)


# ---- command line -----------------------------------------------------------------------------------------------


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cmd", choices=("fetch", "measure", "table", "compare", "counts"))
    ap.add_argument("file", help="sources.json (fetch, measure) or references.json (table, compare, counts)")
    ap.add_argument("--out", help="measure: where to write references.json")
    ap.add_argument("--cache", type=Path, default=None, help="the picture cache (default $DELVE_REF_CACHE or <tempdir>/yard-delve-refs)")
    ap.add_argument("-j", type=int, default=2, help="measure.py processes (at most 2: the sim-worker slots belong to the sims)")
    ap.add_argument("--only", help="measure: these reference ids only, comma-separated")
    ap.add_argument("--thumbs", action="store_true", help="fetch or measure round 0's picture sizes, as a control")
    ap.add_argument("--orange", action="store_true", help="table: the orange split instead")
    ap.add_argument("--ids", help="table --orange: these reference ids only")
    ap.add_argument("--control", help="compare: a references file measured with --thumbs")
    a = ap.parse_args(argv)
    data = json.loads(Path(a.file).read_text())
    cache = a.cache or default_cache()
    if a.cmd == "fetch":
        _, failed = fetch_all(data, Fetcher(cache), a.thumbs)
        for f in failed:
            print(f"failed: {f['id']}: {f['why']}")
        return 1 if failed else 0
    if a.cmd == "measure":
        if not a.out:
            ap.error("measure needs --out")
        res = measure_sources(data, cache, min(2, a.j), a.only.split(",") if a.only else None, a.thumbs)
        write_json(Path(a.out), res)
        print(f"{len(res['refs'])} references, {sum(r['n'] for r in res['refs'])} pictures measured; {len(res['failed'])} failed; method {res['method']}")
        for f in res["failed"]:
            print(f"failed: {f['id']}: {f['why']}")
        return 0
    if a.cmd == "table":
        print(orange_table(data, set(a.ids.split(",")) if a.ids else None) if a.orange else table(data))
        return 0
    if a.cmd == "compare":
        print(compare(data, json.loads(Path(a.control).read_text()) if a.control else None))
        return 0
    print(counts(data))
    return 0


if __name__ == "__main__":
    sys.exit(main())
