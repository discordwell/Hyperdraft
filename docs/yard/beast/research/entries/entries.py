#!/usr/bin/env python3
"""The SCP Wiki entries beast's research names, with each one's licence facts and whether the game may use it.

  python3 entries/entries.py fetch entries/seed.json [--cache DIR]
  python3 entries/entries.py build entries/seed.json --out entries/entries.json [--cache DIR]
  python3 entries/entries.py add PAGE [PAGE ...] --by READER [--cache DIR]
  python3 entries/entries.py check FILE...
  python3 entries/entries.py top N [--cache DIR]

fetch reads each seed page from the SCP Wiki, one request at a time with a pause between: the page, its revision
history, the source of every revision whose comment speaks of a picture (and the revision before it), its credited
authors from Crom (the search and attribution service the wiki's own search page uses), and its series index. When
the rule would pass the page on those revisions, fetch then reads the source of every revision that has one, since a
picture can come and go under any comment (a joke edit for April Fools, reverted the next day). build fetches
whatever the cache lacks, then derives each entry. add puts pages into seed.json (or adds the reader to a page
already there) and builds. check lists every "SCP-<n>" in the files that entries.json lacks or marks other than
usable, and exits 1 on any. top prints the population behind the seed's top-rated set.

The rule (licence.md, "The rule"). An entry is usable only when its text is under CC BY-SA 3.0 and every picture
the page shows or showed is free. It is not used when a picture is not free, when its likeness names a work not
under the licence, or when the seed says so with a reason. It is unsettled when the page was not read, a picture
is unknown, or, for a page that would otherwise pass, the source of any revision was not read. The seed can mark an
entry not used; it can never mark one usable.

The cache is $BEAST_ENTRY_CACHE, or <tempdir>/yard-beast-entries.
"""
from __future__ import annotations

import argparse
import html
import json
import os
import re
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
WIKI = "https://scp-wiki.wikidot.com"
CROM = "https://api.crom.avn.sh/graphql"
AGENT = "yard-research/1.0 (one request at a time)"
PAUSE = 1.5
SITE = "the SCP Wiki"

# The game's own licence, for the free test. The wiki's licensing guide asks for CC BY-SA 3.0; its 2026 film
# statement allows "3.0 or later" (licence.md R2, R5). The notice is the owner's choice (ask T1-notice). Under 3.0
# a CC BY-SA 4.0 picture cannot come in; set this to "4.0" if the owner picks 4.0 and build again.
GAME_LICENCE = "3.0"

# One line per licence string the pages use, normalised by norm_licence(): (free, the licence.md id that says so).
# free: under CC BY-SA 3.0 or a licence whose material may go into a CC BY-SA 3.0 work.
LICENCES: dict[str, tuple[str, str]] = {
    "cc by-sa 3.0": ("free", "R1"),
    "cc by-sa 2.5": ("free", "R3"),
    "cc by-sa 2.0": ("free", "R3"),
    "cc by-sa 4.0": ("free" if GAME_LICENCE == "4.0" else "not free", "R1, R6"),
    "cc by 4.0": ("free", "R3"),
    "cc by 3.0": ("free", "R3"),
    "cc by 2.5": ("free", "R3"),
    "cc by 2.0": ("free", "R3"),
    "cc0": ("free", "R3"),
    "public domain": ("free", "R3"),
    "cc by-nc": ("not free", "R3"),
    "cc by-nc-sa": ("not free", "R3"),
    "cc by-nd": ("not free", "R3"),
    "cc by-nc-nd": ("not free", "R3"),
    "all rights reserved": ("not free", "R3"),
    "non-commercial permission only": ("not free", "R2"),
}

# Pictures a page no longer lists, whose licence a source states: (page, file) -> (licence, by, source id).
KNOWN_PICTURES: dict[tuple[str, str], tuple[str, str, str]] = {
    ("scp-173", "SCP-173.jpg"): (
        "non-commercial permission only", "Izumi Kato (the sculpture Untitled 2004); photograph by Keisuke Yamamoto", "R2, R7"),
    ("scp-173", "scp-173-4-1-09.jpg"): (
        "non-commercial permission only", "Izumi Kato (the sculpture Untitled 2004)", "R2, R7"),
}

# Entries built on a real work or person not under the licence: page -> (what, the licence.md id).
LIKENESS: dict[str, tuple[str, str]] = {
    "scp-173": ("the sculpture Untitled 2004 by Izumi Kato, who holds its copyright and allowed only the wiki's "
                "non-commercial use; the wiki asks that its likeness not be used commercially", "R2, R7"),
    "scp-1981": ("a real person, a former head of state, whose recorded speech the entry is; a real person's likeness "
                 "and words are not under the licence (LN12 (1), (4))", "R9"),
    "scp-3008": ("a real furniture retailer, named in the text as what the store is; a trade mark, not under the "
                 "licence (LN12 (1): no real company names)", "R8"),
    # The joke entry copies SCP-173's text and adds face paint: its look is the same sculpture (T1 integrator).
    "scp-173-j": ("SCP-173's sculpture, Untitled 2004 by Izumi Kato, whose text it copies word for word; the wiki "
                  "asks that the sculpture's likeness not be used commercially", "R2, R7"),
}

