d = '~/wt/mend2-cats/frontend/src/table/games/cats/'
s = open(d + 'index.tsx').read()
def sub(a, b):
    global s
    assert a in s, a
    s = s.replace(a, b, 1)
sub("couch: 'your couch', ", "couch: 'couch', ")
sub("  return `Now ${now}: ${parts.map(([what, n]: Part) => (what === 'number' ? n : `${n > 0 ? '+' : '−'}${Math.abs(n)} ${PARTS[what] ?? what}`)).join(', ')}.`;",
    "  const whose = trick && (trick.lead === id) === (trick.by === 'foe') && (trick.lead === id || trick.answer === id) ? 'their' : 'your';\n"
    "  return `Now ${now}: ${parts.map(([what, n]: Part) => (what === 'number' ? n : `${n > 0 ? '+' : '−'}${Math.abs(n)} ${what === 'couch' ? `${whose} ` : ''}${PARTS[what] ?? what}`)).join(', ')}.`;")
open(d + 'index.tsx', 'w').write(s)
s = open(d + 'Marks.test.tsx').read()
sub("import { beatenBy } from './bets';\n", "import { beatenBy } from './bets';\nimport game from './index';\n")
sub("it('by how many of those", """it('what makes a cat stronger is said of the couch it comes from, theirs or yours', () => {
  const card = { name: 'Pomf', kind: 'cat', key: 'pomf', breed: 'fluffy', says: '' }, parts = [['number', 8], ['couch', 22]];
  const now = (trick: object, id: string) => game.about!(card as never, id, { trick, marks: { mine: { number: 30, parts } } } as never)?.now;
  for (const [by, lead, answer] of [['foe', 'your', 'their'], ['you', 'their', 'your']]) {
    const trick = { by, lead: 'lead', number: 30, parts, answer: 'answer', answer_number: 30, answer_parts: parts };
    expect([now(trick, 'lead'), now(trick, 'answer'), now(trick, 'mine')]).toEqual([`Now 30: 8, +22 ${answer} couch.`, `Now 30: 8, +22 ${lead} couch.`, 'Now 30: 8, +22 your couch.']);
  }
});

it('by how many of those""")
open(d + 'Marks.test.tsx', 'w').write(s)
