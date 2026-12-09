#!/usr/bin/env python3
"""Throwaway simulation of T3 draft-4, Ground (docs/yard/delve/mechanic/draft-4.md).

A random, a greedy and a searching player play the same twenty fights, with the same decks and the same dev seeds.
Standard library only, one process. It is not game code: T4 builds the module. It exists to compare the drafts.

  python3 sim.py                    the full table; writes results.json beside this file
  python3 sim.py --seeds 4          a quicker table
  python3 sim.py --trace "Wolves at the Fold" --deck starter --seed 3
                                    one fight played by the searching player, turn by turn

The rules it plays are the draft's section 3. Numbers are draft numbers: A3 and A4 set the real ones.
"""

import argparse
import json
import os
import random
import statistics
import sys
import time

HP = 60          # Wren's health at a fight's start (every fight starts full: a fight-level measure)
HAND = 5         # cards drawn at each turn's start; what is not set down is discarded at the turn's end
DIG_VALUE = 6    # what the searching player counts a vein's pay as, in health (coin, a card or ore for the forge)
TURN_CAP = 25    # a fight still open here counts as lost (a stall)
FEET = 1         # cards Wren's own pace takes a turn, like every other pace (option 'feet': 2 tries two)
WREN_RATE = 12   # the searching player's guess of Wren's damage a turn, to price a creature's health by its threat
ACT3_HP = 90     # Wren's health in the last fight: a run raises it; the kit test does not play the run

# ---------------------------------------------------------------- cards
# t: what the card does. Every card is set on a free pace of Wren's ground and acts from there.
CARDS = {
    # a tool strikes the nearest creature in front of its pace within its reach; a wall in between stops it
    'Pick':             dict(t='strike', dmg=6, reach=99, hits=1),
    'Twin Pick':        dict(t='strike', dmg=4, reach=99, hits=2),
    'Maul':             dict(t='strike', dmg=12, reach=1, hits=1),     # only what stands on the very next pace
    'Roots Pick':       dict(t='strike', dmg=15, reach=99, hits=1),    # the ladder's last tier
    'Chisel':           dict(t='throw', dmg=3, per=2),                 # any distance; +2 for each free pace crossed
    'Lob':              dict(t='lob', dmg=8),                          # over the nearest creature, to the one behind it
    'Shove':            dict(t='shove', dmg=2),
    'Guard':            dict(t='guard', amt=5),
    'Slate Wall':       dict(t='block', b=('wall', 8, 1, 0, 0)),       # kind, health, cut, light, whet
    'Drystone Wall':    dict(t='block', b=('wall', 14, 2, 0, 0)),
    'Lampstone':        dict(t='block', b=('lamp', 3, 0, 1, 0)),
    'Bright Lampstone': dict(t='block', b=('lamp', 5, 0, 2, 0)),
    'Whetstone':        dict(t='block', b=('whet', 3, 0, 0, 3)),
    'Prop':             dict(t='block', b=('prop', 9, 0, 0, 0)),
    'Topple':           dict(t='topple'),
    'Chink':            dict(t='chink', amt=7),
    'Gleam':            dict(t='gleam', stone=3),
    'Pail':             dict(t='pail', dmg=12, radius=2),
    'Hone':             dict(t='hone', edge=3),
    'Temper':           dict(t='power', pw=0),    # spike, edges: each turn's start, Edge +2
    'Coursing':         dict(t='power', pw=1),    # spike, walls: each turn's start, Course +2 (every wall's cut), every
                                                  # wall +4 health and cuts what stands at it; with none, one rises
    'Ripening':         dict(t='power', pw=2),    # spike, lights: each turn's start, the splinter's light reaches one
                                                  # pace further, and every creature in daylight's reach gains 2 Stone
}
TOOLS = ('strike', 'throw', 'lob')
LEAVES = ('pail', 'hone', 'power')   # spent for the fight once set

STARTER = ['Pick'] * 4 + ['Guard'] * 3 + ['Shove', 'Slate Wall', 'Lampstone']
DECKS = {
    'starter': STARTER,
    'edges':   STARTER + ['Twin Pick', 'Maul', 'Chisel', 'Chisel', 'Whetstone', 'Hone'],
    'walls':   STARTER + ['Drystone Wall', 'Drystone Wall', 'Topple', 'Topple', 'Prop', 'Chink'],
    'lights':  STARTER + ['Bright Lampstone', 'Lampstone', 'Gleam', 'Gleam', 'Lob', 'Prop'],
    'example': STARTER + ['Chisel', 'Drystone Wall'],     # the draft's example fight (section 5)
}
SPIKE = {'edges': 'Temper', 'walls': 'Coursing', 'lights': 'Ripening'}
for _a, _s in list(SPIKE.items()):
    DECKS[_a + '+spike'] = DECKS[_a] + [_s]
    DECKS['starter+' + _s] = STARTER + [_s]

# ---------------------------------------------------------------- creatures
# pat: strike values in turn. speed: paces a step. rng: strikes the first standing thing within that many paces.
# far: strikes the first block or Wren at any distance. immobile: never steps. call: (kind, every n dark turns).
KINDS = {
    'stone':     dict(hp=24, pat=(11, 11, 19), night=1, reach=2),
    'wolf':      dict(hp=14, pat=(10,), speed=2),
    'noonman':   dict(hp=20, pat=(11,), pail=1),
    'runner':    dict(hp=14, pat=(8,), speed=2, pail=1),
    'bear':      dict(hp=44, pat=(24, 0)),
    'thawer':    dict(hp=26, pat=(10,), reach=3, night=1),
    'gnawer':    dict(hp=16, pat=(10,), breaker=2),
    'ridge':     dict(hp=80, pat=(16, 16, 26), night=1, breaker=2, reach=2),
    'captain':   dict(hp=60, pat=(14,), call=('noonman', 2)),
    'tor':       dict(hp=150, pat=(13, 13, 24), night=1, boss=1, immobile=1, far=1, call=('stone', 3), pailx=2),
    'eel':       dict(hp=24, pat=(13,), speed=2),
    'shell':     dict(hp=50, pat=(21, 8)),
    'household': dict(hp=26, pat=(14,), reach=2),
    'tender':    dict(hp=34, pat=(11,), immobile=1),   # it tends the cage: it never leaves Stowe's side
    'stowe':     dict(hp=200, pat=(11, 15, 8), boss=1, immobile=1, far=1, call=('household', 2)),
}