# A page the wiki's staff replaced with a notice: its old address now opens the notice, which a fetch reads as if it
# were the entry, with the notice's own free text and no pictures. Title of the notice -> (why, the licence.md id).
REMOVED: dict[str, tuple[str, str]] = {
    "Bright Works Message": ("the wiki's staff deleted it with the rest of its author's works after banning the author "
                             "for sexual misconduct, minors among those harmed (2022); its page now holds the staff's "
                             "notice", "R23"),
}

PICTURE = re.compile(r"\.(png|jpe?g|gif|webp|svg|bmp|tiff?)$", re.I)
PICTURE_WORD = re.compile(r"\b(pic|pics|picture|pictures|image|images|img|photo|photos|photograph|illustration)\b", re.I)
SCP_NUMBER = re.compile(r"\bSCP-(\d{3,4})(?:-(J|EX))?\b", re.I)
# A picture a page draws as a background: a CSS url() in a style, or a component's bg-image parameter (T1 fixer,
# 2026-12-10: SCP-5031 and two hubs show one, and neither the page check nor the revision check read it).
CSS_PICTURE = r"(?:url\(\s*[\"']?|bg-image\s*=\s*)([^)\"'|\]\s]+)"


# --- paths and the cache ---------------------------------------------------------------------------------------

def cache_dir(arg: str | None) -> Path:
    d = Path(arg or os.environ.get("BEAST_ENTRY_CACHE") or Path(tempfile.gettempdir()) / "yard-beast-entries")
    d.mkdir(parents=True, exist_ok=True)
    return d


def slug(page: str) -> str:
    return page.replace(":", "~").replace("/", "~")


def series_of(page: str) -> str | None:
    """The series index page that lists a numbered entry, or None."""
    m = re.fullmatch(r"scp-(\d{3,4})(-(j|ex))?", page)
    if not m:
        return None
    if m.group(3) == "j":
        return "joke-scps"
    if m.group(3) == "ex":
        return "scp-ex"
    n = int(m.group(1))
    return "scp-series" if n < 1000 else f"scp-series-{n // 1000 + 1}"


def page_of_number(n: str, suffix: str | None) -> str:
    v = int(n)
    base = f"scp-{v:03d}" if v < 1000 else f"scp-{v}"
    return f"{base}-{suffix.lower()}" if suffix else base


# --- fetching ---------------------------------------------------------------------------------------------------

