import json, time, urllib.parse, urllib.request
H={"User-Agent":"hyperdraft/1.0","Accept":"application/json"}
def ask(path, **q):
    time.sleep(1.5); return json.loads(urllib.request.urlopen(urllib.request.Request("https://api.scryfall.com"+path+"?"+urllib.parse.urlencode(q),headers=H),timeout=20).read())
for n,s in [("Beza, the Bounding Spring","blb"),("Lyra Dawnbringer","fdn"),("Pinnacle Starcage","eoe"),("Authority of the Consuls","fdn"),("Pyroclasm","dsk"),("First-Time Flyer","tla"),("Tolarian Terror","fdn"),("Dragonfly Swarm","tla")]:
    try: c=ask("/cards/named",exact=n,set=s); print(json.dumps([n,c["id"],c["set"],c["collector_number"],c["rarity"],c["artist"],c.get("frame_effects"),c["border_color"],c["full_art"]]))
    except Exception as e: print(n,e)
for n,s in [("Fish","tblb"),("Robot","teoe")]:
    try:
        for c in ask("/cards/search",q=f'!"{n}" set:{s}',unique="prints")["data"]: print(json.dumps([n,c["id"],c["set"],c["collector_number"],c.get("power"),c.get("toughness"),c.get("colors"),c["type_line"]]))
    except Exception as e: print(n,e)
