#!/usr/bin/env python3
"""Write retry.json: the jobs in JOBS.json with no image yet and fewer than 3 failed calls across full<N>.log.

  retry_jobs.py JOBS.json [--max 3]

Prints how many jobs are still to make, how many are given up (failed --max times) and each failure's reason.
"""
import argparse
import json
import re
from collections import defaultdict
from pathlib import Path


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("jobs")
    ap.add_argument("--max", type=int, default=3)
    a = ap.parse_args()
    jobs_path = Path(a.jobs).resolve()
    base = jobs_path.parent
    fails = defaultdict(list)
    for log in sorted(base.glob("full*.log"), key=lambda p: int(re.sub(r"\D", "", p.stem))):
        for line in log.read_text().splitlines():
            r = json.loads(line)
            if r.get("status") == "failed":
                fails[str(Path(r["out"]).resolve())].append(f"{log.stem}: {r['error'][:300]}")
    retry, gave_up = [], []
    for job in json.loads(jobs_path.read_text()):
        out = (base / job["out"]).resolve()
        if out.exists():
            continue
        (gave_up if len(fails[str(out)]) >= a.max else retry).append(job)
    (base / "retry.json").write_text(json.dumps(retry, indent=1, ensure_ascii=False) + "\n")
    print(json.dumps({"to_make": len(retry), "gave_up": [j["key"] for j in gave_up]}))
    for job in retry + gave_up:
        for why in fails[str((base / job["out"]).resolve())]:
            print(f"  {job['key']}: {why}")


if __name__ == "__main__":
    main()
