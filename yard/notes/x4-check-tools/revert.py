# X4 check: undo each of the check's fixes one at a time and run its regression tests; each must fail.
#   python3 revert.py <yard dir>   (point it at a scratch copy: it edits the source and puts it back)
import subprocess, sys, json, os
ROOT=sys.argv[1]
R=[
 ("R1 risk init unguarded","packages/core/src/mechanic.ts",'const s = guarded(es, m, "init", () => init(es, mechRunState(es.run, m)));','const s = init(es, mechRunState(es.run, m));'),
 ("R2 risk observe unguarded","packages/core/src/mechanic.ts",'out[m.id] = guarded(es, m, "observe", () => observe(es, mechState(es, m)));','out[m.id] = observe(es, mechState(es, m));'),
 ("R3 risk skips the winning turn end","packages/core/src/mechanic.ts",'if (risk !== undefined && hook !== undefined) guarded(','if (risk !== undefined && hook !== undefined && es.enc.outcome === null) guarded('),
 ("R4 plan has no module part","packages/core/src/plan.ts",'if (e.e === "mech") mech.push({ by: e.by, ev: e.ev, n: e.n });','if (e.e === "mech" && false) mech.push({ by: e.by, ev: e.ev, n: e.n });'),
 ("R5 growth counted with repeats","harness/checks/mechanic/contract.check.ts",'if (growth.size < 3)','if ((plan.growth ?? []).length < 3)'),
 ("R6 the first game's modules lent unseen","harness/checks/mechanic/contract.check.ts",'ctx.gameId === DEFAULT_GAME ? [] : [caseModule, drinkModule]','[]'),
 ("R7 the probe ends turns empty","harness/checks/mechanic/contract.check.ts",'let payload = (pickOf(ends).action as { readonly payload: string }).payload;','let payload = payloads.none(es); void pickOf;'),
 ("R8 the probe reads no JSON","harness/checks/mechanic/contract.check.ts",'if (!plainJson(mech.run ?? null) || !plainJson(mech.fight ?? null))','if (false)'),
]
for name, rel, old, new in R:
    p=os.path.join(ROOT,rel); src=open(p).read()
    assert src.count(old)==1, (name, src.count(old))
    open(p,'w').write(src.replace(old,new))
    try:
        jf=os.path.join(os.environ.get('TMPDIR','/tmp'),'x4-rev.json')
        fails=[]
        for cfg, f in [(None,"packages/sim/test/contract/contract.test.ts"),("harness/test/vitest.config.ts","harness/test/mechanic-contract.test.ts")]:
            if os.path.exists(jf): os.remove(jf)
            cmd=["npx","vitest","run",f,"--reporter=json","--outputFile",jf]+(["--config",cfg] if cfg else [])
            subprocess.run(cmd,cwd=ROOT,capture_output=True,text=True,timeout=900)
            d=json.load(open(jf))
            fails+=[a["title"] for t in d["testResults"] for a in t["assertionResults"] if a["status"]=="failed"]
        print(("CAUGHT " if fails else "GREEN  ")+name, json.dumps(fails), flush=True)
    finally:
        open(p,'w').write(src)
