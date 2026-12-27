import pathlib
W = pathlib.Path('~/wt/mend2-cats')
def edit(path, *subs):
    p = W / path; s = p.read_text(encoding='utf-8')
    for old, new in subs:
        assert s.count(old) == 1, (path, s.count(old), old[:90])
        s = s.replace(old, new)
    p.write_text(s, encoding='utf-8')
edit('src/wiki/cats.py',
 ('{{tag:7}}', '{{tag:{ROOM}}}'), ('{{beaten:3/7}}3 of the 7 cats they may answer with beat yours.', '{{beaten:{BOWL}/{FULL}}}{BOWL} of the {FULL} cats they may answer with beat yours.'),
 ('{{points:6}}', '{{points:{BOWL}}}'), ('{{better:+3}}', '{{better:+{COUCH}}}'), ('{{points:16}}', '{{points:{FULL}}}'), ('{{deeds:+4}}', '{{deeds:+{SUN}}}'), ('{{basket:5}}', '{{basket:{ROOM}}}'),
 ('{{ticket:+4}}', '{{ticket:+{SUN}}}'), ('{{ticket:-3}}', '{{ticket:-{ILL}}}'), ('{{ticket:~+6}}', '{{ticket:~+{BOWL}}}'))
