import sys; sys.path[:0]=['~/wt/server-look','~/wt/server-look/tests/table','~/wt/server-look/tests']
import importlib.util
s=importlib.util.spec_from_file_location('th','~/wt/server-look/tests/table/test_hearthstone.py'); th=importlib.util.module_from_spec(s); s.loader.exec_module(th)

def run(sec,seed):
    game,me,foe=th.table("Warrior","Hunter")
    for key in ("red_mask","anvil_brute","forge_maiden"): th.stand(game,me,key)
    th.stand(game,foe,"pack_leader")
    d=game.core.sides[foe].deck; kept=[c for c in d if c.key not in ("snare","powder_keg")]
    first=next(c for c in d if c.key=="snare"); second=next(c for c in d if c.key=="powder_keg")
    game.core.sides[foe].deck=kept+[second._replace(key="powder_keg")]; game.core.sides[foe].hearth.append(th.Stone(first._replace(key="snare"),True))
    return [[a.label for a in l] for l in th.GAME.lines(game,"p1","Warrior",sec,seed)]
for seed in range(12): print(seed, "no time:", [len(l) for l in run(0.0,seed)], run(0.0,seed)[0][0][:44], "| with time:", [len(l) for l in run(5.0,seed)], run(5.0,seed)[0][0][:40])
