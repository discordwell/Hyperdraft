import ast,re,sys
sys.argv
for arg in sys.argv[1:]:
    f,*names=arg.split(':')
    s=open(f).read(); lines=s.split('\n'); cut=[]
    for n in ast.walk(ast.parse(s)):
        if isinstance(n,(ast.FunctionDef,ast.AsyncFunctionDef)) and n.name in names:
            a=min([n.lineno]+[d.lineno for d in n.decorator_list])-1; b=n.end_lineno
            while a>0 and lines[a-1].lstrip().startswith('#') and not re.search(r'[-=]{4,}',lines[a-1]): a-=1
            while b<len(lines) and not lines[b].strip(): b+=1
            cut.append((a,b)); names=[x for x in names if x!=n.name]
    assert not names,(f,names)
    for a,b in sorted(cut,reverse=True): del lines[a:b]
    out='\n'.join(lines).rstrip('\n')+'\n'; ast.parse(out); open(f,'w').write(out)
