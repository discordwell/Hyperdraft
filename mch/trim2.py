import json
p='~/wt/hints/src/wiki/hints/minecraft.json'
s=open(p).read()
R=[
(" You also win when they have 8 oil, which the cards of the Compleated Dominion bring."," The Compleated Dominion can also win by giving them 8 oil."),
("Then, in any order, you play cards, craft, go out yourself and use your mobs. You go out once a turn, either to mine a lane for materials or to strike something. Materials pay for your cards, and for the [Torch], [Wall] and [Iron Sword] anyone can craft without a card.",
 "Then, in any order, you play cards, use your mobs, and once go out yourself, to mine a lane for materials or to strike something. Materials pay for your cards, and for the [Torch], [Wall] and [Iron Sword] that anyone can craft without a card."),
("A mob that has not struck or mined guards its lane on your opponent's turn: they must strike it first, and only what is left of the strike goes on into your base, then to you. The hard part is to choose which mobs strike and which stay on guard.",
 "If it has not struck or mined, it guards its lane on your opponent's turn: they must strike it first, and only what is left goes on into your base, then to you. The hard part is to choose which mobs strike and which stay on guard."),
(" It has only 6 health, and without it their next fall is the end."," Without it their next fall is the end."),
(" You can leave the Bed alone."," A Bed does not help against oil."),
("While she is there their Bed does not wake them, so one fall is enough.","While she is there one fall is enough: their Bed does not wake them."),
("Pay for workers and mobs first. Only the Builder has no monsters.","Pay for workers and mobs first. Against the Builder you need none of this."),
("Strike it yourself, or with a mob in the lane before that square.","Strike it yourself, or with a mob in the lane before it."),
("What has struck guards nothing until your next turn. Keep a mob awake in each lane where they could hurt you.","What has struck guards nothing until your next turn. Keep one awake in each lane where they could hurt you."),
("Until your next turn you stand there, and they can strike you past your walls. Mine another lane.","You stand there until your next turn, and they can strike you past your walls."),
("Each lane can be mined once a turn, so your worker is left with nothing. Go to another lane.","Each lane is mined once a turn, so your worker is left with nothing."),
(" as soon as you can: each has 3 health, so one strike of yours with an [Iron Sword] is enough."," as soon as you can: one strike of yours with an [Iron Sword] is enough for either."),
("Break [Mycosynth Garden] early: it gives you 1 oil for every mob destroyed, even theirs.","Break [Mycosynth Garden] early: every mob destroyed, even theirs, gives you 1 oil."),
("If your mobs are monsters, put the torch down once they have come. Keep 1 wood for a new torch, because [Lost Soul] puts out the one in its lane.","Monsters of yours must come before you place the torch. Keep 1 wood, because [Lost Soul] puts out the torch in its lane."),
("While [Sleep-Stealer] is in your base your Bed does not wake you, so destroy her first.","Destroy [Sleep-Stealer] first if she is in your base: your Bed does not wake you."),
("The Bed gives them 20 new health and has only 6 itself. Break it first: down open hills, two strikes with an [Iron Sword] do it.","The Bed gives them 20 new health and has only 6 itself. Break it first: with nothing in the way, two strikes down the hills with an [Iron Sword] do it."),
]
for a,b in R:
    assert s.count(a)==1,a
    s=s.replace(a,b)
d=json.loads(s); open(p,'w').write(s)
print(sum(len(x.split()) for x in [*d['play'],*(v for k in('ways','mistakes','against') for o in d[k] for v in o.values())]))
