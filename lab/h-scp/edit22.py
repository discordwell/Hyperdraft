f='~/lab/h-scp/lose.py'
s=open(f).read()
a="    for n in range(160):\n"
s=s.replace(a,a+"        for _ in range(100):\n            if p.get('over') or p['moves']: break\n            time.sleep(.2); p = json.load(u.urlopen(base + m))\n").replace("import json, subprocess, sys,","import json, subprocess, sys, time,").replace("print([ (x['kind'], x['why_not']) for x in p['moves']][:6], list(p)); ","")
open(f,'w').write(s)
