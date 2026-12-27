import pathlib
p = pathlib.Path("paint/signs.ts"); s = p.read_text()
def sub(a, b):
    global s
    assert s.count(a) == 1, (a, s.count(a)); s = s.replace(a, b)
sub("/** A brass tag as a cat wears it, `r` large; `won` in a rosette. */\nfunction tag(", '''/** The rosette of a show, `r` its middle: who has won hangs in it. `torn`: grey, in two halves. */
export function rosette(g: Brush, x: number, y: number, r: number, torn: boolean) {
  const [light, dark, deep] = torn ? ['#b9b3c4', '#8f879f', '#665d78'] : ['#f08fa9', '#e04b72', '#a92c55'];
  const whole = () => {
    for (const S of [-1, 1]) {
      g.fillStyle = S < 0 ? deep : dark;
      g.fill(pathOf([[S * r * 0.15, r * 0.7], [S * r * 0.95, r * 1.86], [S * r * 0.45, r * 1.68], [S * r * 0.1, r * 1.95], [-S * r * 0.45, r * 0.8]]));
    }
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU;
      g.fillStyle = i % 2 ? dark : light;
      g.fill(pathOf(ell(Math.cos(a) * r, Math.sin(a) * r, r * 0.32, r * 0.32)));
    }
    g.fillStyle = deep;
    g.fill(pathOf(ell(0, 0, r * 0.98, r * 0.98, 0, 40)));
    g.fillStyle = torn ? '#d9d4de' : '#fff6e4';
    g.fill(pathOf(ell(0, 0, r * 0.8, r * 0.8, 0, 40)));
    g.fillStyle = torn ? '#8f879f' : '#e0a52e'; // a paw
    g.fill(pathOf(curve([[0, -r * 0.08], [r * 0.34, r * 0.24], [r * 0.24, r * 0.48], [0, r * 0.42], [-r * 0.24, r * 0.48], [-r * 0.34, r * 0.24]])));
    for (const [a, b] of [[-0.44, -0.08], [-0.17, -0.38], [0.17, -0.38], [0.44, -0.08]]) g.fill(pathOf(ell(a * r, b * r, r * 0.13, r * 0.19)));
  };
  g.save();
  g.translate(x, y);
  if (!torn) whole();
  else for (const S of [-1, 1]) {
    const crack = [[0, -60], [6, -34], [-7, -18], [8, -2], [-6, 14], [7, 30], [0, 70]];
    g.save();
    g.translate(S * r * 0.2, S * r * 0.12);
    g.rotate(S * 0.16);
    g.clip(pathOf([...crack, [S * 90, 70], [S * 90, -60]]));
    whole();
    g.restore();
  }
  g.restore();
}

/** A brass tag as a cat wears it, `r` large; `won` in a rosette. */
export function tag(''')
p.write_text(s)
