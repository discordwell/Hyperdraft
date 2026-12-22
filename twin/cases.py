"""Each fault by itself, on the smallest table that shows it: `python3 cases.py` runs them all, `python3 cases.py NAME` one, with the engine's own log.
Prints what the rules' words say should stand after, and what the engine has."""
import sys, os, json
if len(sys.argv) > 1: os.environ['TOLD'] = '1'
from twin import Engine, KIND
ANY = dict(any=40)
def table(floor=(), hand=(), deck=(), spent=(), sources=(), kin=(), food=0, turn=2, hunt=0, hp=400, **more):
    """Cards are 'key' or 'key+'; a body is one of those or (key, {fields}). Uids are given in the order hand, floor, deck, spent, sources."""
    cards = []
    def card(k): cards.append(dict(key=k.rstrip('+'), up=k.endswith('+'))); return len(cards)
    x = dict(hunt=hunt, turn=turn, hp=hp, food=food, cards=cards, lays=9, mana=ANY, ledger={})
    x['hand'] = [card(k) for k in hand]; x['floor'] = []
    for f in floor:
        k, d = f if isinstance(f, tuple) else (f, {}); token = k in ('fry', 'pup', 'ghost')
        x['floor'].append(dict(uid=None if token else card(k), key=k.rstrip('+'), up=k.endswith('+'), stood=1, **d))
    x['deck'] = [card(k) for k in deck or ['source-heat', 'nip'] + ['source-glow', 'pup-none'][:1] * 6]
    x['spent'] = [card(k) for k in spent]; x['sources'] = [card(k) for k in sources]
    x['kin'] = [dict(key=k) if isinstance(k, str) else dict(key=k[0], **k[1]) for k in kin]
    x.update(more); return x
class Run:
    def __init__(s, e, x): s.e, s.x = e, x; s.g = e.ask(cmd='new', **x); s.bad()
    def bad(s):
        if 'error' in s.g or 'refused' in s.g: raise SystemExit(f'{s.g}')
    def play(s, k, *on, foe=None, how=''):
        uid = next(u for u in s.x['hand'] + s.x['deck'] + s.x['spent'] if s.named(u) == k and u in s.g['hand']); named = '.'.join(s.ref(o) for o in on)
        s.g = s.e.ask(cmd='do', a='play', uid=uid, target=foe, how=';'.join(q for q in (how, named) if q)); s.bad(); return s
    def end(s, **o): s.g = s.e.ask(cmd='do', a='end', payload=','.join(f"{s.fid(k.replace('_', '-'))}:{v}" for k, v in o.items())); s.bad(); return s
    def named(s, u): c = s.x['cards'][u - 1]; return c['key'] + ('+' if c['up'] else '')
    def fid(s, k): return next(f['id'] for f in s.g['floor'] if f['key'] == k)
    def ref(s, o):
        if o[0] in 'fcs' and o[1:].isdigit(): return o
        if o.startswith('spent:'): return 'c%d' % next(u for u in s.g['spent'] if s.named(u) == o[6:])
        if o.startswith('source:'): return 's%d' % next(u for u in s.g['sources'] if s.named(u) == o[7:])
        return 'f%d' % s.fid(o)
    def floor(s): return [f"{f['key']}{'+' if f['up'] else ''} {f['p']}/{f['t']}" for f in s.g['floor']]
    def cards(s, pile): return sorted(s.named(u) for u in s.g[pile])
CASES = {}
def case(f): CASES[f.__name__] = f; return f
HEAVY = 21  # one heavy strike of 2, without Through, on turn 2
def say(words, want, got): print('   by the words:', words); print('   should stand:', want); print('   engine has:  ', got, '' if str(want) == str(got) else '   <-- WRONG')
@case
def endless(e):
    x = table(floor=['coelacanth+'] * 3 + ['pup'] * 3, hand=['krill+'], ledger=dict(turn=dict(joined=1), fight=dict(mysunk=3, allsunk=3)))
    r = Run(e, x)
    try: r.play('krill+'); got = f"{r.g['turnCounts']['joined']} joined"
    except SystemExit as q: got = str(q)[:60]
    say('a line happens at most 99 times a turn, so every chain ends', '697 joined', got)
@case
def dazzled_late(e):
    r = Run(e, table(floor=['bomber-worm+'], kin=['kin_squid_1'], hunt=HEAVY)); hp = r.g['hp']; r.end(bomber_worm='g>h')
    say('a Dazzled kin does nothing this round: the worm sinks to the strike and Dazzles the only kin before it acts', f'Maren at {hp}', f"Maren at {r.g['hp']}")
