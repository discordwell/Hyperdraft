import json,sys,glob
for f in sorted(glob.glob('/tmp/mtgb/out/'+sys.argv[1])):
    for l in open(f):
        if l[0]!='{': print(l.strip()[:150]) if 'CRASH' in l or 'REFUSED' in l else None; continue
        r=json.loads(l); s=lambda i:i.replace('_netdeck','').replace('sc32_2026_02_0','').replace('sc64_2026_02_02_7th_','')[:14]
        print(f[-7:-4],r['k'],r['seed'],s(r['a']),r['A'],'v',s(r['b']),r['B'],'WIN',s((r['a'],r['b'])[r['win']]) if r['win'] is not None else None,(r['A'],r['B'])[r['win']] if r['win'] is not None else '',r['by'],'T',r['turns'],'life',r['life'],'cpu',r['cpu'],'slow',r['slow'])
