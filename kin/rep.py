import sys,os,glob; sys.path.insert(0,'/tmp/kin')
from sim import *
tags=sys.argv[1].split(',') if len(sys.argv)>1 else os.listdir('/tmp/kin/res')
full='-f' in sys.argv
for t in tags:
    print('==',t)
    for f in sorted(glob.glob(f'/tmp/kin/res/{t}/*.pkl')):
        spec=os.path.basename(f)[:-4]; res=stored(t,spec); sc=score(spec,res)
        if sc: print(f"{spec}: {sc[0]:.3f} +-{sc[1]:.3f} of {sc[2]}")
        else:
            print(spec); report(res)
            if full: table(res); cardrep(res)