class Fetcher:
    def __init__(self, cache: Path, pause: float = PAUSE):
        self.cache, self.pause, self.last = cache, pause, 0.0

    def _wait(self) -> None:
        gap = time.monotonic() - self.last
        if gap < self.pause:
            time.sleep(self.pause - gap)
        self.last = time.monotonic()

    def _open(self, url: str, data: bytes | None = None, headers: dict | None = None) -> tuple[int, str]:
        self._wait()
        h = {"User-Agent": AGENT, **(headers or {})}
        req = urllib.request.Request(url, data=data, headers=h)
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.status, r.read().decode("utf-8", "replace")
        except urllib.error.HTTPError as e:
            return e.code, ""
        except (urllib.error.URLError, TimeoutError, OSError) as e:
            return 0, str(e)

    def _module(self, form: dict) -> str | None:
        form = {**form, "wikidot_token7": "yard"}
        status, body = self._open(f"{WIKI}/ajax-module-connector.php", urllib.parse.urlencode(form).encode(),
                                  {"Cookie": "wikidot_token7=yard", "Content-Type": "application/x-www-form-urlencoded"})
        if status != 200:
            return None
        try:
            d = json.loads(body)
        except json.JSONDecodeError:
            return None
        return d.get("body") if d.get("status") == "ok" else None

    def page(self, page: str) -> None:
        f = self.cache / "pages" / f"{slug(page)}.html"
        miss = f.with_suffix(".missing")
        if f.exists() or miss.exists():
            return
        f.parent.mkdir(parents=True, exist_ok=True)
        status, body = self._open(f"{WIKI}/{page}")
        if status == 200 and 'id="page-content"' in body:
            f.write_text(body, encoding="utf-8")
        elif status == 404:
            miss.write_text("404", encoding="utf-8")
        else:
            print(f"entries.py: {page}: page not fetched ({status})", file=sys.stderr)

    def history(self, page: str, page_id: str) -> None:
        f = self.cache / "history" / f"{slug(page)}.json"
        if f.exists():
            return
        f.parent.mkdir(parents=True, exist_ok=True)
        bodies, n, last = [], 1, 1
        while n <= last:
            body = self._module({"moduleName": "history/PageRevisionListModule", "page_id": page_id, "page": n,
                                 "perpage": 200, "options": json.dumps({"all": True})})
            if body is None:
                print(f"entries.py: {page}: history not fetched", file=sys.stderr)
                return
            bodies.append(body)
            m = re.search(r"page \d+ of (\d+)", body)
            last = int(m.group(1)) if m else 1
            n += 1
        f.write_text(json.dumps(bodies), encoding="utf-8")

    def source(self, revision_id: str) -> None:
        f = self.cache / "sources" / f"{revision_id}.txt"
        if f.exists():
            return
        f.parent.mkdir(parents=True, exist_ok=True)
        body = self._module({"moduleName": "history/PageSourceModule", "revision_id": revision_id})
        if body is not None:
            f.write_text(html.unescape(re.sub(r"<[^>]+>", "", body)), encoding="utf-8")

    def crom(self, page: str) -> None:
        f = self.cache / "crom" / f"{slug(page)}.json"
        if f.exists():
            return
        f.parent.mkdir(parents=True, exist_ok=True)
        q = ('query($u: URL!) { page(url: $u) { wikidotInfo { rating createdAt createdBy { name } } '
             'attributions { type user { name } } } }')
        data = json.dumps({"query": q, "variables": {"u": f"http://scp-wiki.wikidot.com/{page}"}}).encode()
        status, body = self._open(CROM, data, {"Content-Type": "application/json"})
        if status == 200:
            f.write_text(body, encoding="utf-8")

    def series(self, name: str) -> None:
        f = self.cache / "series" / f"{name}.html"
        if f.exists():
            return
        f.parent.mkdir(parents=True, exist_ok=True)
        status, body = self._open(f"{WIKI}/{name}")
        if status == 200:
            f.write_text(body, encoding="utf-8")

    def all_for(self, seed: dict) -> None:
        page = seed["page"]
        self.page(page)
        raw = read_cached(self.cache, "pages", f"{slug(page)}.html")
        if raw is None:
            return
        pid = page_id(raw)
        if pid:
            self.history(page, pid)
        rows = history_rows(self.cache, page)
        for rid in revisions_to_read(rows):
            self.source(rid)
        self.crom(page)
        s = series_of(page)
        if s:
            self.series(s)
        if entry(self.cache, seed, "")["revisions"]["which"] == EVERY:
            for rid in sourced_revisions(rows):
                self.source(rid)

    def top(self, n: int) -> list[dict]:
        body = self._module({
            "moduleName": "list/ListPagesModule", "category": "_default", "tags": "+scp -joke -explained",
            "order": "rating desc", "limit": n, "perPage": n, "separate": "no",
            "module_body": '[[div class="lp"]]\n%%fullname%%@@|@@%%rating%%@@|@@%%title%%\n[[/div]]'})
        out = []
        for m in re.finditer(r'<div class="lp">(.*?)</div>', body or "", re.S):
            parts = [html.unescape(re.sub(r"<[^>]+>", "", p)).strip() for p in m.group(1).split("|")]
            if len(parts) >= 3:
                out.append({"page": parts[0], "rating": int(parts[1] or 0), "title": "|".join(parts[2:])})
        return out


def read_cached(cache: Path, kind: str, name: str) -> str | None:
    f = cache / kind / name
    return f.read_text(encoding="utf-8") if f.exists() else None


# --- parsing (pure) ---------------------------------------------------------------------------------------------

def text_of(fragment: str) -> str:
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", fragment))).strip()


def page_id(raw: str) -> str | None:
    m = re.search(r"WIKIREQUEST\.info\.pageId = (\d+)", raw)
    return m.group(1) if m else None


def split_page(raw: str) -> tuple[str, str]:
    """(the article, the licence box) of a page's HTML, both inside page-content."""
    m = re.search(r'<div id="page-content">(.*?)<div class="page-tags">', raw, re.S)
    content = m.group(1) if m else ""
    i = content.find('<div class="licensebox">')
    return (content, "") if i < 0 else (content[:i], content[i:])


def page_title(raw: str) -> str:
    m = re.search(r'<div id="page-title">(.*?)</div>', raw, re.S)
    if m and text_of(m.group(1)):
        return text_of(m.group(1))
    m = re.search(r"<title>(.*?)</title>", raw, re.S)
    return text_of(m.group(1)).split(" - SCP")[0] if m else ""


def page_rating(raw: str) -> int | None:
    m = re.search(r'class="number prw54353">([+-]?\d+)<', raw)
    return int(m.group(1)) if m else None


def page_tags(raw: str) -> list[str]:
    m = re.search(r'<div class="page-tags">(.*?)</div>', raw, re.S)
    return [text_of(t) for t in re.findall(r"<a [^>]*>(.*?)</a>", m.group(1), re.S)] if m else []


