import random, time
from src.ai.draft import quick, registry as R
from src.ai.draft.port import new_game
from src.engine import draft_core as D
t = time.process_time(); n = 0
for k, (a, b) in enumerate((R.pairings() * 2)[:150]):
    g = new_game((R.deck_list(a), R.deck_list(b)), k).g
    quick.play_out(g, 0, random.Random(k), 40); n += 1
print("ms a match", round((time.process_time() - t) * 1000 / n, 2))
