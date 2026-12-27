import sys,random,collections; sys.path[:0]=['~/wt/mend2-draft']
from src.ai.mtg import port as P, registry
n=collections.Counter()
for seed in range(1,13):
    dice=random.Random(seed); D=sorted(registry._decks()); a,b=dice.choice(D),dice.choice(D)
    m=registry.build_match(seed,a,b,registry.BOTS['quick' if 'quick' in registry.BOTS else 'regular'](seed,a),registry.BOTS['quick' if 'quick' in registry.BOTS else 'regular'](seed+1,b)); g=m.game; P.PORT.start(g)
    while (d:=P.PORT.decision(g)) is not None and g.state.turn_number<26:
        c=g.state.pending_choice
        if c is not None and any(isinstance(o,bool) for o in c.options): n[(c.prompt[:90], str(c.callback_data.get('says')))]+=1
        P.PORT.apply(g,m.bots[d.seat].decide(g,d,P.PORT))
for k,v in n.most_common(): print(v,k)