def licence_of_href(href: str) -> str | None:
    m = re.search(r"licenses/([a-z-]+)/(\d\.\d)", href)
    return f"CC {m.group(1).upper()} {m.group(2)}" if m else None


def cite(box: str) -> tuple[list[str], str | None]:
    """The authors and the text licence the box's "Cite this page as" line states."""
    m = re.search(r"&quot;\s*(?:<a [^>]*>.*?</a>)?.*?&quot;\s*by (.*?), from the <a", box, re.S)
    if not m:
        m = re.search(r'"\s*(?:<a [^>]*>.*?</a>)?.*?"\s*by (.*?), from the <a', box, re.S)
    authors = split_authors(text_of(m.group(1))) if m else []
    lm = re.search(r'Licensed under <a href="([^"]+)"', box)
    return authors, licence_of_href(lm.group(1)) if lm else None


def split_authors(s: str) -> list[str]:
    """A credit line's names: "A, B and C, rewritten by D & E" gives A, B, C, "D (rewrite)", "E (rewrite)"."""
    out = []
    rewrite = False
    for p in (p.strip() for p in re.split(r",\s*(?:and\s+)?|\s+and\s+|\s*&\s*", s)):
        m = re.fullmatch(r"(?:rewritten|rewrite) by (.+)", p, re.I)
        if m:
            rewrite, p = True, m.group(1).strip()
        if p:
            out.append(f"{p} (rewrite)" if rewrite else p)
    return out


def footer_licence(raw: str) -> str | None:
    m = re.search(r'id="license-area".*?href="([^"]+)"', raw, re.S)
    return licence_of_href(m.group(1)) if m else None


def box_pictures(box: str) -> list[dict]:
    """Every picture block in the licence box: Filename, Name, Author, License, Source Link, as given."""
    out = []
    for q in re.findall(r"<blockquote>(.*?)</blockquote>", box, re.S):
        if "Filename:" not in q:
            continue
        fields: dict[str, str] = {}
        for k, v in re.findall(r"<strong>\s*([^<:]+?)\s*:\s*</strong>(.*?)(?=<strong>|</p>|$)", q, re.S):
            key = k.strip().lower().replace("licence", "license")
            if key in ("source link", "source"):
                fields[key] = source_name(v)
            else:
                fields[key] = plain(text_of(v))
        out.append(fields)
    return out


SITES = [  # (a host's ending, the site's name); an address is never written
    ("commons.wikimedia.org", "Wikimedia Commons"), ("wikipedia.org", "Wikipedia"), ("flickr.com", "Flickr"),
    ("pixabay.com", "Pixabay"), ("pexels.com", "Pexels"), ("unsplash.com", "Unsplash"), ("loc.gov", "Library of Congress"),
    ("nasa.gov", "NASA"), ("rawpixel.com", "Rawpixel"), ("publicdomainpictures.net", "Public Domain Pictures"),
    ("openclipart.org", "Openclipart"), ("pxhere.com", "Pxhere"), ("wikidot.com", SITE), ("wdfiles.com", SITE),
    ("scpwiki.com", SITE), ("deviantart.com", "DeviantArt"), ("game-icons.net", "Game-icons"), ("svgrepo.com", "SVG Repo"),
    ("geograph.org.uk", "Geograph"), ("defense.gov", "the US Department of Defense"), ("openverse.org", "Openverse"),
]
# A dotted name ending in a common top-level domain: the shape yard/tools/research/tags.py lists as an address.
HOST = re.compile(r"(?<![\w.-])(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+(?:com|org|net|edu|gov|io|co|uk|gg|tv|wiki|de|fr|jp|ru|"
                  r"eu|au|ca|info|us|it|pl|es|nl)(?![\w-])(?:/[^\s<>\"|]*)?", re.I)


def source_name(fragment: str) -> str:
    """A Source Link cell as a site's name and the file's title, never an address."""
    m = re.search(r'href="([^"]+)"', fragment)
    label = text_of(fragment)
    if not m:
        return plain(label)
    href = html.unescape(m.group(1))
    if href.startswith("/") and HOST.match(href.lstrip("/")):
        href = "https://" + href.lstrip("/")
    if href.startswith("/"):
        return f"{SITE}, page {href.strip('/').split('/')[0]}"
    u = urllib.parse.urlparse(href)
    host = (u.hostname or "").lower()
    site = next((name for end, name in SITES if host == end or host.endswith("." + end)), "a site outside the wiki")
    title = urllib.parse.unquote(u.path.rstrip("/").split("/")[-1]).replace("_", " ") if u.path.strip("/") else ""
    if label and "://" not in label and "." not in label.split()[0]:
        return f"{site}, {title}" if title and site != SITE else label
    return f"{site}, {title}" if title else site


