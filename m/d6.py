import sys,random,collections; sys.path.insert(0,'.')
from src.table.game import Setup
from src.table.match import Match
from src.table.games.mtg import MagicTable
from src.table.games import _mtg_board as view
seen=collections.defaultdict(list); old=view.happening
def h(game,seat,kind,source,facts):
    if kind=='resolve' and seat==m0[0]:
        for e in game.state.event_log[facts['since']:]:
            seen[e.type.name].append({k:(v.name if hasattr(v,'name') else v) for k,v in e.payload.items()})
    return old(game,seat,kind,source,facts)
view.happening=h; m0=[None]
D=[("jeskai_control_netdeck","golgari_midrange_netdeck"),("dimir_excruciator_netdeck","azorius_control_netdeck"),("mono_red_netdeck","simic_ouroboroid_netdeck")]
from src.table.games.mtg import DECKS
D=list(DECKS); D=[(D[i],D[(i+3)%8]) for i in range(8)]
for k,decks in enumerate(D):
  m=Match("x", Setup("mtg", decks, 0, "regular", k), MagicTable()); m0[0]=m.board()['you']['id']; rng=random.Random(k); n=0
  while m.ended is None and n<250:
    if m.bot_to_move: m.foe_step(); n+=1; continue
    legal=[a for a in m.legal() if not a.disabled_reason and a.kind not in ('hold','stop','mana','unguard','home')]
    if not legal: break
    m.act(rng.choice(legal).id); n+=1
for k,v in sorted(seen.items(), key=lambda kv:-len(kv[1])): print(len(v),k,str(v[0])[:260])
