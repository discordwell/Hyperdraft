import json
p='~/wt/hints/src/wiki/hints/minecraft.json'
d=json.load(open(p))
d['play']=[
"Your base and your opponent's face each other across three lanes: the forest, the hills and the cave. You win when the other player falls to 0 health and has no Bed left. While their Bed stands, the first fall uses it up and they wake with 20 health again. You also win when they have 8 oil, which comes from the cards of the Compleated Dominion.",
"Each turn you draw a card. Then, in any order, you play cards, craft, go out yourself and use your mobs. Cards cost materials such as wood and iron, and so do the [Torch], the [Wall] and the [Iron Sword], which you can craft at any time without a card. You go out once a turn, either to mine a lane for materials or to strike something.",
"Each of your mobs does one thing a turn, starting the turn after it comes. It strikes down its lane, mines there if it is a worker, or steps to the next lane. A mob that has not struck or mined guards its lane on your opponent's turn: they must strike it first, and only what is left of the strike goes on into your base, then to you. So the hard part is to choose which mobs strike and which stay on guard.",
"Each side has two turns by day, then two by night. Folk come into lit lanes, monsters into dark ones, and the cave is dark even by day. At night monsters can also come onto any dark, empty square of the enemy base, and strike from there past all walls and guards. A torch lights its lane, or its square of your base and the squares beside it.",
"The first two turns usually go into workers and mining. Your third and fourth turn are the first night. Most matches end between the fifth and the ninth turn."]
w=d['ways']
w[0]['text']="With Raider, Compleated Dominion or Box of Horrors, put monsters onto dark squares beside the Bed on your third turn. From your next turn on they can strike it. It has only 6 health, and without it their next fall is the end."
w[2]['text']="As the Box of Horrors, put [Sleep-Stealer] into their base at night. While she is there their Bed does not wake them, so one fall is enough. If the base is lit, or it is day, play [Fog Roll] first: it makes everything dark until your next turn."
w[3]['text']="As the Miner, mine the cave yourself: from the third trip on it gives a diamond each time, or at once after you play [Find Diamonds] on it. Get [Diamond Sword] and [Diamond Armor], whichever you can pay for first. With both you strike for 6 every turn, and every hit on you deals 3 less."
w[4]['text']="As the Builder, play workers first, then an [Iron Golem]. While he is awake he guards all three lanes, so your other mobs can strike. [Village Reinforcements] and then [Wolf Pack] in the same lit lane give you a strike for 4 at once."
m={x['wrong']:x for x in d['mistakes']}; M=list(d['mistakes'])
M[0]['wrong']="Leaving wood and stone unspent while your base is dark and night is near."
M[0]['instead']="Before you end your second turn, put a [Torch] on the middle forest and middle cave squares and a [Wall] on the front hills square, for 2 wood and 2 stone. Then no empty square is dark. Pay for your workers and mobs first, and skip this against the Builder, who has no monsters."
M[3]['instead']="It stands on the back square behind the hills. Put a [Wall] before it, or keep a guard in the hills."
M[4]['instead']="It can strike you every turn, by day too. Strike it yourself, or with a mob in the lane before that square. No guard can stop you from striking it."
M[6]['wrong']="Letting night fall on your folk workers without a torch."
M[7]['instead']="Each lane can be mined once a turn, so your worker finds nothing left. Go to another lane."
M[8]={'wrong':"Going to the cave when your hand needs wood or stone.",'instead':"The cave gives neither. Mine what the next card you want to play costs."}
M[9]['instead']="Strikes down the lane meet those first. Put a [Chest], a [Beacon] or a [Mycosynth Garden] on the back square behind the forest or the cave."
d['mistakes']=[M[1],M[2],M[3],M[0],*M[4:]]
A={x['deck']:x for x in d['against']}
A['Builder']['text']="Their buildings help them every turn, so strike early, before many of them stand. [Iron Golem] cannot guard against [Phyrexian Crusader], or against mobs that fly, such as [Wither], [Whispering Wraith] or [Ender Dragon]."
A['Miner']['text']="Hurry: once they wear [Diamond Armor], a mob with 3 attack or less cannot hurt them. They often stand in the cave, where your mobs can strike them past their walls if no guard is awake. Their [Warden] deals 2 to every other mob in the lanes as it comes, so do not count on many small mobs."
A['Raider']['text']="[Creeper] and [Ravager] break walls and [Spider] climbs over them, so keep guards awake. [Creeper Ambush] puts a [Hidden Creeper] into your base, which can strike for 6 on their next turn. Strike it first with your cheapest mob in the lane before it, because it deals 6 back."
A['Compleated Dominion']['text']="At 8 oil you lose even with a Bed. Destroy [Compleated Steve] and [Phyrexian Crusader] as soon as you can: each has 3 health, so one strike of yours with an [Iron Sword] is enough. Break [Mycosynth Garden] early: it gives you 1 oil for every mob destroyed, even theirs."
A['Box of Horrors']['text']="Fight in lit lanes: in the dark nothing can guard against [Shadow Crawler], and [Drag to the Dark] destroys any mob that stands there. If your mobs are monsters, put the torch down once they have come. Keep 1 wood for a new torch, because [Lost Soul] puts out the one in its lane. While [Sleep-Stealer] is in your base your Bed does not wake you, so destroy her first."
# the file's own layout
j=lambda x:json.dumps(x,ensure_ascii=False)
def objs(l): return ",\n".join("    { "+", ".join(f"{j(k)}: {j(v)}" for k,v in o.items())+" }" for o in l)
s="{\n  \"play\": [\n"+",\n".join("    "+j(t) for t in d['play'])+"\n  ],\n"+",\n".join(f'  "{k}": [\n{objs(d[k])}\n  ]' for k in('ways','mistakes','against'))+"\n}\n"
json.loads(s); open(p,'w').write(s)
import re
t=[*d['play'],*(v for k in('ways','mistakes','against') for o in d[k] for v in o.values())]
print(sum(len(x.split()) for x in t))
