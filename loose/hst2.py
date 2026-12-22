import sys, random; sys.path.insert(0,'~/wt/hearthstone')
exec(open('/tmp/hst.py').read().split("if __name__")[0])
def d1():
    game, me, foe = table("Priest", "Mage"); g = game.core; s, f = g.sides
    s.deck, f.deck = [], []; s.life, f.life, s.mana, g.turn = 2, 12, 1, 36
    hold(game, me, "whisper", "red_sky_dragon", "paper_ward"); lay(game, foe, "moonlit_warden"); s.hand[2] = s.hand[2]._replace(less=1)
    stand(game, me, "bell_ringer"); stand(game, me, "moonlit_warden"); stand(game, foe, "cloud_reader"); stand(game, foe, "lantern_goblin")
    return game
def d2():
    """Moon Queen's 6 against 6 life"""
    game, me, foe = table("Paladin", "Mage"); g = game.core; s, f = g.sides
    s.life, s.mana, g.turn = 6, 8, 24; f.life, f.armor = 24, 22
    stand(game, foe, "moon_queen"); stand(game, foe, "stone_breaker"); 
    hold(game, me, "coal_thrower", "muster", "loyal_hound", "banner_bearer"); lay(game, me, "muster", "castle_lord", "banner_bearer", "drill_captain", "candle_priestess")
    for _ in range(2): stand(game, me, "retainer")
    return game
def d3():
    """old_river & stone"""
    game, me, foe = table("Rogue", "Hunter"); g = game.core; s, f = g.sides
    s.life, s.mana, g.turn = 16, 5, 13; f.life = 3
    hold(game, me, "roof_runner", "twin_knives"); lay(game, me, "night_smuggler", "ashborn_falconer", "ashborn_falconer", "stone_breaker")
    lay(game, foe, "jaws", "spirit_steed", "ashborn_falconer", "pack_mother"); lay(game, foe, "powder_keg", "ambush", down=True)
    for k in ("pack_leader", "trapper", "hearth_keeper", "hound"): stand(game, foe, k)
    return game
old = replace(LEVELS['hard'], sure=0); new = LEVELS['hard']
for f in (d1, d2, d3):
    game = f(); e = Eyes(game.core); print(f.__name__, 'win', e.winning(6000), 'idle dies', e.dies(e.world, 4000), 'way', e.ways_out(e.world, 12000, 1))
    for name, l in (('old', old), ('new', new)):
        r = []
        for s in range(8):
            g, b = turn(game, l, s); e = Eyes(b); r.append(g.over and g.winner == 0 or not e.dies(e.world, 6000))
        print('  ', name, 'stands in', sum(r), 'of 8')