def plain(s: str) -> str:
    """A cell's text with every address in it replaced by its site's name."""
    def name(m: re.Match) -> str:
        url = m.group(0).rstrip(").,;")
        tail = m.group(0)[len(url):]
        return source_name(f'<a href="{url if "://" in url else "https://" + url}"></a>') + tail
    return HOST.sub(name, re.sub(r"(?:https?://|www\.)[^\s<>\"]+", name, s))


def file_names(cell: str) -> list[str]:
    """The file names in a box's Filename cell: comma- or space-separated, a name may hold spaces."""
    cell = urllib.parse.unquote(cell)
    found = [m.group(1).strip() for m in re.finditer(r"\s*(.+?\.(?:png|jpe?g|gif|webp|svg|bmp|tiff?))(?=[\s,]|$)", cell, re.I)]
    return [n.lstrip(", ") for n in found if n.strip(", ")] or [n.strip() for n in cell.split(",") if n.strip()]


def shown_pictures(article: str) -> list[str]:
    """The file name of every picture the article shows now: its images and its styles' backgrounds."""
    out = []
    backgrounds = [m.group(1) for m in re.finditer(CSS_PICTURE, html.unescape(article), re.I)]
    for src in re.findall(r'<img [^>]*src="([^"]+)"', article) + [b for b in backgrounds if PICTURE.search(b.split("?")[0])]:
        if any(x in src for x in ("avatar.php", "userkarma.php", "/common--", "wikidot.com/default--")):
            continue
        name = urllib.parse.unquote(src.split("?")[0].rstrip("/").split("/")[-1])
        if name and name not in out:
            out.append(name)
    return out


def history_rows(cache: Path, page: str) -> list[dict] | None:
    raw = read_cached(cache, "history", f"{slug(page)}.json")
    if raw is None:
        return None
    rows = []
    for body in json.loads(raw):
        for rid, row in re.findall(r'<tr id="revision-row-(\d+)">(.*?)</tr>', body, re.S):
            cells = re.findall(r"<td[^>]*>(.*?)(?=<td|$)", row, re.S)
            num = re.match(r"\s*(\d+)\.", text_of(cells[0])) if cells else None
            flags = "".join(re.findall(r'class="spantip"[^>]*>(\w)<', row))
            users = re.findall(r'<a href="[^"]*user:info[^"]*"[^>]*>([^<]+)</a>', row)
            t = re.search(r"time_(\d+)", row)
            rows.append({
                "id": rid, "n": int(num.group(1)) if num else -1, "flags": flags,
                "user": users[-1] if users else "(account deleted)",
                "date": datetime.fromtimestamp(int(t.group(1)), timezone.utc).date().isoformat() if t else "",
                "comment": text_of(cells[-1]) if cells else ""})
    return sorted(rows, key=lambda r: r["n"])


def sourced_revisions(rows: list[dict] | None) -> list[str]:
    """Every revision that holds a source: the page's first and each edit to its text."""
    return [r["id"] for r in rows or [] if re.search(r"[SN]", r["flags"])]


def revisions_to_read(rows: list[dict] | None) -> list[str]:
    """Revision ids whose source shows what a picture comment means: each such revision and the one before it."""
    if not rows:
        return []
    by_n = {r["n"]: r for r in rows}
    out = []
    for r in rows:
        if "S" in r["flags"] and "F" not in r["flags"] and PICTURE_WORD.search(r["comment"]):
            for x in (r, by_n.get(r["n"] - 1)):
                if x and re.search(r"[SN]", x["flags"]) and x["id"] not in out:
                    out.append(x["id"])
    return out


def embeds(source: str) -> list[str]:
    """Pictures a revision's source embeds: image tags, image-block components, gallery lines, HTML images and
    backgrounds drawn by a style or a component's bg-image."""
    out = []
    pats = [r"\[\[\s*[=<>f]*\s*image\s+([^\s\]|]+)", r"image-(?:block|features-source)[^\]]*?name\s*=\s*([^|\]\n]+)",
            r"^\s*:\s*(\S+\.(?:png|jpe?g|gif|webp|svg))", r"<img\s[^>]*?src\s*=\s*[\"']?([^\"'\s>]+)", CSS_PICTURE]
    for p in pats:
        for m in re.finditer(p, source, re.I | re.M):
            name = urllib.parse.unquote(m.group(1).strip().split("?")[0].rstrip("/").split("/")[-1])
            if PICTURE.search(name) and name not in out:
                out.append(name)
    return out


