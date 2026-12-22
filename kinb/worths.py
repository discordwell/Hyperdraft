import json,sys
d=json.load(open(sys.argv[1])); r=lambda t:{k[1:]:round(v,3) for k,v in sorted(d['w'].items()) if k[0]==t and abs(v)>=.0005}
o=dict(even=round(d['c'],3),mover=r('m'),other=r('f'))
open(sys.argv[2],'w').write('{"even": %s,\n "mover": %s,\n "other": %s}\n'%(o['even'],json.dumps(o['mover']),json.dumps(o['other'])))
