import sys, json, urllib.request, collections
sys.path.insert(0,"~/wt/mtg")
from src.decks.served import ALL_DECKS
from src.cards import ALL_CARDS
from src.decks.deck import load_deck
names=collections.OrderedDict()
for k,d in ALL_DECKS.items():
    for x in load_deck(ALL_CARDS,d): names.setdefault(x.name,set()).add(k[:10])
out={}
L=list(names)
for i in range(0,len(L),70):
    body=json.dumps({"identifiers":[{"name":n} for n in L[i:i+70]]}).encode()
    r=urllib.request.Request("https://api.scryfall.com/cards/collection",body,{"User-Agent":"hyperdraft/1.0","Accept":"application/json","Content-Type":"application/json"})
    j=json.load(urllib.request.urlopen(r)); print("not found",j.get("not_found"))
    for c in j["data"]: out[c["name"]]=c
json.dump(out,open("/tmp/mtg/scry/cards.json","w"))
mine={}
for n in L:
    c=ALL_CARDS[n]; ch=c.characteristics
    mine[n]={"cost":ch.mana_cost,"p":ch.power,"t":ch.toughness,"text":c.text,"types":[t.name for t in ch.types],"sub":sorted(ch.subtypes),"decks":sorted(names[n]),"mod":c.setup_interceptors.__module__ if c.setup_interceptors else None}
json.dump(mine,open("/tmp/mtg/scry/mine.json","w"))