def norm_licence(s: str) -> str:
    """A licence string in one spelling: "cc by-sa 3.0", "cc0", "public domain", or the string lower-cased."""
    t = s.lower().replace("licence", "license")
    if re.search(r"\bcc0\b|cc zero|creative commons zero", t):
        return "cc0"
    if re.search(r"\bcc\b|creative commons|\bcc-", t):
        u = re.sub(r"share[- ]?alike", " sa ", t)
        u = re.sub(r"non[- ]?commercial", " nc ", u)
        u = re.sub(r"no[- ]?deriv\w*", " nd ", u)
        u = re.sub(r"attribution", " by ", u)
        u = re.sub(r"[^a-z0-9.]+", " ", u)
        parts = [e for e in ("by", "nc", "nd", "sa") if re.search(rf"\b{e}\b", u)]
        v = re.search(r"\b(\d\.\d)\b", u)
        return " ".join(["cc", "-".join(parts)] + ([v.group(1)] if v else [])).replace("  ", " ").strip()
    if re.search(r"public domain|^pd$", t.strip()):
        return "public domain"
    return re.sub(r"\s+", " ", t).strip()


def classify(licence: str) -> tuple[str, str]:
    """(free, the licence.md id) for a licence string, by the table; an absent string or one off the table is unknown."""
    n = norm_licence(licence)
    if n in LICENCES:
        return LICENCES[n]
    for key in sorted(LICENCES, key=len, reverse=True):
        if n.startswith(key + " "):
            return LICENCES[key]
    if re.search(r"\b(nc|nd|non-?commercial|no ?deriv)", n):
        return "not free", "R3"
    if re.search(r"\b(copyright|copyrighted|all rights reserved|with permission)\b", n):
        return "not free", "R3"
    return "unknown", ""


def kind_of(page: str, tags: list[str]) -> str:
    if "joke" in tags:
        return "joke"
    if "explained" in tags:
        return "explained"
    if "scp" in tags:
        return "object"
    if "tale" in tags:
        return "tale"
    if "group-hub" in tags or page == "groups-of-interest":
        return "group"
    return "guide"


def series_title(cache: Path, page: str) -> str | None:
    s = series_of(page)
    raw = read_cached(cache, "series", f"{s}.html") if s else None
    if raw is None:
        return None
    m = re.search(r'<li>\s*<a href="/' + re.escape(page) + r'"[^>]*>[^<]*</a>\s*-\s*(.*?)</li>', raw, re.S | re.I)
    return text_of(m.group(1)) if m else None


def crom_authors(cache: Path, page: str) -> tuple[list[str], int | None]:
    raw = read_cached(cache, "crom", f"{slug(page)}.json")
    if raw is None:
        return [], None
    p = (json.loads(raw).get("data") or {}).get("page") or {}
    out = []
    for a in p.get("attributions") or []:
        name = (a.get("user") or {}).get("name")
        if name and a.get("type") == "AUTHOR" and name not in out:
            out.append(name)
    for a in p.get("attributions") or []:
        name = (a.get("user") or {}).get("name")
        if name and a.get("type") == "REWRITE" and f"{name} (rewrite)" not in out:
            out.append(f"{name} (rewrite)")
    if not out and (p.get("wikidotInfo") or {}).get("createdBy"):
        out.append(p["wikidotInfo"]["createdBy"]["name"])
    return out, (p.get("wikidotInfo") or {}).get("rating")


# --- the rule (pure) --------------------------------------------------------------------------------------------

def pictures_of(page: str, article: str, box: str, rows: list[dict] | None, sources: dict[str, str]) -> list[dict]:
    """Every picture the page shows or showed, each as its licence box lists it, or as the record shows it."""
    pics: dict[str, dict] = {}

    def add(file: str, by: str | None, licence: str, frm: str) -> None:
        file, by, licence, frm = plain(file), plain(by) if by else by, plain(licence), plain(frm)
        key = file.lower()
        if key in pics:
            return
        known = KNOWN_PICTURES.get((page, file))
        if known and licence.startswith("not listed"):
            licence, by, frm = known[0], known[1], f"{frm}; the licence is stated in licence.md {known[2]}"
        free = classify(licence)[0]
        pics[key] = {"file": file, "by": by, "licence": licence, "from": frm, "free": free}

    for b in box_pictures(box):
        names = file_names(b.get("filename", ""))
        for name in names or ["(unnamed)"]:
            add(name, b.get("author") or None, b.get("license", "") or "not stated in the box",
                b.get("source link") or b.get("source") or "the page's licence box")
        for alias in (urllib.parse.unquote(b.get("original filename", "")), b.get("name", "")):
            if alias and plain(alias).lower() not in pics and names:
                pics[plain(alias).lower()] = pics[plain(names[0]).lower()]
    for name in shown_pictures(article):
        add(name, None, "not listed in the page's licence box", "shown on the page now")
    events: dict[str, list[str]] = {}
    image_tag = None
    for r in rows or []:
        for name in re.findall(r'[Ff]ile "([^"]+)"', r["comment"]):
            if PICTURE.search(name):
                verb = "deleted" if "deleted" in r["comment"] else "uploaded"
                events.setdefault(name, []).append(f"{verb} {r['date']}")
        if "A" in r["flags"] and re.search(r"Added tags:.*\b_image\b", r["comment"]) and image_tag is None:
            image_tag = r["date"]
    for name, ev in events.items():
        add(name, None, "not listed in the page's licence box", f"the page's file history ({', '.join(ev)})")
    for rid, src in sources.items():
        row = next((r for r in rows or [] if r["id"] == rid), None)
        for name in embeds(src):
            add(name, None, "not listed in the page's licence box",
                f"embedded in revision {row['n'] if row else '?'} ({row['date'] if row else '?'})")
    real = [p for k, p in pics.items() if k == p["file"].lower()]
    if not real and image_tag:
        real.append({"file": "(unnamed)", "by": None, "licence": f"not named: the page carried the wiki's _image tag from {image_tag}",
                     "from": "the page's tag history", "free": "unknown"})
    return real


