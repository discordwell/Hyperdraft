"""What the third writer's questions showed to be missing in the ways of asking; run after more.py."""
import json,re
from patch import Manual, W
def also(g,pairs):
    m=Manual(g)
    for q,*w in pairs: m.also(q,*w)
    m.write()
def hints(g,pairs):
    p=W/f'src/wiki/hints/{g}.json'; h=json.loads(p.read_text())
    for q,*w in pairs:
        a=next(x for x in h['asks'] if x['ask']==q); a['also']=[*a.get('also',[]),*w]
    p.write_text(json.dumps(h,ensure_ascii=False,indent=1)+'\n')
def looks(g,signs={},called={}):
    p=W/f'src/wiki/looks/{g}.json'; s=p.read_text()
    for k,more in signs.items():
        r=re.search(r'^  '+re.escape(json.dumps(k))+r': (\[.*\])(,?)$',s,re.M); l=json.loads(r[1]); l+=[x for x in more if x not in l]
        s=s[:r.start(1)]+json.dumps(l,ensure_ascii=False)+s[r.end(1):]
    if called:
        d=json.loads(s); c=d['called']
        for k,more in called.items(): c.setdefault(k,[]); c[k]+=[x for x in more if x not in c[k]]
        i=s.index(' "called": {'); j=s.index('\n }',i) if '\n }' in s[i:] else s.index('}',i)
        s=s[:i]+' "called": {\n'+',\n'.join(f'  {json.dumps(k,ensure_ascii=False)}: {json.dumps(v,ensure_ascii=False)}' for k,v in c.items())+s[j:]
    json.loads(s); p.write_text(s)
also('hearthstone',[("When does a card get cheaper?","how did he get out such an expensive card"),("How do I take a card back?","can i get a burned card back","get it back out of the fire")])
also('kindling',[("What if the one in front falls?","who comes to the front","it asks who comes to the front what do i do"),("How do I win?","what are the candles for","do i lose when all my candles are out")])
hints('kindling',[("Who should stand in front?","who do i put in front at the start")])
also('minecraft',[("Why can't my mob attack?","i just put him there and he does nothing","my skeleton wont shoot"),("How do I win?","do i win when his heart is at 0")])
hints('minecraft',[("What should I mine first?","wood or stone first")])
also('scp',[("Why can't I break this door?","my agent cant open the door with the bricks")])
hints('scp',[("Which cell should I break into?","the office or a cell","which room should i go to")])
hints('cats',[("Which cat should I play?","should i play my worst cat if i cannot win")])
also('cats',[("Why did my cat lose?","i had the bigger number and they still won","mine was higher and they won the trick"),("Where is a cat that has run off?","threw my cat out on the grass")])
also('yugioh',[("How do I use a trap?","keep my traps in hand or lay them down")])
also('pokemon',[("Why can’t I attack?","my attack is grey"),("Why can’t I give a second Energy card?","wont let me put another energy on"),("Why did it do double damage?","the attack says 40 but it did 80")])
hints('pokemon',[("Who should get the Energy?","all the energy on one or spread it")])
also('finance',[("Why can’t my Trader attack?","i just bought it and it wont attack")])
hints('finance',[("When should I borrow?","is borrowing worth it","is debt a trap")])
also('clankers',[("Why can’t I play this card?","it costs 0 and i cant play it"),("Why can’t my robot block?","i attacked and then nobody stopped them","they walked past my robots")])
also('depths',[("Why was my boat hit when I fired?","i fired first and my own sub got damaged"),("How do I dive?","how do i go deeper")])
also('draft',[("How do I build my deck?","swap a card in my deck for one at the side","put in a card from the side"),("What is a draft?","never done a draft")])
s=(W/'src/wiki/magic_asks.py').read_text()
for q,w in (("Why can’t I play this card?",'"why is my card still dark", "i have lands but it wont play", '),("How many lands can I play?",'"cant put down another mountain", "it wont let me play a second land", ')):
    i=s.index(f'("{q}"'); j=s.index('",\n',i)+3; k=re.match(r'\s*',s[j:]).end(); s=s[:j+k]+w+s[j+k:]
(W/'src/wiki/magic_asks.py').write_text(s)

looks('hearthstone',{"{deals:-3}":["the red -16 on my hero","a red number with a minus on my portrait"],"{shines}":["the yellow square with a sun on a card"]})
looks('kindling',{"{cup ember}":["the coloured glasses at the feet of a creature"]})
looks('minecraft',{"{moon}":["the number next to the moon under the sun","the countdown at the top"]},{"t:bed":["what is the bed for","the bed with a heart"]})
looks('cats',{"{swift}":["the green square with +2 and an arrow"]})
looks('yugioh',{"{plain:grave}":["the gravestone with a number beside the deck"],"{blue:shield ?}":["the card lying sideways with a shield and a question mark"]})
looks('mtg',{"{speed:2}":["the orange arrows over my flag"]})

also('kindling',[("How many creatures can I have?","it wont let me put down another one","no room for another creature"),("Why did I lose more than one candle?","two candles went out why two")])
also('finance',[("Can they attack me directly?","they hit me though i had traders standing there")])
also('clankers',[("Why is my robot grey?","robot is grey and does nothing")])
also('draft',[("How do I add lands to my deck?","more forests and less islands"),("Why are some of my cards not in the deck?","it left out half of my cards"),("Where did the other cards go?","the card i wanted is gone now")])
import ast
def tail(g,q,text):
    m=Manual(g); m.answer(q,ast.literal_eval(m.q[q].elts[1])+' '+text); m.write()
tail('hearthstone',"Why can't I play this card?","The cards you can play now are bright, the others dull.")
tail('minecraft',"Why can't I play this card?","The cards you can play now have a gold edge.")
tail('scp',"Why can't I play this card?","The cards you can play now are white, the others grey.")
tail('yugioh',"Why can’t I play this card?","The cards you can play now have a gold edge.")
tail('pokemon',"Why can’t I play this card?","The cards you can play now have a gold edge.")
tail('finance',"Why can’t I play this card?","The coin is bright under every card you can pay for.")
tail('clankers',"Why can’t I play this card?","The small clock is white on every card you can pay for.")
tail('depths',"Why can’t I play this card?","The cards you can play now are bright, the others dark.")
s=(W/'src/wiki/magic_asks.py').read_text(); r=re.search(r'(\("Why can’t I play this card\?", (?:"[^"]*"\s*)+)",',s) or re.search(r'(\("Why can’t I play this card\?", "[^,]*?)",\n',s,re.S)
i=s.index('("Why can’t I play this card?"'); j=s.index('",\n',i); s=s[:j]+' The cards you can play now have a bright edge.'+s[j:]
(W/'src/wiki/magic_asks.py').write_text(s)
looks('scp',{},{"t:lie":["what does lie mean here","a trap","a fake"]})
