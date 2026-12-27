"""plant: each number in a card's rule one more; which cards the class test does not see."""
import re,subprocess,sys,random,os
root=os.getcwd()
import importlib
import glob; files=[f[:-3].split("/")[-1] for f in glob.glob("src/cards/mtg/*.py") if "__init__" not in f]
os.environ["PYTHONDONTWRITEBYTECODE"]="1"
random.seed(int(sys.argv[1])); sites=[]
for f in files:
    p=f"src/cards/mtg/{f}.py"; t=open(p).read()
    for m in re.finditer(r"(?<![\w.\"'{/+\-])([1-9])(?![\w.\"'}/])",t): sites.append((p,m.start(),m.group(1)))
pick=random.sample(sites,int(sys.argv[2])); missed=0
for p,at,n in pick:
    t=open(p).read()
    open(p,"w").write(t[:at]+str(int(n)+1)+t[at+1:])
    try:
        r=subprocess.run([sys.executable,"-m","pytest","-q","-x","-n","4","tests/table/test_mtg_cards.py"],capture_output=True,text=True)
    finally: open(p,"w").write(t)
    line=t[:at].count("\n")+1
    if r.returncode==0: missed+=1; print("MISSED",p,line,t.splitlines()[line-1][:150])
print(len(pick),"planted",missed,"missed")
