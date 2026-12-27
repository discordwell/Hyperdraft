"""same.py game [wide]: the same plain questions of every game, and what stands on top"""
import sys; from lib import *
V={'scp':dict(money='money',unit='crew member',life='cards',hit='break in',kill='steal'),'clankers':dict(money='compute',unit='robot',life='workshop',hit='attack'),
'minecraft':dict(money='wood and stone',unit='mob',life='health',hit='strike'),'finance':dict(money='cash',unit='trader',life='capital',hit='attack'),
'hearthstone':dict(money='mana',unit='minion',life='life',hit='attack'),'pokemon':dict(money='energy',unit='pokemon',life='hit points',hit='attack')}
Q="""who goes first
is it better to go first or second
how many cards do i draw
how many cards can i hold
what happens when my deck is empty
how do i get more {money}
does {money} carry over to the next turn
can i play something in their turn
can i undo a move
how long does a match take
how much {life} do i have
can i get {life} back
can it be a draw
can they see my cards
how many cards are left in my deck
where do used cards go
can i look at the discard pile
how many {unit}s can i have
can a new {unit} {hit} at once
do i have to {hit}
can i {hit} more than once a turn
where does the damage go if nobody blocks
does the defender hit back
does damage heal by itself
what if both die
why cant i play this card
why cant i {hit}
why is the number red
can i take a card back into my hand
can i swap cards at the start
which cards should i keep at the start
which deck is best for a beginner
can i make the computer easier
how do i know what they will do next
what should i do first in my turn
what do i do when i am behind
how do i finish when i am ahead
can i give up
can i build my own deck
does the computer cheat
can i choose the target
what if there is no target
can i end my turn without doing anything
do i have to play all my cards
can i play cards after i {hit}
what is the strongest card
how many copies of a card are in a deck
what do the colors mean
why did my {unit} die
how do i stop a big {unit}
how do i deal with many small ones
when is the right time to {hit}
what is the difference between the decks
can i lose on my own turn
what do i do with too many cards
is there a time limit
why did they get two turns
how does the computer decide""".split('\n')
if __name__=='__main__':
    g=sys.argv[1]; qs=[q.format(**V[g]).replace('ys can','ies can') if 0 else q.format(**V[g]) for q in Q]; e=wiki('now',g); s=said(e)
    print('==',g)
    for i,(q,f) in enumerate(zip(qs,search([(e,qs)])[0]),1):
        a,b=s.get(f[0],(f[0],'')) if f else ('NOTHING','')
        print(f"{i} {q} => {a} -- {b[:120]}")
