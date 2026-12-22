import json
def edit(f, pairs):
    t=open(f,encoding='utf-8').read()
    for a,b in pairs:
        assert t.count(a)==1,(f,t.count(a),a[:90]); t=t.replace(a,b)
    open(f,'w',encoding='utf-8').write(t)
edit('rules.json',[('"sick": -1 }','"sick": -1, "leads": 2 }')])
edit('~/wt/cats/tests/cards/cats/test_cats_rules.py',[('"sick": E.SICK_POINTS}','"sick": E.SICK_POINTS, "leads": E.SLEEK_LEADS}')])
edit('paint/signs.ts',[
('''export type Sign = 'couch' ''','''/** The four kinds of cat, each a patch of felt with a picture of what the kind changes. */
export const PATCH = { sleek: '#23808f', fluffy: '#a9527f', scrappy: '#c25a2b', sneaky: '#453a75' } as const;
export type Kind = keyof typeof PATCH;

/** A brass tag as a cat wears it, `r` large; `won` in a rosette. */
function tag(g: Brush, x: number, y: number, r: number, n: number, won: boolean) {
  if (won) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      g.fillStyle = i % 2 ? '#e04b72' : '#f08fa9';
      g.fill(pathOf(ell(x + Math.cos(a) * r * 1.22, y + Math.sin(a) * r * 1.22, r * 0.42, r * 0.42)));
    }
    g.fillStyle = '#fff6e4';
    g.fill(pathOf(ell(x, y, r * 1.2, r * 1.2, 0, 40)));
  } else {
    g.fillStyle = '#7a4a20';
    g.fill(pathOf(ell(x, y, r * 1.14, r * 1.14, 0, 40)));
  }
  g.fillStyle = won ? '#f5cd55' : '#c79a5a';
  g.fill(pathOf(ell(x, y, r, r, 0, 40)));
  num(g, n, x, y, r * 1.36, won ? '#2a2236' : '#5a3a26');
}

export function patch(g: Brush, kind: Kind, leads = 2) {
  const R = rng(kind), felt = rr(-43, -43, 86, 86, 25), cream = '#fff4dc';
  g.save();
  g.lineCap = g.lineJoin = 'round';
  g.fillStyle = 'rgba(25,12,45,.4)';
  g.fill(rr(-44, -41, 92, 91, 28));
  g.fillStyle = cream;
  g.fill(rr(-48, -48, 96, 96, 29));
  gouache(g, felt, PATCH[kind], { tex: 0.4, near: [mix(PATCH[kind], '#ffffff', 0.8), mix(PATCH[kind], '#1d1238', 0.75)], n: 26, box: [-44, -44, 88, 88], R, w: 7, len: 34, a: 0.28, ang: 0.8 });
  if (kind === 'sleek') { // it leads, and is so much better
    num(g, `+${leads}`, -3, -9, 62, cream);
    g.strokeStyle = '#f5cd55';
    g.lineWidth = 9;
    g.stroke(pathOf([[-26, 30], [24, 30]], false));
    g.stroke(pathOf([[13, 19], [26, 30], [13, 41]], false));
  } else if (kind === 'fluffy') { // it goes home, whoever wins
    g.fillStyle = cream;
    g.fill(pathOf([[-27, -4], [27, -4], [27, 33], [-27, 33]]));
    g.strokeStyle = cream;
    g.lineWidth = 12;
    g.stroke(pathOf([[-33, -3], [0, -31], [33, -3]], false));
    g.fill(pathOf([[-30, -2], [0, -29], [30, -2]]));
    g.fillStyle = PATCH.fluffy;
    g.fill(pathOf(ell(0, 18, 12, 10.5))); // a paw in the door
    for (const [x, y] of [[-15, 4], [-5.5, -4], [5.5, -4], [15, 4]]) g.fill(pathOf(ell(x, y, 4.6, 6.4)));
  } else if (kind === 'scrappy') { // the small one wins
    tag(g, 13, -11, 24, 9, false);
    tag(g, -16, 17, 14.5, 3, true);
  } else { // who is it?
    g.save();
    g.beginPath();
    g.rect(-43, -43, 86, 82);
    g.clip();
    blanket(g, 0, 35, 0.66);
    g.restore();
  }
  g.restore();
}

export type Sign = Kind | 'couch' '''),
('''  clock: [-56, -68, 112, 124], 'clock-off': [-56, -68, 112, 124],
''' if False else '''dust: [-108, -104, 216, 208],
''','''dust: [-108, -104, 216, 208],
  sleek: [-50, -50, 100, 100], fluffy: [-50, -50, 100, 100], scrappy: [-50, -50, 100, 100], sneaky: [-50, -50, 100, 100],
'''),
('''/** One of the things above on a sheet of its own; `n` is the round on the clock. */''','''/** One of the things above on a sheet of its own; `n` is the round on the clock, or how much better a Sleek cat leads. */'''),
('''  else dust(g, 0, 0, 100);
  return c;''','''  else if (name === 'dust') dust(g, 0, 0, 100);
  else patch(g, name as Kind, n || undefined);
  return c;'''),
('''ell, furry, gouache, mix, pathOf,''','''ell, furry, gouache, mix, num, pathOf,'''),
])
