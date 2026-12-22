D = F.DECKS['Bull Run']; D['Golden Parachute'] = 2; D['Too Big to Fail'] = 1
D = F.DECKS['Old Money']; D['Monopoly'] = 2; D['Hawk'] = 1; D['Hedgehog'] = 2; D['Hot Tip'] = 1; D['Golden Goose'] = 1; D['Night Owl'] = 1
D = F.DECKS['Vulture Fund']; D['Crash'] = 1; D['Hedgehog'] = 1
D = F.DECKS['Quick Money']; D['Overdraft'] = 1; D['Day Trader'] = 1
def rent2(f, me, attacker):
    if attacker.seat != me.seat:
        f.lose(attacker.seat, 2, me.card.name, me.id); f.gain(me.seat, 2, me.id)
C.CARDS['Monopoly'].any_attacks = rent2
