def sub(f, pairs):
    s = open(f).read()
    for a, b in pairs:
        assert s.count(a) >= 1, (f, a[:110]); s = s.replace(a, b)
    open(f, 'w').write(s)
sub('cats.js', [("g.clearRect(0, 0, w, h);", "g.clearRect(0, 0, w + 8, h + 8);"),
  ("if (s.c.width < w || s.c.height < h) { s.c.width = Math.max(w, s.c.width); s.c.height = Math.max(h, s.c.height); }", "if (s.c.width < w + 8 || s.c.height < h + 8) { s.c.width = Math.max(w + 8, s.c.width); s.c.height = Math.max(h + 8, s.c.height); }")])
sub('play.js', [
 ("[-46, 66, 'belly', 1], [104, 68, 'belly', -1]]", "[-40, 58, 'belly', 1], [112, 58, 'belly', -1]]"),
 ("X = dir * (48 + q ** 1.3 * (dir > 0 ? (you ? (L.phone ? 190 : 470) : 60) : 90)) * late", "X = (front ? 1 : dir) * ((front && you ? (L.phone ? 210 : 196) : 48) + q ** 1.3 * (front || dir > 0 ? (you ? (L.phone ? 120 : 330) : 60) : 90)) * late"),
 # hanging tag clear of a held cat when you lead
 ("tag(g, cx + tr * 2.3, cy - tr * .1, tr, '+1', { ring: 0, col: '#fff0b8' }); }\n", "tag(g, cx + tr * (you ? -2.6 : 2.3), cy - tr * .1, tr, '+1', { ring: 0, col: '#fff0b8' }); }\n"),
])
