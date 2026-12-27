import json,sys,urllib.request,urllib.error,glob,os
B='https://hyperdraft.discordwell.com/api'
for f in ["/tmp/live_keep-24-103002.json","/tmp/live_keep-24-110549.json","/tmp/live_keep-24-111251.json","/tmp/live_keep-24-112204.json"]:
    d=json.load(open(f)); print(f)
    for g,w in d.items():
        if 'id' not in w: continue
        try:
            with urllib.request.urlopen(urllib.request.Request(f"{B}/table/{w['id']}?since=99999",headers={'User-Agent':'keep-check'}),timeout=30) as a: p=json.load(a); print('  ',g,w['id'],'ok',p.get('last'),w['last'])
        except urllib.error.HTTPError as e: print('  ',g,w['id'],e.code,e.read()[:90])
