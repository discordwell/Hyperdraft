import subprocess,re,sys,ast
B="6e6c66c29bbd32b9df45b0abf01fc7938456113b"
R="~/wt/clean-frame-read"
g=lambda *a: subprocess.run(["git","-C",R,*a],capture_output=True,text=True,errors="replace").stdout
paths=sys.argv[2:]
names=[f for f in g("ls-tree","-r","--name-only",B,"--",*paths).split("\n") if f]
for f in names:
    old=g("show",f"{B}:{f}")
    new=g("show",f"HEAD:{f}")
    if f.endswith(".py"):
        try: t=ast.parse(old)
        except Exception as e: print(f,e); continue
        lines=old.split("\n"); out=[]
        for n in ast.walk(t):
            if isinstance(n,(ast.FunctionDef,ast.AsyncFunctionDef)) and n.name.startswith("test_"):
                if n.name in new: continue
                i=min([n.lineno]+[d.lineno for d in n.decorator_list])-2; c=[]
                while i>=0 and lines[i].startswith("#"): c.insert(0,lines[i][1:].strip()); i-=1
                d=(ast.get_docstring(n) or "")
                out.append((n.lineno,f"  - {n.name}: {' '.join(c)} {' '.join(d.split())}"[:420]))
        if out: print("##",f); [print(x) for _,x in sorted(out)]
    elif re.search(r"\.test\.tsx?$",f):
        lines=old.split("\n"); out=[]
        for i,l in enumerate(lines):
            m=re.match(r"\s*(it|test|describe)(\.each)?\b.*?(['\"`])(.*?)\3\s*,",l)
            if m and m[4] not in new:
                j=i-1;c=[]
                while j>=0 and re.match(r"\s*(//|\*|/\*)",lines[j]): c.insert(0,re.sub(r"^\s*(//|/\*\*?|\*/?)\s*","",lines[j])); j-=1
                out.append(f"  - {m[4]} | {' '.join(c)}"[:420])
        if out: print("##",f); print("\n".join(out))
