import json
p='~/wt/hints/src/wiki/hints/yugioh.json'
s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
r("Then you may summon one monster from your hand, which stands in attack, or set it face-down in defence.","Then you may summon one monster from your hand in attack, or set it face-down in defence.")
r("On the first turn of the match nobody can attack.","Nobody attacks on the first turn.")
r("A monster in defence uses its DEF: if your ATK is higher it is destroyed, usually without loss of life, and if it is lower you lose the difference.","A monster in defence uses its DEF, and its owner usually loses no life. If your ATK is below that DEF, you lose the difference.")
r("If you have no monster, the whole ATK comes off your 8000 life. At 0 you have lost.","If you have no monster, the whole ATK comes off your 8000 life, and at 0 you have lost.")
r("The hard part is the face-down cards: when you attack or summon, the other side may answer with one. A card that does not answer is marked with what it let pass. Once on your turn you may guess what such a card waits for: an attack, a summon or neither.","The hard part is the face-down cards: when you attack or summon, the other side may answer with one. One that stays down is marked with what it let pass. Once on your turn you may guess what it waits for: an attack, a summon or neither.")
r("Remove the last defender with [Smashing Ground], or with [Nobleman of Crossout] if it is face-down, and attack.","Remove the last face-up defender with [Smashing Ground], and attack.")
r(", unless you know what you wait for, such as a second attacker for [Mirror Force].",", unless you can name what you wait for.")
r("then bring it back with [Monster Reborn]. You have 3000 ATK without giving up two monsters.","then bring it back with [Monster Reborn], without giving up two monsters.")
r("so play it at the end of their turn before.","so play it a turn earlier, as their turn ends.")
r("A long match favours you if you play Burn or Goat Control.","A long match favours Burn and Goat Control.")
r("Two are usually enough. Every","Two are enough. Every") if 0 else None
open(p,'w').write(s)
h=json.loads(s); print(len(" ".join(h['play']+[x for k in('ways','mistakes','against') for e in h[k] for x in e.values()]).split()))
