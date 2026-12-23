import sys, os; sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.getcwd()+'/tests/table')
import time
from test_hearthstone import *
from src.table import thinking
from src.ai.hearthstone import bot as B
from src.ai.hearthstone.judge import judge, GUIDE
def position():
    game, me, foe = table("Warlock", "Paladin")
    s, f = game.core.sides
    s.life, s.mana, f.life, game.core.turn = 11, 7, 30, 5
    hold(game, me, "ash_fiend", "ash_fiend", "demon_gate", "all_burns", "all_burns", "pit_lord", "heart_drinker")
    lay(game, me, "coal_thrower", "lantern_goblin", "hearth_keeper", "pit_lord", "fire_imp", "fire_imp")
    for k in ("hearth_keeper", "imp", "imp"): stand(game, me, k)
    lay(game, foe, "banner_bearer", "muster", "banner_bearer")
    for k in ("retainer",)*3 + ("drill_captain",): stand(game, foe, k)
    for m in f.board:
        if m.key == "retainer": m.atk, m.hp = 4, 2
    hold(game, foe, "silver_lancer", "fox_guard", "field_marshal", "castle_lord", "hearth_keeper")
    return game, me, foe
if __name__ == '__main__':
    from src.cards.hearth import decks
    game, me, foe = position(); g = game.core; G = GAME
    print([m.key+f' {m.atk}/{m.hp}' for m in g.sides[foe].board], g.sides[me].burns if hasattr(g.sides[me],'burns') else '')
    for label, J in (('guide', judge(GUIDE)), ('judge', judge())):
        t = time.time(); L = B.plans(g.clone(), me, J, 14, 1600, None); print(label, len(L), round(time.time()-t, 2), 's')
        seen = 0
        for n, p in enumerate(L):
            keys = [next((c.key for c in g.sides[me].hand if c.id == m.src), m.kind) for m in p.moves if m.kind == 'play']
            if 'all_burns' in keys:
                print('   ', n, round(p.score, 2), keys, [m.kind for m in p.moves]); seen += 1
                if seen > 3: break
        print('   best', round(L[0].score, 2), [(m.kind) for m in L[0].moves])
    for w in thinking.best(G, game, 'p1', 'Warlock', 8, 1): print(f'{w.mean:.2f} {w.tries} {w.struck}/{w.looked}', '; '.join(G.line(w.line))[:200])
