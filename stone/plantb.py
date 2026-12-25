"""Plants one fault after another in a copy of the worktree and says which tests go red."""
import os, re, shutil, subprocess, sys, json
SRC = os.path.expanduser("~/wt/clean-stone")
DST = "/tmp/stone/plant2/tree"
def sync():
    subprocess.run(["rsync", "-a", "--delete", "--exclude", ".git", "--exclude", "node_modules", "--exclude", "__pycache__", "--exclude", "data", SRC + "/", DST + "/"], check=True)
faults = json.load(open(sys.argv[1]))
if 'nosync' not in sys.argv: sync()
for f in faults:
    edits, was, missing = f.get("edits") or [[f["file"], f["old"], f["new"]]], {}, False
    for file, old, new in edits:
        path = os.path.join(DST, file); text = open(path).read(); was.setdefault(path, text)
        missing |= old not in text
        open(path, "w").write(text.replace(old, new, 1))
    if missing:
        print("NOT FOUND", f["name"]); [open(p, "w").write(t) for p, t in was.items()]; continue
    r = subprocess.run([os.path.expanduser("~/venv/bin/python"), "-m", "pytest", "-q", "-x" if f.get("x") else "-q", "-p", "no:cacheprovider", *f["tests"]], cwd=DST, capture_output=True, text=True, env={**os.environ, "PYTHONDONTWRITEBYTECODE": "1"})
    red = re.findall(r"^(?:FAILED|ERROR) (\S+(?: \S+)*?)(?: - .*)?$", r.stdout, re.M)
    print(flush=True, *(("RED  " if red else "GREEN"), f["name"], "|", "; ".join(x.split("::")[-1][:90] for x in red[:4]), f"({len(red)})"))
    [open(p, "w").write(t) for p, t in was.items()]
