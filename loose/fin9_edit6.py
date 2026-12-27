import pathlib
def edit(path, pairs):
    p = pathlib.Path(path); s = p.read_text()
    for a, b in pairs:
        assert s.count(a) == 1, (path, s.count(a), a)
        s = s.replace(a, b)
    p.write_text(s)
F='frontend/src/table/games/finance/'
edit(F+'Board.tsx', [("import { bellMove } from './words';", "import { bellMove } from './words';\nimport type { Who } from '../../types';")])
edit(F+'finance.css', [
("transform: translateX(-50%); animation: t-in .15s; }\n.fi-half::before", """transform: translateX(-50%); animation: t-in .15s; transition: scale .12s, background-color .12s, color .12s; }
.fi-half-word[data-on] { background: var(--gold); color: var(--ink-dark); scale: 1.18; box-shadow: 0 0 calc(26 * var(--u)) rgb(255 226 120 / .8); } /* let go now, it is done */
.fi-half::before"""),
])
edit(F+'Ending.tsx', [
("export function Ending({ won, words, cause, told, did, record, again, decks, back }: EndingProps<FinanceBoard>) {\n  const draw = did?.card.draw;\n",
"""export function Ending({ won, words, cause, told, did, table, record, again, decks, back }: EndingProps<FinanceBoard>) {
  const last = lastBlow(table.steps, won), its = last ? last.card : did?.card, says = last?.says ?? told;
"""),
("""          {draw && <span className="fi-last-did"><Fitted name={draw} debt={did!.card.debt ?? 0} /></span>}
          <div><p>{cause}</p>{told && <p>{told}</p>}</div>""", """          {its?.draw && <span className="fi-last-did"><Fitted name={its.draw} debt={its.debt ?? 0} /></span>}
          <div><p>{cause}</p>{says && <p>{says}</p>}</div>"""),
("import { imageOf } from './art';", "import { imageOf } from './art';\nimport { lastBlow } from './last';"),
])
pathlib.Path(F+'last.ts').write_text('''/** What took the last Capital of whoever is out. The frame names the last move, and that need not be it: a Magpie was used, and the Hyena beside it took what was left. */
import type { Step, Who } from '../../types';
import { inOrder } from './beat';
import type { Card, FinanceBoard } from './types';

type Raw = Parameters<typeof inOrder>[0][number];

/** In the order in which it was shown (`inOrder`). What the same thing took just before belongs to it. Null: nothing took it, somebody gave up. */
export function lastBlow(steps: readonly Step<FinanceBoard>[], won: boolean | null): { says: string; card: Card | undefined } | null {
  const step = [...steps].reverse().find((s) => s.by !== null && s.undoes === null), before = step && steps[step.n - 1]?.board;
  const out: Who = won ? 'foe' : 'you';
  if (won === null || !step || !before || step.board[out].capital > 0) return null;
  const cards = { ...before.cards, ...step.board.cards }, of = (r: Raw) => cards[r.by ?? ''] as Card | undefined;
  /** Two Hyenas are one thing, and so is the Debt of all who die at once. */
  const thing = (r: Raw) => (r.why === 'attack' ? `attack ${of(r)?.name}` : String(r.why));
  let left = before[out].capital, had = left, by: Raw[] = [];
  for (const r of inOrder(step.beats as unknown as Raw[], true)) {
    if (r.what !== 'capital' || r.seat !== out) continue;
    if (!by.length || thing(by[0]) !== thing(r)) [had, by] = [left, []];
    by.push(r);
    left += r.n ?? 0;
    if (left > 0) continue;
    const whose = won ? 'their' : 'your', name = of(r)?.name, dead = new Set(by.map((one) => one.by));
    const who = r.why === 'rate' ? `${won ? 'Their' : 'Your'} bill` : r.why === 'dry' ? 'Drawing from an empty library' : r.why === 'attack' ? name
      : r.why !== 'due' ? String(r.why) : dead.size > 1 ? `The Debt of ${dead.size} dead Traders` : `${name} dies, and its Debt`;
    return { says: `${who} takes ${whose} last ${had} Capital.`, card: of(r) ?? Object.values(cards).find((c) => c.name === r.why) };
  }
  return null;
}
''')