# ---------------------------------------------------------------- fights
# The story's fights (synthesis section 7). L: the last pace (the room is paces 0..L, Wren on 0, the mouth past L).
# seams: {pace: 'roof' or 'floor'}. vein: (pace, pay) in the roof. plan: (turn, kind, opening), opening 'm' (the mouth)
# or a seam's pace; turn 0 stands in the room at the start. noise: the kind a vein's ringing brings.
def F(name, plan, L=4, act=1, seams=None, vein=None, noise='stone', hand=(), call_at=None, kit=None, band='act1'):
    return dict(name=name, plan=plan, L=L, act=act, seams=seams or {}, vein=vein, noise=noise, hand=list(hand),
                call_at=call_at, kit=kit, band=band)

FIGHTS = [
    F('The Stones Get Up', [(0, 'stone', 'm'), (0, 'stone', 'm'), (2, 'stone', 2), (4, 'stone', 'm')], seams={2: 'floor'},
      vein=(3, 'slate')),
    F('The Bread Store', [(0, 'noonman', 'm'), (0, 'noonman', 'm'), (2, 'noonman', 3)], seams={3: 'roof'},
      vein=(2, 'ore')),
    F('Wolves at the Fold', [(0, 'wolf', 'm'), (0, 'wolf', 'm'), (0, 'wolf', 'm'), (3, 'wolf', 'm'), (3, 'wolf', 'm')],
      vein=(3, 'ore'), noise='wolf'),
    F('The Frozen Trapper', [(0, 'wolf', 'm'), (0, 'wolf', 'm'), (2, 'stone', 2), (4, 'wolf', 'm')], seams={2: 'roof'},
      vein=(3, 'lamp'), noise='wolf'),
    F("The Shepherds' Hut", [(0, 'wolf', 'm'), (0, 'wolf', 'm'), (2, 'wolf', 'm'), (2, 'wolf', 'm'), (4, 'wolf', 'm'),
                             (4, 'wolf', 'm')], vein=(2, 'slate'), noise='wolf'),
    F('Noonmen at the Mill', [(0, 'noonman', 'm'), (0, 'noonman', 'm'), (2, 'noonman', 3), (4, 'runner', 'm'),
                              (4, 'runner', 'm')], seams={3: 'roof'}, vein=(2, 'ore')),
    F('Rime in the Vein', [(0, 'stone', 'm'), (0, 'stone', 'm'), (3, 'stone', 2), (5, 'stone', 'm')], seams={2: 'floor'},
      vein=(2, 'lamp')),
    F('Bears Awake', [(0, 'bear', 'm'), (3, 'bear', 'm')], vein=(3, 'ore'), noise='wolf'),
    F('The Ice Cave', [(0, 'thawer', 'm'), (0, 'stone', 'm'), (3, 'thawer', 'm')], seams={2: 'roof'}, vein=(3, 'lamp')),
    F('The Ridge Stone', [(0, 'ridge', 'm'), (3, 'stone', 2), (5, 'stone', 'm')], seams={2: 'floor'}, vein=(3, 'ore'),
      band='elite'),
    F('The Dropped Pail', [(0, 'stone', 'm'), (0, 'stone', 'm'), (0, 'stone', 3), (2, 'stone', 2), (4, 'stone', 'm'),
                           (4, 'stone', 'm')], seams={2: 'roof', 3: 'floor'}, vein=(1, 'slate'), hand=['Pail']),
    F("Stowe's Letter", [(0, 'runner', 'm'), (0, 'noonman', 'm'), (3, 'runner', 'm'), (3, 'runner', 2)],
      seams={2: 'roof'}, vein=(3, 'ore')),
    F('What the Wall Says', [(0, 'stone', 'm'), (0, 'stone', 'm'), (2, 'gnawer', 3), (4, 'stone', 'm')],
      seams={3: 'floor'}, vein=(2, 'ore')),
    F('The Old Level', [(0, 'gnawer', 2), (0, 'gnawer', 'm'), (2, 'gnawer', 3), (4, 'stone', 'm'), (5, 'gnawer', 2)],
      seams={2: 'floor', 3: 'floor'}, vein=(3, 'slate')),
    F('The Frozen Spring', [(0, 'thawer', 'm'), (0, 'gnawer', 2), (3, 'thawer', 'm'), (5, 'gnawer', 3)],
      seams={2: 'floor', 3: 'floor'}, vein=(3, 'lamp')),
    F('The Noon Captain', [(0, 'captain', 'm'), (0, 'noonman', 'm')], vein=(2, 'ore'), band='elite'),
    F('The Throat', [(0, 'stone', 'm'), (0, 'stone', 'm'), (2, 'stone', 3), (3, 'ridge', 'm'), (5, 'stone', 2)],
      seams={2: 'roof', 3: 'roof'}, vein=(1, 'ore')),
    F('The Great Tor', [(0, 'tor', 'm')], seams={2: 'roof'}, call_at=2, vein=(1, 'ore'), band='boss'),
    F('Salt-Eels', [(0, 'eel', 2), (0, 'eel', 'm'), (2, 'eel', 3), (3, 'shell', 'm'), (5, 'eel', 2)], act=2,
      seams={2: 'floor', 3: 'floor'}, vein=(3, 'ore'), noise='eel', band='act2'),
    F('Aldous Stowe', [(0, 'stowe', 'm'), (0, 'tender', 3)], act=3, seams={2: 'roof'}, call_at=2, vein=None,
      kit=('dew', 'song'), band='boss3'),
]
FIGHT = {f['name']: f for f in FIGHTS}


