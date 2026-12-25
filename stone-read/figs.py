import re,random,subprocess,pathlib
W=pathlib.Path.home()/'wt/clean-stone-read'; rng=random.Random(25)
for p,sel in (('src/cards/yugioh/core_cards.py','tests/table/test_yugioh_cards.py'),('src/cards/minecraft/world.py','tests/table/test_minecraft_cards.py')):
    s=(W/p).read_text(); spots=[]
    off=0
    for line in s.splitlines(True):
        code=re.sub(r'"(?:[^"\\]|\\.)*"',lambda m:'"'+'_'*(len(m[0])-2)+'"',line).split('  #')[0]
        if '"""' not in line: spots+= [(off+m.start(),m[0],line.strip()) for m in re.finditer(r'(?<![\w.\[])\d+(?![\w.])',code) if not line.strip().startswith('#') and not re.match(r'\s*(monster|trap|spell|_plain|equip)\("[^"]*",\s*(\d+,?\s*)?$|\s*\d+$',line[:m.start()]) and not (re.match(r'\s*(monster|_plain|_add)\(',line) and m.start()<re.sub(r'"(?:[^"\\]|\\.)*"',lambda k:'_'*len(k[0]),line).find('n=')) and not (re.match(r'\s*(monster|_plain)\(',line)) and int(m[0])<5000 and not (re.match(r'\s*_add\(',line) and 'n=' not in line)]
        off+=len(line)
    red=0; green=[]
    for at,n,line in rng.sample(spots,30):
        new=str(int(n)+(100 if int(n)>=100 else 1))
        try:
            (W/p).write_text(s[:at]+new+s[at+len(n):])
            r=subprocess.run(['bash','-c',f'ulimit -v 6000000; cd {W}; export PYTHONPYCACHEPREFIX=$(mktemp -d); timeout 60 ~/venv/bin/python -m pytest -q -x -p no:xdist -p no:cacheprovider {sel}'],capture_output=True,text=True)
        finally: subprocess.run(['git','-C',str(W),'checkout','--',p],check=True)
        if r.returncode: red+=1
        else: green.append((n,new,line[:230]))
    print(p,'spots',len(spots),'red',red,'green',len(green)); [print('  ',*g) for g in green]
print(subprocess.run(['git','-C',str(W),'status','--short'],capture_output=True,text=True).stdout or 'clean')