def decide(seed: dict, read: bool, text: str | None, pictures: list[dict], likeness: str | None,
           likeness_free: bool, removed: tuple[str, str] | None = None, unread: int = 0) -> tuple[str, str]:
    """(use, why) by the rule. The seed can only make an entry not used. `removed` is REMOVED's row when the page
    read is the staff's notice in place of the entry. `unread` counts the revisions with a source whose source was not
    read; it is the last rule, so it decides only a page that every other rule passes."""
    if seed.get("use") not in (None, "not used"):
        raise ValueError(f"{seed['page']}: the seed may mark an entry only 'not used', not {seed['use']!r}")
    if seed.get("use") == "not used":
        return "not used", f"{seed.get('why') or '[judged] the seed marks it not used'}"
    if removed:
        return "not used", f"[read: licence {removed[1]}] {removed[0]}"
    if not read:
        return "unsettled", "[counted: the page was not read]"
    bad = [p for p in pictures if p["free"] == "not free"]
    if bad:
        return "not used", "[read: the page's record] " + "; ".join(f"{p['file']}: {p['licence']} (not free)" for p in bad)
    if likeness and not likeness_free:
        return "not used", f"[read: licence.md] built on {likeness}"
    if text != "CC BY-SA 3.0":
        return "unsettled", f"[read: the page] its text licence reads {text!r}, not CC BY-SA 3.0"
    unknown = [p for p in pictures if p["free"] == "unknown"]
    if unknown:
        return "unsettled", "[read: the page's record] " + "; ".join(f"{p['file']}: {p['licence']}" for p in unknown)
    if unread:
        return "unsettled", (f"[counted: the page's record] the source of {unread} revision{'s' if unread != 1 else ''} "
                             "not read, and a picture can come and go in any revision")
    n = len(pictures)
    return "usable", f"[read: the page's record] text CC BY-SA 3.0; {n} picture{'s' if n != 1 else ''}, {'all free' if n else 'none recorded'}"


EVERY = "every revision with a source"
COMMENTED = "the revisions whose comment speaks of a picture, and the one before each"


def cached_sources(cache: Path, rids: list[str]) -> dict[str, str]:
    """The cached source of each revision id that has one; a revision never fetched is absent, not empty."""
    return {rid: s for rid in rids if (s := read_cached(cache, "sources", f"{rid}.txt")) is not None}


def entry(cache: Path, seed: dict, when: str) -> dict:
    page = seed["page"]
    raw = read_cached(cache, "pages", f"{slug(page)}.html")
    rows = history_rows(cache, page)
    read = raw is not None and rows is not None
    article, box = split_page(raw or "")
    authors, text = cite(box)
    crom, crom_rating = crom_authors(cache, page)
    if not authors:
        authors = crom or ([rows[0]["user"]] if rows else [])
    if text is None and raw:
        text = footer_licence(raw)
    like = LIKENESS.get(page)
    removed = REMOVED.get(page_title(raw)) if raw else None
    every = sourced_revisions(rows)
    sources = cached_sources(cache, revisions_to_read(rows))
    pictures = pictures_of(page, article, box, rows, sources) if read else []
    use, why = decide(seed, read, text, pictures, like[0] if like else None, False, removed)
    which = COMMENTED
    if use == "usable":
        # A page the rule passes on its picture comments is read in every revision with a source: SCP-096, SCP-294 and
        # SCP-426 showed pictures in April Fools edits whose comments named none (T1 verifier finding 1, 2026-12-10).
        which, sources = EVERY, cached_sources(cache, every)
        pictures = pictures_of(page, article, box, rows, sources)
        use, why = decide(seed, read, text, pictures, like[0] if like else None, False, removed,
                          unread=len(every) - len(sources))
    title = series_title(cache, page) or (page_title(raw) if raw else "")
    tags = page_tags(raw) if raw else []
    rating = page_rating(raw) if raw else crom_rating
    return {
        "page": page, "id": page_title(raw) if raw else page.upper(), "title": title, "kind": kind_of(page, tags),
        "authors": authors or ["author unknown"], "text": text or "not read", "pictures": pictures,
        "likeness": f"{like[0]} [read: licence.md {like[1]}]" if like else None, "use": use, "why": why,
        "revisions": {"with_source": len(every), "read": len(sources), "which": which},
        "read": (f"{SITE}, page {page}, licensing box, revision history and Crom attributions, {when}" if read
                 else f"{SITE}, page {page}: not read ({'404' if (cache / 'pages' / (slug(page) + '.missing')).exists() else 'no response'})"),
        "named_by": seed.get("named_by", []), "rating": rating}


