"""The positions of frontend/src/table/recorded/pokemon.json: a board as the server sends it, with its moves."""
import json, sys, inspect
sys.path.insert(0, '.')
from tests.cards.pokemon.test_printed_cards import position
from src.table.games.pokemon import GAME
from src.ai.pokemon.port import HAND
from src.ai.core.port import Decision
from src.engine import pokemon_core as C
def page(g):
    d = HAND.decision(g)
    moves = [dict(id=a.id, label=a.label, kind=a.kind, source=a.source, targets=list(a.targets), modes=[], placement=a.placement, x=None, why_not=a.disabled_reason or None, chance=bool(a.chance), attackers=[], blocks=[]) for a in HAND.legal(g, d)]
    return dict(board=GAME.board(g, 'p1'), moves=moves)
deck = ("Lightning Energy", "Pidgey") * 5
fight = position([("Miraidon ex", "LLL"), "Raikou", "Iron Hands ex"], ["Munkidori", "Ralts"], hand=("Lightning Energy",), deck=deck)
wall = position([("Miraidon ex", "LLL"), "Raikou"], ["Mimikyu", "Ralts"], hand=(), deck=deck)
aims = position([("Munkidori", "PD", 30), "Ralts"], ["Mimikyu", "Ralts"], hand=(), deck=deck)
fallen = position([("Miraidon ex", "LLL"), "Raikou", "Iron Hands ex"], ["Munkidori", "Ralts"], deck=deck)
m = fallen.seats[0].active; fallen.leave(0, m); C._promote(fallen, 0)
out = dict(fight=page(fight), wall=page(wall), aims=page(aims), fallen=page(fallen))
for k, v in out.items():
    print(k, v['board']['you']['active'], [(m['id'], m['kind'], m['source'], m['targets'], m['placement'], m['why_not']) for m in v['moves']])
    a = v['board']['cards'].get(v['board']['you']['active'] or '', {})
    print('   ', [(x['name'], x['now'], x.get('nothing')) for x in a.get('attacks', [])])
json.dump(out, open('frontend/src/table/recorded/pokemon.json', 'w'), ensure_ascii=False, separators=(',', ':'))
