import ast,sys,re,collections
dur=collections.Counter()
for l in open('/tmp/clean-fire/py-before.txt'):
    m=re.match(r'([\d.]+)s (?:call|setup)\s+(\S+?)::(\w+)',l)
    if m: dur[m[2],m[3]]+=float(m[1])
for f in sys.argv[1:]:
    t=ast.parse(open(f).read()); print('==',f)
    for n in t.body:
        if isinstance(n,ast.FunctionDef):
            a=min([n.lineno]+[d.lineno for d in n.decorator_list])
            print(a,n.end_lineno-a+1,n.name,'P' if any('param' in ast.dump(d) for d in n.decorator_list) else '',round(dur[f,n.name],1) or '')
