import pathlib
W = pathlib.Path('~/wt/mend2-cats')
def edit(path, *subs):
    p = W / path; s = p.read_text(encoding='utf-8')
    for old, new in subs:
        assert s.count(old) == 1, (path, s.count(old), old[:90])
        s = s.replace(old, new)
    p.write_text(s, encoding='utf-8')
edit('src/wiki/cats.py',
 ('''        ("Must I use a power that asks me?", "Where it says “may”, no. The button at the clock says no."),
''', '''        ("Must I use a power that asks me?", "Where it says “may”, no. The big button then says “Take nobody” or the like."),
'''),
 ('''        "Where: {{sofa}}the couch, {{sun}}the sunbeam, {{dish}}the bowl, {{quilt}}the hand. Behind a hedge it is their house: {{sofa:theirs}}their couch. "
        "With an arrow somebody goes there: {{quilt:to}}back to the hand.",
''', '''        "Where: {{sofa}}the couch, {{sun}}the sunbeam, {{dish}}the bowl, {{quilt}}the hand. Behind a hedge it is their house: {{sofa:theirs}}their couch, {{head:theirs}}a cat of theirs. "
        "With an arrow somebody goes there: {{quilt:to}}back to the hand. With a plus it counts there as well, {{sofa:also}}, and with a cross it helps nobody, {{sofa:theirs none}}.",
'''),
 ('''        "And: {{signpost}}you say where, {{peek}}you see their hand, {{secret}}nobody is told the place, {{hushed}}the other cat's power does nothing.",
    ), (
''', '''        "And: {{signpost}}you say where, {{peek}}you see their hand, {{peek:quilt}}they see yours, {{secret}}nobody is told the place, {{hushed}}the other cat's power does nothing.",
        "In a trick: {{tag:7}}how good a cat is now. {{sleek}}Sleek, {{fluffy}}Fluffy, {{scrappy}}Scrappy and {{sneaky}}Sneaky are the four breeds. {{high}}The bigger number wins, "
        "or {{low}}the smaller, when a Scrappy cat leads. {{brass:=}}The numbers are the same: the cat that led wins. {{beaten:3/7}}3 of the 7 cats they may answer with beat yours.",
        "At a place: {{points:6}}the points it gives now, {{better:+3}}how much better the couch makes the cats of its house, {{mouths}}how many eat at the bowl and how many it holds, "
        "{{ring}}the place this trick is for.",
        "Beside a house: {{points:16}}all its points, {{deeds:+4}}those of them that come from what cats do. By your hand: {{basket:5}}how many cats still come to it, {{clock}}how far the match is.",
        "While you hold a cat over a place: {{ticket:+4}}what it brings, green when that is good for you and {{ticket:-3}}red when it is not. {{ticket:~+6}}That is what it mostly brings: it hangs on a cat you cannot see. "
        "{{rosette}}If you win the trick, {{torn}}if they do, {{head:?}}you choose something then, {{head:? theirs}}they choose.",
    ), (
'''),
 ('''        ("What does the rosette with two numbers say?", "Which number wins this trick: the one in the rosette. It is the smaller one when a Scrappy cat leads."),
''', '''        ("Why do the signs of their cats have a hedge?", "“You” is always who reads. On a cat that works for their house, your couch is theirs."),
'''),
)
edit('frontend/src/table/games/cats/cats.css',
 (""".cats-ending { position: absolute; inset: 0; --felt""", """/* The room behind it stands as it stood, and tells of every cat, place and number as before: only what lies on the page itself is in the way. */
.t-table[data-game=cats] .t-ending { pointer-events: none; }
.t-ending .cats-end-lap > * { pointer-events: auto; }
.cats-ending { position: absolute; inset: 0; --felt"""),
 (""".cats-patch[data-idle] { opacity: .5; }
""", """.cats-patch[data-idle] { opacity: .5; }
.cats:not([data-asking]) .cats-thing[data-where=house] .cats-patch { pointer-events: auto; } /* a cat that lies has it at its chest, half outside of its box: it is that cat's, and not the floor's */
"""),
)
