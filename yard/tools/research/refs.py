#!/usr/bin/env python3
"""A game's visual references: fetch the pictures its sources.json names, measure them with the art check's own
measure.py, and print the research's tables from the result. One script for every game (ask T1-refs-tool,
2026-12-13): the second, third, fourth and sixth games each kept a copy of their own; what was game's in those copies
is the game's sources.json now.

  refs.py fetch    --dir RESEARCH [--cache DIR]
  refs.py measure  --dir RESEARCH [--cache DIR] [-j N] [--only ID,ID]
  refs.py verify   --dir RESEARCH [--json]
  refs.py table    --dir RESEARCH [--orange]
  refs.py counts   --dir RESEARCH
  refs.py hues     --dir RESEARCH
  refs.py pictures --dir RESEARCH --only ID,ID

RESEARCH is the game's research folder (`docs/yard/<game>/research`): the list is references/sources.json, written by
hand, and `measure` writes references/references.json, never written by hand. Its "seal" is a digest of everything
`measure` wrote but the date, so a value edited by hand no longer matches it; `verify` (and with it the gate
research.tags) fails a file whose seal is missing or does not match, a reference whose fields are not its list's, and
a picture of the list neither measured nor in `failed`. Pictures are not kept in the repository: they live in the
cache, --cache DIR or $YARD_REF_CACHE, and a second run fetches nothing the cache already holds. There is no default:
fetch and measure refuse to run with neither, so no picture lands in a temp folder. `measure` fetches whatever is
missing, so it regenerates references.json from the list alone.

sources.json holds "refs", and may hold "game" (else the research folder's game, the name of the folder above it),
"families" (the closed list of the references' families, in the tables' order; absent, the families the references
name, in their order, and none is refused), "directions" (the letters a reference's directions are written in; absent,
ABCDE) and "hues" (the hue groups `hues` prints, each a name and its bands; absent, every saturated band but blue,
neighbours grouped).

A picture source is one of
  {"kind": "steam", "appid": N, "id": N, "file": "ss_<hash>"}   a screenshot in the store's appdetails list, fetched
      at its full size. `id` is its position in that list when it was written; `file` pins the picture itself, since
      the store renumbers its list when it changes.
  {"kind": "commons", "title": "File:..."}   a Wikimedia Commons file, fetched 1920 px wide, or the original if smaller;
      Commons is asked COMMONS_BATCH titles a request.
Any other kind is refused, and so is the whole list that holds it. A reference may carry "medium": "photographs" or
"paintings" (prints and engravings are paintings); without it, it is a game.

measure: each picture gets two measure.py jobs, run unchanged as a subprocess: kind "picture" (its colour, and its edge
share at 300 px wide) and kind "plate" (the edge share of the whole 1920 x 1080 cover-cropped frame and of rows 430 to
880, where figures stand); a picture enlarged by more than 5% to cover that frame is marked upscaled, since its plate
edges read low. The orange split (brown L* < 45; tan L* >= 45 and C* < 35; vivid L* >= 45 and C* >= 35, as
shares of all pixels) is read with measure.py's own functions on the same pixels. A reference's means weigh its
pictures alike; the summary weighs references alike. Every picture not fetched or not read is listed in `failed`.
The method recorded is measure.py's (tools/art/check/method.py), which the art check reads.

The tables lead a reference by rules.ts's dominant band, or "grey" when under 1% of its pixels are saturated at all
(the tie rule would call a monochrome print red-led); `pictures` prints one row a picture of the references named.
"""
import argparse
import hashlib
import importlib.util
import json
import math
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANDS = ["red", "orange", "yellow", "lime", "green", "emerald", "cyan", "azure", "blue", "violet", "magenta", "rose"]
MEDIA = ("photographs", "paintings")
CACHE_ENV = "YARD_REF_CACHE"
DIRECTIONS = "ABCDE"
KINDS = ("steam", "commons")
UA = "yard-research-refs/1.0 (research script)"
COMMONS_API = "https://commons.wikimedia.org/w/api.php"
STEAM_API = "https://store.steampowered.com/api/appdetails"
FULL_WIDTH = 1920
COMMONS_BATCH = 50  # titles in one imageinfo request: the API's limit for an anonymous client
DARK = 0.45  # "dark": 45% or more of a reference's pixels near-black
UPSCALE = 1.05  # a picture enlarged by more than this to cover 1920 x 1080 has its plate edges read low; a few rows short is not
GREY = 0.01  # a reference with under 1% of its pixels saturated is led by no hue: "grey" in look.md's tables
CLASH = 0.25  # a picture "lit and dark at once": near-black and saturated pixels both at this share or more
DIM, BRIGHT = 25, 45  # a picture is dark under this mean L*, bright over that one
# The hue groups `hues` prints when sources.json names none: every saturated band but blue, neighbours grouped, and red
# plus orange beside them.
HUE_GROUPS = {"yellow": ["yellow"], "lime": ["lime"], "green + emerald": ["green", "emerald"], "cyan + azure": ["cyan", "azure"],
              "violet": ["violet"], "magenta + rose": ["magenta", "rose"]}
