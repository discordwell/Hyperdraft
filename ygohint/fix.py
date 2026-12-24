import json,re
p='~/wt/hints/src/wiki/hints/yugioh.json'
h=json.load(open(p))
h['play'][0]="On your turn you draw a card. Then you may bring one monster from your hand. Summoned, it stands in attack. Set, it lies face-down in defence. Up to level 4 it is free, level 5 and 6 cost one of your own monsters, higher levels two."
h['play'][0]="On your turn you draw a card. Then you may summon one monster from your hand, which stands in attack, or set it, which lays it face-down in defence. Up to level 4 it is free, level 5 and 6 cost one of your own monsters, higher levels two."
h['play'][1]="You may also play spells, which work at once, and lay traps face-down, which work from the next turn on. Then each monster that stands in attack may attack once, and you end your turn. On the first turn of the match nobody can attack."
h['play'][2]="Two monsters in attack compare ATK: the weaker one is destroyed and its owner loses the difference as life. Against a monster in defence your ATK must beat its DEF: then it is destroyed, usually without loss of life, and if you are too weak you lose the difference. If you have no monster, the whole ATK of an attacker comes off your life. You begin with 8000, and at 0 you have lost."
h['play'][3]="The hard part is their face-down cards, because one of them may answer when you attack or summon. A card that does not answer is marked with what it let pass. Once on your turn you may guess what such a card waits for: an attack, a summon or neither. If you are right it is destroyed, otherwise you lose 1500 life."
w=h['ways']
w[0]['text']="This suits Warriors best. Attack early with cheap monsters and keep [Heavy Storm] in your hand. When your attackers could finish them, play it against their face-down cards. Remove the last defender with [Smashing Ground] if it is face-up or [Nobleman of Crossout] if it is face-down, and attack."
w[1]['text']="With Monarchs, give up a small monster for a monarch with 2400 ATK. Each costs them a card as it arrives: [Caius the Shadow Monarch] banishes any one card, [Mobius the Frost Monarch] destroys up to two spells and traps. [Treeborn Frog] returns from your graveyard each turn while you control no spell or trap, and can pay for the next."
w[2]['text']="With Goat Control, play a face-down [Scapegoat] at the end of their turn. On yours, give up a sheep to [Metamorphosis], and [Thousand-Eyes Restrict] comes. It swallows their best monster and takes over its ATK. No other monster on either side can attack, so it attacks each turn and they cannot."
w[3]['text']="With Burn, first hold their monsters back with [Gravity Bind] or [Swords of Revealing Light]. Set [Stealth Bird], and from your next turn on turn it face-up each turn for 1000 damage, then let it turn itself face-down again. When the damage of the cards you hold adds up to their life, use them all."
m=h['mistakes']
m[0]={"wrong":"Putting every monster you have into attack against face-down cards.","instead":"Every deck has a [Mirror Force]. When one of your monsters attacks, it destroys all that stand in attack. With three on the field, keep the next in your hand."}
m[2]["instead"]="Two are usually enough. Every deck but Burn has a [Heavy Storm], which destroys every spell and trap on the field."
m[5]["instead"]="Whatever it lets pass helps them guess it. Use it at the first good chance, unless you can name what you wait for, such as a second attacker for [Mirror Force]."
m[6]["instead"]="If a card has let only a summon pass, \"an attack\" is the best guess. If it let a strong attack pass, it seldom waits for one. Once it has let a summon pass as well, try \"neither\"."
m[7]={"wrong":"Spending a card only to save a little life early on.","instead":"Above 4500 life, take the hit and keep the card, unless it also destroys a monster of theirs. Below 3000, protect your life first."}
m[8]={"wrong":"Playing [Scapegoat] to stop an attack on you.","instead":"That attack still hits, and the sheep only block the next ones. Play it as their turn before ends, and the sheep are there in time."}
m[9]={"wrong":"Bringing out a monster with more ATK than you have life.","instead":"Every deck has a [Ring of Destruction]. It destroys any face-up monster and takes its ATK from both players. When your life is low, use smaller monsters unless the big one can win this turn."}
a={x['deck']:x for x in h['against']}
a['Warriors']['text']="They attack early, so set a monster with high DEF. Their other Warriors cannot be attacked while [Marauding Captain] stands, so attack it first. A long match favours Goat Control and Burn, so with those hold out."
a['Goat Control']['text']="[Thousand-Eyes Restrict] swallows your best monster, and your others cannot attack while it is face-up. Destroy it with [Ring of Destruction], or turn it face-down with [Book of Moon] and attack it. Win early, unless you play Burn."
a['Burn']['text']=a['Burn']['text'].replace("takes 400 for","takes 400 life for")
open(p,'w').write(json.dumps(h,ensure_ascii=False,indent=2)+"\n")
t=" ".join(h['play']+[x for k in('ways','mistakes','against') for e in h[k] for x in e.values()]); print(len(t.split()))
