"""same_try.py [games]: held-out measure with the shared list of everyday words, against without"""
import sys; from lib import *; import loo
COMMON={}
def add(to,words):
    for w in words.split(): COMMON[w]=to
add('kill','destroy defeat die dies died dead death slay murder dying')
add('end','finish over quit')
add('stop','surrender concede resign exit leave')
add('good','useful worth worthwhile strongest strong recommended smart wise')
add('big','large huge giant powerful fat')
add('small','little tiny weak')
add('easy','easier easiest simple beginner beginners beginning')
add('hard','harder hardest difficult difficulty')
add('fast','quick quickly faster quicker speed slow slower')
add('choose','pick select decide choice')
add('gone','vanish vanished disappear disappeared missing lost')
add('gray','grey greyed grayed')
add('sign','symbol icon picture badge mark image')
add('computer','ai bot cpu pc machine')
add('swap','mulligan exchange redraw trade')
add('cost','price expensive cheap cheaper costs')
add('most','max maximum limit')
add('keep','save hold hoard')
add('attack','hit fight punch swing')
add('damage','hurt dmg wound')
add('heal','cure restore recover regenerate')
add('deck','library pile')
add('table','board field battlefield')
add('turn','round')
add('play','cast summon use activate')
add('put','place lay')
add('beat','counter')
add('two','double twice both')
add('win','victory')
add('lose','defeated')
add('card','cards')
add('see','look know peek')
add('cheat','cheating cheats fair')
add('time','timer clock')
add('back','undo')
FORMS=lambda d:{**{k+'s':v for k,v in d.items() if not k.endswith('s')},**d}
if __name__=='__main__':
    for g in sys.argv[1:] or G:
        own=wiki('now',g).get('same',{})
        base=loo.run(g); m={k:v for k,v in COMMON.items() if k not in own and k!=v}
        # what a game calls otherwise goes on to its own word
        m={k:own.get(v,v) for k,v in m.items()}
        print(g,base,'own forms',loo.run(g,FORMS(own)),'common',loo.run(g,FORMS({**m,**own})),flush=True)
