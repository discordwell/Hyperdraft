import sys; sys.path[:0]=['~/wt/mtg-balance']
from tests.ai.mtg.test_fork import *
G="golgari_midrange_netdeck"; I="sc32_2026_02_03_4th_izzet_lessons_netdeck"
for seed in range(40,80):
    game=deal(seed,I,G); PORT.start(game)
    if play_until(game,bots_for(game,seed),lambda g,d:d.kind=="main" and g.state.turn_number>=3) is not None: break
print('seed',seed)
copy=fork(game); start=game.state.turn_number; bots=bots_for(game,seed+1000); n=0
while True:
    d=PORT.decision(game); 
    if d is None or game.state.turn_number>=start+2: break
    legal=PORT.legal(game,d); a=bots[d.seat].rng.choice([x for x in legal if x.disabled_reason is None])
    d2=PORT.decision(copy); l2=PORT.legal(copy,d2)
    if a.id not in [x.id for x in l2]:
        print(n,d.kind,d2.kind,a.id,a.label,digest(game)==digest(copy)); print([x.id for x in legal if x.id not in {y.id for y in l2}],[x.id for x in l2 if x.id not in {y.id for y in legal}]); pc=game.state.pending_choice; print(pc and (pc.choice_type,pc.options), copy.state.pending_choice and copy.state.pending_choice.options); break
    PORT.apply(game,a); PORT.apply(copy,next(x for x in l2 if x.id==a.id)); n+=1
