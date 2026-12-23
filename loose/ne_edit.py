p='$LEAD/reports/even/hearthstone.py'; s=open(p).read()
s=s.replace('''OUT = {}
IN = {}
''','''# What makes a deck what it is never leaves it. Everything else may, for any card of the class or for everybody that it holds fewer than two of.
SOUL = {c: set(x.split()) for c, x in {
    "Druid": "sapling_rite spring_rain forest_kirin awaken green_star the_woods_walk petal_beast shape_walker",
    "Hunter": "snare ambush jaws beetle_keeper beast_friend red_hunter pack_mother old_tracker horned_king pack_leader",
    "Mage": "echo mirror_twin moon_queen falling_star scroll_keeper star_charts sky_dancer",
    "Paladin": "loyal_hound banner_bearer muster candle_priestess drill_captain field_marshal castle_lord fox_guard",
    "Priest": "ash_reader soul_theft mercy_turned call_back ash_speaker whisper morning_star open_heart bell_ringer",
    "Rogue": "sleight grandmaster strike_force night_smuggler lone_shadow throat_cutter roof_runner twin_knives",
    "Shaman": "thunder_bolt five_stars tide_dragon tide_walker sun_shaman four_winds clear_sky wind_drummer",
    "Warlock": "feed_the_fire blood_rite burning_mare last_fire demon_gate all_burns ash_fiend",
    "Warrior": "smelt shield_rush forge_maiden pour ember_blade forge_master last_one_standing anvil_brute",
}.items()}
NEVER = {}                                          # deck: cards that never come in
OUT = {c: {k: n for k, n in x.items() if k not in SOUL[c]} for c, x in DECKS.items()}
IN = {c: {k: 2 - x.get(k, 0) for k, d in K.CARDS.items() if d.cls in (c, "Neutral") and d.kind in ("minion", "spell", "weapon") and not d.token
          and x.get(k, 0) < 2 and k not in NEVER.get(c, ())} for c, x in DECKS.items()}
if os.environ.get('CHOICES'):                       # a narrower list: {deck: [{card: copies out}, {card: copies in}]}
    import json
    for c, (o, i) in json.load(open(os.environ['CHOICES'])).items(): OUT[c], IN[c] = o, i
''')
s=s.replace('''        last = None; now = 0.
''','''        last = None; now = 0.; keep = [None, None]; burn = [None, None]; used = [[], []]; key = {c.id: c.key for x in g.sides for c in (*x.hand, *x.deck)}
''')
s=s.replace('''            g.blind = False; g.do(mv)
''','''            if keep[i] is None and g.phase == 'main': keep[i] = [key[c.id] for c in g.sides[i].hand if c.id not in drawn[i]]
            if mv.kind == 'burn' and burn[i] is None: burn[i] = key.get(mv.src)
            if mv.kind == 'play': used[i].append(key.get(mv.src, '?'))
            g.blind = False; g.do(mv)
''')
s=s.replace("turns=turns)\n","turns=turns, keep=keep, burn=burn, used=used)\n")
open(p,'w').write(s)
