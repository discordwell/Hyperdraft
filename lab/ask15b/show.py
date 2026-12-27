"""show.py game "question" n: the first n answers with their ways"""
import sys; from lib import *
g,q,n=sys.argv[1],sys.argv[2],int(sys.argv[3]); e=wiki('now',g); by={a['id']:a for a in e['asks']}
for z in search([(e,[q])])[0][0][:n]:
    a=by.get(z); print('-',a['q'] if a else z,'|',bare(a['a'])[:200] if a else '','|',a.get('also')[:40] if a else '')
