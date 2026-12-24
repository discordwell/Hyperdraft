import json
W='~/wt/wiki-frame/src/wiki/looks/'
C={
"minecraft":{"compleated":["the oil deck","the phyrexian deck"],"raider":["the monster deck","the zombie deck"],"builder":["the golem deck","the wall deck"],"miner":["the diamond deck"],"horrors":["the dark deck"]},
"depths":{"wolfpack":["the wolf deck"],"silent":["the hidden deck"],"carrier":["the drone deck"],"deep":["the diving deck"]},
"cats":{"couch-empire":["the couch deck"],"naptime-tyrants":["the sunbeam deck","the sleeping deck"],"snack-rush":["the food deck","the bowl deck"],"shadow-cats":["the stealing deck"],"gregs-diary":["the losing deck"],"naptime-denial":["the spoiling deck"]},
"yugioh":{"goat":["the sheep deck"],"warrior":["the soldier deck"],"monarch":["the king deck","the tribute deck"],"burn":["the damage deck"],"dragon":["the blue eyes deck"]},
"kindling":{"storm":["the lightning deck","the sizzle deck"],"orchard":["the tree deck"],"fen":["the ghost deck","the swamp deck"],"thieves":["the moon deck","the stealing deck"],"tent":["the circus deck"],"dawn":["the bird deck","the sun deck"]},
"mtg":{"mono-red-netdeck":["the red deck","the burn deck"],"golgari-midrange-netdeck":["the black green deck"],"simic-ouroboroid-netdeck":["the green blue deck"],"sc32-2026-02-03-1st-mono-green-landfall-netdeck":["the green deck","the land deck"],"sc32-2026-02-03-4th-izzet-lessons-netdeck":["the blue red deck"],"sc64-2026-02-02-7th-ub-netdeck":["the blue black deck"],"azorius-simulacrum-netdeck":["the white blue deck","the counterspell deck"],"jeskai-control-netdeck":["the white blue red deck"]},
"scp":{"corridor":["the door deck","the wall deck"],"blackfiles":["the trap deck","the lie deck"],"nightshift":["the small monster deck"],"redrite":["the burning deck"],"wreckers":["the wrecking deck"],"serpent":["the looking deck"]},
"clankers":{"forge":["the big robot deck"],"ethos":["the program deck"],"mirth":["the small robot deck","the swarm deck"],"bulwark":["the blocking deck"]},
"pokemon":{"charizard":["the fire deck"],"chien-pao":["the ice deck","the water deck"],"miraidon":["the lightning deck","the electric deck"],"gardevoir":["the psychic deck"],"dragapult":["the ghost dragon deck"],"festival":["the apple deck"]},
}
for g,m in C.items():
    p=f'{W}{g}.json'; d=json.load(open(p,encoding='utf-8')); c=d.setdefault('called',{})
    for k,v in m.items(): c.setdefault(f'd:{k}',v)
    raw=open(p,encoding='utf-8').read()
    out=json.dumps(d,ensure_ascii=False,indent=1)+'\n'
    print(g, len(raw), len(out)); C[g]=out
json.dump(C,open('/tmp/looks.json','w'))
