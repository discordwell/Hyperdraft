import pathlib
p = pathlib.Path('~/wt/mend2-cats/src/table/games/cats.py'); s = p.read_text(encoding='utf-8')
def sub(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old)
    s = s.replace(old, new)
a = s.index('    def odd(place: int)'); b = s.index('    def couch() -> tuple')
s = s[:a] + '''    def odd(place: int) -> list[str]:
        """The cats that count there otherwise than one lying there."""
        there, out = h.lie[side][place], []
        for what, cats in (("as two", [c for c in there if as_many[place][c] == 2]), ("here too", [c for c in as_many[place] if c not in there])):
            if cats:
                out.append(f"{' and '.join(h.cats[c].name for c in cats)} count{'s' * (len(cats) == 1)} {what}.")
        return out

''' + s[b:]
sub('''        if each:
            worth, says = f"{worth}, {_points(p['couch'])}", [*says, f"Each is worth {_points(each)} as well."]
        return worth, " ".join(says + odd(E.COUCH))
''', '''        if each:
            worth, says = f"{worth}, {_points(p['couch'])}", [*says, f"Each is worth {_points(each)} as well."]
        return worth, " ".join(says + (odd(E.COUCH) if each or not jealous else []))
''')
sub('''        yield f"  hand: {' and '.join(held) or 'nobody'}; {say(h['library'])} more in the deck"
''', '''        yield f"  hand: {' and '.join(held) or 'nobody'}; {say(h['library'])} more in the deck, {say(h['comes'])} of them still to come"
''')
p.write_text(s, encoding='utf-8')
