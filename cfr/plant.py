"""plant.py NAME...: each fault of faults.py put into the worktree, its tests run on the rented machine, the file put back."""
import subprocess, sys, time, re, pathlib
sys.path.insert(0, "/tmp/cfr")
from faults import FAULTS
W = pathlib.Path("~/wt/clean-fire-read")
sh = lambda *a: subprocess.run(a, cwd=W, capture_output=True, text=True)
PAGE = lambda t: t.startswith("frontend/")
for name in sys.argv[1:]:
    file, old, new, tests = FAULTS[name]
    assert sh("git", "diff", "--quiet", "--", "src", *[f":!{t}" for t in ()]).returncode == 0, "src is not clean"
    p = W / file
    text = p.read_text()
    pairs = [(old, new)] if isinstance(old, str) else list(zip(old, new))
    if any(text.count(o) != 1 for o, _ in pairs):
        print(name, "NOT PLANTED: found", [text.count(o) for o, _ in pairs]); continue
    try:
        for o, n in pairs: text = text.replace(o, n)
        p.write_text(text)
        t0 = time.time()
        if PAGE(tests[0]):
            r = sh("$LEAD/bin/far", "bash", "-c", "cd frontend && npx vitest run " + " ".join(t[9:] for t in tests))
            out = re.sub(r"\x1b\[[0-9;]*m", "", r.stdout + r.stderr)
            failed = sorted(set(re.findall(r"^ FAIL  (.*)$", out, re.M)))
            tail = [l for l in out.splitlines() if re.match(r"\s+Tests ", l)]
        else:
            r = sh("$LEAD/bin/far", "python", "-m", "pytest", "-q", "-p", "no:xdist", "--tb=line", *tests)
            out = r.stdout + r.stderr
            failed = re.findall(r"^(?:FAILED|ERROR) (.*)$", out, re.M)
            tail = out.strip().splitlines()[-1:]
    finally:
        sh("git", "checkout", "--", file)
    pathlib.Path(f"/tmp/cfr/{name}.log").write_text(out)
    print(f"{name}: {'RED' if failed else 'GREEN' if r.returncode == 0 else 'BROKEN'} {round(time.time()-t0)}s {tail}")
    for f in failed[:6]: print("    ", f[:210])
    sys.stdout.flush()
print("left in src:", sh("git", "diff", "--stat", "--", "src", "frontend/src").stdout or "nothing")
