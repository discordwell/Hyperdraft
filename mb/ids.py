import json, urllib.request, time, sys
cards=json.load(open('/tmp/mb/cards.json'))
H={"User-Agent":"hyperdraft/1.0","Accept":"application/json;q=0.9,*/*;q=0.8","Content-Type":"application/json"}
names=list(cards)
out={}
def add(c, name=None):
    f=(c.get('card_faces') or [c])
    out[name or c['name']]={'id':c['id'],'set':c['set'],'layout':c['layout'],'name':c['name'],'two':'image_uris' not in c,'artist':c.get('artist'),'full':c.get('full_art'),'frame':c.get('border_color')}
for i in range(0,len(names),70):
    q=json.dumps({"identifiers":[{"name":n} for n in names[i:i+70]]}).encode()
    r=json.load(urllib.request.urlopen(urllib.request.Request("https://api.scryfall.com/cards/collection",data=q,headers=H),timeout=30))
    print('not found',r['not_found'])
    for c in r['data']:
        n=next((x for x in names if x==c['name'] or x in c['name'].split(' // ')),c['name'])
        add(c,n)
    time.sleep(1.2)
json.dump(out,open('/tmp/mb/ids.json','w'),indent=1)
print(len(names),len(out),[n for n in names if n not in out])
print([ (n,o['layout']) for n,o in out.items() if o['layout']!='normal'])
