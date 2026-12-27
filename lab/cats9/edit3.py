import pathlib
p = pathlib.Path('~/wt/mend2-cats/src/table/games/cats.py'); s = p.read_text(encoding='utf-8')
def sub(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old)
    s = s.replace(old, new)
sub('''        return [f"{h.cats[cat].name} counts {'as two' if n == 2 else f'as {n}' if n > 1 else 'here'}{'' if cat in h.lie[side][place] else ', from elsewhere' if n > 1 else ' too'}."
                for cat, n in as_many[place].items() if n != 1 or cat not in h.lie[side][place]]
''', '''        return [f"{h.cats[cat].name} counts {f'as {_many(n).lower()}' if cat in h.lie[side][place] else 'here too'}."
                for cat, n in as_many[place].items() if n != 1 or cat not in h.lie[side][place]]
''')
sub('''        worth, each = f"+{E.couch(h, side)}", h''', '''        worth, each = f"{E.couch(h, side):+}".replace("+0", "0"), h''')
sub('''"kind": "place", "key": place, "text": text}
''', '''"kind": "place", "key": place, "text": text}
            cards[f"{who}_points"]["number"] = E.score(h, side)
''')
p.write_text(s, encoding='utf-8')
