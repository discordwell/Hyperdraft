"""asked.py RECORD...  what the AI did after "Nothing is played yet": the line it wanted, what it was told, what it sent then"""
import sys,os
exec(open(os.path.expanduser('$LEAD/reports/strong/follow.py')).read().split('for rec in sys.argv')[0])
took=same=other=0
for rec in sys.argv[1:]:
    want=None; asked=None
    for what,tool,x in texts(rec):
        if what=='call' and tool=='play':
            mv=[str(m).strip().strip('`') for m in x.get('moves',[])]
            if asked:
                best=asked.split('as moves: ')[1].split('\n')[0].strip()
                kind='SAME' if mv==want else 'BEST' if ', '.join(mv)==best else 'OTHER'; same+=kind=='SAME'; took+=kind=='BEST'; other+=kind=='OTHER'
                print(os.path.basename(rec)[:19],kind,'|',asked.split('your line wins ')[1][:60].replace('\n',' '),'| wanted',', '.join(want)[:90],'| best',best[:90],'' if kind!='OTHER' else '| sent '+', '.join(mv)[:90]); asked=None
            want=mv
        elif what=='back' and x.startswith('Nothing is played yet'): asked=x
print('took the best',took,'its own again',same,'another',other)
