"""named.py GLOB  how many plays failed for the name of a move"""
import glob,os,sys
exec(open(os.path.expanduser('$LEAD/reports/strong/follow.py')).read().split('for rec in sys.argv')[0])
n=bad=0; ex=[]
for f in glob.glob(os.path.expanduser('$LEAD/reports/strong/series/')+sys.argv[1]):
    call=None
    for what,tool,x in texts(f):
        if what=='call': call=(tool,x)
        elif what=='back' and call and call[0]=='play':
            n+=1
            if 'is not a move' in x[:400] or 'validation error' in x[:400].lower(): bad+=1; ex.append((str(call[1].get('moves'))[:150],x[:260].replace('\n',' ')))
            call=None
print('plays',n,'misnamed',bad); [print('  ',*e) for e in ex[:12]]
