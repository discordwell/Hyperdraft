D='~/wt/scp/frontend/src/table/games/scp/'
def edit(f,*pairs):
    s=open(D+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,a,s.count(a)); s=s.replace(a,b)
    open(D+f,'w').write(s)
edit('marks.tsx',
 ('''  burn: <path d="M6 9V21H18V13M6 9C8 9 7.6 5.4 9.6 2.6 10 5.6 13 5.2 12.6 8.8 14 8.4 14.2 7 14.2 5.8 17 8 18 10.4 18 13" />,''',
  '''  // a card half burnt away: solid and ragged, so that nobody takes it for the open flame of heat, however small
  burn: <><path fill="currentColor" d="M5 22V13L8 9.6 10.4 13 13.2 8 15.8 11.6 19 9V22Z" /><path d="M8.4 4.6V4.7M13.6 2.4V2.5M17.6 5V5.1" /></>,'''))
edit('Face.tsx',
 ('''{!!card.bite && <span className="scp-n-heat"><Sign is={card.door === 'shot' ? 'burn' : 'heat'} />{card.bite}</span>}</>;''',
  '''{!!card.bite && (card.door === 'shot' ? <span className="scp-n-burn"><Sign is="burn" />−{card.bite}</span> : <span className="scp-n-heat"><Sign is="heat" />+{card.bite}</span>)}</>;'''))
edit('scp.css',('.scp-n-heat { color: #d0163a; }','.scp-n-heat { color: #d0163a; }\n.scp-n-burn { color: #a34a00; }'),
 ('.scp-reveal-what[data-way=bad] { background: #c2183a; color: #fff; }','''.scp-reveal-what[data-way=bad] { background: #c2183a; color: #fff; }
.scp-reveal-what small { max-width: 22em; margin-left: .5em; font-size: .5em; line-height: 1.15; }'''))
edit('words.ts',
 ('''  n: number;
  burned: string[];
}''','''  n: number;
  burned: string[];
  /** How many cards it costs the thieves, whatever else came of it. */
  burns: number;
}'''),
 ('''/** What was behind the last door, and what came of it, as one thing to look at. */
function opened(raw: Raw, step: Step<Scp>, board: Scp): Shown | null {
  const card = raw.card as string | null, all = step.beats as unknown as Raw[], after = all.slice(all.indexOf(raw) + 1);
  if (!card || !(card in step.board.cards)) return null;
  const until = after.findIndex((b) => b.what === 'open' || b.what === 'run' || b.what === 'turn');
  const here = until < 0 ? after : after.slice(0, until), find = (what: string) => here.find((b) => b.what === what);
  const steal = find('steal'), lie = find('lie'), burn = here.find((b) => b.what === 'burn' && b.why === 'lie');
  const burned = (burn?.cards as string[] | undefined) ?? [];
''','''/** What came of the card turned up in this beat, up to the next one: the cards it burns are shown with it. */
const UNTIL = ['open', 'lock', 'run', 'turn'];
function cameOf(raw: Raw, all: Raw[]): { here: Raw[]; burned: string[]; burns: number } {
  const after = all.slice(all.indexOf(raw) + 1), until = after.findIndex((b) => UNTIL.includes(b.what));
  const here = until < 0 ? after : after.slice(0, until), fires = here.filter((b) => b.what === 'burn');
  return { here, burned: fires.flatMap((b) => (b.cards as string[] | undefined) ?? []), burns: fires.reduce((n, b) => n + Number(b.n ?? 0), 0) };
}

/** What was behind the last door, and what came of it, as one thing to look at. */
function opened(raw: Raw, step: Step<Scp>, board: Scp): Shown | null {
  const card = raw.card as string | null;
  if (!card || !(card in step.board.cards)) return null;
  const { here, burned, burns } = cameOf(raw, step.beats as unknown as Raw[]), find = (what: string) => here.find((b) => b.what === what);
  const steal = find('steal'), lie = find('lie');
'''),
 ('''n: Number(steal?.worth ?? lie?.n ?? burn?.n ?? 0),
    burned, set''','''n: Number(steal?.worth ?? lie?.n ?? burns),
    burned, burns, set'''),
 ('''    case 'lock': return {
      kind: 'reveal', shows: b.card as string, outcome: 'locked', sound: 'block', place: b.place as string, n: Number(b.worth), burned: [],
      says: `${name(b.card)} is locked up: ${b.worth}`,
    } satisfies Shown;
''','''    case 'lock': {
      const { burned, burns } = cameOf(b, all);
      return {
        kind: 'reveal', shows: b.card as string, outcome: 'locked', sound: 'block', place: b.place as string, n: Number(b.worth), burned, burns,
        set: burned.length ? without(board, burned) : undefined, says: `${name(b.card)} is locked up: ${b.worth}`,
      } satisfies Shown;
    }
'''),
 ('''      if (b.why === 'lie' && before.some((x) => x.what === 'open')) return null; // shown with what burned them
''','''      const turned = before.findLast((x) => UNTIL.includes(x.what));
      if (turned && (turned.what === 'open' || turned.what === 'lock') && known(after.cards[turned.card as string])) return null; // shown with what burned them
'''))
edit('Reveal.tsx',
 ('''          {!points && shown.n > 0 && <i>{shown.outcome === 'lie' ? '' : 'burns '}−{shown.n}</i>}
        </span>
''','''          {!points && shown.n > 0 && <i>{shown.outcome === 'lie' ? '' : 'burns '}−{shown.n}</i>}
        </span>
        {points && shown.burns > 0 && <span className="scp-reveal-what" data-way={sideOf(board, 'guards') === 'you' ? 'good' : 'bad'}><Sign is="burn" />−{shown.burns}<small>{card.text}</small></span>}
'''))
edit('words.test.ts',("import { beat } from './words';","import { beat, type Shown } from './words';"))
s=open(D+'words.test.ts').read()+'''
// The Helpful Knife burns two cards of whoever steals it. The great picture said "Stolen +1" and no more, and two cards were gone (2026-12-22).
it.each([
  ['stolen', [{ what: 'open', place: 'cell/1', card: 'k1' }, { what: 'steal', card: 'k1', worth: 1 }]],
  ['locked', [{ what: 'lock', place: 'cell/1', card: 'k1', worth: 1 }]],
])('says with a monster that is %s how many cards it burns', (outcome, first) => {
  const before = board(['a', 'b', 'c', 'd']), beats = [...first, { what: 'burn', cards: ['a', 'b'], n: 2, why: 'card' }];
  const step = { n: 1, by: 'you', kind: 'open', label: '', source: null, targets: [], undoes: null, beats, board: board(['c', 'd']) } as unknown as Step<Scp>;
  const shown = played(step, before, beat);
  expect(shown).toHaveLength(1);
  expect(shown[0].beat as Shown).toMatchObject({ outcome, n: 1, burns: 2, burned: ['a', 'b'] });
  expect(shown[0].board.you.hand_size).toBe(2);
});
'''
open(D+'words.test.ts','w').write(s)