# ---------------------------------------------------------------- state
class S:
    __slots__ = ('f', 'L', 'act', 'seams', 'vein', 'cr', 'bl', 'hp', 'guard', 'edge', 'pw', 'hand', 'draw', 'disc',
                 'used', 'turn', 'plan', 'queue', 'bills', 'paid', 'nid', 'tally', 'kit', 'warm', 'rng', 'opts',
                 'dmg_turn', 'dug_turn', 'boss_dead', 'lantern', 'feet_left', 'ripe', 'course')

    def copy(s):
        n = S.__new__(S)
        n.f, n.L, n.act, n.vein, n.rng, n.opts, n.kit, n.lantern = s.f, s.L, s.act, s.vein, s.rng, s.opts, s.kit, s.lantern
        n.seams = dict(s.seams)
        n.cr = [c[:] for c in s.cr]
        n.bl = {p: b[:] for p, b in s.bl.items()}
        n.hp, n.guard, n.edge, n.pw = s.hp, s.guard, s.edge, s.pw[:]
        n.hand, n.draw, n.disc = s.hand[:], s.draw, s.disc[:]
        n.used = set(s.used)
        n.turn, n.plan, n.queue, n.bills = s.turn, s.plan, s.queue[:], s.bills[:]
        n.paid, n.nid, n.tally = s.paid, s.nid, None
        n.warm, n.dmg_turn, n.dug_turn, n.boss_dead = s.warm, s.dmg_turn, s.dug_turn, s.boss_dead
        n.feet_left = s.feet_left
        n.ripe = s.ripe
        n.course = s.course
        return n

    def key(s):
        return (tuple(sorted(tuple(c[1:]) for c in s.cr)), tuple(sorted((p, tuple(b[:5])) for p, b in s.bl.items())),
                s.hp, s.guard, s.edge, tuple(s.pw), tuple(sorted(s.hand)), tuple(sorted(s.used)), s.feet_left, s.ripe, s.course, s.paid,
                tuple(sorted(s.seams.items())), tuple(s.queue), tuple(s.bills))


def new_state(fight, deck, seed, opts):
    rng = random.Random(seed * 7919 + sum(map(ord, fight['name'])))
    s = S.__new__(S)
    s.f, s.L, s.act, s.rng, s.opts = fight, fight['L'] + opts.get('room', 0), fight['act'], rng, opts
    s.seams = dict(fight['seams'])
    s.vein = fight['vein']
    s.cr, s.bl = [], {}
    s.hp, s.guard, s.edge, s.pw = opts.get('hp', HP), 0, 0, [0, 0, 0]
    d = list(deck)
    rng.shuffle(d)
    s.draw, s.disc, s.hand = d, [], list(fight['hand'])
    s.used, s.turn, s.queue, s.bills = set(), 1, [], []
    s.paid, s.nid = 0, 0
    s.tally = dict(tool=0, stone=0, cut=0, topple=0, pail=0)
    s.kit = set(fight['kit'] or ()) if opts.get('kit') is None else set(opts['kit'])
    s.warm = 'warmth' in s.kit
    s.lantern = opts.get('lantern', 0)
    s.dmg_turn, s.dug_turn, s.boss_dead = 0, None, False
    s.feet_left = opts.get('feet', FEET) - 1
    s.ripe = 0
    s.course = 0
    plan = []
    for t, kind, op in fight['plan']:
        if t >= 2:      # arrivals come around a turn, never on an announced one (L75)
            t = max(1, t + rng.choice((-1, 0, 0, 1)))
        plan.append((t, kind, op))
    s.plan = tuple(sorted(plan, key=lambda x: x[0]))
    for t, kind, op in s.plan:
        if t == 0:
            arrive(s, kind, op)
    s.plan = tuple(x for x in s.plan if x[0] > 0)
    refill(s)
    return s


def refill(s):
    while len(s.hand) < s.opts.get('draw', HAND):
        if not s.draw:
            if not s.disc:
                break
            s.draw = s.disc
            s.disc = []
            s.rng.shuffle(s.draw)
        s.hand.append(s.draw.pop())


# ---------------------------------------------------------------- the room
def creature_at(s, p):
    for c in s.cr:
        if c[3] == p:
            return c
    return None


def nearest(s):
    return min((c[3] for c in s.cr), default=s.L + 1)


def ground(s):
    """Every pace between Wren and the nearest creature: the paces she can set a card on."""
    return range(0, nearest(s))


def free_paces(s):
    if s.opts.get('unbound'):
        return [p for p in ground(s) if p not in s.bl]
    out = [p for p in ground(s) if p not in s.bl and p not in s.used]
    if 0 not in out and s.feet_left > 0:
        out.insert(0, 0)
    return out


def lit(s):
    out = set(range(0, 2 + s.lantern + s.ripe))    # the splinter lights Wren's pace and the next; Ripening grows it
    for p, b in s.bl.items():
        if b[3]:
            out.update(range(p - b[3], p + b[3] + 1))
    return out


def hall_glare(s):
    """The Noon Hall's glare: only a lampstone's coloured light counts there, until colour comes into the kit."""
    return s.act == 3 and 'colour' not in s.kit


def stoning(s):
    """Where daylight's work reaches: every lit pace, and one pace past the light's edge toward the mouth."""
    lights = lamp_lit(s) if hall_glare(s) else lit(s)
    return lights | {q + 1 for q in lights}


def lamp_lit(s):
    out = set()
    for p, b in s.bl.items():
        if b[3]:
            out.update(range(p - b[3], p + b[3] + 1))
    return out


def readable(s, c):
    """Whether a creature's intent shows. The Fell: only in the light. The Noon Hall: only in a lampstone's light."""
    if s.opts.get('nolight'):
        return True
    if s.act == 1:
        return c[3] in lit(s)
    if s.act == 3:
        if 'colour' in s.kit:
            return True
        return c[3] in lamp_lit(s)
    return True


def barred(s, c):
    """Whether light stops this creature: the Fell's night things, and everything the Salt's dark woke."""
    if s.opts.get('nolight') or s.act == 3 or s.opts.get('lightmode') == 'stone':
        return False
    return s.act == 2 or bool(KINDS[c[1]].get('night'))


def can_enter(s, c, q, lights=None):
    if q < 1 or q in s.bl or creature_at(s, q):
        return False
    if barred(s, c) and q in (lights if lights is not None else lit(s)):
        return False
    return True


def seam_open(s, p):
    if p in s.bl or creature_at(s, p) or p > s.L or p < 1:
        return False
    if s.act == 3 or s.opts.get('nolight'):
        return True
    return p not in lit(s)


def arrive(s, kind, op):
    """An arrival comes in at its opening. If that way is shut, the dark finds another: the mouth, then the open seam
    nearest the mouth. With every way shut it waits in the mouth and tries again at the next dark's turn's end."""
    k = KINDS[kind]
    c = [s.nid, kind, int(round(k['hp'] * s.opts.get('hpx', 1.0))), None, 0, 0]
    s.nid += 1
    ways = []
    if op != 'm' and op in s.seams:
        ways.append(op)
    ways.append('m')
    ways += sorted((q for q in s.seams if q != op), reverse=True)
    for w in ways:
        if w == 'm':
            if s.L not in s.bl and not creature_at(s, s.L):
                c[3] = s.L
                s.cr.append(c)
                return
            if press(s):
                c[3] = s.L
                s.cr.append(c)
                return
        elif seam_open(s, w):
            c[3] = w
            s.cr.append(c)
            return
    s.queue.append(kind)


