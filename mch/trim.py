import json,re
p='~/wt/hints/src/wiki/hints/minecraft.json'
s=open(p).read()
R=[
("Your base and your opponent's face each other across three lanes: the forest, the hills and the cave. You win when the other player falls to 0 health and has no Bed left. While their Bed stands, the first fall uses it up and they wake with 20 health again. You also win when they have 8 oil, which comes from the cards of the Compleated Dominion.",
 "Three lanes run between the two bases: the forest, the hills and the cave. You win when the other player falls to 0 health with no Bed left. While their Bed stands, the first fall uses it up and they wake with 20 health again. You also win when they have 8 oil, which the cards of the Compleated Dominion bring."),
("Cards cost materials such as wood and iron, and so do the [Torch], the [Wall] and the [Iron Sword], which you can craft at any time without a card. You go out once a turn, either to mine a lane for materials or to strike something.",
 "You go out once a turn, either to mine a lane for materials or to strike something. Materials pay for your cards, and for the [Torch], [Wall] and [Iron Sword] anyone can craft without a card."),
("So the hard part is to choose which mobs strike and which stay on guard.","The hard part is to choose which mobs strike and which stay on guard."),
(" No guard can stop you from striking it.",""),
("so your worker finds nothing left. Go to another lane.","so your worker is left with nothing. Go to another lane."),
("Pay for your workers and mobs first, and skip this against the Builder, who has no monsters.","Pay for workers and mobs first. Only the Builder has no monsters."),
("Strikes down the lane meet those first. Put a [Chest], a [Beacon] or a [Mycosynth Garden] on the back square behind the forest or the cave.","Strikes meet those first. Put a [Chest] or a [Mycosynth Garden] on the back square behind the forest or the cave."),
("Their buildings help them every turn, so strike early, before many of them stand.","Their buildings help them every turn, so strike before many of them stand."),
("Their [Warden] deals 2 to every other mob in the lanes as it comes, so do not count on many small mobs.","[Warden] deals 2 to every other mob in the lanes as it comes, so do not rely on small mobs."),
("[Creeper Ambush] puts a [Hidden Creeper] into your base, which can strike for 6 on their next turn. Strike it first with your cheapest mob in the lane before it, because it deals 6 back.","[Creeper Ambush] puts a [Hidden Creeper] into your base. Strike it at once with your cheapest mob in the lane before it: it deals 6 back."),
("Get [Diamond Sword] and [Diamond Armor], whichever you can pay for first. With both you strike for 6 every turn, and every hit on you deals 3 less.","With a [Diamond Sword] you then strike for 6 every turn, and with [Diamond Armor] every hit on you deals 3 less."),
]
for a,b in R:
    assert s.count(a)==1,a
    s=s.replace(a,b)
d=json.loads(s); open(p,'w').write(s)
print(sum(len(x.split()) for x in [*d['play'],*(v for k in('ways','mistakes','against') for o in d[k] for v in o.values())]))