# --- seed and commands ------------------------------------------------------------------------------------------

def load_seed(path: Path) -> dict:
    seed = json.loads(path.read_text(encoding="utf-8"))
    seen = set()
    for s in seed["pages"]:
        if s.get("use") not in (None, "not used"):
            raise ValueError(f"{path}: {s['page']}: a seed may mark an entry only 'not used'")
        if s["page"] in seen:
            raise ValueError(f"{path}: {s['page']} is listed twice")
        seen.add(s["page"])
    return seed


def build(seed_path: Path, out: Path, cache: Path, fetch: bool = True) -> dict:
    seed = load_seed(seed_path)
    if fetch:
        f = Fetcher(cache)
        for s in seed["pages"]:
            f.all_for(s)
    when = datetime.now(timezone.utc).date().isoformat()
    entries = [entry(cache, s, when) for s in seed["pages"]]
    doc = {"game": "beast", "written": when, "site": SITE,
           "licence": f"text: CC BY-SA 3.0 (the wiki's footer and licence boxes); the game's licence, for the free test: CC BY-SA {GAME_LICENCE}",
           "entries": entries}
    out.write_text(json.dumps(doc, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    return doc


def add(pages: list[str], by: str, seed_path: Path, out: Path, cache: Path) -> dict:
    seed = load_seed(seed_path)
    have = {s["page"]: s for s in seed["pages"]}
    for p in pages:
        p = p.strip().lower()
        if p in have:
            if by not in have[p]["named_by"]:
                have[p]["named_by"].append(by)
        else:
            have[p] = {"page": p, "named_by": [by]}
            seed["pages"].append(have[p])
    seed["written"] = datetime.now(timezone.utc).date().isoformat()
    seed_path.write_text(json.dumps(seed, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    return build(seed_path, out, cache)


def check(files: list[str], entries_path: Path) -> list[str]:
    by_page = {e["page"]: e for e in json.loads(entries_path.read_text(encoding="utf-8"))["entries"]}
    out = []
    for name in files:
        for i, line in enumerate(Path(name).read_text(encoding="utf-8").splitlines(), 1):
            for m in SCP_NUMBER.finditer(line):
                page = page_of_number(m.group(1), m.group(2))
                e = by_page.get(page)
                if e is None:
                    out.append(f"{name}:{i}: {m.group(0)}: not in entries.json (run add)")
                elif e["use"] != "usable":
                    out.append(f"{name}:{i}: {m.group(0)}: {e['use']}: {e['why']}")
    return out


def main(argv: list[str]) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("fetch"); p.add_argument("seed"); p.add_argument("--cache")
    p = sub.add_parser("build"); p.add_argument("seed"); p.add_argument("--out", required=True); p.add_argument("--cache")
    p = sub.add_parser("add"); p.add_argument("pages", nargs="+"); p.add_argument("--by", required=True); p.add_argument("--cache")
    p = sub.add_parser("check"); p.add_argument("files", nargs="+"); p.add_argument("--entries", default=str(HERE / "entries.json"))
    p = sub.add_parser("top"); p.add_argument("n", type=int); p.add_argument("--cache")
    a = ap.parse_args(argv)
    try:
        if a.cmd == "fetch":
            f = Fetcher(cache_dir(a.cache))
            for s in load_seed(Path(a.seed))["pages"]:
                f.all_for(s)
        elif a.cmd == "build":
            doc = build(Path(a.seed), Path(a.out), cache_dir(a.cache))
            counts: dict[str, int] = {}
            for e in doc["entries"]:
                counts[e["use"]] = counts.get(e["use"], 0) + 1
            print(f"{len(doc['entries'])} entries: " + ", ".join(f"{v} {k}" for k, v in sorted(counts.items())))
        elif a.cmd == "add":
            add(a.pages, a.by, HERE / "seed.json", HERE / "entries.json", cache_dir(a.cache))
        elif a.cmd == "check":
            hits = check(a.files, Path(a.entries))
            for h in hits:
                print(h)
            return 1 if hits else 0
        elif a.cmd == "top":
            for i, r in enumerate(Fetcher(cache_dir(a.cache)).top(a.n), 1):
                print(f"{i}\t{r['page']}\t{r['rating']}\t{r['title']}")
    except ValueError as e:
        print(f"entries.py: {e}", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
