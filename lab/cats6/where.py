import json,sys
F=json.load(open(sys.argv[1]+'/film.json')); lo=int(sys.argv[2]) if len(sys.argv)>2 else 0; hi=int(sys.argv[3]) if len(sys.argv)>3 else 10**9
print('frames',len(F['frames'])); print(' '.join(f"{s['name']}@{s['ms']}({s['gain']})" for s in F['sounds'] if lo<=s['ms']<hi))
