"""Does the printed Charizard / Blastoise close the Fire-Water gap? python probe1.py <variant> <n> <seed>  (old engine, old bot, both sides)"""
import sys, random, asyncio, collections, dataclasses
sys.dont_write_bytecode = True
sys.path.insert(0, '~/wt/pokemon')
from src.engine.game import Game
from src.ai.pokemon_adapter import PokemonAIAdapter
from src.cards.pokemon import sv_starter as S
from src.engine import pokemon_turn as T, pokemon_combat as C
from src.engine.types import ZoneType
variant, n, seed = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
fire, water = S.make_fire_deck, S.make_water_deck
if 'noweak' in variant:
    orig = C.PokemonCombatManager.calculate_damage
    for c in S.SV_STARTER_CARDS.values(): c.weakness_type = None
if 'real' in variant:
    Z = S.CHARIZARD_EX; Z.pokemon_type = 'D'; Z.weakness_type = 'G'
    Z.attacks[1]['cost'] = [{'type': 'R', 'count': 2}]
    B = S.BLASTOISE_EX
    calc = C.PokemonCombatManager.calculate_damage
    def shell(self, a, d, base, attack=None):
        x = calc(self, a, d, base, attack); o = self.state.objects.get(d)
        return max(0, x - 30) if o and o.name == 'Blastoise ex' and x > 0 else x
    C.PokemonCombatManager.calculate_damage = shell
    put = T.PokemonTurnManager._emit
    def reign(self, events):
        for e in events:
            if e.type.name == 'PKM_EVOLVE' and e.payload.get('to_name') == 'Charizard ex': light(self.state, e.payload)
        return put(self, events)
    def light(st, p):
        lib = st.zones[f"library_{p['player']}"]; z = st.objects[p['pokemon_id']]
        for oid in [o for o in lib.objects if st.objects[o].name == 'Fire Energy'][:3]:
            lib.objects.remove(oid); st.objects[oid].zone = ZoneType.BATTLEFIELD; z.state.attached_energy.append(oid)
    T.PokemonTurnManager._emit = reign
    rc = S._rare_candy_resolve
    def rcr(pid, pair, st):
        ev = rc(pid, pair, st)
        for e in ev:
            if e.payload.get('to_name') == 'Charizard ex': light(st, e.payload)
        return ev
    S._rare_candy_resolve = rcr
if 'tuned' in variant:
    def tune(basic, s1, s2, extra, en, typ):
        d = [basic]*4+[s1]*2+[s2]*3+extra+[S.NEST_BALL]*4+[S.ULTRA_BALL]*4+[S.RARE_CANDY]*4+[S.SWITCH]*2+[S.SUPER_ROD]*1+[S.PROFESSOR_RESEARCH]*4+[S.IONO]*3+[S.BOSS_ORDERS]*3
        return lambda: d+[en]*(60-len(d))
    fire = tune(S.CHARMANDER, S.CHARMELEON, S.CHARIZARD_EX, [S.GROWLITHE]*3+[S.ARCANINE]*2, S.FIRE_ENERGY, 'R')
    water = tune(S.SQUIRTLE, S.WARTORTLE, S.BLASTOISE_EX, [S.LAPRAS]*3, S.WATER_ENERGY, 'W')
async def one(a, b):
    g = Game(mode='pokemon'); p, q = g.add_player('a'), g.add_player('b')
    g.setup_pokemon_player(p, a()); g.setup_pokemon_player(q, b())
    ai = PokemonAIAdapter(difficulty='hard'); tm = g.turn_manager
    tm.set_ai_handler(ai); tm.set_ai_player(p.id); tm.set_ai_player(q.id); tm.turn_order = [p.id, q.id]
    await tm.setup_game(); k = 0
    while not g.is_game_over() and k < 150: await tm.run_turn(); k += 1
    return (0 if q.has_lost else 1 if p.has_lost else None), k
w = collections.Counter(); turns = []
for i in range(n):
    random.seed(seed*1000+i)
    swap = i % 2
    r, k = asyncio.run(one(*((water, fire) if swap else (fire, water)))); turns.append(k)
    w['none' if r is None else 'fire' if (r == 0) != bool(swap) else 'water'] += 1
turns.sort(); print(variant, dict(w), 'median turns', turns[n//2])