def press(s):
    """The press: a crowd at the mouth pushes the file in front of it one pace toward Wren, if the pace ahead of the
    file is open floor. Light does not stop a press (the crowd behind does not care); a block does, and nothing is
    pushed into the pace beside Wren."""
    if s.opts.get('nopress'):
        return False
    q = s.L
    while creature_at(s, q):
        q -= 1
    front = creature_at(s, q + 1)
    if q < 2 or not front or q in s.bl:
        return False
    if any(KINDS[c[1]].get('immobile') for c in s.cr if q < c[3] <= s.L):
        return False      # nothing pushes what fills the throat
    for c in s.cr:
        if q < c[3] <= s.L:
            c[3] -= 1
    return True


def whet(s, p):
    return sum(s.bl[q][4] for q in (p - 1, p + 1) if q in s.bl)


def hurt(s, c, x, chan):
    x = max(0, x)
    if c[2] <= 0:
        return
    dealt = min(c[2], x)
    c[2] -= x
    s.dmg_turn += dealt
    if s.tally is not None:
        s.tally[chan] += dealt
    if c[2] <= 0:
        s.cr.remove(c)
        k = KINDS[c[1]]
        if k.get('pail'):
            s.hand.append('Pail')
        if k.get('boss'):
            s.boss_dead = True


def break_block(s, p):
    b = s.bl.pop(p)
    if b[5]:
        s.disc.append(b[5])


def strike_target(s, p, reach):
    """The nearest creature in front of pace p within reach. Wren strikes over her own walls (option 'wallsshut'
    makes a wall stop her strikes and throws, the rule this draft tried first)."""
    for q in range(p + 1, min(s.L, p + reach) + 1):
        b = s.bl.get(q)
        if b and b[0] == 'wall' and s.opts.get('wallsshut'):
            return None
        c = creature_at(s, q)
        if c:
            return c
    return None


def throw_target(s, p):
    crossed = 0
    for q in range(p + 1, s.L + 1):
        b = s.bl.get(q)
        if b and b[0] == 'wall' and s.opts.get('wallsshut'):
            return None, 0
        c = creature_at(s, q)
        if c:
            return c, crossed
        if not b and q not in s.used:
            crossed += 1
    return None, 0


# ---------------------------------------------------------------- Wren's plays
def plays(s):
    """Every (card, pace, mode) Wren can set now. Plays with no effect are left out."""
    out = []
    fp = free_paces(s)
    if not fp:
        return out
    n = nearest(s)
    for name in sorted(set(s.hand)):
        c = CARDS[name]
        t = c['t']
        for p in fp:
            if t == 'strike':
                if strike_target(s, p, c['reach']):
                    out.append((name, p, ''))
                if s.vein and p == s.vein[0] and s.dug_turn is None and not s.opts.get('nodig'):
                    out.append((name, p, 'dig'))
            elif t == 'throw':
                if throw_target(s, p)[0]:
                    out.append((name, p, ''))
            elif t == 'lob':
                if len(s.cr) >= 2:
                    out.append((name, p, ''))
            elif t == 'shove':
                c2 = creature_at(s, p + 1)
                if c2 and not KINDS[c2[1]].get('immobile'):
                    out.append((name, p, ''))
            elif t == 'guard':
                out.append((name, p, ''))
            elif t == 'block':
                if 1 <= p < s.L:     # nothing is built at the mouth's lip: the dark keeps its way in
                    out.append((name, p, ''))
            elif t == 'topple':
                b = s.bl.get(p + 1)
                if b and b[0] == 'wall' and creature_at(s, p + 2):
                    out.append((name, p, ''))
            elif t == 'chink':
                if any(b[0] == 'wall' for b in s.bl.values()):
                    out.append((name, p, ''))
            elif t == 'gleam':  # Gleam and Ripening reach the lit paces and one past the light's edge
                if any(c2[3] in stoning(s) for c2 in s.cr):
                    out.append((name, p, ''))
            elif t == 'pail':
                if any(abs(c2[3] - p) <= c['radius'] for c2 in s.cr):
                    out.append((name, p, ''))
            else:   # hone, power
                out.append((name, p, ''))
            if t in ('guard', 'hone', 'power', 'chink', 'gleam', 'lob') and out and out[-1][0] == name:
                break   # where these are set changes nothing but the pace they take: offer the back-most free pace only
    return out


def apply(s, play):
    name, p, mode = play
    c = CARDS[name]
    t = c['t']
    s.hand.remove(name)
    if p == 0 and 0 in s.used:
        s.feet_left -= 1
    s.used.add(p)
    if mode == 'dig':
        s.dug_turn = s.turn
        pay = s.vein[1]
        s.seams[p] = 'roof'          # the dug vein is open roof now: a way in
        s.paid += 1
        if pay == 'slate':
            s.hand.append('Slate Wall')
        elif pay == 'lamp':
            s.hand.append('Lampstone')
        if not s.opts.get('silent'):
            s.bills.append((s.turn + 2, s.f['noise']))   # noise: billed at a later turn, never taking the haul (L62)
        s.disc.append(name)
        return
    if t == 'strike':
        tgt = strike_target(s, p, c['reach'])
        for _ in range(c['hits']):
            if tgt and tgt[2] > 0:
                hurt(s, tgt, c['dmg'] + s.edge + whet(s, p), 'tool')
    elif t == 'throw':
        tgt, crossed = throw_target(s, p)
        if tgt:
            hurt(s, tgt, c['dmg'] + c['per'] * crossed + s.edge + whet(s, p), 'tool')
    elif t == 'lob':
        tgt = sorted(s.cr, key=lambda x: x[3])[1] if len(s.cr) >= 2 else None
        if tgt:
            hurt(s, tgt, c['dmg'] + s.edge + whet(s, p), 'tool')
    elif t == 'shove':
        tgt = creature_at(s, p + 1)
        if tgt:
            q = p + 2
            if q <= s.L and q not in s.bl and not creature_at(s, q):
                tgt[3] = q
                hurt(s, tgt, c['dmg'], 'tool')
            else:
                hurt(s, tgt, c['dmg'] + 3, 'tool')
    elif t == 'guard':
        s.guard += c['amt']
    elif t == 'block':
        k, h, cut, light, wh = c['b']
        s.bl[p] = [k, h, cut, light, wh, name]
        return   # a block stays on its pace; its card goes to the discard when it breaks
    elif t == 'topple':
        b = s.bl.pop(p + 1)
        if b[5]:
            s.disc.append(b[5])
        tgt = creature_at(s, p + 2)
        if tgt:
            hurt(s, tgt, b[1], 'topple')
    elif t == 'chink':
        w = max((q for q, b in s.bl.items() if b[0] == 'wall'), default=None)
        if w is not None:
            s.bl[w][1] += c['amt']
    elif t == 'gleam':
        reach = stoning(s)
        for c2 in s.cr:
            if c2[3] in reach:
                c2[4] += c['stone']
    elif t == 'pail':
        for c2 in list(s.cr):
            if abs(c2[3] - p) <= c['radius']:
                k = KINDS[c2[1]]
                hurt(s, c2, c['dmg'] * k.get('pailx', 1) if k.get('night') else 4, 'pail')
    elif t == 'hone':
        s.edge += c['edge']
    elif t == 'power':
        s.pw[c['pw']] += 1
    if t not in LEAVES:
        s.disc.append(name)


