import sys; sys.path.insert(0,'.')
import random
from src.table.games import pokemon as P
from src.table.match import Match
from src.table.game import Setup
from src.cards.pokemon.printed.decks import DECKS
GAME=P.GAME
type(GAME).buried=lambda self,g: []
orig=P.Pokemon._ask
def ask(g,a,shown,cards):
    return None if P.Pokemon.only(g) is not None else orig(g,a,shown,cards)
P.Pokemon._ask=staticmethod(ask)
orig_p=Match._pointed
from collections import Counter
seen=Counter()
def pointed(self,who,seat,move,before,board):
    h={move.source,*move.targets}-{None,*board["cards"]}-{c for c in (move.source,*move.targets) if c and c not in self._game.cards}
    if h and who!=seat:
        a,b=self.rules.board(before,seat)["cards"],self.rules.board(self._game,seat)["cards"]
        for c in h:
            seen[(c in a,c in b,c in type(GAME).BUR(before),c in self.rules.board(before,who)["cards"])]+=1
            if c not in a and c not in b: print(move.label, move.kind, before.asked and (before.asked.source,before.asked.kind))
    return orig_p(self,who,seat,move,before,board)
Match._pointed=pointed
P.Pokemon.BUR=staticmethod(lambda g:[c for s in g.seats for c in (*s.deck,*s.prizes)])
D=[*DECKS]
n=0
for seed in range(120):
    decks=(D[seed%len(D)],D[(seed//len(D)+seed+1)%len(D)])
    match,rng=Match("m",Setup("pokemon",decks,0,"regular",seed)),random.Random(seed)
    match.bots,ids={},match.now.game.cards.keys()
    while match.ended is None and len(match.moves)<150:
        moves=[a for a in match.legal(match.mover) if not a.disabled_reason]
        match.act(rng.choice([a for a in moves if a.kind!="end"] or moves).id, match.mover)
    for steps in match.now.seen.values():
        for was,now in zip(steps,steps[1:]):
            bad={now.source,*now.targets}&ids-(was.board["cards"].keys()|now.board["cards"].keys())
            if bad: n+=1; print(seed,decks,now.n,now.by,now.kind,now.label)
print(n)

print(seen)
