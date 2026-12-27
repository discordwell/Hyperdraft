import pathlib
root = pathlib.Path(".")
def edit(name, *subs):
    p = root / name; s = p.read_text()
    for a, b in subs:
        assert s.count(a) == 1, (name, a[:90], s.count(a)); s = s.replace(a, b)
    p.write_text(s)
edit("Signs.tsx",
 ("import { Fragment, type CSSProperties, type ReactNode } from 'react';", "import { Fragment, type CSSProperties } from 'react';"),
 ("import { betAt, betOf, between, outcomes, rivalsSay, signed,", "import { beatenBy, betAt, betOf, between, outcomes, signed,"),
 ("import type { Area } from './layout';\n", "import type { Area } from './layout';\nimport { Mark } from './Marks';\n"),
 ("""/** A ticket with what a move would change here: green when that is good for you, red when it is not. `by` null: it cannot
 * be told. `when` is the end of the trick it is for. */
function Ticket({ by, who, kind = 'points', when, children }: { by: Span | null; who: Who; kind?: 'points' | 'better'; when?: string | null; children: string }) {
  return (
    <span className="cats-ticket" data-way={by ? wayOf(by, who) : 'open'} data-kind={kind}>
      {when && <small>{when}</small>}
      <b>{children.split(' to ').map((n, i) => <Fragment key={i}>{i > 0 && <small>to</small>}<Num size="1em">{n}</Num></Fragment>)}</b>
    </span>
  );
}

const WINS: Record<Who, string> = { you: 'you win', foe: 'they win' };
const ASKS: Record<Who, string> = { you: 'you choose', foe: 'they choose' };
""", """/** The end of a trick a ticket is for: its sign, and how it is read aloud. */
type When = readonly [sign: string, words: string];
const WINS: Record<Who, When> = { you: ['rosette', 'you win'], foe: ['torn', 'they win'] };
const ASKS: Record<Who, When> = { you: ['paw', 'you choose'], foe: ['paw:theirs', 'they choose'] };

/** A ticket with what a move would change here: green when that is good for you, red when it is not. `by` null: it cannot be told. */
function Ticket({ by, who, kind = 'points', when, size, children }: { by: Span | null; who: Who; kind?: 'points' | 'better'; when?: When | null; size?: number; children: string }) {
  return (
    <span className="cats-ticket" data-way={by ? wayOf(by, who) : 'open'} data-kind={kind} role="img" aria-label={when ? `${when[1]} ${children}` : children}>
      {when && <Mark of={when[0]} size={size ?? 24} />}
      <b>{children.split(' to ').map((n, i) => <Fragment key={i}>{i > 0 && <Num size=".8em">…</Num>}<Num size="1em">{n}</Num></Fragment>)}</b>
    </span>
  );
}
"""),
 ("function Torn({ bet, who }: { bet: Bet; who: Who }) {", "function Torn({ bet, who, size }: { bet: Bet; who: Who; size: number }) {"),
 ("<Ticket key={e.if} by={e.by} who={who} when=", "<Ticket key={e.if} by={e.by} who={who} size={size} when="),
 ("<Torn bet={bet} who={who} />", "<Torn bet={bet} who={who} size={Math.max(24, size * 0.36)} />"),
 (", say = rivalsSay(all, blanket, held, (key) => board.cards[`~${key}`]?.name ?? 'one of theirs');", ", told = beatenBy(all);"),
 ("  const line = Math.min(20, box.h * 0.22, box.w * 0.125), room", "  const line = Math.max(24, Math.min(34, box.h * 0.27)), room"),
 ("      <b style={{ fontSize: Math.max(12, line * 0.94) }}>{say}</b>\n", """      {(held || !blanket) && ( // it is beaten by so many of them; by none: it wins
        <b data-look="rivals" role="img" aria-label={`beaten by ${told}`}><Mark of={told.startsWith('0/') ? 'rosette' : 'torn'} size={line} /><Num size={line * 0.72}>{told}</Num></b>
      )}
"""),
 ("""export function Paper({ children, className = '', of, style }: { children: ReactNode; className?: string; of?: string; style?: CSSProperties }) {
  return <span className={`cats-paper ${className}`} data-of={of} style={style}>{children}</span>;
}
""", ""),
)
s = (root/"Signs.tsx").read_text().rstrip() + "\n"; (root/"Signs.tsx").write_text(s)
p = root / "bets.ts"; s = p.read_text(); i = s.index("/** Said over the faces, in the fewest words that are true. */")
s = s[:i] + '''/** By how many of those it may meet a cat is beaten: "3/10"; "3-5/10" where some of them may or may not. */
export function beatenBy(rivals: readonly Rival[]): string {
  const sure = rivals.filter(([, , b]) => b).length, may = rivals.filter(([, , b]) => b === null).length;
  return `${sure}${may ? `-${sure + may}` : ''}/${rivals.length}`;
}
'''
p.write_text(s)
edit("index.tsx",
 ("import { BREEDS } from './Signs';", "import { withSigns } from './Marks';\nimport { BREEDS } from './Signs';"),
 ("""  return `Now ${now}: ${parts.map(([what, n]: Part) => (what === 'number' ? n : `${n > 0 ? '+' : '−'}${Math.abs(n)} ${PARTS[what] ?? what}`)).join(', ')}`;
}
""", """  return `Now ${now}: ${parts.map(([what, n]: Part) => (what === 'number' ? n : `${n > 0 ? '+' : '−'}${Math.abs(n)} ${PARTS[what] ?? what}`)).join(', ')}.`;
}

/** How a cat of the hand would do as an answer, where that is known, and why. */
function wouldDo(id: string, { marks }: CatsBoard): string | null {
  const { wins, number, against, why } = marks[id] ?? {};
  if (wins == null || number == null || against == null) return null;
  const end = `It ${wins ? 'wins' : 'loses'} ${number} to ${against}`;
  return why === 'tie' ? `${end}: on a tie the cat that led wins.` : why === 'power' ? `It ${wins ? 'wins' : 'loses'} by ${wins ? 'its' : 'their'} power, whatever the numbers.` : why === 'smaller' ? `${end}: the smaller number wins.` : `${end}.`;
}
"""),
 ("    const now = madeOf(id, board);\n    return { line: `${BREEDS[card.breed]}: ${card.breed_text}`, text: now ? `${card.text} ${now}.` : card.text, flavour: card.flavor };",
  "    return { line: `${BREEDS[card.breed]}: ${card.breed_text}`, text: card.says, now: [madeOf(id, board), wouldDo(id, board)].filter(Boolean).join(' ') || undefined, flavour: card.flavor };"),
 ("    if (card.kind !== 'cat') return { text: card.text, flavour: card.flavor };", "    if (card.kind !== 'cat') return { text: card.says ?? card.text, flavour: card.flavor };"),
 ("  calmDeck: true,", "  signs: withSigns,\n  terms: rules.words,\n  plain: Object.keys(rules.words), // they are in most sentences: one that is held open says them, one after another\n  calmDeck: true,"),
 ("  reads: () => false, // what a cat does stands on the paper beside it", "  reads: () => false, // what a cat does stands under it in signs"),
)
