"""Plants faults one at a time in copies of the tree under /tmp, never in a worktree. usage: plant.py list.py [names...]"""
import json, os, queue, re, runpy, subprocess, sys, threading
SRC = os.getcwd()
FAULTS = runpy.run_path(sys.argv[1])["FAULTS"]
if sys.argv[2:]: FAULTS = [f for f in FAULTS if any(o in f[0] for o in sys.argv[2:])]
q = queue.Queue()
for f in FAULTS: q.put(f)
def work(k):
    root = f"/tmp/cmrp/w{k}"; os.makedirs(root, exist_ok=True)
    subprocess.run(["rsync","-a","--delete","--exclude",".git","--exclude","node_modules","--exclude","__pycache__","--exclude","dist","--exclude","/assets","--exclude","public","--exclude","/storage",SRC+"/",root+"/"],check=True)
    if not os.path.islink(root+"/frontend/node_modules"): os.symlink(os.path.realpath(SRC+"/frontend/node_modules"), root+"/frontend/node_modules")
    while True:
        try: name, path, a, b, tests = q.get_nowait()
        except queue.Empty: return
        p = f"{root}/{path}"; s = open(p).read()
        if s.count(a) != 1: print("COUNT", s.count(a), name, flush=True); continue
        open(p,"w").write(s.replace(a, b))
        try:
            if path.startswith("frontend"):
                r = subprocess.run(["npx","vitest","run",*[("src/table/"+t) for t in tests.split()],"--reporter=json",f"--outputFile=/tmp/cmrp/o{k}.json"],cwd=root+"/frontend",capture_output=True,text=True)
                j = json.load(open(f"/tmp/cmrp/o{k}.json")); failed=[x["title"][:80] for f_ in j["testResults"] for x in f_["assertionResults"] if x["status"]!="passed"]
                total=j["numTotalTests"]
            else:
                r = subprocess.run([sys.executable,"-m","pytest","-q","-p","no:cacheprovider","-p","no:xdist","--tb=line",*tests.split()],cwd=root,capture_output=True,text=True,env={**os.environ,"PYTHONDONTWRITEBYTECODE":"1"})
                failed = [m[:160] for m in re.findall(r"^(?:FAILED|ERROR) \S+?::(.*)", r.stdout, re.M)]; total=r.stdout.strip().splitlines()[-1]
        finally: open(p,"w").write(s)
        print("RED  " if failed else "GREEN", name, "|", total, "|", failed[:3], flush=True)
ts=[threading.Thread(target=work,args=(k,)) for k in range(4)]
[t.start() for t in ts]; [t.join() for t in ts]
