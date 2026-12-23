def sub(path, *pairs):
    t = open(path).read()
    for a, b in pairs:
        assert t.count(a) == 1, (path, t.count(a), a)
        t = t.replace(a, b)
    open(path, "w").write(t)
G = "frontend/src/table/games/scp/"
sub(G + "types.ts",
("""  changed?: boolean;
  lie_burns?: number;
}
""", """  changed?: boolean;
  /** The most a lie here can burn now, and what each lie it could be would take: your own or one you have seen, else every trap still unseen. */
  lie_burns?: number;
  lies?: Lie[];
}

/** A lie a curtain may hide. Without a name: any other card that is no monster. */
export interface Lie {
  name?: string;
  art?: string;
  text?: string;
  left: number;
  burns: number;
  money: number;
}
"""),
("""  heat: number;
  lie_burns: number;
}
""", """  heat: number;
  lie_burns: number;
  lies?: Lie[];
}
"""),
("""  monsters: { name: string; art: string; need: number; worth: number; left: number }[];
}
""", """  monsters: Suspect[];
}
export interface Suspect {
  name: string;
  art: string;
  text?: string;
  need: number;
  worth: number;
  left: number;
}
"""))
sub(G + "words.ts",
("import { known, placeName, placeNumber, sideOf, type Card, type Scp } from './types';\n", """import { known, placeName, placeNumber, sideOf, type Card, type Lie, type Scp, type Suspect } from './types';

/** The least and the most the lies a curtain may hide would take. `most`: what a board from before they were listed says. */
export function spanOf(lies: Lie[] | undefined, what: 'burns' | 'money', most = 0): [number, number] {
  const all = Array.isArray(lies) ? lies.map((l) => l[what]) : [];
  return all.length ? [Math.min(...all), Math.max(...all)] : [most, most];
}
export const span = ([least, most]: [number, number]): string => (least === most ? `${most}` : `${least}–${most}`);
"""),
("""  lie: (n: number) => `A lie. Whoever opens it burns ${n}.`,
""", """  lie: (n: number, money: number) => `A lie. Whoever opens it burns ${n}${money ? ` and loses ${money} money` : ''}.`,
"""),
("""  risk: (n: number) => `What a lie would burn now: ${n}.`,
""", """  risk: (cards: string, money: string) => `What a lie would take now: ${cards} of the thieves' cards${money === '0' ? '' : ` and ${money} of their money`}.`,
"""),
("""  suspect: (name: string, need: number, worth: number, hot: boolean) => `${name}. Stolen, it is worth ${worth}. It needs ${need} heat${hot ? ': hot enough here for the guards to lock it up.' : '.'}`,
""", """  suspect: ({ name, text, need, worth }: Suspect, hot: boolean) => `${name}. ${text ? `${text} ` : ''}Stolen, it is worth ${worth}. It needs ${need} heat${hot ? ': hot enough here for the guards to lock it up.' : '.'}`,
  lies: ({ name, text }: Lie) => (name ? `${name}. ${text}` : 'Any other card that is no monster.'),
"""))
sub(G + "marks.tsx",
("""/** Small cards side by side, some of them burning: what a lie would leave of a hand. */
export function Life({ cards, burning, className = '' }: { cards: number; burning: number; className?: string }) {
""", """/** Small cards side by side, some of them burning, and some that only the worst lie would burn: what a lie would leave of a hand. */
export function Life({ cards, burning, might = burning, className = '' }: { cards: number; burning: number; might?: number; className?: string }) {
"""),
("""data-burns={i >= cards - burning && cards > 0 ? '' : undefined} />)}""", """data-burns={i >= cards - burning && cards > 0 ? '' : undefined} data-might={i >= cards - might && i < cards - burning ? '' : undefined} />)}"""))
sub(G + "House.tsx",
("import { Life, Sign } from './marks';\n", "import { Sign } from './marks';\n"),
("import { Share, Suspects } from './Suspects';\n", "import { Share, Suspects, Takes } from './Suspects';\n"),
("import { SAYS } from './words';\n", "import { SAYS, spanOf } from './words';\n"),
("""  const { board } = usePlay<Scp>(), burns = cell.lie_burns ?? 0, hand = board.you.hand_size;
""", """  const { board } = usePlay<Scp>();
"""),
("""      <Life cards={hand} burning={Math.min(burns, hand)} />
      <b><Sign is="burn" />{burns}{burns > hand && <em>you lose</em>}</b>
      {!phone && !known(card) && <Suspects unseen={board.unseen} heat={cell.heat} mine={false} />}
""", """      <Takes lies={cell.lies} most={cell.lie_burns ?? 0} hand={board.you.hand_size} mine={false} />
      {!phone && !known(card) && <Suspects unseen={board.unseen} lies={cell.lies} heat={cell.heat} mine={false} />}
"""),
("""data-say={SAYS.lie(cell.lie_burns ?? 0)}><Sign is="burn" /><Stat of={`cells.${place - 1}.lie_burns`} floats={false} label="What this lie burns" /></span>}
""", """data-say={SAYS.lie(cell.lie_burns ?? 0, spanOf(cell.lies, 'money')[1])}><Sign is="burn" /><Stat of={`cells.${place - 1}.lie_burns`} floats={false} label="What this lie burns" /></span>}
"""))
sub(G + "Corridor.tsx",
("import { Suspects } from './Suspects';\n", "import { Suspects, Takes } from './Suspects';\n"),
("import { Life, Sign } from './marks';\n", "import { Sign } from './marks';\n"),
("import { SAYS } from './words';\n", "import { SAYS, span, spanOf } from './words';\n"),
("""  const life = board[thieves].hand_size, burns = run.office ? run.heat : run.lie_burns;
""", """  const burns = spanOf(run.lies, 'burns', run.lie_burns), money = spanOf(run.lies, 'money');
"""),
("""          {burns > 0 && !(known(behind) && behind.kind === 'monster') && (
            <span className="scp-risk" data-say={SAYS.risk(burns)}><small>{run.office ? 'If it is no monster' : known(behind) ? 'A lie' : 'If it is a lie'}</small><Life cards={life} burning={Math.min(burns, life)} /><b>−{burns}{burns > life && <em>{mine ? 'you win' : 'you lose'}</em>}</b></span>
          )}
          {last && !run.office && (mine || !known(behind)) && <Suspects unseen={board.unseen} heat={heat} mine={mine} />}
""", """          {burns[1] + money[1] > 0 && !(known(behind) && behind.kind === 'monster') && (
            <span className="scp-risk" data-say={SAYS.risk(span(burns), span(money))}><small>{run.office ? 'If it is no monster' : known(behind) ? 'A lie' : 'If it is a lie'}</small><Takes lies={run.lies} most={run.lie_burns} hand={board[thieves].hand_size} mine={mine} /></span>
          )}
          {last && !run.office && (mine || !known(behind)) && <Suspects unseen={board.unseen} lies={run.lies} heat={heat} mine={mine} />}
"""))
sub(G + "index.tsx",
("import { Story } from './Story';\n", "import { Story } from './Story';\nimport { Curtained } from './Suspects';\n"),
("""  Face,
  Story,
""", """  Face: (p) => (p.size === 'large' && p.card?.hidden && p.card.laid ? <Curtained id={p.id} /> : <Face {...p} />),
  Story,
"""))
sub("src/cards/scp/guards.py",
('''     "As strong as the thieves have cards in hand.", door=WALL, strength=1, cost=1,''', '''     "1 stronger for each card in the thieves' hand.", door=WALL, strength=1, cost=1,'''),
('''FRONT = door("front", "The Front Desk", "core/site-19-intake-wing", "", door=WALL''', '''FRONT = door("front", "The Front Desk", "core/site-19-intake-wing", "It cannot be wrecked.", door=WALL'''))
