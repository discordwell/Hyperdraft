"""take.py game 3|4 [numbers to leave out]: the probes whose answer on top was read and is right join tests/wiki/asked/<game>.json"""
import sys; from lib import *; import fresh,fresh4
g,r=sys.argv[1:3]; out={int(x) for x in sys.argv[3:]}; qs=(fresh.Q if r=='3' else fresh4.Q)[g].split('\n'); e=wiki('now',g); s=said(e)
for i,(q,f) in enumerate(zip(qs,search([(e,qs)])[0]),1):
    if i not in out and f: print(re.sub(r'^(CARD|DECK|WORD|PAGE) ','',s[f[0]][0]),'|',q.strip())
