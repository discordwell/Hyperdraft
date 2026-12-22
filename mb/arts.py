import json, urllib.request, time, re, urllib.parse
from pathlib import Path
ids=json.load(open('/tmp/mb/ids.json')); cards=json.load(open('/tmp/mb/cards.json'))
H={"User-Agent":"hyperdraft/1.0","Accept":"application/json;q=0.9,*/*;q=0.8"}
slug=lambda n: re.sub(r'[^a-z0-9]+','_',n.lower()).strip('_')
get=lambda u: urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=30).read()
d=Path('/tmp/mb/a'); d.mkdir(exist_ok=True)
for n,o in ids.items():
    p=d/f'{slug(n)}.jpg'
    if p.exists(): continue
    i=o['id']; p.write_bytes(get(f"https://cards.scryfall.io/art_crop/front/{i[0]}/{i[1]}/{i}.jpg")); time.sleep(.05)
tok={}
T=Path('/tmp/mb/t'); T.mkdir(exist_ok=True)
for n,q in {'Demon':'t:token t:demon pow=6 tou=6 c=b','Otter':'t:token t:otter pow=1 tou=1','Monk':'t:token t:monk pow=1 tou=1 c=w','Treefolk':'t:token t:treefolk pow=3 tou=4','Map':'!"Map" t:token','Food':'!"Food" t:token','Treasure':'!"Treasure" t:token','Clue':'!"Clue" t:token'}.items():
    time.sleep(1)
    try: r=json.loads(get('https://api.scryfall.com/cards/search?'+urllib.parse.urlencode({'q':q+' -is:digital lang:en','unique':'art'})))
    except Exception as e: print(n,e); continue
    tok[n]=[(c['id'],c['set'],c.get('artist')) for c in r['data'] if 'image_uris' in c][:10]
    for k,(i,s,a) in enumerate(tok[n]):
        (T/f'{n}-{k}-{s}.jpg').write_bytes(get(f"https://cards.scryfall.io/art_crop/front/{i[0]}/{i[1]}/{i}.jpg"))
    print(n,len(tok[n]))
json.dump(tok,open('/tmp/mb/tok.json','w'))
