"""shared.py: more ways to ask what every game answers alike, into questions.json"""
import re; from lib import *; import many
BASE={'undo':'can i undo','leave':'can i give up','easier':'can i make the computer','next':'how do i know what they','decks':'can i build my own','computer':'can they see my cards|does the computer cheat','differ':'what is the difference between the decks','time':'is there a time limit','mind':'how does the computer decide','start':'who goes first'}
MORE={'pace':"the computer moves too fast | make it slower | too fast to follow | change the speed | skip the animations | wait less for the computer | everything is so slow",
'slow':"why is nothing happening | the computer does nothing | it hangs | is the game frozen | how long does the computer think | loading forever",
'missed':"why didnt the ai kill me | why did he not attack | the computer let me live | why is the computer so dumb | why did it pass | it could have won last turn",
'happened':"what did the computer do | what hit me | why did i lose life just now | what happened in their turn | i was not looking what happened | where is the log | show the last turn | what card did they play | replay",
'read':"what is this thing | what does this sign mean | what is this card | the text is too small | how do i zoom in | how do i make the card bigger | where is the explanation | i dont understand this card | what does this symbol stand for | where do i read what a card does",
'hard':"is hard much harder | what is regular | does hard cheat | what does the hard computer do differently | regular or hard",
'win':"how do i win this | what do i have to do to win | when is it over | what is the point of the game | what am i supposed to do"}
p=W/'src/wiki/questions.json'; d=json.loads(p.read_text()); raw=p.read_text()
rows={b:w for b,*w in many.rows}
for id,heads in BASE.items():
    for h in heads.split('|'):
        b=next(x for x in rows if x.startswith(h))
        MORE[id]=' | '.join(filter(None,[MORE.get(id,''),*(w for w in rows[b] if '{' not in w)]))
DROP={'computer':{'does the ai get extra cards'},'start':{'can i choose to go first','did the computer start','is it random who starts'}}
MORE['hard']+=' | does the ai get extra cards | does the computer have better cards'; MORE['easier']+=' | which level should i play'
for id,w in MORE.items():
    w=' | '.join(x for x in w.split(' | ') if x not in DROP.get(id,()))
    al=d['asks'][id]['also']; have={x.lower() for x in al}
    al+= [x for x in dict.fromkeys(w.split(' | ')) if x and x not in have]
for id,a in d['asks'].items():
    raw,n=re.subn(rf'^    "{id}": \{{.*?\}}(,?)$',lambda m: f'    "{id}": '+json.dumps(a,ensure_ascii=False)+m[1],raw,count=1,flags=re.M); assert n==1,id
assert json.loads(raw)==d; p.write_text(raw)