@case
def no_source(e):
    r = Run(e, table(floor=['swimming-cucumber', 'swimming-cucumber'], hand=['down-they-go'], deck=['nip', 'nip', 'nip', 'source-heat', 'nip', 'nip']))
    r.play('down-they-go', 'f100', 'f101'); print('   deck', [r.named(u) for u in r.g['deck']], 'hand', r.cards('hand')); r.end()
    say('she never starts without a source while her deck has one', 'a source in hand', r.cards('hand'))
@case
def named_gone(e):
    r = Run(e, table(floor=['pyrosome', 'pup', ('pup', dict(growth=3))], hand=['barrel-shrimp'])); r.play('barrel-shrimp', 'f101')
    say('it happens twice; the second time the one she named is gone, so it picks: the smallest', 'pyrosome 1/4 is the smallest other: it sinks too', r.floor())
@case
def named_joins_again(e):
    r = Run(e, table(floor=['pyrosome', 'comb-jelly'], hand=['argonaut'])); r.play('argonaut', 'comb-jelly')
    say('it happens twice, so the Comb Jelly she named leaves and joins again twice', '3 joined this turn', f"{r.g['turnCounts']['joined']} joined this turn")
@case
def back_small(e):
    r = Run(e, table(floor=['immortal-jelly+', ('wreckfish', dict(young=3))], hand=['sinking', 'sinking'])); r.play('sinking', 'immortal-jelly').play('sinking', 'wreckfish')
    say('the next to sink joins again: a card from the spent pile, whole', "['immortal-jelly+ 2/2', 'wreckfish 4/4']", r.floor())
@case
def not_in_the_pile(e):
    big = ('pup', dict(growth=3)); r = Run(e, table(floor=[big] * 6, hand=['bloody-belly', 'old-bones'])); r.play('bloody-belly')
    say('Bloody-Belly sinks for room and lets Old Bones out: the one follower in the spent pile is Bloody-Belly', ['bloody-belly'], r.cards('hand'))
@case
def salp_no_food(e):
    r = Run(e, table(floor=['pyrosome'], hand=['salp'], food=1)); r.play('salp')
    say('"if there is food and room": the second time there is no food', "['pyrosome 1/4', 'salp 2/2', 'salp 1/1']", r.floor())
@case
def lays_others(e):
    r = Run(e, table(hand=['squat-lobster+', 'source-glow', 'sinking'], sources=['source-heat'])); r.play('squat-lobster+', 'source:source-heat')
    r.g = e.ask(cmd='do', a='mech', payload='ink:c2'); r.play('sinking', 'squat-lobster')
    say('it lays again the source it sank (Heat), not the one given to the ink after (Glow)', ['source-heat'], r.cards('sources'))
@case
def laid_again_does_nothing(e):
    r = Run(e, table(hand=['squat-lobster+', 'sinking'], sources=['reef-edge'])); r.play('squat-lobster+', 'source:reef-edge').play('sinking', 'squat-lobster')
    say('Reef Edge: "When you lay it, a fry joins"', "['fry 1/1']", r.floor())
@case
def free_for_good(e):
    r = Run(e, table(floor=['octopus-squid+'], kin=['kin_squid_1'], deck=['source-heat'] + ['nip'] * 9)); r.end(octopus_squid='g>%d' % r.g['kin'][0]['uid'])
    cost = lambda: r.g['costs'][str(next(u for u in r.g['hand'] if r.named(u) == 'octopus-squid+'))]
    one = cost(); r.end(); say('"It costs nothing next turn": 0 on the next turn, 3 again on the one after', [0, 3], [one, cost()])
@case
def less_from_before(e):
    r = Run(e, table(floor=['coelacanth'], hand=['undertow', 'undertow', 'the-bones-rise'], deck=['source-heat'] + ['nip'] * 9)); r.play('undertow', 'coelacanth')
    r.g = e.ask(cmd='do', a='mech', payload='ink:c4'); r.bad(); r.end(); r.g = e.ask(cmd='mana', mana=ANY); r.play('the-bones-rise', 'spent:coelacanth').play('undertow', 'coelacanth')
    say('"It costs 2 less this turn": last turn\'s 2 is over, so 6 - 2', 4, r.g['costs']['4'])
def main():
    e = Engine()
    for n in sys.argv[1:] or CASES:
        print('==', n); CASES[n](e)
if __name__ == '__main__': main()
