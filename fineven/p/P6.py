D = F.DECKS['Bull Run']; D['Golden Parachute'] = 2; D['Too Big to Fail'] = 1
D = F.DECKS['Old Money']; D['Monopoly'] = 2; D['Hawk'] = 1; D['Hedgehog'] = 2; D['Hot Tip'] = 1; D['Golden Goose'] = 1; D['Night Owl'] = 1
C.CARDS['Grizzly'].any_dies = lambda f, me, dead, debt: f.lose(dead.seat, 5, me.card.name, me.id) if dead.seat != me.seat else None
