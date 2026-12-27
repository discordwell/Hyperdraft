import pathlib
p = pathlib.Path("paint/marks.ts"); s = p.read_text()
def sub(a, b, n=1):
    global s
    assert s.count(a) == n, (a, s.count(a)); s = s.replace(a, b)
sub("const w = name === 'plate' ? 96 + 16 * Math.max(0, (n?.length ?? 0) - 1) + (also.has('each') ? 18 : 0) : name === 'brass' || name === 'gift' ? (also.has('each') ? 112 : 100) : 100;",
    "const w = name === 'plate' ? 84 + 24 * Math.max(0, (n?.length ?? 0) - 1) + (also.has('each') ? 34 : 0) : name === 'brass' && also.has('each') ? 132 : 100;")
a = s.index("function plate("); b = s.index("function brass(")
s = s[:a] + '''function plate(g: Brush, w: number, n: string, many: boolean) {
  const right = w / 2 - (many ? 32 : 4), left = -w / 2 + 4, mid = (left + right) / 2, slab = rr(left, -39, right - left, 78, 14);
  gouache(g, slab, PAL.enamel, { tex: 0.25 });
  g.save();
  g.clip(slab);
  fill(g, [[left, -39], [mid + 14, -39], [mid - 18, 39], [left, 39]], 'rgba(255,255,255,.17)');
  g.restore();
  g.strokeStyle = '#f6f5ee';
  g.lineWidth = 4.5;
  g.stroke(rr(left + 3.5, -35.5, right - left - 7, 71, 11));
  num(g, n, mid - (many ? 2 : 0), 0, 62, '#ffffff');
  if (many) each(g, w / 2 - 25, 22);
}

''' + s[b:]
sub("num(g, n, x, y, r * (n.length > 2 ? 0.94 : n.length > 1 ? 1.16 : 1.5), INK);", "num(g, n, x, y, r * (n.length > 2 ? 0.94 : n.length > 1 ? 1.24 : 1.5), INK);")
sub("brass(g, many ? -8 : 0, also.has('theirs') ? -8 : many ? -3 : 0, also.has('theirs') ? 38 : 43, n ?? '');", "brass(g, many ? -w / 2 + 46 : 0, also.has('theirs') ? -8 : 0, also.has('theirs') ? 38 : 43, n ?? '');")
sub("if (many) each(g, w / 2 - 24, 25);\n  },\n  gift", "if (many) each(g, w / 2 - 25, 22);\n  },\n  gift")
a = s.index("  behind: (g) => {"); b = s.index("  sofa: (g, { also })")
s = s[:a] + '''  behind: (g) => {
    for (const [x, y, w, h, n] of [[16, -14, 56, 62, 9], [-25, 23, 42, 42, 3]] as const) {
      fill(g, [[x - w / 2 - 5, y - h / 2 - 5], [x + w / 2 + 5, y - h / 2 - 5], [x + w / 2 + 5, y + h / 2 + 5], [x - w / 2 - 5, y + h / 2 + 5]], CREAM);
      gouache(g, rr(x - w / 2, y - h / 2, w, h, 7), n === 3 ? PAL.enamel : '#5b75ba', { tex: 0.25 });
      if (n === 9) {
        g.save();
        g.translate(16, -23);
        g.scale(0.6, 1);
        hedge(g, 100);
        g.restore();
      }
      num(g, n, x, n === 9 ? y - 7 : y, h * 0.76, '#ffffff');
    }
  },
''' + s[b:]
sub("bowl(g, 0, to ? 32 : also.has('theirs') ? 26 : 30, to ? 80 : 94, 0.75, false);", "bowl(g, -3, to ? 32 : also.has('theirs') ? 26 : 30, to ? 76 : 86, 0.75, false);")
sub('''    bowl(g, 0, 8 - up, 88, 0.85, false);
    fill(g, ell(0, 1000, 1, 1), INK);
    g.fillStyle = '#231940';
    g.fill(rr(-40, -2 - up, 80, 42, 21));
    fill(g, ell(-24, 19 - up, 9, 9), '#ffd978');
    num(g, n ?? '', 12, 19 - up, 37, '#fff6e0');''', '''    bowl(g, -3, 6 - up, 84, 0.85, false);
    g.fillStyle = '#231940';
    g.fill(rr(-45, -7 - up, 90, 50, 25));
    fill(g, ell(-27, 18 - up, 9, 9), '#ffd978');
    num(g, n ?? '', 12, 18 - up, 47, '#fff6e0');''')
sub('''    fill(g, ell(0, 0, 40, 40, 0, 50), '#453a75');
    const star = Array.from({ length: 10 }, (_, i) => [Math.sin((i * TAU) / 10) * (i % 2 ? 14 : 32), -Math.cos((i * TAU) / 10) * (i % 2 ? 14 : 32)]);
    line(g, [...star, star[0]], GOLD_DARK, 7);
    fill(g, star, GOLD);
    crossed(g, 32);''', '''    const star = Array.from({ length: 10 }, (_, i) => [Math.sin((i * TAU) / 10) * (i % 2 ? 21 : 44), 2 - Math.cos((i * TAU) / 10) * (i % 2 ? 21 : 44)]);
    line(g, [...star, star[0]], GOLD_DARK, 7);
    fill(g, star, GOLD);
    for (const [c, w] of [['#6d1230', 17], [RED, 10]] as const) line(g, [[-33, -33], [33, 33]], c, w);''')
p.write_text(s)