# ---------------------------------------------------------------- the dark's turn
def strike_value(s, c, predict):
    k = KINDS[c[1]]
    pat = k['pat']
    x = s.opts.get('dmgx', 1.0)
    if predict and not readable(s, c):
        return x * sum(pat) / len(pat)
    return int(round(x * pat[c[5] % len(pat)]))


def hit_wren(s, v):
    if v <= 0:
        return
    if s.warm and v >= 14 and s.f['kit']:
        s.warm = False      # the warm stone: one blow, once
        return
    g = min(s.guard, v)
    s.guard -= g
    s.hp -= v - g


def hit_block(s, c, p, v):
    k = KINDS[c[1]]
    b = s.bl[p]
    b[1] -= v * k.get('breaker', 1)
    if b[0] == 'wall' and (b[2] or s.course):
        hurt(s, c, b[2] + s.course, 'cut')
    if b[1] <= 0:
        break_block(s, p)


def first_standing(s, c, reach):
    if c[1] == 'stowe' and 'colour' not in s.kit:
        return 0     # in the glare nothing casts a shadow: a wall is no cover from him
    for q in range(c[3] - 1, max(-1, c[3] - 1 - reach), -1):
        if q == 0:
            return 0
        if q in s.bl:
            return q
    return None


def creature_turn(s, c, predict):
    """A creature with nothing in reach steps toward Wren, as far as its speed takes it; then it strikes the first
    standing thing (a block, or Wren) within its reach in front of it. Other creatures do not stop a strike."""
    k = KINDS[c[1]]
    if c[2] <= 0:
        return
    reach = 99 if k.get('far') else k.get('reach', 1)
    q = first_standing(s, c, reach)
    if q is None and not k.get('immobile'):
        for _ in range(k.get('speed', 1)):
            if not can_enter(s, c, c[3] - 1):
                break
            c[3] -= 1
            q = first_standing(s, c, reach)
            if q is not None:
                break
    if q is not None:
        v = strike_value(s, c, predict)
        c[5] += 1
        if q == 0:
            hit_wren(s, v)
        else:
            hit_block(s, c, q, v)


def dark_turn(s, predict=False):
    s.used = set()
    s.feet_left = s.opts.get('feet', FEET) - 1
    if s.opts.get('lightmode') == 'stone' and s.act == 1:
        lights = lit(s)
        for c in s.cr:
            if KINDS[c[1]].get('night') and c[3] in lights:
                c[4] += 1
    for c in list(s.cr):
        if c[4]:
            hurt(s, c, c[4], 'stone')
    for c in sorted(s.cr, key=lambda x: x[3]):
        if c in s.cr:
            creature_turn(s, c, predict)
        if s.hp <= 0:
            return
    t = s.turn
    for c in list(s.cr):
        k = KINDS[c[1]]
        if k.get('call') and t % k['call'][1] == 0:
            kind, _ = k['call']
            if c[1] == 'stowe' and 'song' in s.kit:
                continue        # the lark sings: the household lies down
            op = s.f['call_at'] if s.f['call_at'] is not None else 'm'
            arrive(s, kind, op)
        if c[1] == 'tender' and 'dew' not in s.kit:
            for b in s.cr:
                if b[1] == 'stowe':
                    b[2] = min(KINDS['stowe']['hp'], b[2] + 8)    # the tenders mend him
    q, s.queue = s.queue, []
    for kind in q:
        arrive(s, kind, 'm')
    for (tt, kind, op) in s.plan:
        if tt == t:
            arrive(s, kind, op)
    s.plan = tuple(x for x in s.plan if x[0] > t)
    due = [b for b in s.bills if b[0] <= t]
    s.bills = [b for b in s.bills if b[0] > t]
    for _, kind in due:
        arrive(s, kind, 'm')


def start_turn(s):
    if not s.opts.get('keep'):
        s.disc.extend(s.hand)
        s.hand = []
    s.turn += 1
    s.guard = 0
    s.dmg_turn = 0
    s.edge += 2 * s.pw[0]
    if s.pw[1]:
        walls = [b for b in s.bl.values() if b[0] == 'wall']
        if not walls:      # with no wall standing, a slate wall rises on the free pace nearest the line
            n = nearest(s)
            spots = [p for p in range(1, min(n, s.L)) if p not in s.bl]
            if spots:
                s.bl[max(spots)] = ['wall', 4, 1, 0, 0, None]
        s.course += 2 * s.pw[1]     # Course: every wall's cut, now and later, grows; a broken wall loses none of it
        for p, b in sorted(s.bl.items()):
            if b[0] == 'wall':
                b[1] += 4 * s.pw[1]
                c = creature_at(s, p + 1)
                if c:
                    hurt(s, c, b[2] + s.course, 'cut')    # a coursed wall leans on what stands at it
    if s.pw[2]:
        s.ripe += s.pw[2]     # the light reaches one pace further each turn, for each Ripening set
        reach = stoning(s)
        for c in s.cr:
            if c[3] in reach:
                c[4] += 2 * s.pw[2]
    refill(s)


def won(s):
    if s.boss_dead:
        return True
    return not s.cr and not s.queue and not s.plan and not s.bills


