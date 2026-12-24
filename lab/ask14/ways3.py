import json,re
import ways2_lib as L
from patch import Manual, W
def also(g,pairs=(),subs=()):
    m=Manual(g)
    for a,b in subs: m.sub(a,b)
    m.write(); m=Manual(g)
    for q,*w in pairs: m.also(q,*w)
    m.write()
also('hearthstone',[("Why do they have more mana than I?","how can he have 6 mana when i have 3","he has twice as much mana"),("When does a card get cheaper?","how did he get out a dragon that costs so much"),
 ("How do I take a card back?","can i get a card back again and how"),("What happened when I burned that card?","i threw a card in the fire and a soldier came"),("What is the small number on a stone?","little number on the card i burned")],[(', "i had more mana last turn"','')])
also('kindling',[("How does a creature grow?","turned into a knight with a spear","my chick turned into something"),("Why did I lose more than one candle?","my creature died and 2 candles went out"),("How do I win?","do i lose when they are all out")])
also('mtg',[]); a=L.Asks(); a.also("How do I block?","how do i pick who blocks who"); a.also("Why can’t I block?","attacked with all of them and then i had nobody to defend"); a.also("Why can’t I play this card?","why wont my creature play i have 3 lands"); a.write()
L.looks('minecraft',{},{"t:bed":["the bed has a heart with 6"]})
L.looks('cats',{},{"t:sneaky":["why is there a cat under a blanket"]})
also('cats',[("How do I get more cats?","when do i get new cats")],[("a cat left the couch by itself","a cat walked off the couch")])
also('scp',[("How do I get money?","how do i get more mony"),("Why did I lose cards?","i broke in and it was a lie and my cards are gone")])
L.hints('scp',[("Which cell should I break into?","should i run the office or a room with a number")])
also('finance',[("What is Capital?","what happens when my 40 runs out","do i lose when the yellow flag is at 0"),("Why can’t I play this card?","the trader in my hand is grey and i cant buy it")])
also('depths',[("How do I dive?","make my submarine go deeper"),("What is my life?","do i have to sink all of them or only the big one")],
 [("the red number on a doctrine","the number on a doctrine"),("my sub has 2 attack but only did 1","my sub did less than its attack")])
p=W/'src/wiki/questions.json'; s=p.read_text(); o='"do I have to beat all of them or only the big one"'; assert s.count(o)==1
p.write_text(s.replace(o,o+', "do I have to sink them all", "do I have to kill all of them to win"'))
A=W/'tests/wiki/asked'
def label(g,old,new,only):
    f=A/f'{g}.json'; d=json.loads(f.read_text()); d.setdefault(new,[]); d[new]+=[q for q in d[old] if re.search(only,q) and q not in d[new]]
    f.write_text('{\n'+',\n'.join(f" {json.dumps(k,ensure_ascii=False)}: {json.dumps(v,ensure_ascii=False)}" for k,v in sorted(d.items()))+'\n}\n')
label('minecraft','Dark','What do the two yellow eyes mean?','eyes'); label('mtg','Max speed','What do the four arrows by a player mean?','arrows')
