"""plant.py faults.py [id ...]: each fault alone in a copy of the worktree, the tests that should see it, red or green."""
import os, re, shutil, subprocess, sys, tempfile, threading, queue, runpy
ROOT = "~/wt/clean-house-read"
N = int(os.environ.get("N", 3))
faults = runpy.run_path(sys.argv[1])["F"]; only = sys.argv[2:]
faults = [f for f in faults if not only or any(f[0].startswith(o) for o in only)]
def copy(i):
    to = f"/tmp/house-read/copy{i}"
    subprocess.run(["rsync", "-a", "--delete", "--exclude", ".git", "--exclude", "node_modules", "--exclude", "__pycache__", "--exclude", ".pytest_cache", ROOT + "/", to + "/"], check=True)
    nm = to + "/frontend/node_modules"
    if not os.path.lexists(nm): os.symlink("~/Hyperdraft/frontend/node_modules", nm)
    return to
def run(to, tests):
    py = [t for t in tests if ".test." not in t]; page = [t for t in tests if ".test." in t]; out = []; code = 0
    if py:
        env = dict(os.environ, PYTHONPYCACHEPREFIX=tempfile.mkdtemp(prefix="pyc-"))
        r = subprocess.run(["~/venv/bin/python", "-m", "pytest", "-q", "-x" if os.environ.get("X") else "-q", "--no-header", "-p", "no:cacheprovider", *py], cwd=to, env=env, capture_output=True, text=True)
        shutil.rmtree(env["PYTHONPYCACHEPREFIX"], ignore_errors=True)
        code |= r.returncode; out += re.findall(r"^(?:FAILED|ERROR) .*", r.stdout, re.M) or ([r.stdout[-600:] + r.stderr[-300:]] if r.returncode else [])
    if page:
        r = subprocess.run(["npx", "vitest", "run", *[t.replace("frontend/", "", 1) for t in page]], cwd=to + "/frontend", capture_output=True, text=True)
        code |= r.returncode; text = re.sub(r"\x1b\[[0-9;]*m", "", r.stdout + r.stderr); got = re.findall(r"^\s*FAIL\s+.*", text, re.M)
        out += sorted(set(got)) or ([text[-900:]] if r.returncode else [])
    return code, out
q = queue.Queue(); [q.put(f) for f in faults]; lock = threading.Lock()
def work(i):
    to = copy(i)
    while True:
        try: fid, file, old, new, tests = q.get_nowait()
        except queue.Empty: return
        parts = [] if not file else list(zip(file, old, new)) if isinstance(file, list) else [(file, old, new)]
        kept, bad = {}, None
        for f, o, w in parts:
            p = f"{to}/{f}"; now = open(p).read(); kept.setdefault(p, now)
            if now.count(o) != 1: bad = f"{fid}: found {now.count(o)} times in {f}: {o[:50]}"; break
            open(p, "w").write(now.replace(o, w))
        if bad: code, out = 0, ["?? " + bad]
        else: code, out = run(to, tests)
        for p, src in kept.items(): open(p, "w").write(src)
        with lock:
            print(f"{'RED  ' if code else 'GREEN'} {fid}", flush=True)
            for l in out[:6]: print("      ", l.strip()[:260] if len(out) > 1 or len(l) < 400 else l[-700:], flush=True)
ts = [threading.Thread(target=work, args=(i,)) for i in range(N)]; [t.start() for t in ts]; [t.join() for t in ts]