SOURCES, REFERENCES = "references/sources.json", "references/references.json"


CHECK = HERE.parent / "art" / "check"
MEASURE_PY = CHECK / "measure.py"


def _method_module():
    spec = importlib.util.spec_from_file_location("yard_art_method", CHECK / "method.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def method(path: Path = MEASURE_PY) -> str:
    """pixels.ts method(): measure.py's method, over the code its measure runs (method.py)."""
    return _method_module().reads_method(path, "measure")


class NoCache(Exception):
    pass


def cache_from(arg) -> Path:
    """The picture cache: --cache, else $YARD_REF_CACHE. With neither, refused: there is no temp-folder default."""
    named = arg or os.environ.get(CACHE_ENV)
    if not named:
        raise NoCache(f"name the picture cache with --cache DIR or ${CACHE_ENV}; there is no default")
    return Path(named)


# ---- the list, checked at the boundary ---------------------------------------------------------------------------


@dataclass(frozen=True)
class Config:
    """What of the tables is the game's, from its sources.json."""

    game: str
    families: tuple
    closed: bool  # sources.json names its families: a reference of another family is refused
    directions: str
    hues: dict


def config(sources, game: str = "") -> Config:
    """The game's config from its sources.json (the module docstring says each key and its default)."""
    s = sources if isinstance(sources, dict) else {}
    refs = s.get("refs") if isinstance(s.get("refs"), list) else []
    named = s.get("families")
    closed = isinstance(named, list) and all(isinstance(f, str) and f for f in named) and len(named) > 0
    fams = tuple(named) if closed else tuple(dict.fromkeys(r.get("family") for r in refs if isinstance(r, dict) and isinstance(r.get("family"), str)))
    d = s.get("directions")
    h = s.get("hues")
    hues = h if isinstance(h, dict) and all(isinstance(v, list) and all(b in BANDS for b in v) for v in h.values()) and h else HUE_GROUPS
    return Config(str(s.get("game") or game), fams, closed, d if isinstance(d, str) and d else DIRECTIONS, hues)


class SourceError(Exception):
    pass


def source_faults(src, where: str):
    """What is wrong with one picture source; [] when it is a steam screenshot or a Commons file, fully named."""
    if not isinstance(src, dict):
        return [f"{where}: not an object"]
    k = src.get("kind")
    if k not in KINDS:
        return [f"{where}: kind {k!r} is refused (only {' and '.join(KINDS)})"]
    if k == "steam":
        bad = [f for f in ("appid", "id") if not isinstance(src.get(f), int)]
        if not (isinstance(src.get("file"), str) and re.fullmatch(r"ss_[0-9a-f]+", src["file"])):
            bad.append("file")
        return [f"{where}: steam source needs {', '.join(bad)}"] if bad else []
    t = src.get("title")
    return [] if isinstance(t, str) and t.startswith("File:") else [f"{where}: commons source needs a title starting File:"]


def check_sources(sources):
    """The list as written by hand, refused whole if any reference or picture is malformed or of another kind."""
    faults = []
    refs = sources.get("refs") if isinstance(sources, dict) else None
    if not isinstance(refs, list):
        raise SourceError("sources: refs must be a list")
    cfg = config(sources)
    named = sources.get("families")
    if named is not None and not cfg.closed:
        faults.append("sources: families must be a list of the families' names")
    for k, ok in (("directions", lambda v: isinstance(v, str) and v.isalpha()), ("hues", lambda v: isinstance(v, dict) and v and all(isinstance(x, list) and x and all(b in BANDS for b in x) for x in v.values()))):
        if k in sources and not ok(sources[k]):
            faults.append(f"sources: {k} is not as the script's docstring says")
    seen = set()
    for n, ref in enumerate(refs):
        rid = ref.get("id") if isinstance(ref, dict) else None
        where = f"refs[{n}] {rid or '?'}"
        if not isinstance(ref, dict) or not isinstance(rid, str) or not rid:
            faults.append(f"{where}: needs an id")
            continue
        if rid in seen:
            faults.append(f"{where}: id used twice")
        seen.add(rid)
        if not isinstance(ref.get("family"), str) or not ref["family"] or (cfg.closed and ref["family"] not in cfg.families):
            faults.append(f"{where}: family {ref.get('family')!r} is not one of {list(cfg.families) if cfg.closed else 'sources.json families'}")
        if not isinstance(ref.get("directions"), list) or any(d not in cfg.directions for d in ref["directions"]):
            faults.append(f"{where}: directions must be a list of {', '.join(cfg.directions)}")
        if not (isinstance(ref.get("cite"), str) and re.fullmatch(r"R\d+", ref["cite"])):
            faults.append(f"{where}: cite must be a References id (R1, R2, ...)")
        for f in ("name", "population"):
            if not isinstance(ref.get(f), str) or not ref[f]:
                faults.append(f"{where}: needs {f}")
        if ref.get("medium") not in (None, *MEDIA):
            faults.append(f"{where}: medium is {' or '.join(MEDIA)}, or absent")
        pics = ref.get("pictures")
        if not isinstance(pics, list) or not pics:
            faults.append(f"{where}: needs pictures")
            continue
        for i, src in enumerate(pics):
            faults += source_faults(src, f"{where} picture {i}")
    if faults:
        raise SourceError("\n".join(faults))
    return sources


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


def cache_key(src) -> str:
    if src["kind"] == "steam":
        return f"steam-{src['appid']}-{src['file']}"
    return "commons-" + hashlib.sha1(src["title"].encode()).hexdigest()[:16]


def picture_path(cache: Path, src) -> Path:
    return cache / "pictures" / cache_key(src)


def describe(src) -> str:
    return f"steam app {src['appid']} screenshot {src['file']}" if src["kind"] == "steam" else src["title"]


class Fetcher:
    def __init__(self, cache: Path, pause: float = 1.0, tries: int = 6, log=sys.stderr):
        self.cache = cache
        self.pause = pause
        self.tries = tries
        self.log = log
        self.steam_lists = {}
        self.commons_urls = {}  # title -> its picture's address, or None for no such file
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

    def steam_url(self, src) -> str:
        for fresh in (False, True):
            for s in self.steam_list(src["appid"], fresh=fresh):
                if f"/{src['file']}." in s["path_full"]:
                    return s["path_full"]
        raise FetchError(f"steam app {src['appid']}: screenshot {src['file']} is no longer listed")

    @staticmethod
    def picture_url(info) -> str:
        return info["thumburl"] if info.get("width", 0) > FULL_WIDTH and info.get("thumburl") else info["url"]

    def ask_commons(self, titles) -> None:
        """Each title's picture address, asked of Commons' API COMMONS_BATCH titles a request. Commons answers fast
        anonymous clients with HTTP 429, so one request for many files is the polite way and the fast one."""
        todo = [t for t in dict.fromkeys(titles) if t not in self.commons_urls]
        for i in range(0, len(todo), COMMONS_BATCH):
            part = todo[i : i + COMMONS_BATCH]
            q = urllib.parse.urlencode({"action": "query", "format": "json", "prop": "imageinfo", "iiprop": "url|size", "iiurlwidth": FULL_WIDTH, "titles": "|".join(part)})
            d = json.loads(self.get(f"{COMMONS_API}?{q}"))
            time.sleep(self.pause)
            query = d.get("query", {})
            asked = {n["to"]: n["from"] for n in query.get("normalized", [])}
            for page in query.get("pages", {}).values():
                info = (page.get("imageinfo") or [None])[0]
                title = asked.get(page.get("title"), page.get("title"))
                if title in part:
                    self.commons_urls[title] = None if info is None else self.picture_url(info)

    def commons_url(self, title: str) -> str:
        if title not in self.commons_urls:
            self.ask_commons([title])
        url = self.commons_urls.get(title)
        if url is None:
            raise FetchError(f"{title}: no such file on Commons")
        return url

    def fetch(self, src) -> Path:
        """The picture's file in the cache, fetched if it is not there yet. Raises FetchError."""
        out = picture_path(self.cache, src)
        if out.exists():
            return out
        data = self.get(self.steam_url(src) if src["kind"] == "steam" else self.commons_url(src["title"]))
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


def fetch_all(sources, fetcher: Fetcher):
    """(paths by (ref id, picture index), failed list)."""
    got, failed = {}, []
    wanted = [src["title"] for ref in check_sources(sources)["refs"] for src in ref["pictures"]
              if src["kind"] == "commons" and not picture_path(fetcher.cache, src).exists()]
    try:
        fetcher.ask_commons(wanted)
    except FetchError:
        pass  # each file is asked for alone below, and lands in failed if it still cannot be had
    for ref in sources["refs"]:
        for i, src in enumerate(ref["pictures"]):
            try:
                got[(ref["id"], i)] = fetcher.fetch(src)
            except FetchError as e:
                failed.append({"id": ref["id"], "source": src, "why": str(e)})
    return got, failed


# ---- measuring --------------------------------------------------------------------------------------------------


def run_measure_py(jobs, workers: int, folder: Path):
    """measure.py's results for `jobs`; its job file is written in `folder` (the cache), never in a temp folder."""
    folder.mkdir(parents=True, exist_ok=True)
    name = str(folder / f"jobs-{os.getpid()}.json")
    Path(name).write_text(json.dumps(jobs))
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


def picture_measures(paths, workers: int, folder: Path):
    """{key: PictureMeasure fields or {"error": ...}} for every path in `paths` ({key: path})."""
    keys = list(paths)
    jobs = []
    for k in keys:
        jobs += [{"path": str(paths[k]), "kind": "picture"}, {"path": str(paths[k]), "kind": "plate"}]
    lines = run_measure_py(jobs, workers, folder) if jobs else []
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


def measure_sources(sources, cache: Path, workers=2, only=None, fetcher=None, today=None, game: str = ""):
    check_sources(sources)
    cfg = config(sources, game)
    fetcher = fetcher or Fetcher(cache)
    if only:
        unknown = set(only) - {r["id"] for r in sources["refs"]}
        if unknown:
            raise SystemExit(f"--only names no reference: {', '.join(sorted(unknown))}")
        sources = {**sources, "refs": [r for r in sources["refs"] if r["id"] in only]}
    paths, failed = fetch_all(sources, fetcher)
    got = picture_measures(paths, workers, cache)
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
        out = {k: v for k, v in ref.items() if k != "pictures"}
        out.update(n=len(pics), pictures=pics, mean=ref_mean(pics))
        refs.append(out)
    res = {
        "game": cfg.game,
        "method": method(),
        "measured": today or datetime.now(timezone.utc).date().isoformat(),
        "refs": refs,
        "summary": summarise(refs),
        "failed": failed,
    }
    res["seal"] = seal(res)
    return res


def seal(data) -> str:
    """A digest of what `measure` wrote, the date and the seal left out: a value edited by hand no longer matches it."""
    body = {k: v for k, v in data.items() if k not in ("measured", "seal")}
    return hashlib.sha256(json.dumps(body, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode("utf-8")).hexdigest()[:16]


def write_json(path: Path, data):
    path.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n")


# ---- tables -----------------------------------------------------------------------------------------------------

def family_label(f: str) -> str:
    return f[0].upper() + f[1:] if f else f


KIND_LABEL = {"steam": "store", "commons": "Commons"}


def lead(m) -> str:
    """The band a reference is led by, as look.md prints it: rules.ts's dominant band, or "grey" when under GREY of its
    pixels are saturated at all. A monochrome photograph or engraving has every band at 0, and rules.ts's tie rule
    would call it red-led (2026-12-13: A. J. Russell's albumen prints read "red 0; orange 0; yellow 0")."""
    return "grey" if m["saturated"] < GREY else m["dominant"]


def spread_label(s: float) -> str:
    return f"{s:.1f} ({'narrow' if s < 3 else 'middling' if s < 6 else 'wide'})"


def top_three(bands) -> str:
    tot = sum(bands[b] for b in BANDS) or 1
    order = sorted(BANDS, key=lambda b: (-bands[b], BANDS.index(b)))[:3]
    return "; ".join(f"{b} {round(100 * bands[b] / tot)}" for b in order)


def pc(x) -> str:
    return f"{round(100 * x)}%"


def ordered(refs, cfg: Config):
    """The references in the order of their families (a family the config lacks last), each family's in the list's."""
    return sorted(refs, key=lambda r: cfg.families.index(r["family"]) if r["family"] in cfg.families else len(cfg.families))


def pictures_label(r) -> str:
    kinds = sorted({p["source"]["kind"] for p in r["pictures"]})
    up = "*" if any(p["upscaled"] for p in r["pictures"]) else ""
    return f"{r['n']} {'/'.join(KIND_LABEL[k] for k in kinds)}{up}"


def table(data, cfg: Config | None = None) -> str:
    cfg = cfg or config(data)
    head = ["| Family | Reference | Pictures | Dominant | Top three of the saturated pixels (%) | Spread | Red + orange | Near-black | Mean L* | Chroma | Edges: picture / plate / band (%) |",
            "|---|---|---|---|---|---|---|---|---|---|---|"]
    rows = []
    for r in ordered(data["refs"], cfg):
        m = r["mean"]
        e = m["edges"]
        rows.append(f"| {family_label(r['family'])} | {r['name']} [{r['cite']}] | {pictures_label(r)} | {lead(m)} | {top_three(m['bands']) if lead(m) != 'grey' else 'none'} | "
                    f"{spread_label(m['spread'])} | {pc(m['redOrange'])} | {pc(m['black'])} | {round(m['L_mean'])} | {m['chroma']:.1f} | "
                    f"{100 * e['picture']:.1f} / {100 * e['plate']:.1f} / {100 * e['band']:.1f} |")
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


def orange_table(data, cfg: Config | None = None) -> str:
    cfg = cfg or config(data)
    rows = ["| Reference | Brown | Tan | Vivid | Orange band |", "|---|---|---|---|---|"]
    for r in ordered(data["refs"], cfg):
        o = r["mean"]["orange"]
        rows.append(f"| {r['name']} | {round(100 * o['brown'])} | {round(100 * o['tan'])} | {round(100 * o['vivid'])} | {round(100 * r['mean']['bands']['orange'])} |")
    return "\n".join(rows)


WARM, COOL = {"red", "orange"}, {"cyan", "azure", "blue"}


def tally(words) -> str:
    n = {}
    for w in words:
        n[w] = n.get(w, 0) + 1
    return ", ".join(f"{w} {c}" for w, c in sorted(n.items(), key=lambda x: (-x[1], BANDS.index(x[0]) if x[0] in BANDS else 99)))


def lightness(p) -> str:
    """A picture's mean L* as dark (under DIM), bright (over BRIGHT) or between."""
    L = p["colour"]["L_mean"]
    return "dark" if L < DIM else "bright" if L > BRIGHT else "between"


def hues(data, cfg: Config | None = None) -> str:
    """Each reference's share of all pixels in the hue groups look.md's directions lead with, and red plus orange."""
    cfg = cfg or config(data)
    rows = ["| Family | Reference | " + " | ".join(cfg.hues) + " | red + orange |", "|---|---|" + "---|" * (len(cfg.hues) + 1)]
    for r in ordered(data["refs"], cfg):
        b = r["mean"]["bands"]
        cells = [f"{100 * sum(b[x] for x in xs):.0f}" for xs in cfg.hues.values()]
        rows.append(f"| {family_label(r['family'])} | {r['name']} [{r['cite']}] | " + " | ".join(cells) + f" | {100 * r['mean']['redOrange']:.0f} |")
    return "\n".join(rows)


def picture_name(src) -> str:
    return f"{src['file'][:11]}" if src["kind"] == "steam" else src["title"][5:]


def pictures(data, ids) -> str:
    """One row a picture of the references named: what look.md's fire section reads picture by picture."""
    rows = ["| Reference | Picture | Dominant | Red + orange | Near-black | Saturated | Mean L* | Chroma |", "|---|---|---|---|---|---|---|---|"]
    by_id = {r["id"]: r for r in data["refs"]}
    unknown = [i for i in ids if i not in by_id]
    if unknown:
        raise SystemExit(f"--only names no measured reference: {', '.join(unknown)}")
    for i in ids:
        r = by_id[i]
        for p in r["pictures"]:
            c = p["colour"]
            m = {"dominant": dominant(c["bands"]), "saturated": c["saturated"]}
            rows.append(f"| {r['name']} [{r['cite']}] | {picture_name(p['source'])} | {lead(m)} | {pc(c['bands']['red'] + c['bands']['orange'])} | "
                        f"{pc(c['black'])} | {pc(c['saturated'])} | {round(c['L_mean'])} | {c['chroma']:.1f} |")
    return "\n".join(rows)


def clash_picture(p) -> bool:
    c = p["colour"]
    return c["black"] >= CLASH and c["saturated"] >= CLASH


def counts(data, cfg: Config | None = None) -> str:
    cfg = cfg or config(data)
    refs = data["refs"]
    games = [r for r in refs if "medium" not in r]
    names = lambda rs: ", ".join(sorted(r["name"] for r in rs))  # noqa: E731
    sets = {m: sum(r.get("medium") == m for r in refs) for m in MEDIA}
    out = [f"references {len(refs)}: games {len(games)}, photograph sets {sets['photographs']}, painting sets {sets['paintings']}; "
           f"pictures {sum(r['n'] for r in refs)}; failed {len(data['failed'])}"]
    out.append("per family (references weighed alike): n; dominant bands; dark (near-black 45% or more); mean L*, near-black, saturated, chroma, red plus orange; "
               f"pictures lit and dark at once (near-black and saturated both {100 * CLASH:.0f}% or more)")
    for fam in cfg.families:
        rs = [r for r in refs if r["family"] == fam]
        if not rs:
            continue
        ms = [r["mean"] for r in rs]
        pics = [p for r in rs for p in r["pictures"]]
        dark = [r for r in rs if r["mean"]["black"] >= DARK]
        out.append(f"  {fam}: {len(rs)}; {tally(lead(m) for m in ms)}; dark {len(dark)} ({names(dark) or 'none'}); "
                   f"L* {mean(m['L_mean'] for m in ms):.0f}, near-black {pc(mean(m['black'] for m in ms))}, saturated {pc(mean(m['saturated'] for m in ms))}, "
                   f"chroma {mean(m['chroma'] for m in ms):.1f}, red plus orange {pc(mean(m['redOrange'] for m in ms))}; "
                   f"lit and dark {sum(clash_picture(p) for p in pics)} of {len(pics)}; "
                   f"dark pictures (mean L* under {DIM}) {sum(lightness(p) == 'dark' for p in pics)}, bright (over {BRIGHT}) {sum(lightness(p) == 'bright' for p in pics)}")
    warm = [r for r in games if lead(r["mean"]) in WARM]
    dark = [r for r in games if r["mean"]["black"] >= DARK]
    cool = [r for r in refs if lead(r["mean"]) in COOL]
    swing = [r for r in refs if {"dark", "bright"} <= {lightness(p) for p in r["pictures"]}]
    neither = [r for r in refs if lead(r["mean"]) not in WARM and r["mean"]["black"] < DARK]
    out += [
        f"warm-led games (dominant red or orange): {len(warm)} of {len(games)}: {names(warm)}",
        f"dark games (near-black 45% or more): {len(dark)} of {len(games)}, {sum(r in warm for r in dark)} of them warm-led: {names(dark)}",
        f"cool-led references (cyan, azure or blue): {len(cool)} of {len(refs)}: {names(cool)}",
        f"references with a dark and a bright picture (mean L* under {DIM} and over {BRIGHT}): {len(swing)} of {len(refs)}: {names(swing)}",
        f"references neither warm-led nor dark (dominant not red or orange; near-black under {100 * DARK:.0f}%): {len(neither)} of {len(refs)}: {names(neither)}",
    ]
    for d in cfg.directions:
        rs = [r for r in refs if d in r["directions"]]
        if rs:
            out.append(f"direction {d}'s {len(rs)} references: dominant {tally(lead(r['mean']) for r in rs)}; red plus orange {100 * mean(r['mean']['redOrange'] for r in rs):.1f}%, "
                       f"near-black {100 * mean(r['mean']['black'] for r in rs):.1f}%, figure-band edges {100 * mean(r['mean']['edges']['band'] for r in rs):.1f}%: {names(rs)}")
    out.append("one ground a picture (median per-picture spread; distinct dominant bands over its pictures):")
    rows = []
    for r in refs:
        sp = sorted(hue_spread(p["colour"]["bands"]) for p in r["pictures"])
        doms = {dominant(p["colour"]["bands"]) for p in r["pictures"]}
        rows.append((spread(sp)["median"], r["name"], len(doms), r["n"]))
    for med, name, nd, n in sorted(rows):
        out.append(f"  {name}: {med:.1f}; {nd} of {n}")
    return "\n".join(out)


# ---- the record, verified -----------------------------------------------------------------------------------------


def verify(sources, data) -> list[str]:
    """What is wrong with references.json against its seal and its list: [] when it is what `measure` wrote of it."""
    out = []
    if not isinstance(data, dict) or not isinstance(data.get("refs"), list):
        return ["references.json holds no refs: measure it with refs.py measure"]
    if "seal" not in data:
        out.append("references.json has no seal: it was not written by refs.py measure; measure it again")
    elif data["seal"] != seal(data):
        out.append("references.json is not what measure wrote (its seal does not match): measure it again, never edit it by hand")
    try:
        check_sources(sources)
    except SourceError as e:
        return out + [f"sources.json: {x}" for x in str(e).splitlines()]
    listed = {r["id"]: r for r in sources["refs"]}
    for r in data["refs"]:
        want = listed.get(r.get("id"))
        if want is None:
            out.append(f"reference {r.get('id')!r} is measured but not in sources.json")
            continue
        moved = sorted(k for k, v in want.items() if k != "pictures" and r.get(k) != v)
        if moved:
            out.append(f"reference {r['id']}: {', '.join(moved)} not as sources.json lists it: measure it again")
    key = lambda rid, src: (rid, json.dumps(src, sort_keys=True))  # noqa: E731
    measured = {key(r["id"], p["source"]) for r in data["refs"] for p in r.get("pictures", [])}
    failed = {key(f.get("id"), f.get("source")) for f in data.get("failed", [])}
    for rid, src in sorted({key(r["id"], p) for r in sources["refs"] for p in r["pictures"]} - measured - failed):
        out.append(f"reference {rid}: the picture {src} is neither measured nor in failed: measure it again")
    return out


# ---- command line -----------------------------------------------------------------------------------------------


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cmd", choices=("fetch", "measure", "verify", "table", "counts", "hues", "pictures"))
    ap.add_argument("--dir", type=Path, required=True, help="the game's research folder, docs/yard/<game>/research")
    ap.add_argument("--cache", type=Path, default=None, help=f"the picture cache (else ${CACHE_ENV}; fetch and measure refuse with neither)")
    ap.add_argument("-j", type=int, default=2, help="measure.py processes (at most 2: the sim-worker slots belong to the sims)")
    ap.add_argument("--only", help="measure, pictures: these reference ids only, comma-separated")
    ap.add_argument("--orange", action="store_true", help="table: the orange split instead")
    ap.add_argument("--json", action="store_true", help="verify: one JSON object, {\"problems\": [...]}")
    a = ap.parse_args(argv)
    src_file, ref_file = a.dir / SOURCES, a.dir / REFERENCES
    if not src_file.is_file():
        print(f"refused: no {SOURCES} in {a.dir}", file=sys.stderr)
        return 2
    sources = json.loads(src_file.read_text())
    game = a.dir.resolve().parent.name
    cfg = config(sources, game)
    try:
        cache = cache_from(a.cache) if a.cmd in ("fetch", "measure") else None
    except NoCache as e:
        print(f"refused: {e}", file=sys.stderr)
        return 2
    try:
        if a.cmd == "fetch":
            _, failed = fetch_all(sources, Fetcher(cache))
            for f in failed:
                print(f"failed: {f['id']}: {f['why']}")
            return 1 if failed else 0
        if a.cmd == "measure":
            res = measure_sources(sources, cache, min(2, a.j), a.only.split(",") if a.only else None, game=game)
            write_json(ref_file, res)
            print(f"{len(res['refs'])} references, {sum(r['n'] for r in res['refs'])} pictures measured; {len(res['failed'])} failed; method {res['method']}")
            for f in res["failed"]:
                print(f"failed: {f['id']}: {f['why']}")
            return 0
    except SourceError as e:
        print(f"sources refused:\n{e}", file=sys.stderr)
        return 2
    if not ref_file.is_file():
        print(f"refused: no {REFERENCES} in {a.dir}: measure first", file=sys.stderr)
        return 2
    data = json.loads(ref_file.read_text())
    if a.cmd == "verify":
        problems = verify(sources, data)
        if a.json:
            print(json.dumps({"problems": problems}))
        else:
            for p in problems:
                print(p)
        return 1 if problems else 0
    if a.cmd == "table":
        print(orange_table(data, cfg) if a.orange else table(data, cfg))
        return 0
    if a.cmd == "pictures":
        if not a.only:
            ap.error("pictures needs --only")
        print(pictures(data, a.only.split(",")))
        return 0
    print(hues(data, cfg) if a.cmd == "hues" else counts(data, cfg))
    return 0


if __name__ == "__main__":
    sys.exit(main())
