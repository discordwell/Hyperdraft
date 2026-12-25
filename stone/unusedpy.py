import re,subprocess,os,collections
ROOT=os.path.expanduser("~/wt/clean-stone"); os.chdir(ROOT)
fs=[f for f in subprocess.run(["git","ls-files","src","tests","scripts","tools","infra"],capture_output=True,text=True).stdout.split("\n") if re.search(r"\.(py|mjs|sh|yaml|json)$",f) and os.path.exists(f) and os.path.getsize(f)<400000]
T={f:open(f,errors="ignore").read() for f in fs}
W={f:collections.Counter(re.findall(r"\w+",t)) for f,t in T.items()}
mine=[f for f in fs if re.search(r"^src/(engine/(yugioh|minecraft)_core.*|ai/(yugioh|minecraft)/.*|cards/minecraft/.*|cards/yugioh/core_.*|table/games/_?(yugioh|minecraft).*|wiki/(about/)?(yugioh|minecraft).*)\.py$",f)]
print(mine)
for f in mine:
    for a,b in re.findall(r"^\s*(?:def|class) (\w+)|^([A-Za-z_]\w*)(?:: [^=\n]+)? = ",T[f],re.M):
        n=a or b
        if n.startswith("__"): continue
        ins=W[f][n]-1
        out=[h for h in fs if h!=f and W[h][n]]
        real=[h for h in out if not h.startswith("tests/") and re.search("yugioh|minecraft|src/table/|ai/core|wiki/",h)]
        if ins<=0 and not real: print(f"{f}: {n} tests={[h for h in out if h.startswith('tests')][:4]} other={[h for h in out if not h.startswith('tests')][:3]}")