# ---------------------------------------------------------------- players
def leaf(s):
    """The searching player's value of a position: play the dark's turn out (hidden strikes at their mean), then score."""
    n = s.copy()
    dark_turn(n, predict=True)
    if n.hp <= 0:
        return -1000.0 + n.hp
    if won(n):
        return 1000.0 + 3 * n.hp + DIG_VALUE * n.paid
    v = 2.0 * n.hp

    def price(kind):     # a creature's health costs what it will strike for while Wren works through it
        k = KINDS[kind]
        return 1.0 + 2.0 * n.opts.get('dmgx', 1.0) * (sum(k['pat']) / len(k['pat'])) / WREN_RATE
    for c in n.cr:
        v -= max(0.0, c[2] - 2.5 * c[4]) * price(c[1])
    v -= sum(KINDS[k]['hp'] * n.opts.get('hpx', 1.0) * price(k) for k in n.queue)
    fg = sum(1 for p in range(0, nearest(n)) if p not in n.bl)
    v += 6.0 * min(fg, 3) + 1.0 * max(0, fg - 3)
    for c in n.cr:          # what strikes Wren next turn, as far as it shows
        k = KINDS[c[1]]
        if first_standing(n, c, 99 if k.get('far') else k.get('reach', 1)) == 0:
            v -= 1.2 * (sum(k['pat']) / len(k['pat']))
    for p, b in n.bl.items():
        if b[0] == 'wall':
            v += 0.35 * b[1] + 2.0 * b[2]
        else:
            v += 0.4 * b[1] + (2.5 if b[3] else 0) + (2.0 if b[4] else 0)
    v += 4.0 * n.edge + 14.0 * n.pw[0] + 7.0 * n.pw[1] * (1 + sum(1 for b in n.bl.values() if b[0] == 'wall'))
    v += 10.0 * n.pw[2]
    v += DIG_VALUE * n.paid
    v += 2.5 * n.hand.count('Pail')
    return v


LEAVES_VALUED = [0]


def search_turn(s, beam=10, with_value=False):
    """One turn, beam search over the plays in order; every prefix is a candidate (stopping is always a choice)."""
    best_v, best_seq = leaf(s), []
    LEAVES_VALUED[0] += 1
    frontier = [(s, [])]
    seen = set()
    while frontier:
        kids = []
        for st, seq in frontier:
            for pl in plays(st):
                ch = st.copy()
                apply(ch, pl)
                kk = ch.key()
                if kk in seen:
                    continue
                seen.add(kk)
                v = leaf(ch)
                LEAVES_VALUED[0] += 1
                kids.append((v, len(kids), ch, seq + [pl]))
                if v > best_v:
                    best_v, best_seq = v, seq + [pl]
        kids.sort(key=lambda x: (-x[0], x[1]))
        frontier = [(ch, q) for _, _, ch, q in kids[:beam]]
    return (best_seq, best_v) if with_value else best_seq


