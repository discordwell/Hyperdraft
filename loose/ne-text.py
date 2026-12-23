from pathlib import Path
G = Path('src/table/guides/hearthstone')
def put(f, *pairs):
    s = (G / f).read_text()
    for a, b in pairs:
        assert s.count(a) == 1, (f, a); s = s.replace(a, b)
    (G / f).write_text(s)
put('druid.md', ("Sapling Rite above all: matches begun with it were won 10 more in 100 than the others. Put Grandfather Tree and Shape Walker back (about 20 fewer).\n\nBurn a giant first, The Old River or Red Sky Dragon. Not The Green Star.",
    "Sapling Rite above all: matches begun with it were won 9 more in 100 than the others. Put Shape Walker back (10 fewer).\n\nBurn something dear first: Awaken, The Old River or The Green Star."))
put('hunter.md', ("Beetle Keeper (8 more matches won in 100) and Mother of the Pack. Put Aimed Shot and Blade Rat back (10 and 7 fewer): they want a table that stands first.",
    "Beetle Keeper (6 more matches won in 100). Put Aimed Shot and Beast Friend back (8 and 6 fewer): they want a Beast that stands first."))
put('mage.md', ("Star Charts (15 more matches won in 100), then Rising Tide and Lantern Goblin. The Moon Queen is worth her place too.\n\nBurn Temple Guardian or Cloud Reader first. Falling Star is a poor first burn: it does as much later, when it counts.",
    "Star Charts (13 more matches won in 100), then Moonlit Warden, Smoke Drinker and Rising Tide. Put Mirror Twin back (10 fewer).\n\nBurn Moonlit Warden, Lantern Goblin or Temple Guardian first. Falling Star does as much later, when it counts."),
    ("of the matches that end within seven turns each you win one in three, of the longer ones half and more.", "of the matches that end within seven turns each you win four in ten, of the longer ones more than six."))
put('paladin.md', ("Put Muster and Break of Day back: they want a side that stands, and cost about 10 in 100 in the first hand.",
    "Put Lay Down Arms and Muster back (7 and 6 fewer): the one waits for a giant, the other for a side that stands."))
put('priest.md', ("Nothing in particular: no card made a clear difference here. Take the cheap ones, Smoke Drinker first.",
    "Smoke Drinker and Last Rites (5 more matches won in 100 each). Put Mercy Turned back (7 fewer)."),
    ("those that end within seven only one in three.", "those that end within seven only one in four."))
put('rogue.md', ("Out of the Dark, to burn (7 more matches won in 100), and The Lone Shadow. Put Quick Hands and Smoke Bomb back (7 fewer each): there is nothing yet to use them on.\n\nDo not burn Silent Visitor first.",
    "Night Smuggler and Silent Visitor (5 and 4 more matches won in 100). Put Red Cut back (8 fewer): it wants a card before it.\n\nBurn Out of the Dark or Smoke Bomb first."),
    ("you win six in ten, those of ten turns each and more one in four.", "you win two in three, those of ten turns each and more three in ten."))
put('shaman.md', ("Eye of the Storm, to burn first (12 more matches won in 100), and Four Winds. Thunderbolt is a poor first burn (10 fewer): its Ember wants something to hit.",
    "Smoke Drinker (4 more matches won in 100). Put Stone Elder and Five Stars back (10 and 9 fewer): there is nothing yet to dim.\n\nBurn Mirror Maiden or Eye of the Storm first (9 and 5 more). Thunderbolt is a poor first burn (7 fewer): its Ember wants something to hit."))
put('warlock.md', ("Pyre Tender (12 more matches won in 100) and Feed the Fire (9 more).", "Feed the Fire (14 more matches won in 100) and Pyre Tender (8 more)."))
put('warrior.md', ("Ashborn Falconer (11 more matches won in 100), then Stone Breaker.\n\nBurn something dear first, Red Sky Dragon before The Old River.",
    "Red Sky Dragon and Ashborn Falconer (6 and 5 more matches won in 100).\n\nBurn something dear first: Red Sky Dragon or The Old River."),
    ("you win more than half of the matches that end in the eighth or ninth turn, and four in ten of the longer ones.", "you win six in ten of the matches that end before your tenth turn, and one in three of the longer ones."))
put('game.md', ("It loses two in three of the matches that end within seven turns each, so hurry.", "It loses six in ten of the matches that end within seven turns each, so hurry."),
    ("of the matches that end within seven turns each it wins one in three, of those of ten turns each and more seven in ten.", "of the matches that end within seven turns each it wins one in four, of those of ten turns each and more seven in ten."),
    ("it wins six in ten of the matches that end within seven turns each and one in four of those of ten turns each and more.", "it wins two in three of the matches that end within seven turns each and three in ten of those of ten turns each and more."))
