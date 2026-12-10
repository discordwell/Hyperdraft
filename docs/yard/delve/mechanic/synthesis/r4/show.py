import json,sys
rows=[json.loads(l) for l in open(sys.argv[1])]
want=set(sys.argv[2:])
print('%-34s %-22s %-22s %-18s %5s %5s'%('arm','fm ord/bud/won/hp f1 tor','fmc ord/bud/won f1','strong a1/a2/win','new','exp'))
seen={}
for r in rows: seen[r['name']+json.dumps(r.get('fell',{}))+str(r.get('strong',{}).get('tag',''))]=r
for r in seen.values():
    if want and r['name'] not in want: continue
    f=r.get('fm');c=r.get('fmc');s=r.get('strong')
    fs='%.1f/%.1f/%.0f/%.1f %.0f t1:%d tor%d'%(f['order'],f['budget'],f['won'],f['hp'],f['f1order'],f['f1turn1'],f['tor']) if f else '-'
    cs='%.1f/%.1f/%.0f %.0f tor%d'%(c['order'],c['budget'],c['won'],c['f1order'],c['tor']) if c else '-'
    ss='%s %.1f/%.1f/%.1f st%d'%(s['tag'][-14:],s['a1'],s['a2'],s['win'],s['stall']) if s else '-'
    print('%-34s %-30s %-24s %-36s %5s %5s'%(r['name'],fs,cs,ss,r.get('newcomer','-'),r.get('expert','-')))
