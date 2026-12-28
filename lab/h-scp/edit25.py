f='~/lab/h-scp/learn.sh'
s=open(f).read()
s=s.replace("[ -d compiled ] || nice -n 10 python","[ -d compiled/src/engine ] || PATH=/tmp/mypyc-venv/bin:$PATH nice -n 10 python3")
open(f,'w').write(s)
