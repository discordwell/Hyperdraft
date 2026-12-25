"""plant.py NAME...  plants one fault at a time out of plants.json, runs its tests, says which went red, puts the file back."""
import json,subprocess,sys,re,os
W="~/wt/clean-steel-read"; FAR="$LEAD/bin/far"
P=json.load(open("/tmp/steelread/plants.json"))
for n in sys.argv[1:]:
    p=P[n]; f=f"{W}/{p['file']}"; t=open(f).read()
    if t.count(p['old'])!=1: print(n,"NOT PLANTED: found",t.count(p['old']),flush=True); continue
    try:
        open(f,"w").write(t.replace(p['old'],p['new']))
        if p['tests'].startswith("page:"):
            cmd=[FAR,"-w","4","bash","-c",f"cd frontend && npx vitest run src/table/games/{p['tests'][5:]} --maxWorkers=4 --minWorkers=1 --reporter=dot"]
        else: cmd=[FAR,"-w","4","python","-m","pytest","-q","-n","5",*p['tests'].split()]
        r=subprocess.run(cmd,cwd=W,capture_output=True,text=True); out=r.stdout+r.stderr
        open(f"/tmp/steelread/out_{n}.txt","w").write(out)
        red=sorted(set(re.findall(r"^FAILED (\S+)",out,re.M)) | set(x.strip() for x in re.findall(r"FAIL\s+(.*)",out)))
        tail=[l for l in out.splitlines() if re.search(r"passed|failed|error",l)][-2:]
        print(n,"RED" if red else "GREEN?",p['what'],"|",[x.split('::')[-1][:110] for x in red][:5],tail,flush=True)
    finally: subprocess.run(["git","checkout","--",p['file']],cwd=W)
