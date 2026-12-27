import pathlib
p = pathlib.Path("games/cats/paint/marks.ts"); s = p.read_text()
def sub(a, b, n=1):
    global s
    assert s.count(a) == n, (a, s.count(a)); s = s.replace(a, b)
sub('''    fill(g, ell(26, 25, 21, 21), CREAM);
    fill(g, ell(26, 25, 17.5, 17.5), '#7a3a22');
    num(g, n, 26, 25, 29, CREAM);''', '''    fill(g, ell(23, 22, 26, 26), CREAM);
    fill(g, ell(23, 22, 22, 22), '#7a3a22');
    num(g, n, 23, 22, 38, CREAM);''')
sub('''    brass(g, 0, 9, 37, n ?? '');
    bow(g, 0, -31, 0.98);''', '''    brass(g, 0, 8, 41, n ?? '');
    bow(g, 0, -35, 0.9);''')
p.write_text(s)
