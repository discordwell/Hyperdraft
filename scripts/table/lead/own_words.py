#!/usr/bin/env python3
"""own_words.py OLD NEW: one sentence of the page that build NEW has and build OLD has not, to look for on the live site.
own_words.py --live "SENTENCE": exit 0 when a script of the live page holds it (all scripts are looked through, eight at a time)."""
import re
import subprocess
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor

SITE = "https://hyperdraft.discordwell.com/"


def get(path: str) -> str:
    try:
        with urllib.request.urlopen(urllib.request.Request(SITE + path, headers={"User-Agent": "keep-check"}), timeout=20) as a:
            return a.read().decode("utf-8", "replace")
    except OSError:
        return ""


def git(*args: str) -> str:
    return subprocess.run(["git", *args], capture_output=True, text=True).stdout


if len(sys.argv) != 3:
    sys.exit(__doc__)
if sys.argv[1] == "--live":
    first = get(re.search(r"assets/index-[\w-]*\.js", get("")).group())
    files = sorted(set(re.findall(r"assets/[\w-]+\.js", first)))
    with ThreadPoolExecutor(8) as pool:
        sys.exit(0 if any(sys.argv[2] in text for text in [first, *pool.map(get, files)]) else 1)
old, new = sys.argv[1:]
diff = git("diff", old, new, "--", "frontend/src", ":!*.test.ts", ":!*.test.tsx", ":!*.css")
found = [s for line in diff.splitlines() if re.match(r"\+(?!\s*(/\*|\*|//))", line) for s in re.findall(r"(?<=['`>}?.])([A-Za-z][A-Za-z0-9 ,:]{23,90})(?=['`<.$])", line.split(" // ")[0]) if s.count(" ") > 3]
for s in sorted(set(found), key=lambda s: (-len(s), s)):
    if subprocess.run(["git", "grep", "-qF", s, old, "--", "frontend/src"], capture_output=True).returncode == 1:
        print(s)
        break
