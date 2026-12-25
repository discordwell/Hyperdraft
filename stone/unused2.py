import re,subprocess,os
ROOT=os.path.expanduser("~/wt/clean-stone"); os.chdir(ROOT)
fs=[f for f in subprocess.run(["git","ls-files","frontend/src","scripts","frontend/scripts"],capture_output=True,text=True).stdout.split("\n") if re.search(r"\.(tsx?|m?js|jsx|html)$",f) and os.path.exists(f)]
T={f:open(f,errors="ignore").read() for f in fs}
imp={}
for f,t in T.items():
    for names,frm in re.findall(r"(?:import|export)\s+(?:type\s+)?(?:\w+\s*,\s*)?\{([^}]*)\}\s*from\s*['\"]([^'\"]+)['\"]",t):
        for n in names.split(","):
            n=re.sub(r"^type\s+","",n.strip()).split(" as ")[0].strip()
            if n: imp.setdefault((n),set()).add((f,frm))
    for names in re.findall(r"\{([^{}]*)\}\s*=\s*await import",t):
        for n in names.split(","): imp.setdefault(n.split(":")[0].strip(),set()).add((f,"dyn"))
B="frontend/src/table/games/"
for f,t in T.items():
    if not re.match(B+"(yugioh|minecraft)/",f) or re.search(r"\.(test|fixture)\.|\.d\.ts$",f): continue
    stem=re.sub(r"\.(tsx?|js)$","",os.path.basename(f))
    for n in re.findall(r"^export (?:async )?(?:const|function\*?|class|let) (\w+)",t,re.M):
        users={h for h,frm in imp.get(n,()) if h!=f and (frm=="dyn" or os.path.basename(frm).replace(".js","")==stem or frm in (".","..") )}
        if not [u for u in users if not re.search(r"\.(test|fixture)\.",u)]:
            star=[h for h,u in T.items() if re.search(rf"import \* as \w+ from ['\"][^'\"]*{stem}(\.js)?['\"]",u)]
            print(f[len(B):],n,"inside",len(re.findall(rf"\b{n}\b",t))-1,"tests",[os.path.basename(u) for u in users],"star",[os.path.basename(h) for h in star])
