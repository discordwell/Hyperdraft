"""follow2.py RECORD...  a match in short: round, both hulls, what it was offered (rate, tries, line 1) and what it did"""
import sys,re,os
exec(open(os.path.expanduser('$LEAD/reports/strong/follow.py')).read().split('for rec in sys.argv')[0])
for rec in sys.argv[1:]:
    print('##',os.path.basename(rec)); lines=[]; at='?'
    for what,tool,x in texts(rec):
        if what=='back':
            if m:=re.findall(r'Round (\d+), (\w+) turn.*?\n(You: Flagship \S+).*\n(They: Flagship \S+)',x): at=f'r{m[-1][0]} {m[-1][1]} {m[-1][2][5:]} {m[-1][3][6:]}'
            f=re.findall(r'^\d+\.(?: WINS (\d+)% of (\d+) \(\+-(\d+)\))?( YOUR LINE)? (.*)\n\s+as moves: (.*)$',x,re.M)
            if f: lines=f
            for l in re.findall(r'(?:Stopped: .*|Nothing is played yet.*|.*over.*won.*|.*You lost.*|.*could WIN.*)',x): print('      !',l[:260])
        elif what=='call':
            mv=x.get('moves') or x.get('lines') or x.get('about') or ''
            top=' | '.join(f'{l[0]}/{l[1]}{l[3]} {l[5][:110]}' for l in lines[:2]); print(f'{at:34} {tool:9} {str(mv)[:170]}\n        offered {top}' if tool in('play','think') else f'{at:34} {tool:9} {str(mv)[:170]}')
            if tool=='play': lines=[]
