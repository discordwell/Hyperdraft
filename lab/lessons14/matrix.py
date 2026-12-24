"""matrix.py <game> <n> [your deck] : a first match from the door with your deck against each other deck, Regular on both sides."""
import sys; sys.path.insert(0,'~/wt/mend2-kindling')
from tests.table.lesson_play import from_the_door
from src.table.game import table_game
game,n=sys.argv[1],int(sys.argv[2]); R=table_game(game); you=sys.argv[3] if len(sys.argv)>3 else R.first_match()[0]
mine=R.seat_for(you)
for d in R.decks():
    if d.id==you or (mine is not None and R.seat_for(d.id)==mine): continue
    r=[from_the_door(game,i,(you,d.id)) for i in range(n)]
    print(f"{game}: {you} against {d.id} ({d.name}): {sum(a for a,*_ in r)} of {n}, middle turn {sorted(t for _,t,_ in r)[n//2]}",flush=True)
