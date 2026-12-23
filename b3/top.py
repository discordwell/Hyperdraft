import json,sys
for f in sys.argv[1:]:
    ms=[json.loads(l) for l in open(f)]
    rows=[(r,m) for m in ms for r in m['rows']]
    print(f,len(ms),'matches', sum(b['n'] for m in ms for b in m['by'].values()),'decisions; errors',[m['err'][:300] for m in ms if m['err']][:5])
    for key in ('cpu','mb','copies','listing'):
        for r,m in sorted(rows,key=lambda p:-p[0][key])[:4]:
            print('  ',key,{k:r[k] for k in ('k','kind','level','turn','cpu','mb','copies','listing','listed')},m['x'][:12],m['y'][:12],m['seed'])
    print('   top per match', {k:max(b[k] for m in ms for b in m['by'].values()) for k in ('top_cpu','top_mb','top_copies','top_listing')})
    al=sorted((r['cpu'] for r,m in rows),reverse=True); print('   over 4 s:',sum(x>4 for x in al),'over 15:',sum(x>15 for x in al), 'matches with one over 15:', sum(any(r['cpu']>15 for r in m['rows']) for m in ms), {lv:max(m['by'][lv]['top_cpu'] for m in ms if lv in m['by']) for lv in ('hard','regular')})
