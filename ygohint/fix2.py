import json
p='~/wt/hints/src/wiki/hints/yugioh.json'
h=json.load(open(p))
h['play']=[
"On your turn you draw a card. Then you may summon one monster from your hand, which stands in attack, or set it face-down in defence. Up to level 4 it is free, level 5 and 6 cost one of your own monsters, higher levels two.",
"You also play spells, which work at once, and lay traps face-down, which work from the next turn on. Then each monster that stands in attack may attack once, and you end your turn. On the first turn of the match nobody can attack.",
"Two monsters in attack compare ATK: the weaker one is destroyed and its owner loses the difference as life. A monster in defence uses its DEF: if your ATK is higher it is destroyed, usually without loss of life, and if it is lower you lose the difference. If you have no monster, the whole ATK comes off your 8000 life. At 0 you have lost.",
"The hard part is the face-down cards: when you attack or summon, the other side may answer with one. A card that does not answer is marked with what it let pass. Once on your turn you may guess what such a card waits for: an attack, a summon or neither. If you are right it is destroyed, otherwise you lose 1500 life.",
h['play'][4]]
w=h['ways']
w[0]['text']="This suits Warriors best. Attack early with cheap monsters and keep [Heavy Storm] in your hand. When your attackers could finish them, play it against their face-down cards. Remove the last defender with [Smashing Ground], or with [Nobleman of Crossout] if it is face-down, and attack."
w[1]['text']="With Monarchs, give up a small monster for a monarch with 2400 ATK. Each costs them a card as it arrives: [Mobius the Frost Monarch] destroys up to two spells and traps. [Treeborn Frog] returns from your graveyard each turn while you control no spell or trap, and can pay for the next."
w[2]['text']="With Goat Control, play a face-down [Scapegoat] at the end of their turn. On yours, give up a sheep to [Metamorphosis], and [Thousand-Eyes Restrict] comes. It swallows their best monster and takes over its ATK, and no other monster on either side can attack."
w[3]['text']="With Burn, first hold their monsters back with [Gravity Bind] or [Swords of Revealing Light]. Then turn [Stealth Bird] face-up each turn for 1000 damage and let it turn itself face-down again. When the damage your cards can still do adds up to their life, use them all."
m=h['mistakes']
m[0]={"wrong":"Putting every monster into attack against face-down cards.","instead":"Every deck has a [Mirror Force]: when you attack, it destroys all your monsters in attack. With three on the field, keep the next in your hand."}
m[2]["instead"]="Two are usually enough. Every deck but Burn has a [Heavy Storm], which destroys them all."
m[5]["instead"]="Whatever it lets pass helps them guess it. Use it at the first good chance, unless you know what you wait for, such as a second attacker for [Mirror Force]."
m[6]["instead"]="If a card has only let a summon pass, try \"an attack\". If it let a strong attack and a summon pass, try \"neither\"."
m[7]={"wrong":"Spending a card only to save a little life early on.","instead":"Above 4500 life, take the hit and keep the card, unless it also destroys a monster. Below 3000, protect your life first."}
m[8]["instead"]="That attack still hits. The sheep only block the next ones, so play it at the end of their turn before."
m[9]["instead"]="Every deck has a [Ring of Destruction]. It destroys any face-up monster and takes its ATK from both players. Use a smaller monster, unless the big one can win this turn."
a={x['deck']:x for x in h['against']}
a['Warriors']['text']="They attack early, so set a monster with high DEF. Attack [Marauding Captain] first, because their other Warriors cannot be attacked while it stands. A long match favours you if you play Burn or Goat Control."
a['Goat Control']['text']="[Thousand-Eyes Restrict] swallows your best monster, and the others cannot attack. Destroy it with [Ring of Destruction], or turn it face-down with [Book of Moon] and then attack it. Win early, unless you play Burn."
open(p,'w').write(json.dumps(h,ensure_ascii=False,indent=2)+"\n")
