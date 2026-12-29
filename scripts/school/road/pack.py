"""The runs of learners in two small files, so that they outlive the machine they were played on; and back again.

    python scripts/school/road/pack.py RUN FOLDER             (writes FOLDER/runs.jsonl.gz: every finished run by its moves, with the page that came of it; and costs.jsonl.gz: what measure.ts wrote)
    python scripts/school/road/pack.py RUN FOLDER --open      (lays them out again under ~/hands/school/road/RUN, for curve.py, learned.py and measure.ts)

It says how many there are and nothing of what is in them.
"""
from __future__ import annotations

import argparse
import gzip
import json
from pathlib import Path

import road
import run as school

#: What is kept of a run beside its moves, by the end of the file's name.
BESIDE = ("page.md", "beliefs.json", "sat.json")


def told(path: Path) -> str:
    """A file as it is kept: of the sittings without the model's last words, which may be the error of whatever carried them."""
    if not path.name.endswith("sat.json"):
        return path.read_text()
    return json.dumps([{name: v for name, v in s.items() if name != "last"} for s in json.loads(path.read_text())])


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("run")
    p.add_argument("folder", type=Path)
    p.add_argument("--open", action="store_true")
    a = p.parse_args()
    home, files = road.HOME / a.run, {kind: a.folder / f"{kind}.jsonl.gz" for kind in ("runs", "costs")}
    if a.open:
        rows = {kind: [json.loads(line) for line in gzip.open(path, "rt")] if path.exists() else [] for kind, path in files.items()}
        for row in rows["runs"]:
            for name, text in row["files"].items():
                school.write(home / row["learner"] / name, text)
        for row in rows["costs"]:
            school.write(home / row["learner"] / f"{row['k']}.cost.json", json.dumps(row["cost"]))
        school.write(home / "run.json", (a.folder / "run.json").read_text())
    else:
        rows = {"runs": [], "costs": []}
        for own in school.learners(home):
            for k, path in sorted((int(x.stem), x) for x in own.glob("*.json") if x.stem.isdigit()):
                if not json.loads(path.read_text())["over"]:
                    continue
                beside = [own / f"{k}.{end}" for end in BESIDE] + ([own / "0.page.md"] if k == 1 else [])
                rows["runs"].append({"learner": own.name, "k": k, "files": {x.name: told(x) for x in (path, *beside) if x.exists()}})
                if (cost := own / f"{k}.cost.json").exists():
                    rows["costs"].append({"learner": own.name, "k": k, "cost": json.loads(cost.read_text())})
        a.folder.mkdir(parents=True, exist_ok=True)
        for kind, path in files.items():
            with open(path, "wb") as raw, gzip.GzipFile(fileobj=raw, mode="wb", mtime=0, filename="") as out:  # the same runs make the same file
                out.write("".join(json.dumps(row) + "\n" for row in rows[kind]).encode())
        (a.folder / "run.json").write_text((home / "run.json").read_text())
    print(f"{len(rows['runs'])} runs, {len(rows['costs'])} measured")


if __name__ == "__main__":
    main()
