import json,sys
F=json.load(open(sys.argv[1]+'/film.json'))
for i,m in enumerate(F['marks']): print(i,round(m['ms']),m['say'][:120])
