"""Splits the catalog's jobs into passes the image tool can run in order: `python3 passes.py`.

`pnpm art:catalog --game only-skating` writes sheets.json, jobs.json and beyond.json into catalog/hot-rose/. A pose
passes its figure's idle or sheet by path, and a story picture passes the figures it shows, so a picture is asked only
once the pictures it passes are on disk. Each pass is a jobs file beside the catalog's own, so every path in it is the
catalog's. It writes no prompt of its own and generates nothing:

  python3 yard/tools/art/codex_image.py batch art-runs/yard-only-skating/catalog/hot-rose/pass1.json   (then 2, 3)
"""
import json
from pathlib import Path

CATALOG = Path(__file__).resolve().parents[3] / "catalog" / "hot-rose"


def main():
    jobs = [j for name in ("sheets.json", "jobs.json", "beyond.json") for j in json.loads((CATALOG / name).read_text())]
    made = set()
    outs = {j["out"] for j in jobs}
    left = jobs
    n = 0
    for old in CATALOG.glob("pass*.json"):
        old.unlink()
    while left:
        # a picture passed by path is one an earlier pass makes, or one already on disk (a picture set aside, painted from again)
        now = [j for j in left if all(r in made or (r not in outs and (CATALOG / r).exists()) for r in j.get("refs", []))]
        if not now:
            raise SystemExit(f"jobs that pass a picture no job makes: {[j['out'] for j in left]}")
        n += 1
        (CATALOG / f"pass{n}.json").write_text(json.dumps([{k: j[k] for k in ("out", "prompt", "transparent", "refs") if k in j} for j in now], indent=1) + "\n")
        print(f"pass{n}.json: {len(now)} jobs")
        made |= {j["out"] for j in now}
        left = [j for j in left if j["out"] not in made]


if __name__ == "__main__":
    main()
