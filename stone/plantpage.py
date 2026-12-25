"""As plant.py, for the page: vitest in the copy."""
import os, re, subprocess, sys, json
SRC = os.path.expanduser("~/wt/clean-stone"); DST = "/tmp/stone/plant/tree"
subprocess.run(["rsync", "-a", "--delete", "--exclude", ".git", "--exclude", "node_modules", "--exclude", "__pycache__", "--exclude", "data", SRC + "/", DST + "/"], check=True)
nm = DST + "/frontend/node_modules"
if not os.path.lexists(nm): os.symlink(os.path.realpath(SRC + "/frontend/node_modules"), nm)
for name, file, old, new, tests in json.load(open(sys.argv[1])):
    path = f"{DST}/frontend/src/table/games/{file}"; text = open(path).read()
    if old not in text: print("NOT FOUND", name); continue
    open(path, "w").write(text.replace(old, new, 1))
    r = subprocess.run(["npx", "vitest", "run", "--maxWorkers=1", "--minWorkers=1", *[f"src/table/games/{t}" for t in tests]], cwd=DST + "/frontend", capture_output=True, text=True)
    red = sorted(set(re.findall(r"FAIL\s+\S+ > (.*)", re.sub(r"\x1b\[[0-9;]*m", "", r.stdout + r.stderr))))
    print("RED  " if red else "GREEN" if "passed" in r.stdout else "BROKEN", name, "|", "; ".join(x[:70] for x in red[:3]), f"({len(red)})", flush=True)
    open(path, "w").write(text)
