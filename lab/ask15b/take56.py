"""take56.py game [r:n ...to leave out]: probes of rounds 5, 6 whose answer on top is right join the asked file (prints 'title | question')"""
import sys,re; from lib import *
g=sys.argv[1]; out=set(sys.argv[2:]); e=wiki('now',g); s=said(e)
for r in '56':
    qs=(L/f'f{r}/{g}.txt').read_text().strip().split('\n')
    for i,(q,f) in enumerate(zip(qs,search([(e,qs)])[0]),1):
        if f'{r}:{i}' not in out and f: print(re.sub(r'^(CARD|DECK|WORD|PAGE) ','',s[f[0]][0]),'|',q.strip())
