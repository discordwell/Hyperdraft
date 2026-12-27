import pathlib
W = pathlib.Path('~/wt/mend2-cats')
def edit(path, *subs):
    p = W / path; s = p.read_text(encoding='utf-8')
    for old, new in subs:
        assert s.count(old) == 1, (path, s.count(old), old[:90])
        s = s.replace(old, new)
    p.write_text(s, encoding='utf-8')
edit('src/table/games/cats.py',
 ('f"It is {h.next[side]} better, in the next trick alone."', 'f"{your} next cat is {h.next[side]} better, in the next trick alone."'),
 ('f"Each cat on it makes {whose} cats {head.couch_gives} better in a trick{', 'f"Each cat on {whose} couch makes {whose} cats {head.couch_gives} better in a trick{'),
 ('f"It helps nobody while {jealous} lies in {across} house."', 'f"{whose.capitalize()} couch helps nobody while {jealous} lies in {across} house."'),
 ('f"{_points(E.BOWL_POINTS)} for each cat. It holds', 'f"{_points(E.BOWL_POINTS)} for each cat at {whose} bowl. It holds'),
 ('f"{eat} eat here, and it holds {holds}: all', 'f"{eat} eat at {whose} bowl, and it holds {holds}: all'),
 ('f"{_points(sun)} for each cat in it."', 'f"{_points(sun)} for each cat in {whose} sunbeam."'),
 ('''    """What the signs between the two cats say, in words, for who points at them."""''', '''    """What the signs between the two cats say, in words, for who points at them. The text says all of it: it may stand without its name."""'''),
 ('("You lead", "Take a cat to one of your places. They answer it,', '("You lead", "You lead: take a cat to one of your places. They answer it,'),
 ('("They lead", "They take a cat to a place, and you answer it.")', '("They lead", "They lead: they take a cat to a place, and you answer it.")'),
 ('"Any place", "The winner says where both cats lie down."', '"Any place", "Both cats lie down at any place the winner says."'),
 ('f"The winner takes both cats home to {place}. On a tie the cat that led wins."', 'f"The {number} number wins, and the winner takes both cats home to {place}. On a tie the cat that led wins."'),
 ('return f"Cats still to come: {comes}", f"They come to your hand after round {E.HALF}."', 'return f"Your basket: {comes} to come", f"{_many(comes)} cat{\'s come\' if comes > 1 else \' comes\'} to your hand after round {E.HALF}."'),
 ('if stay else "It is empty."', 'if stay else "Your basket is empty."'),
 ('''    left = E.ROUNDS - h.round
    return (f"Round {min(h.round, E.ROUNDS)} of {E.ROUNDS}", "The match is over." if left < 0 else "This is the last round." if not left
            else f"{_many(left)} more round{'s' * (left != 1)} after this one.")''', '''    left, name = E.ROUNDS - h.round, f"Round {min(h.round, E.ROUNDS)} of {E.ROUNDS}"
    return name, f"{name}. " + ("The match is over." if left < 0 else "It is the last one." if not left else f"{_many(left)} more after it.")'''),
)
edit('tests/cards/cats/test_cats_table.py',
 ('r"(\\d+) eat here, and it holds (\\d+)"', 'r"(\\d+) eat at \\w+ bowl, and it holds (\\d+)"'),
 ('("last round" in clock["text"])', '("last one" in clock["text"])'))
