"""Which of the names in backticks (in the pages' new sections, next.md and the lead's README) stand nowhere in the repository? cited.py FILE..."""
import re
import subprocess
import sys
from pathlib import Path

TREE = Path("~/wt/next")
files = set(subprocess.run(["git", "ls-files", "-co", "--exclude-standard"], cwd=TREE, capture_output=True, text=True).stdout.splitlines())
for name in sys.argv[1:]:
    text = (TREE / name).read_text(encoding="utf-8")
    text = text.split("\n## For whoever builds on\n")[-1]
    for said in sorted(set(re.findall(r"`([^`\n]+)`", text))):
        word = said.split(" ")[0] if "/" in said else said
        if any(f == word or f.endswith("/" + word) or f.startswith(word.rstrip("/") + "/") or ("/" + word.rstrip("/") + "/") in f for f in files):
            continue
        key = re.split(r"[ =(:]", said.replace("python ", ""))[0].split(".")[-1]
        found = subprocess.run(["git", "grep", "-lF", "--", key, "src", "scripts", "frontend/src", "tests"], cwd=TREE, capture_output=True, text=True).stdout.split()
        if not found:
            print(f"{name}: {said}")
