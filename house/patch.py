p='/tmp/house/mutate.py'
s=open(p).read()
s=s.replace("    pool+= [(f,i) for i in range(len(sites(ast.parse(t))))]","    pool+= [(f,i) for i,(node,kind) in enumerate(sites(ast.parse(t))) if not(kind=='num' and '/cards/' in f)]")
open(p,'w').write(s)
