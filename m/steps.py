import json,urllib.request,sys
p=json.load(urllib.request.urlopen('http://127.0.0.1:8261/api/table/%s?since=%s'%(sys.argv[1],sys.argv[2] if len(sys.argv)>2 else -1)))
for s in p['steps'][-int(sys.argv[3]) if len(sys.argv)>3 else -12:]:
    b=s['board']; c=b.get('combat'); print(s['n'],s['by'],s['kind'],s['label'][:60],'| life',b['you']['life'],b['foe']['life'],'| combat',c and c.get('stage'),c and len(c['lanes']),'| beats',s.get('beats'),'| ask',(b.get('ask') or {}).get('kind'), '| stack',[i['name'] for i in b['stack']])
print(p['turn'],p['over'],p['last'])
