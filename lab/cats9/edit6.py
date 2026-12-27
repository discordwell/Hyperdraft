import pathlib
R = pathlib.Path('~/wt/mend2-cats/frontend/src/table/games/cats')
def edit(name, *subs):
    p = R / name; s = p.read_text(encoding='utf-8')
    for old, new in subs:
        assert s.count(old) == 1, (name, s.count(old), old[:90])
        s = s.replace(old, new)
    p.write_text(s, encoding='utf-8')

edit('paint/marks.ts',
 ("""  friend: (g) => {
    basket(g, -6, 42, 80, false);
    face(g, -8, -8, 23);""", """  friend: (g, { also }) => {
    basket(g, -6, 42, 80, false);
    face(g, -8, -8, 23, also.has('theirs') ? GREY : GINGER);"""),
 ("""    const up = also.has('theirs') ? -8 : 0;
    puffs(""", """    const up = also.has('theirs') ? -8 : 0, coat = up ? GREY : GINGER;
    puffs("""),
 ("    runs(g, 3, -2 + up, 1);\n", "    runs(g, 3, -2 + up, 1, coat);\n"),
 ("      runs(g, -4, -18, 0.78, '#7d86a8');", "      runs(g, -4, -18, 0.78, GREY);"),
 ("    face(g, 13, 4, 27, '#7d86a8');", "    face(g, 13, 4, 27, GREY);"),
 ("n ? 35 : up ? 38 : 43, up ? '#7d86a8' : GINGER);", "n ? 35 : up ? 38 : 43, up ? GREY : GINGER);"),
 ("RED = '#d8395c', GINGER = '#e8924a';", "RED = '#d8395c', GINGER = '#e8924a', GREY = '#7d86a8'; // ginger is yours, grey is theirs"),
)
edit('Signs.tsx',
 ("""import { beatenBy, betAt, betOf, between, outcomes, signed, takes, usually, wayOf, type Bet, type Change, type Rival, type Span } from './bets';
""", """import { beatenBy, betAt, betOf, between, outcomes, rivalsSay, signed, takes, ticketSays, usually, wayOf, type Bet, type Change, type Rival, type Span } from './bets';
"""),
 ("""/** The end of a trick a ticket is for: its sign, and how it is read aloud. */
type When = readonly [sign: string, words: string];
const WINS: Record<Who, When> = { you: ['rosette', 'you win'], foe: ['torn', 'they win'] };
const ASKS: Record<Who, When> = { you: ['paw', 'you choose'], foe: ['paw:theirs', 'they choose'] };

/** A ticket with what a move would change here: green when that is good for you, red when it is not. `by` null: it cannot be told. */
function Ticket({ by, who, kind = 'points', when, size, children }: { by: Span | null; who: Who; kind?: 'points' | 'better'; when?: When | null; size?: number; children: string }) {
  return (
    <span className="cats-ticket" data-way={by ? wayOf(by, who) : 'open'} data-kind={kind} role="img" aria-label={when ? `${when[1]} ${children}` : children}>""",
 """/** What a card of the board that is a sign says (`stake`, `you_sunbeam`): on the element that draws it, or its number, so that both say the same. */
export function useSaid(id: string): { role: 'img'; 'aria-label': string | undefined; 'data-say': string | undefined } {
  const card = usePlay<CatsBoard>().board.cards?.[id];
  return { role: 'img', 'aria-label': card?.name, 'data-say': card?.text };
}

/** The end of a trick a ticket is for: its sign, and how it is read aloud. */
type When = readonly [sign: string, words: string];
const WINS: Record<Who, When> = { you: ['rosette', 'you win'], foe: ['torn', 'they win'] };
const ASKS: Record<Who, When> = { you: ['head:?', 'you choose'], foe: ['head:? theirs', 'they choose'] };

/** A ticket with what a move would change here: green when that is good for you, red when it is not. `by` null: it cannot be told. `say`: what it means. */
export function Ticket({ by, who, kind = 'points', when, size, say, children }: { by: Span | null; who: Who; kind?: 'points' | 'better'; when?: When | null; size?: number; say?: string; children: string }) {
  return (
    <span className="cats-ticket" data-way={by ? wayOf(by, who) : 'open'} data-kind={kind} role="img" aria-label={when ? `${when[1]} ${children}` : children} data-say={say}>"""),
 ("""when={e.if ? WINS[e.if] : e.asks && e.by[0] !== e.by[2] ? ASKS[e.asks] : null}>{between(e.by)}</Ticket>""",
  """when={e.if ? WINS[e.if] : e.asks && e.by[0] !== e.by[2] ? ASKS[e.asks] : null} say={ticketSays({ ...e, who })}>{between(e.by)}</Ticket>"""),
 ("""const Sure = ({ by, who, kind }: { by: number | null | undefined; who: Who; kind?: 'points' | 'better' }) =>
  (by ? <Ticket by={[by, by, by]} who={who} kind={kind}>{signed(by)}</Ticket> : by === null ? <Ticket by={null} who={who} kind={kind}>?</Ticket> : null);
""", """const Sure = ({ by, who, kind, place }: { by: number | null | undefined; who: Who; kind?: 'points' | 'better'; place?: PlaceName }) =>
  (by ? <Ticket by={[by, by, by]} who={who} kind={kind} say={ticketSays({ by: [by, by, by], who, kind, place })}>{signed(by)}</Ticket> : by === null ? <Ticket by={null} who={who} kind={kind} say="Nobody can say yet what comes of it here.">?</Ticket> : null);
"""),
 ("""  const eats = (preview?.board""", """  const said = useSaid(`${who}_${place}`), wins = bet && (who === 'you' ? bet.won && bet.lost && 'you' : bet.won && bet.lost && 'foe');
  const eats = (preview?.board"""),
 ("""  const tells = ({ points: by, better: more }: Change) => (by[1] ? <Ticket by={by} who={who}>{usually(by)}</Ticket> : more[1] ? <Ticket by={more} who={who} kind="better">{usually(more)}</Ticket> : null);
""", """  const tells = ({ points, better }: Change) => {
    const [kind, by] = points[1] ? ['points', points] as const : ['better', better] as const;
    return by[1] ? <Ticket by={by} who={who} kind={kind} say={ticketSays({ by, who, kind, place, if: wins || null })}>{usually(by)}</Ticket> : null;
  };
"""),
 ("""className="cats-brass" aria-label={`couch: ${signed(house.couch_better)}`}>""", """className="cats-brass" {...said}>"""),
 ("""className={`cats-plate ${couch ? 'cats-pays' : ''}`} aria-label={`${place}: ${house.points[place]} points`}>""", """className={`cats-plate ${couch ? 'cats-pays' : ''}`} {...said}>"""),
 ("""return blind && sure === null ? null : <Sure key={what} by={sure} who={who} kind={what} />;""", """return blind && sure === null ? null : <Sure key={what} by={sure} who={who} kind={what} place={place} />;"""),
 ("""data-look={`${who}_points`} aria-label={`${who === 'you' ? 'Your' : 'Their'} points: ${score}`}>""", """data-look={`${who}_points`}>"""),
 ("""data-none={more ? undefined : ''} aria-label={`${more} more from what cats do`}>""", """data-none={more ? undefined : ''}>"""),
 ("""        <b data-look="rivals" role="img" aria-label={`beaten by ${told}`}>""", """        <b role="img" aria-label={`beaten by ${told}`} data-say={rivalsSay(all, blanket)}>"""),
)
p = R / 'bets.ts'; s = p.read_text(encoding='utf-8')
s += '''
const TIMES = (n: number) => `${n} point${n === 1 ? '' : 's'}`;
/** What a ticket says, in words: "If you win this trick, your bowl gets 0 to 9 points, mostly 6: it hangs on the cat that meets yours." `if`: only when that one wins. */
export function ticketSays({ by: [least, usual, most], who, kind = 'points', place, if: won = null, asks = null }: { by: Span; who: Who; kind?: 'points' | 'better'; place?: PlaceName; if?: Who | null; asks?: Who | null }): string {
  const house = who === 'you' ? 'your' : 'their', what = `${house} ${place ?? 'house'}`, sure = least === most, falls = most <= 0 && least < 0;
  const [low, high] = falls ? [-most, -least] : [least, most], much = sure ? `${high}` : low < 0 ? `from ${low} to +${high}`.replace('-', '−') : `${low} to ${high}`;
  const does = kind === 'better' ? `${what} makes ${house} cats ${sure ? '' : 'by '}${much} ${falls ? 'less good' : 'better'}` : low < 0 ? `the points of ${what} change by ${much}` : `${what} ${falls ? 'loses' : 'gets'} ${sure ? TIMES(high) : `${much} points`}`;
  const when = won ? `If ${won === 'you' ? 'you' : 'they'} win this trick, ` : 'With this move ';
  const hangs = sure ? '' : asks ? `: ${asks === 'you' ? 'you' : 'they'} still have something to choose` : `${place ? `, mostly ${Math.abs(usual)}` : ''}: it hangs on the cat that meets yours`;
  return `${when}${does}${hangs}.`;
}

/** What "3/10" says, in words. */
export function rivalsSay(rivals: readonly Rival[], blanket: boolean): string {
  const sure = rivals.filter(([, , b]) => b).length, most = sure + rivals.filter(([, , b]) => b === null).length;
  return `${most === 0 ? 'None' : sure === most ? sure : `${sure} to ${most}`} of the ${rivals.length} cats ${blanket ? 'that may lie under the blanket' : 'they may answer with'} beat${most === 1 ? 's' : ''} yours here.`;
}
'''
p.write_text(s, encoding='utf-8')
