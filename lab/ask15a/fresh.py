"""fresh.py game…  my own fresh questions, each with what stands on top"""
import sys,json; import lib
F=json.load(open('~/lab/ask15a/fresh.json'))
for g in sys.argv[1:]:
    e=lib.wiki('now',g); s=lib.said(e); print('==',g)
    for q,f in zip(F[g],lib.search([(e,F[g])])[0]): print('  ',q,' => ',s.get(f[0],(f[0],))[0] if f else 'NOTHING')
