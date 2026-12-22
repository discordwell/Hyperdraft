import json,sys,collections
g={x['seed']*2+(x['kinds'][0]=='new:hard'):x for f in sys.argv[1].split(',') for l in open(f) for x in [json.loads(l)]}
