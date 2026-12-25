import random, re, glob, os
R=random.Random(25); FAULTS=[]
def pick(files, pats, test, n):
    found=[]
    for f in sorted(files):
        s=open(f).read()
        for pat in pats:
            for m in re.finditer(pat, s):
                i=m.start(1); old=m[1]; new=str(int(old)+1)
                a=s[max(0,s.rfind("\n",0,i)-0):s.find("\n",i)]; b=a[:i-max(0,s.rfind("\n",0,i))]+new+a[i-max(0,s.rfind("\n",0,i))+len(old):]
                if s.count(a)==1 and 'text=' not in a: found.append((f"{os.path.basename(f)}: {a.strip()[:90]} +1",f,a,b,test))
    return R.sample(found,min(n,len(found)))
FAULTS+=pick(glob.glob("src/cards/cube/*.py"),[r"burn\((\d)\)",r"draws\((\d)\)",r"gain\((\d)\)",r"scry\((\d)\)",r"tokens\(\"[^\"]+\", (\d)",r"pump\([^\n]*?, (\d), \d",r"team\((\d)",r"adapt\((\d)",r"lose\((\d)",r"c\.draw\((\d)",r"mill\((\d)",r"Act\(\"\{(\d)"],"tests/draft/test_cards.py",20)
FAULTS+=pick(glob.glob("src/cards/mtg/[bcgrlw]*.py"),[r"'amount': (\d)",r"amount=(\d)",r"'power': (\d)",r"'count': (\d)",r"cost=\"\{(\d)",r"make_static_pt_boost\(obj, (\d)",r"range\((\d)\)"],"tests/table/test_mtg_cards.py",20)
