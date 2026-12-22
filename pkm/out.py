import sys,time; sys.path.insert(0,__import__('os').environ.get('PKM_SRC','~/wt/pokemon'))
import contextlib,io
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.pokemon import registry as R
    from src.table.games.pokemon import GAME
from src.cards.pokemon.printed.decks import DECKS
names=list(DECKS); t=time.process_time(); T=0;w=0
for s in range(20):
    m=R.build_match(s,names[s%6],names[(s+1+s//6)%6],None,None) if 0 else R.build_match(s,names[s%6],names[(s+1+s//6)%6],R.BOTS['regular'](1,'x'),R.BOTS['regular'](2,'x'))
    w+=GAME.play_out(m.game,'p1' if 0 else m.game and __import__('src.ai.pokemon.port',fromlist=['SEATS']).SEATS[0],s)
print((time.process_time()-t)/20, w)
