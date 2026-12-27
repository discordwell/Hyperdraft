import pathlib
W = pathlib.Path('~/wt/mend2-cats/frontend/src/table/games/cats')
def edit(path, *subs):
    p = W / path; s = p.read_text(encoding='utf-8')
    for old, new in subs:
        assert s.count(old) == 1, (path, s.count(old), old[:90])
        s = s.replace(old, new)
    p.write_text(s, encoding='utf-8')
edit('layout.ts', ('      head: { x: 40, y: 396 + top + room * 0.3, u: 0.62 },', '      head: { x: 40, y: 396 + top + room * 0.3, u: Math.min(0.62, (90 + room * 0.3) / 110) }, // on a short phone smaller: its ears stay clear of the signs under their cat (`marks`)'))
s = (W / 'layout.test.ts').read_text()
s += '''
it('the signs under their cat on the sill are clear of the ears of your head of the house, on a short phone too', () => {
  for (const [w, h] of [[390, 800], [412, 760], [390, 700], [375, 623], [360, 596], [360, 560]]) for (const key of ['karen', 'reginald', 'mayhem3', 'gary', 'greg', 'zoomies']) {
    const { you: { head }, marks, s } = layoutOf(w, h), { size, head: [, y, , big] } = frameOf(key, 'sit'), ears = head.y + (y - 37 * big) * size * head.u * s;
    expect(ears, `${key} at ${w}x${h}`).toBeGreaterThanOrEqual(marks.foe.y + marks.high / 2);
  }
});
'''
(W / 'layout.test.ts').write_text(s)
