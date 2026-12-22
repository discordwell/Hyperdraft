import json,glob,urllib.request,sys
for f in sorted(glob.glob('/tmp/survive/t1/*.json')):
    r=json.load(open(f)); 
    if 'setup' not in r: continue
    g=r['setup']['game']; 
    if len(sys.argv)>1 and g!=sys.argv[1]: continue
    try: p=json.load(urllib.request.urlopen(f"http://127.0.0.1:8361/api/table/{r['id']}",timeout=30))
    except urllib.error.HTTPError as e: print(g,e.code,e.read()[:200]); continue
    print(g,r['id'],'turn',p['turn'],'last',p['last'],'over',p['over'],'moves',[ (m['id'],m['why_not']) for m in p['moves']][:5],'steps', [s['label'] for s in p['steps'][-4:]], 'log' ,len(r['log']), 'steps' in r)
