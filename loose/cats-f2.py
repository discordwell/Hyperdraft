def edit(f, pairs):
    t=open(f,encoding='utf-8').read()
    for a,b in pairs:
        assert t.count(a)==1,(f,t.count(a),a[:90]); t=t.replace(a,b)
    open(f,'w',encoding='utf-8').write(t)
edit('types.ts',[('''  breed_text: string;
''','''  breed_text: string;
  /** The same in a few words, for the label of a cat that fights. */
  breed_short: string;
''')])
edit('bets.ts',[
('''  lost: Record<Who, Change> | null;
}''','''  lost: Record<Who, Change> | null;
  /** Who may have something to choose then: counted as its best choice, between letting it be and what else it may want. */
  asks: Who[];
}'''),
('''  /** What it hangs on: that you win, that they do; null: it is certain. */
  if: Who | null;
''','''  /** What it hangs on: that you win, that they do; null: who wins is certain. */
  if: Who | null;
  /** Who has a choice that decides the rest, where who wins is certain. */
  asks: Who | null;
'''),
('''  return { ...end[who], if: !bet.won || !bet.lost ? null : who };
''','''  const open = bet.won && bet.lost;
  return { ...end[who], if: open ? who : null, asks: open ? null : bet.asks[0] ?? null };
'''),
])
edit('Signs.tsx',[
('''import type { CatsBoard, PlaceName, Who } from './types';
''','''import rules from './rules.json';
import type { Breed, CatsBoard, PlaceName, Who } from './types';

export const BREEDS: Record<Breed, string> = { sleek: 'Sleek', fluffy: 'Fluffy', scrappy: 'Scrappy', sneaky: 'Sneaky' };

/** The patch that says what kind of cat it is. `idle`: its kind changes nothing in this trick. */
export function Patch({ of, size, idle, style }: { of: Breed; size: number; idle?: boolean; style?: CSSProperties }) {
  return (
    <span className="cats-patch" role="img" aria-label={BREEDS[of]} data-idle={idle ? '' : undefined} style={{ width: size, height: size, ...style }}>
      <Drawing name={of} n={of === 'sleek' ? rules.leads : undefined} u={size / 100} style={{ left: '50%', top: '50%' }} />
    </span>
  );
}
'''),
('''const IF: Record<Who, string> = { you: 'if you win', foe: 'if they win' };
''','''const IF: Record<Who, string> = { you: 'if you win', foe: 'if they win' };
const ASKS: Record<Who, string> = { you: 'you choose', foe: 'they choose' };
'''),
('''say={may.if ? IF[may.if] : null} />''','''say={may.if ? IF[may.if] : may.asks && between(may.points) ? ASKS[may.asks] : null} />'''),
('''            {number !== null && r > 30 && <Tag''','''            {r > 30 && board.cards[`~${key}`] && <Patch of={board.cards[`~${key}`].breed} size={r * 0.4} style={{ position: 'absolute', left: '2%', top: '62%' }} />}
            {number !== null && r > 30 && <Tag'''),
])
edit('Face.tsx',[
('''import { Tag } from './Signs';
''','''import { Patch, Tag } from './Signs';
'''),
('''export const BREEDS: Record<string, string> = { sleek: 'Sleek', fluffy: 'Fluffy', scrappy: 'Scrappy', sneaky: 'Sneaky' };
''',''),
('''      {card?.kind === 'cat' && <Tag r={u * 17} className="cats-card-tag" style={{}}>{card.number}</Tag>}
''','''      {card?.kind === 'cat' && <Tag r={u * 17} className="cats-card-tag" style={{}}>{card.number}</Tag>}
      {card?.kind === 'cat' && <Patch of={card.breed} size={Math.max(15, u * 34)} style={{ position: 'absolute', right: u * 7, top: u * 7 }} />}
'''),
])
edit('beats.ts',[
('''to_place?: PlaceName; points?: number };''','''to_place?: PlaceName; points?: number; home?: string | null };'''),
('''  const cat = name(b.cat), house = HOUSE[b.side ?? 'you'];
''','''  const cat = name(b.cat), house = HOUSE[b.side ?? 'you'], walked = (l: CatBeat, winner: unknown) => l.kind === 'lies' && !!winner && l.side !== winner; // it lost, and was not taken
'''),
('''      return { ...b, kind: 'bout', down: true, lasts: 2.3, says:''','''      const home = (step.beats as unknown as CatBeat[]).some((l) => l.cat === other && walked(l, b.winner)) ? other as string : null;
      return { ...b, kind: 'bout', home, down: true, lasts: 2.3, says:'''),
('''says: `${cat} lies down: ${house} ${b.place}` };''','''says: `${cat} ${walked(b, (step.beats.find((f) => f.kind === 'fight') ?? board.trick)?.winner) ? 'goes home' : 'lies down'}: ${house} ${b.place}` };'''),
('''says: `Both cats go to the ${b.place}` };''','''says: `${cat} picks the ${b.place}` };'''),
])
edit('index.tsx',[
('''import { BREEDS, Face } from './Face';
''','''import { Face } from './Face';
'''),
('''import { CatPicture, DeckFace, DoorPicture, HousePicture, TrickPicture } from './Door';''','''import { CatPicture, DeckFace, DoorPicture, HousePicture, KindsPicture, TrickPicture } from './Door';'''),
('''import { Story } from './Story';
''','''import { BREEDS } from './Signs';
import { Story } from './Story';
'''),
('''  if (kind === 'place') return `takes ${label.charAt(0).toLowerCase()}${label.slice(1)}`; // "Both cats to the couch"
''','''  if (kind === 'place') return `${/^[^,]* to the /.test(label) && !/^[^,]* goes home/.test(label) ? 'takes ' : 'picks the place: '}${label.replace(/^Both/, 'both')}`; // "Both cats to the couch", "Mister Whiskers to the couch, Biscuit goes home"
'''),
('''    { title: 'Mind the bowl',''','''    { title: 'Four kinds of cat', text: 'The patch a cat wears says which.', picture: <KindsPicture /> },
    { title: 'Mind the bowl','''),
])
edit('Stage.tsx',[
('''import { Tag } from './Signs';''','''import { Patch, Tag } from './Signs';'''),
('''  won?: boolean;
}''','''  won?: boolean;
  /** Its kind changes nothing in this trick: it answers, and is not Fluffy. */
  idle?: boolean;
}'''),
('''tag, won, covered: lead &&''','''tag, won, idle: !lead && card?.breed !== 'fluffy', covered: lead &&'''),
('''        {!air && spot.tag != null && <Tag r={r} won={spot.won} style={{ left: tx, top: ty }}>{spot.tag}</Tag>}
''','''        {!air && spot.tag != null && <Tag r={r} won={spot.won} style={{ left: tx, top: ty }}>{spot.tag}</Tag>}
        {!air && card?.breed && where !== 'hand' && <Patch of={card.breed} size={where === 'sill' ? r * 1.5 : Math.max(13, 23 * u)} idle={spot.idle} style={{ position: 'absolute', left: tx, top: ty, translate: where === 'sill' ? '35% 20%' : '-50% -50%' }} />}
'''),
('''{spot.tag ?? '?'}</Tag></span>}
''','''{spot.tag ?? '?'}</Tag>{card?.breed && <Patch of={card.breed} size={at.tag * 1.5} style={{ position: 'absolute', left: 0, top: tagAt(key, 'dangle', at.hand.u * s * 1.05)[1], translate: '35% 20%' }} />}</span>}
'''),
('''          <span className="cats-label"><b''','''          <span className="cats-label">{card?.breed && <Patch of={card.breed} size={at.tag * 1.3} />}<b'''),
])
edit('Board.tsx',[
('''import { Paper, PlaceSign, Rivals, Score, Token } from './Signs';''','''import { Paper, Patch, PlaceSign, Rivals, Score, Token } from './Signs';'''),
('''bet = betOf(board, hold, over), rivals = bet?.rivals ?? under;''','''bet = betOf(board, hold, over), rivals = trick?.by === 'foe' && !trick.covered ? null : bet?.rivals ?? under;'''),
('''  let head: string | null = null, line: string | null = null, tie = false;
''','''  const low = trick ? trick.smaller_wins : leads && over !== null && held?.breed === 'scrappy', walks = bout?.home ? board.cards[bout.home] : undefined;
  let head: string | null = null, line: string | null = null, tie = false;
'''),
('''        {line && <span>{line}{tie && <small>a tie goes to the lead</small>}</span>}
''','''        {line && <span>{low && <Patch of="scrappy" size={size * 0.3} />}{line}{tie && <small>a tie goes to the lead</small>}{walks && <small>{walks.breed === 'fluffy' && <Patch of="fluffy" size={size * 0.24} />}{walks.name} goes home</small>}</span>}
'''),
('''        <Said card={held} at={at} who="you" parts={''','''        <Said card={held} at={at} who="you" lead={phase === 'lead'} parts={'''),
('''const paperAt = ({ x, y, w, h }: Area): CSSProperties => ({ left: x, top: y + h, width: w, minHeight: h, translate: '0 -100%', zIndex: Z.sill });''','''const paperAt = ({ x, y, w, h }: Area): CSSProperties => ({ left: x, top: y + h, width: w, minHeight: h, translate: '0 -100%', zIndex: Z.words });'''),
('''/** A paper stands on the sill and grows upwards. */''','''/** A paper stands on the sill, before the cat it speaks of, whose tail may be long, and grows upwards. */'''),
('''function Said({ card, who, at, parts, children }: { card: CatCard; who: Who; at: Layout; parts: Part[]; children?: ReactNode }) {''','''function Said({ card, who, at, lead, parts, children }: { card: CatCard; who: Who; at: Layout; lead: boolean; parts: Part[]; children?: ReactNode }) {'''),
('''      <span>{at.phone ? card.short : card.text}</span>
''','''      <span>{at.phone ? card.short : card.text}</span>
      <span className="cats-kind" data-idle={!lead && card.breed !== 'fluffy' ? '' : undefined}><Patch of={card.breed} size={(at.phone ? 17 : 22) * at.s} />{card.breed_short}</span>
'''),
('''<Said card={card} who={who} at={at} parts={''','''<Said card={card} who={who} at={at} lead={lead} parts={'''),
('''      <b>{card.name}</b> {card.text} <i>{card.breed_text}</i>
''','''      <b>{card.name}</b> {card.text} <i><Patch of={card.breed} size={20} />{card.breed_text}</i>
'''),
])
edit('Stage.tsx',[('''sill: 9, stand: 11, curtain: 12,''','''sill: 9, stand: 11, words: 12, curtain: 12,''')])
edit('Story.tsx',[
('''/** The round that brought the winner most; the later of two. */
export function turningOf(rounds: readonly Round[], ahead: number): Round | null {
  const way = Math.sign(ahead) || 1;
  return rounds.reduce<Round | null>((most, r) => (r.swing * way > 0 && r.swing * way >= (most?.swing ?? 0) * way ? r : most), null);
}
''','''/** So far behind with `left` rounds to go, about one match in ten is still turned (3382 matches played by the bot of Regular). */
const lost = (behind: number, left: number) => behind > (left ? 9 + left : 0);

/** The round that decided it: of those between the last time the loser was not behind and the one after which the match was
 * no longer open, the one that brought the winner most; the later of two. Null where nobody won. */
export function turningOf(rounds: readonly Round[], ahead: number, of: number): Round | null {
  const way = Math.sign(ahead);
  let up = 0, most: Round | null = null;
  for (const r of rounds) {
    if (up <= 0) most = null; // whatever came before, it was open again
    up += r.swing * way;
    if (r.swing * way > 0 && r.swing * way >= (most?.swing ?? 0) * way) most = r;
    if (lost(up, of - r.round) && !comesBack(rounds, r, up, way)) return most;
  }
  return most;
}

/** Whether the loser drew level again after round `from`. */
function comesBack(rounds: readonly Round[], from: Round, up: number, way: number): boolean {
  return rounds.some((r) => r.round > from.round && (up += r.swing * way) <= 0);
}
'''),
('''turningOf(rounds, lead(last)), most''','''turningOf(rounds, lead(last), last.rounds), most'''),
])
