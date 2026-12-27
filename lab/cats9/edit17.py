import pathlib
p = pathlib.Path('~/wt/mend2-cats/frontend/src/table/games/cats/layout.test.ts'); s = p.read_text()
a = s.index("it('the signs under their cat on the sill"); s = s[:a] + '''/** The top of a sitting cat's ears. */
const earsOf = (key: string, at: { y: number; u: number }, s: number) => { const { size, head: [, y, , big] } = frameOf(key, 'sit'); return at.y + (y - 37 * big) * size * at.u * s; };
const PHONES = [[390, 800], [412, 760], [390, 700], [375, 623], [360, 596], [360, 560]];

it('the ears of your head of the house are over no sign, on a short phone too', () => {
  for (const [w, h] of PHONES) for (const key of ['karen', 'reginald', 'mayhem3', 'gary', 'greg', 'zoomies']) {
    const { you: { head }, marks, rivals: { covered }, s } = layoutOf(w, h), ears = earsOf(key, head, s);
    expect(ears, `the signs under their cat, ${key} at ${w}x${h}`).toBeGreaterThanOrEqual(marks.foe.y + marks.high / 2);
    expect(ears, `who may lie under the blanket, ${key} at ${w}x${h}`).toBeGreaterThanOrEqual(covered.y + covered.h);
  }
});

it('their cat on the sill hides no part of the number of their couch', () => {
  for (const [w, h] of PHONES) for (const key of CATS) {
    const { foe: { signs: { couch }, sign }, stand, standU, s } = layoutOf(w, h), { size, head: [x, , , big] } = frameOf(key, 'sit'), ears = earsOf(key, { ...stand.foe, u: standU }, s);
    const right = stand.foe.x + (Math.abs(x) + 32 * big) * size * standU * s, r = sign * 0.55;
    expect(ears >= couch.y + r || right <= couch.x - r, `${key} at ${w}x${h}: ears ${ears}, right ${right}, number ${couch.x - r} ${couch.y + r}`).toBe(true);
  }
});
'''
p.write_text(s)