def beam_probe(seeds, decks=('starter', 'edges', 'walls', 'lights')):
    """The research's board measure (finding 12): on the searching player's own decisions, how often beam 10's best
    line is worse than beam 50's, the plays at the root, and the leaves valued a decision."""
    worse, n, leaves, roots, gaps = 0, 0, [], [], []
    for dk in decks:
        for f in FIGHTS:
            if f['band'] == 'boss3':
                continue
            for sd in range(seeds):
                s = new_state(f, DECKS[dk], sd, {})
                while s.turn <= TURN_CAP:
                    roots.append(len(plays(s)))
                    LEAVES_VALUED[0] = 0
                    seq, v10 = search_turn(s, 10, True)
                    leaves.append(LEAVES_VALUED[0])
                    _, v50 = search_turn(s, 50, True)
                    n += 1
                    if v50 > v10 + 1e-9:
                        worse += 1
                        gaps.append(v50 - v10)
                    for pl in seq:
                        apply(s, pl)
                    dark_turn(s)
                    if s.hp <= 0 or won(s):
                        break
                    start_turn(s)
    roots.sort()
    leaves.sort()
    return dict(decisions=n, beam10_worse=pct(worse / n) if n else None,
                gap_median=round(statistics.median(gaps), 1) if gaps else 0,
                roots_median=roots[len(roots) // 2], roots_p90=roots[int(0.9 * (len(roots) - 1))], roots_max=roots[-1],
                leaves_median=leaves[len(leaves) // 2], leaves_p90=leaves[int(0.9 * (len(leaves) - 1))],
                leaves_max=leaves[-1])


def incoming(s):
    tot = 0.0
    for c in s.cr:
        k = KINDS[c[1]]
        if first_standing(s, c, 99 if k.get('far') else k.get('reach', 1)) == 0:
            tot += strike_value(s, c, True)
    return tot


def greedy_gain(s, pl):
    name, p, mode = pl
    c = CARDS[name]
    t = c['t']
    if mode == 'dig':
        return 1.0
    if t in TOOLS or t in ('shove', 'topple', 'gleam', 'pail'):
        before = sum(x[2] for x in s.cr) + 0.0
        stone0 = sum(x[4] for x in s.cr)
        n0 = len(s.cr)
        ch = s.copy()
        apply(ch, pl)
        after = sum(x[2] for x in ch.cr if x[2] > 0)
        g = (before - after) + 8 * (n0 - len(ch.cr)) + 2.0 * (sum(x[4] for x in ch.cr) - stone0)
        if t == 'shove':
            g += 3
        return g
    if t == 'guard':
        return min(c['amt'], max(0.0, incoming(s) - s.guard))
    if t == 'block':
        k = c['b'][0]
        n = nearest(s)
        if k == 'wall':
            return 6.0 if n - p <= 2 else 1.0
        if k == 'lamp':
            return 2.0 + 3.0 * sum(1 for q in s.seams if abs(q - p) <= c['b'][3] and q not in lit(s))
        if k == 'whet':
            return 2.0
        return 4.0 if n - p <= 2 else 1.0
    if t in ('hone', 'power'):
        return 9.0
    if t == 'chink':
        return 3.0
    return 0.0


def greedy_turn(s):
    seq = []
    st = s.copy()
    st.tally = None
    while True:
        best = None
        for pl in plays(st):
            g = greedy_gain(st, pl)
            if best is None or g > best[0]:
                best = (g, pl)
        if not best or best[0] <= 0:
            break
        seq.append(best[1])
        apply(st, best[1])
    return seq


def random_turn(s, rng):
    seq = []
    st = s.copy()
    st.tally = None
    while True:
        ps = plays(st)
        if not ps:
            break
        i = rng.randrange(len(ps) + 1)
        if i == len(ps):
            break
        seq.append(ps[i])
        apply(st, ps[i])
    return seq


# ---------------------------------------------------------------- one fight
def play_fight(fight, deck, seed, player, opts=None, trace=None):
    opts = opts or {}
    s = new_state(fight, DECKS[deck] if isinstance(deck, str) else deck, seed, opts)
    prng = random.Random(seed * 104729 + 17)
    rec = dict(turns=0, plays=[], ground=[], bound=[], root=[], dmg=[], dug=False, result='stall')
    while s.turn <= TURN_CAP:
        fp = free_paces(s)
        ps = plays(s)
        usable = len({pl[0] for pl in ps if pl[2] != 'dig'})
        rec['ground'].append(len(fp))
        rec['root'].append(len(ps))
        rec['bound'].append(1 if usable > len(fp) else 0)
        if trace is not None:
            trace.append(describe(s))
        if player == 'search':
            seq = search_turn(s, beam=opts.get('beam', 10))
        elif player == 'greedy':
            seq = greedy_turn(s)
        else:
            seq = random_turn(s, prng)
        for pl in seq:
            if trace is not None:
                trace.append('  set %s on pace %d%s' % (pl[0], pl[1], ' (dig the vein)' if pl[2] == 'dig' else ''))
            apply(s, pl)
            if pl[2] == 'dig':
                rec['dug'] = True
        rec['plays'].append(len(seq))
        hp0 = s.hp
        dark_turn(s)
        rec['dmg'].append(s.dmg_turn)     # Wren's turn and the dark's turn after it (stone, cut)
        rec['turns'] += 1
        if trace is not None:
            trace.append('  the dark: Wren %d -> %d' % (hp0, s.hp))
        if s.hp <= 0:
            rec['result'] = 'lost'
            break
        if won(s):
            rec['result'] = 'won'
            break
        start_turn(s)
    rec['hp'] = max(0, s.hp)
    hp0 = opts.get('hp', HP)
    rec['lost_hp'] = hp0 - max(0, s.hp) if rec['result'] == 'won' else hp0
    rec['tally'] = s.tally
    rec['paid'] = s.paid
    return rec


def describe(s):
    row = []
    for p in range(0, s.L + 1):
        cell = 'W' if p == 0 else '.'
        c = creature_at(s, p)
        if c:
            k = KINDS[c[1]]
            if readable(s, c):
                nxt = KINDS[c[1]]['pat'][c[5] % len(k['pat'])]
                cell = '%s%d(%s%s)' % (c[1], c[2], nxt, (' st%d' % c[4]) if c[4] else '')
            else:
                cell = '%s%d(?%s)' % (c[1], c[2], (' st%d' % c[4]) if c[4] else '')
        b = s.bl.get(p)
        if b:
            cell = '%s%d' % (b[0], b[1]) + ('' if cell in ('.', 'W') else '+' + cell)
        if p in s.seams:
            cell += '^' if s.seams[p] == 'roof' else 'v'
        if s.vein and p == s.vein[0] and s.dug_turn is None:
            cell += '*'
        if p in lit(s):
            cell = '[' + cell + ']'
        row.append(cell)
    up = [(t, k, o) for t, k, o in s.plan if t == s.turn] + [('bill', k, 'm') for tt, k in s.bills if tt == s.turn]
    return 'turn %d  Wren %d  edge %d  hand %s\n  room: %s | mouth %s%s' % (
        s.turn, s.hp, s.edge, ', '.join(sorted(s.hand)), '  '.join(row), s.queue or '-',
        ('  arriving: ' + ', '.join('%s at %s' % (k, 'the mouth' if o == 'm' else 'pace %s' % o) for _, k, o in up))
        if up else '')


# ---------------------------------------------------------------- the table
def pct(x):
    return round(100.0 * x, 1)


def summarize(recs):
    n = len(recs)
    lost = [r['lost_hp'] for r in recs]
    lost_won = sorted(r['lost_hp'] for r in recs if r['result'] == 'won')
    turns = [r['turns'] for r in recs]
    plays_ = [x for r in recs for x in r['plays']]
    ground_ = [x for r in recs for x in r['ground']]
    bound_ = [x for r in recs for x in r['bound']]
    root_ = sorted(x for r in recs for x in r['root'])
    tal = {}
    for r in recs:
        for k, v in r['tally'].items():
            tal[k] = tal.get(k, 0) + v
    tot = sum(tal.values()) or 1
    return dict(
        fights=n, won=pct(sum(r['result'] == 'won' for r in recs) / n),
        stalls=pct(sum(r['result'] == 'stall' for r in recs) / n),
        hp_lost_mean=round(statistics.mean(lost), 1),
        hp_lost_won_median=(lost_won[len(lost_won) // 2] if lost_won else None),
        hp_lost_won_p90=(lost_won[int(0.9 * (len(lost_won) - 1))] if lost_won else None),
        turns_mean=round(statistics.mean(turns), 2),
        plays_per_turn=round(statistics.mean(plays_), 2) if plays_ else 0,
        free_ground_mean=round(statistics.mean(ground_), 2) if ground_ else 0,
        ground_binds=pct(statistics.mean(bound_)) if bound_ else 0,
        root_plays_mean=round(statistics.mean(root_), 1) if root_ else 0,
        root_plays_p90=root_[int(0.9 * (len(root_) - 1))] if root_ else 0,
        dug=pct(sum(r['dug'] for r in recs) / n),
        channels={k: pct(v / tot) for k, v in tal.items() if v},
    )


def growth(recs):
    """Damage a turn over the last third of a fight against the first third (DESIGN 5.5), and the best turn."""
    gs, big = [], []
    for r in recs:
        d = r['dmg']
        if len(d) >= 3:
            third = max(1, len(d) // 3)
            first = statistics.mean(d[:third])
            last = statistics.mean(d[-third:])
            gs.append(last / first if first else (last if last else 1.0))
        if d:
            big.append(max(d))
    return dict(growth_median=round(statistics.median(gs), 2) if gs else None,
                big_turn_median=statistics.median(big) if big else None)


def run_table(seeds, out_path, fights=None, quiet=False):
    t0 = time.time()
    fights = fights or FIGHTS
    res = dict(population=None, players={}, by_band={}, ablations={}, spikes={}, kit={}, per_fight={})
    decks = ['starter', 'edges', 'walls', 'lights']
    players = ['random', 'greedy', 'search']
    allrecs = {}
    for pl in players:
        for dk in decks:
            recs = []
            for f in fights:
                if f['band'] == 'boss3':
                    continue
                for sd in range(seeds):
                    r = play_fight(f, dk, sd, pl)
                    r['fight'] = f['name']
                    r['band'] = f['band']
                    recs.append(r)
            allrecs[(pl, dk)] = recs
            res['players']['%s/%s' % (pl, dk)] = summarize(recs)
            if not quiet:
                print('%-7s %-8s %s  (%.0fs)' % (pl, dk, json.dumps(res['players']['%s/%s' % (pl, dk)]),
                                                  time.time() - t0), flush=True)
    for dk in decks:
        rs = allrecs[('search', dk)]
        for band in ('act1', 'elite', 'boss', 'act2'):
            sub = [r for r in rs if r['band'] == band]
            if sub:
                res['by_band']['search/%s/%s' % (dk, band)] = summarize(sub)
    for f in fights:
        if f['band'] == 'boss3':
            continue
        res['per_fight'][f['name']] = {
            pl: pct(sum(r['result'] == 'won' for r in allrecs[(pl, 'starter')] if r['fight'] == f['name']) / seeds)
            for pl in players}
    # ablations, searching player, starter and built decks
    abl = {'ground unbound (a pace takes any number of cards a turn)': dict(unbound=1),
           'no light (light closes no seam and hides nothing)': dict(nolight=1),
           'walls stop Wren\'s strikes (the rule first tried)': dict(wallsshut=1),
           'no digging': dict(nodig=1),
           'digging is silent (no noise bill)': dict(silent=1),
           'two cards at Wren\'s feet (feet 2)': dict(feet=2),
           'a hand of six (draw 6)': dict(draw=6),
           'no press (a crowd waits in the mouth)': dict(nopress=1)}
    for label, o in abl.items():
        for dk in ('starter', 'walls', 'lights'):
            recs = []
            for f in fights:
                if f['band'] == 'boss3':
                    continue
                for sd in range(seeds):
                    r = play_fight(f, dk, sd, 'search', o)
                    recs.append(r)
            res['ablations']['%s/%s' % (label, dk)] = summarize(recs)
            if not quiet:
                print('ablation %s/%s %s' % (label, dk, json.dumps(res['ablations']['%s/%s' % (label, dk)])), flush=True)
    for label, o in (('the house\'s lampstone lantern (the splinter lights one pace more)', dict(lantern=1)),
                     ('a room one pace deeper', dict(room=1))):
        for dk in ('starter', 'lights'):
            recs = [play_fight(f, dk, sd, 'search', o) for f in fights if f['band'] != 'boss3' for sd in range(seeds)]
            res['ablations']['%s/%s' % (label, dk)] = summarize(recs)
    res['beam'] = beam_probe(max(1, seeds // 2))
    if not quiet:
        print('beam probe %s' % json.dumps(res['beam']), flush=True)
    # spikes: the starter deck plus one spike card, against the starter, in the elite and boss fights
    hard = [f for f in fights if f['band'] in ('elite', 'boss')]
    for dk in ['starter', 'starter+Temper', 'starter+Coursing', 'starter+Ripening', 'edges', 'edges+spike', 'walls',
               'walls+spike', 'lights', 'lights+spike']:
        recs = []
        for f in hard:
            for sd in range(seeds):
                recs.append(play_fight(f, dk, sd, 'search'))
        sm = summarize(recs)
        sm.update(growth(recs))
        res['spikes'][dk] = sm
        if not quiet:
            print('spike %-18s %s' % (dk, json.dumps(sm)), flush=True)
    # the last fight and the kit (story 7.4): the pin and two or three pieces, a built deck with its spike
    stowe = FIGHT['Aldous Stowe']
    for kit in (('dew', 'song'), ('colour', 'warmth'), ('dew', 'colour'), ('dew', 'song', 'colour'),
                ('song', 'colour', 'warmth')):
        for dk in ('edges+spike', 'walls+spike', 'lights+spike'):
            recs = [play_fight(stowe, dk, sd, 'search', dict(kit=kit, hp=ACT3_HP)) for sd in range(seeds)]
            sm = summarize(recs)
            res['kit']['%s/%s' % ('+'.join(kit), dk)] = dict(won=sm['won'], hp_lost_mean=sm['hp_lost_mean'],
                                                              turns_mean=sm['turns_mean'])
            if not quiet:
                print('kit %s/%s %s' % ('+'.join(kit), dk, json.dumps(res['kit']['%s/%s' % ('+'.join(kit), dk)])),
                      flush=True)
    res['population'] = dict(
        seeds='dev seeds 0 to %d of this sim (deck shuffle and arrival jitter keyed by fight name and seed)' % (seeds - 1),
        fights='%d fights: the story\'s 18 Act 1 fights, Salt-Eels (Act 2) and, for the kit only, Aldous Stowe (Act 3)'
               % len(fights),
        each_cell='19 fights x %d seeds = %d fights a player and deck' % (seeds, 19 * seeds),
        start='every fight starts at %d health with the named deck; no run, no rewards between fights' % HP,
        search='one turn, beam 10, every prefix scored after playing the dark\'s turn out; hidden strikes at their mean',
        wall_seconds=round(time.time() - t0),
    )
    with open(out_path, 'w') as fh:
        json.dump(res, fh, indent=1, sort_keys=True)
    return res


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--seeds', type=int, default=10)
    ap.add_argument('--trace')
    ap.add_argument('--deck', default='starter')
    ap.add_argument('--seed', type=int, default=0)
    ap.add_argument('--player', default='search')
    ap.add_argument('--out', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'results.json'))
    a = ap.parse_args()
    if a.trace:
        tr = []
        r = play_fight(FIGHT[a.trace], a.deck, a.seed, a.player, trace=tr)
        print('\n'.join(tr))
        print('result: %s, health %d, turns %d, dug %s, damage by channel %s' % (r['result'], r['hp'], r['turns'],
                                                                                  r['dug'], r['tally']))
        return
    run_table(a.seeds, a.out)


if __name__ == '__main__':
    main()
