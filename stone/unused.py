import re,subprocess,sys,os
ROOT=os.path.expanduser("~/wt/clean-stone")
files=subprocess.run(["git","ls-files","frontend/src","frontend/scripts","scripts","tools"],cwd=ROOT,capture_output=True,text=True).stdout.split("\n")
texts={f:open(f"{ROOT}/{f}",errors="ignore").read() for f in files if f and re.search(r"\.(tsx?|js|mjs|jsx|css|py)$",f) and os.path.exists(f"{ROOT}/{f}")}
for g in ("yugioh","minecraft"):
    base=f"frontend/src/table/games/{g}/"
    for f,t in texts.items():
        if not f.startswith(base) or re.search(r"\.(test|fixture)\.|\.css$|\.d\.ts$",f): continue
        names=re.findall(r"^export (?:async )?(?:const|function\*?|class|let|type|interface) (\w+)",t,re.M)
        for m in re.findall(r"^export \{([^}]*)\}",t,re.M): names+= [x.split(" as ")[-1].strip() for x in m.split(",") if x.strip()]
        for n in names:
            inside=len(re.findall(rf"(?<![\w$]){re.escape(n)}(?![\w$])",t))-1
            pat=re.compile(rf"(?<![\w$]){re.escape(n)}(?![\w$])")
            stem=os.path.splitext(os.path.basename(f))[0]
            out=[h for h,u in texts.items() if h!=f and pat.search(u) and (h.startswith(base) or f"games/{g}" in u or g in u) and not h.endswith(".d.ts")]
            tests=[h for h in out if re.search(r"\.(test|fixture)\.",h)]; real=[h for h in out if h not in tests]
            if not real: print(f"{f[len('frontend/src/table/games/'):]}: {n}  inside={inside} tests={[os.path.basename(x) for x in tests]}")
