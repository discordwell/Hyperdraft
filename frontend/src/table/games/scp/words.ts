/** What is said about a move, a card and the end of a match; and how the rules' own account of a move is shown. */
import { toReader } from '../../kit/sides';
import type { About } from '../../module';
import type { Beat, Move, Page, Step, Who } from '../../types';
import { KIND_WORD } from './Face';
import { DOOR_WORD } from './marks';
import { known, placeName, placeNumber, placesOf, priceIn, sideOf, type Card, type Cell, type Lie, type LieBy, type Scp, type Suspect, type Takes } from './types';

/** The least and the most the lies a curtain may hide would take. `most`: what a board from before they were listed says. */
export function spanOf(lies: Lie[] | undefined, what: 'burns' | 'money', most = 0): [number, number] {
  const all = Array.isArray(lies) ? lies.map((l) => l[what]) : [];
  return all.length ? [Math.min(...all), Math.max(...all)] : [most, most];
}
export const span = ([least, most]: [number, number]): string => (least === most ? `${most}` : `${least}–${most}`);

/** What opening a place can take from the thieves. The money is told where a lie may take some, or of a monster they know (`sure`): there is one on
 *  nearly every site that empties the purse, and its number would stand on every curtain. */
export function takesOf({ takes, lies }: Pick<Cell, 'takes' | 'lies'>, sure = false): Takes {
  const { burns = [0, 0], money = [0, 0] } = takes ?? {};
  // In a preview the lies may be `{ unsure }` and no list: the page threw, the table was set up anew and the held card was gone from the hand (2026-12-29).
  return { burns, money: Array.isArray(money) && (sure || (Array.isArray(lies) && lies.some((l) => l.money > 0))) ? money : [0, 0] };
}

/** What a break-in here stakes, and the cards it takes that from. `then`: the board as the card held out to the cell would leave it. That card is no longer in
 *  the hand, and it may change what a lie takes (2026-12-27: five cards stood over The Broken Curfew, and one of the five was itself). */
export function stakeOf(cell: Cell, board: Scp, sure: boolean, then?: Scp, held = false): Takes & { hand: number } {
  const run = then?.run?.place === cell.place && Array.isArray(then.run.takes?.burns) ? then.run : null;
  return { ...takesOf(run ?? (cell.way ? { ...cell, takes: cell.way } : cell), sure), hand: run ? then!.you.hand_size : board.you.hand_size - Number(held) }; // the card that is held is no longer one of them, also where nothing else is known of the move
}

const NUMBER = ['', 'one', 'two', 'three', 'four'];
/** What stands by the cards a card holds out to you: how many of them are yours, and after the first of `all`, how many more. */
export const asksFor = (left: number, all: number): string => `Choose ${NUMBER[left] ?? left}${left < all ? ' more' : ''}`;

export const TERMS: Record<string, string> = {
  heat: 'Red light behind a curtain. A monster with enough heat can be locked up. A lie burns one card more for each heat on it.',
  lie: 'A laid card that is not a monster. Whoever opens it burns cards.',
  burn: 'The thieves lose cards from their hand, at random and all at once. If they must burn a card and have none, the guards win.',
  burns: 'The thieves lose cards from their hand, at random and all at once. If they must burn a card and have none, the guards win.',
  wall: 'Nobody walks through a closed wall. It must be broken.',
  shot: 'Walking on through it burns cards.',
  alarm: 'Walking on through it puts heat on what is behind it.',
  'locked up': 'It leaves its cell and scores for the guards, but not in the turn it was laid.',
  'lock it up': 'It leaves its cell and scores for the guards, but not in the turn it was laid.',
  laid: 'Face down in a cell, behind a curtain.',
  closed: 'A closed door stays closed. The guards pay for it once, when somebody stands before it; the front desk is closed from the start.',
  wrecked: 'Gone for good.',
  office: "The guards' hand. Whoever gets in sees one card of it: a monster is stolen, anything else stays.",
};

const some = (n: number, what: string) => `${n} ${what}${n === 1 ? '' : 's'}`;
/** What makes a lie here take more or less than one card and one for each heat. */
const blame = (by: LieBy[] = []): string => by.map(({ name, cards, pays }) => (pays ? ` ${name} pays ${pays} money for each card it saves.` : ` That is already ${Math.abs(cards!)} ${cards! < 0 ? 'less' : 'more'}, for ${name}.`)).join('');

/** Of these cards those that bring something once they have burned, and with it too late if there were not enough of them. */
export const tooLate = (cards: Scp['cards'], hand: string[]): string[] => [...new Set(hand.flatMap((id) => { const card = cards[id]; return known(card) && /when the burning is over/.test(card.text ?? '') ? [card.name] : []; }))];

const tooLateFor = (late: string[]): string => (late.length ? `: what ${late.join(' and ')} would bring comes too late then` : '');

/** What the numbers and signs on the wall are, for whoever points at one: the number first, and what it is to a move. */
export const SAYS = {
  /** `takes`: how much of it one action brings now, by a press on it (2026-12-27: nobody could tell). */
  money: (whose: string, n: number, takes = 0) => `${whose} money: ${n}. It pays for cards and for doors.${takes ? ` One action takes ${takes} more.` : ''}`,
  actions: (whose: string, n: number) => `${whose} actions left this turn: ${n}.`,
  actionsNext: (whose: string, n: number) => `${whose} actions next turn: ${n}.`,
  thievesCards: (n: number) => `The thieves' cards: ${n}. When one must burn and there is none, the guards win.`,
  /** 2026-12-23: it speaks of what lies there. On a monster you know, how much of what it needs is there; on a lie you know, what the heat adds; else both. */
  heat: (n: number, on: Card | undefined) => {
    if (known(on) && on.kind === 'monster') return n >= (on.need ?? 0) ? `${n} heat: enough to lock this monster up.` : `${n} of the ${on.need} heat this monster needs to be locked up.`;
    if (known(on)) return n ? `${n} heat${n >= 5 ? ', the most there can be' : ''}: this lie burns ${some(n, 'card')} more.` : '0 heat. Each one makes this lie burn 1 card more.';
    return n ? `${n} heat${n >= 5 ? ', the most there can be' : ''}: a lie burns ${some(n, 'card')} more, and a monster that needs ${n === 1 ? 1 : `${n} or less`} can be locked up.` : '0 heat. Each one makes a lie burn 1 card more, and brings a monster nearer to being locked up.';
  },
  office: (n: number, open = true) => open ? `The guards' hand: ${n}. Whoever breaks in here sees one card of it: a monster is stolen, anything else stays.` : `The guards' hand: ${n}. The office has been broken into this turn, and only once a turn can it be.`,
  officeHeat: (n: number) => `${n} heat, as long as this break-in lasts. If the card seen in the office is no monster, ${some(n, 'card')} burn${n === 1 ? 's' : ''}.`, // an alarm before the office said +1, and no heat was to be seen anywhere (2026-12-29)
  among: (known: string[], maybe: string[]) => [known.length > 0 && `${known.join(' and ')} ${known.length > 1 ? 'are' : 'is'} among them.`, maybe.length > 0 && `${maybe.join(' and ')} may be among them.`, 'Which of them you see is chance.'].filter(Boolean).join(' '), // two cards one knew lay there with their backs up, and nobody could tell whether one may choose (2026-12-29)
  maybe: (names: string[]) => `You have seen ${names.join(' and ')} here. Since then the guards laid a card face down that you could not see: ${names.length > 1 ? 'each of these' : 'it'} is still here, or it was laid.`,
  cameBack: "It went back to the guards' hand.",
  empty: (guards: boolean) => (guards ? 'An empty cell. Any card can be laid here, face down.' : 'An empty cell. There is nothing in it to steal.'),
  way: 'Up to 3 doors can stand here.',
  unasked: (n: number) => (n ? `Closing this door costs ${n}, and you have less.` : 'You can close no more doors in this break-in.'),
  poor: (n: number) => `The guards have less than the ${n} money that would keep this card hidden.`,
  dark: 'The guards can close no more doors in this break-in.', // the card had flown by, and nothing was left of it at the doors one was not asked about (2026-12-29)
  stays: 'It stays open: the guards can close no more doors in this break-in.',
  lie: (n: number, money: number, by?: LieBy[]) => `This lie burns ${some(n, 'card')} of whoever opens it${money ? `, and takes ${money} money` : ''}.${blame(by)}`,
  nights: (n: number) => `Laid ${some(n, 'round')} ago. With enough heat the guards can lock up a monster, but not in the turn it was laid.`,
  noNight: 'You can lock it up with enough heat, but not in the turn it was laid.',
  lockedUp: (n: number, all: number) => `Locked up: ${n} of ${all} points. With ${all} the guards win.`,
  stolen: (n: number, all: number) => `Stolen: ${n} of ${all} points. With ${all} the thieves win.`,
  deck: (whose: string, n: number) => `${whose} deck: ${n}.${whose === 'Your' ? ' One action draws a card.' : ''}`,
  gone: (whose: string, n: number) => `${whose} thrown-away cards: ${n}. When the deck is empty, they are shuffled into a new one.`,
  drop: (keeps: number, over: number) => `You may keep ${keeps} cards. Carry ${over} out of your hand to throw ${over === 1 ? 'it' : 'them'} away.`,
  strength: (n: number) => `Strength ${n}. Power breaks it, and every money paid adds 1 to the power.`,
  /** `purse`: what the thieves have for it. */
  closed: (who: string | undefined, n: number, purse: number) => (who ? `Once it is closed, ${who} breaks it for ${n || 'no'} money${n > purse ? `, and they have ${purse}` : ''}.` : 'Nobody of their crew can break it.'),
  risk: (cards: string, money: string, by?: LieBy[], ends = false, called = false, late: string[] = []) => `What this can take now: ${cards} of the thieves' cards${money === '0' ? '' : ` and ${money} of their money`}.${called ? ' A lie burns nothing this time, but some monsters burn cards as they are stolen.' : blame(by)}${ends ? ` If it takes more than they have, the guards win${tooLateFor(late)}.` : ''}`,
  /** `late`: cards in the hand that bring something as they burn. 29: two Volunteer Bells were kept against three that would burn, for they draw 2 each, and the match was over before they did. */
  night: (n: number, by: string[], hand: number, late: string[] = []) => `In their own turn the guards can burn up to ${some(n, 'card')}: ${by.join(', ')}. You have ${hand}. If one must burn and there is none, they win${tooLateFor(late)}.`,
  purse: (n: number) => `${n} money for the doors of this break-in only.`,
  suspect: ({ name, need, worth, ...words }: Suspect, hot: boolean) => `${name}. ${words.text ? `${toReader(words)} ` : ''}Stolen, it is worth ${worth}. It needs ${need} heat${hot ? ': hot enough here for the guards to lock it up.' : '.'}`,
  unseen: (monsters: number, cards: number, mine: boolean) => `${mine ? `The thieves have not seen ${cards} of your cards` : `You have not seen ${cards} of the guards' cards`}: ${monsters} of them are monsters.`,
  theirs: 'What it could be, as the thieves see it.',
  rounds: (n: number, guards: boolean) => `${n ? `Rounds left after this one: ${n}` : 'This is the last round'}. Then ${guards ? 'the thieves win' : 'you win'}.`,
  lies: ({ name, ...words }: Lie) => (name ? `${name}. ${toReader(words)}` : 'Any other card that is no monster.'),
};

/** A button at a door says two words and a price; this is what it means. */
export function sayWay({ kind, label, why_not }: Move, office: boolean, hand = Infinity, then?: string, back = 0): string {
  const n = priceIn(label);
  if (why_not) return `${why_not}.`;
  switch (kind) {
    case 'break': return `${label.replace(/ breaks it:.*$/, '')} breaks the door for ${n || 'no'} money, and you walk on.`;
    case 'way': return `${label}.`;
    case 'take': return `${label}. ${/\bburns?$/.test(label) && (n ?? 0) > hand ? `You have ${hand}, so you lose the match.` : 'The door stays closed behind you.'}${then ? ` What is behind it can burn ${then} of your cards then.` : ''}`;
    case 'back': return `The break-in ends here.${back ? ` It brings you ${back} money.` : ''}`;
    case 'open': return office ? 'One of their cards, at random. A monster is stolen, anything else stays.' : 'The curtain opens. A monster is stolen, a lie burns your cards.';
    case 'close': return `It stays closed from now on. You pay ${n || 'nothing'}.`;
    case 'leave': return 'They walk on through it.';
    default: return label;
  }
}

/** What the guards give The Press Conference: the card in the cell is told, or money is paid. */
export const sayAnswer = ({ label, placement }: Move): string => (placement ? `${label}. They will know what is there.` : `${label}. They do not see the card.`);

/** A card you do not know: what it can be is all there is to say. */
const unknown = (card: Card, { lies, lie_burns, lies_by }: Partial<Cell> = {}, theft = 0): About => (card.laid ? { line: 'Behind the curtain', text: `A monster to steal, or a lie that burns ${span(spanOf(lies, 'burns', lie_burns))} of your cards.${blame(lies_by)}${theft ? ` Stealing a monster can burn ${theft}.` : ''}` }
  : { line: 'An open door', text: 'When somebody stands before it, the guards may pay and close it.' });

/** What closing a door takes, and who has made that less. */
const closing = ({ cost, printed = cost, cost_by = [] }: Card): string => (cost === printed || !cost_by.length ? `Closing it costs ${cost}.` : `Closing it costs ${cost} instead of ${printed}, because of ${cost_by.join(' and ')}.`);

export function aboutCard(card: Card, id?: string, board?: Scp): About {
  const cell = board && placesOf(board).find((c) => c.card === id), wiki = `card-src-cards-scp-${card.side}-${slug(card.name ?? '')}`;
  if (!known(card)) return unknown(card, cell, Array.isArray(board?.unseen?.monsters) ? Math.max(0, ...board.unseen.monsters.map((m) => m.burns ?? 0)) : 0);
  const what = card.door ? `${KIND_WORD[card.kind]} · ${DOOR_WORD[card.door]}` : card.kind === 'crew' && card.breaks?.length ? `Crew · breaks ${card.breaks.map((b) => `${DOOR_WORD[b].toLowerCase()}s`).join(', ')}` : KIND_WORD[card.kind];
  if (cell && card.kind !== 'monster') return { text: [SAYS.lie(cell.lie_burns ?? 0, spanOf(cell.lies, 'money')[1], cell.lies_by), card.kind === 'trap' && toReader(card)!.replace(/^A lie\. /, ''), board?.you.side === 'guards' && 'It keeps the cell until somebody opens it.'].filter(Boolean).join(' '), line: what, wiki }; // nothing else it can do counts there
  const lines: string[] = [];
  if (card.kind === 'monster') lines.push(`Worth ${card.worth}. With ${card.need} heat the guards can lock it up, but not in the turn it was laid.`);
  if (card.gets && card.gets.some((n) => n !== card.worth)) lines.push(`Now it counts ${card.gets[0]} for the guards and ${card.gets[1]} for the thieves.`);
  if (card.door) {
    lines.push(card.shut ? `Closed. Strength ${card.strength}${/stronger/i.test(card.text ?? '') ? ' in all' : ''}.` : `Strength ${card.strength}. ${closing(card)}`);
    if (card.bite) lines.push(card.door === 'shot' ? `Walking on burns ${card.bite}.` : `Walking on puts ${card.bite} heat behind it.`);
  }
  if (card.kind === 'crew') lines.push(`Power ${card.power}: every money paid adds 1.`);
  if (card.text) lines.push(toReader(card)!);
  return { text: lines.join(' '), line: what, wiki };
}
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Where a card of the house stands in the wiki's list of it: each cell with its doors for itself, and who has got away with what. */
export function headOf(zone: string, board: Scp): string | undefined {
  const [at, n] = zone.split('.'), whose = sideOf(board, 'guards') === 'you' ? 'Your' : 'Their';
  if (at === 'office' || at === 'cells') return `${whose} ${placeName(at === 'office' ? 0 : Number(n) + 1).replace(/^The /, '').toLowerCase()}`;
  if (n === 'graveyard') return `${at === 'you' ? 'Your' : 'Their'} thrown-away cards`; // the pool of the thieves is no pile
  return n !== 'won' ? undefined : at === sideOf(board, 'guards') ? 'Locked up' : 'Stolen';
}

/** "Heat cell 2" as said of somebody: "heats cell 2". */
function said(label: string): string {
  const [verb, ...rest] = label.split(' ');
  const v = verb.toLowerCase();
  const s = /(s|sh|ch|x|z)$/.test(v) ? `${v}es` : /[^aeiou]y$/.test(v) ? `${v.slice(0, -1)}ies` : `${v}s`;
  return [s, ...rest].join(' ');
}

export function tell(step: Step<Scp>): string {
  const { kind, label } = step;
  switch (kind) {
    case 'end_turn': return 'ends the turn';
    case 'play': return `plays ${label}`;
    case 'use': return `uses ${label}`;
    case 'break': return label.replace(/^(.*) breaks it: (\d+)$/, 'breaks the door with $1, for $2');
    case 'way': return label.replace(/^(.*): walk past it.*$/, 'walks past the door with $1');
    case 'leave': return /open/.test(label) ? said(label).replace(/^leaves it open$/, 'leaves the door open') : said(label);
    case 'pick': return /^\d/.test(label) ? `puts ${label}` : said(label);
    default: return said(label);
  }
}

export function cause(over: NonNullable<Page['over']>, last: Step<Scp>, _page: Omit<Page<Scp>, 'steps'>, whose: (side: Who) => string): string {
  const { board } = last, guards = sideOf(board, 'guards'), thieves = sideOf(board, 'thieves');
  switch (over.cause) {
    case 'locked up': return `${whose(guards)} site has locked up ${board[guards].score} points`;
    case 'stolen': return `${whose(thieves)} loot is worth ${board[thieves].score} points`;
    case 'burned out': return `${whose(thieves)} hand was empty when a card had to burn`;
    case 'time': return `Round ${board.last_turn} is over, and the guards have not won`;
    default: return over.cause;
  }
}

// ------------------------------------------------------------------------------------------------- inside a move
export type Outcome = 'stolen' | 'lie' | 'locked' | 'stays' | 'seen' | 'slips';
export interface Shown extends Beat {
  kind: 'reveal';
  outcome: Outcome;
  place: string;
  n: number;
  burned: string[];
  /** How many cards it costs the thieves, whatever else came of it. */
  burns: number;
  /** So many of those cards there were not: the thieves have lost by it. */
  missing: number;
  /** One of the crew goes with it, now or once the guards have said who (The Blank Folder). */
  arrests?: boolean;
  /** How much money falls out of their purse, and what was in it. */
  pays: number;
  had: number;
  /** What either side has from it, or the guards lose: in the order it came. */
  brings: Brought[];
  /** The thieves' hand as it was before any of it burned, as far as it is known. */
  hand: string[];
  /** So much of its time the great curtain hangs: something comes of it in the house (`sent-ways.ts`). All of it if not said. */
  holds?: number;
}
/** The thieves have looked behind a curtain (`Peek`). */
export interface Looked extends Beat { kind: 'look'; card: string; place: string }
export interface Brought { side: 'guards' | 'thieves'; what: 'money' | 'cards'; n: number }
type Raw = Record<string, unknown> & { what: string };

/** The thieves' hand when these cards of it have burned. */
function without(board: Scp, burned: string[]): Record<string, unknown> {
  const thieves = sideOf(board, 'thieves'), { hand, hand_size: size } = board[thieves];
  return { [`${thieves}.hand`]: hand.filter((c) => !burned.includes(c)), [`${thieves}.hand_size`]: Math.max(0, size - burned.length) };
}

/** How many cards that had to burn were not there, if that is how the match ended here; else 0. */
const missingIn = (raws: Raw[]): number => (raws.some((b) => b.what === 'over' && b.cause === 'burned out') ? Math.max(1, raws.filter((b) => b.what === 'burn').reduce((n, b) => n + Number(b.n ?? 0) - ((b.cards as string[] | undefined) ?? []).length, 0)) : 0);
/** What came of the card turned up in this beat, up to the next one: the cards it burns are shown with it. */
const UNTIL = ['open', 'lock', 'run', 'turn'];
function cameOf(raw: Raw, all: Raw[], board: Scp): { here: Raw[] } & Pick<Shown, 'burned' | 'burns' | 'missing' | 'pays' | 'had' | 'brings' | 'hand' | 'set'> {
  const after = all.slice(all.indexOf(raw) + 1), until = after.findIndex((b) => UNTIL.includes(b.what));
  const here = until < 0 ? after : after.slice(0, until), fires = here.filter((b) => b.what === 'burn');
  const burned = fires.flatMap((b) => (b.cards as string[] | undefined) ?? []), purses: Record<string, number> = {}, brings: Brought[] = [];
  let pays = 0;
  for (const b of here.filter((x) => x.side && (x.what === 'money' || x.what === 'draw'))) {
    const who = b.side as Who, { side } = board[who], what = b.what === 'money' ? 'money' : 'cards', n = what === 'cards' ? 1 : Number(b.n ?? 0);
    if (what === 'money') purses[`${who}.money`] = (purses[`${who}.money`] ?? board[who].money) + n;
    const same = brings.find((x) => x.side === side && x.what === what);
    if (side === 'thieves' && n < 0) pays -= n;
    else if (same) same.n += n;
    else brings.push({ side, what, n });
  }
  const set = { ...(burned.length ? without(board, burned) : undefined), ...purses, ...shownAs(backIn(fires)) };
  return { here, burned, missing: missingIn(here), burns: fires.reduce((n, b) => n + Number(b.n ?? 0), 0), pays, had: board[sideOf(board, 'thieves')].money, brings, hand: board[sideOf(board, 'thieves')].hand, set: Object.keys(set).length ? set : undefined };
}
/** What burned and what was paid is seen on the great curtain that did it. */
export function onCurtain(raw: Raw, all: Raw[], { cards }: Scp): boolean {
  const turned = all.slice(0, all.indexOf(raw)).reverse().find((b) => UNTIL.includes(b.what));
  return (raw.what === 'burn' || raw.what === 'money') && !!turned && (turned.what === 'open' || turned.what === 'lock') && known(cards[turned.card as string]);
}

/** "burns 2 cards: Chief Sato, Dead Drop", for the record: the great picture shows the same. */
const burning = (burned: string[], { cards }: Scp, back: Record<string, Card> = {}, ended = false): string => `burns ${some(burned.length, 'card')}: ${burned.map((c) => nameIn(c, back, cards, ended)).join(', ')}`;
/** With what the card does as it burns: the thieves drew two for it, and nothing said why (2026-12-29). Not where the last card has burned (`ended`): "draw 2" stood there twice, and nothing had been drawn. */
const nameIn = (id: string, back: Record<string, Card>, cards: Scp['cards'], ended = false): string | undefined => {
  const card = back[id] ?? cards[id], does = ended ? undefined : /If it burns(?: instead| itself)?, ([^.]+?)(?: when the burning is over)?\./.exec(card?.text ?? '')?.[1];
  return !card ? undefined : back[id]?.returns ? `${card.name}, which goes back to the hand` : `${card.name}${does ? ` (${does})` : ''}`;
};
/** Cards that burned and are in the thieves' hidden hand again: what they are, for they burned before everybody's eyes. */
const backIn = (raws: Raw[]): Record<string, Card> => Object.assign({}, ...raws.filter((b) => b.what === 'burn' && b.back).map((b) => b.back));
const shownAs = (back: Record<string, Card>): Record<string, Card> => Object.fromEntries(Object.entries(back).map(([id, card]) => [`cards.${id}`, card]));
const paying = (pays: number): string => (pays ? `The thieves lose ${pays} money.` : '');
const bringing = (brings: Brought[]): string => brings.filter((b) => b.what === 'money').map(({ side, n }) => `The ${side} ${n > 0 ? 'gain' : 'lose'} ${Math.abs(n)} money.`).join(' ');
const sentences = (...all: string[]): string => all.filter(Boolean).join(' ');

/** How long the great curtain hangs. One card more to see burn, or money more to see fall, and it hangs a little longer; what there is
 *  nothing to see in, or was known before, half as long (2026-12-24: a lie that takes nothing filled the page like one that takes all).
 *  `DOOM`: what ends the thieves hangs longest of all. It took no card, for there was none, and was gone like one that takes nothing (2026-12-29).
 *  `ASH`: until the cards that burn have come out of the hand and are ash; it went when they had just caught fire (2026-12-24). */
const FULL = 2.6, HALF = 1.3, ASH = 0.5, DOOM = 2.8;
const hangs = (short: boolean, burned: number, pays: number): number => (burned ? ASH : 0) + (short ? HALF + Math.min(HALF, 0.3 * burned + 0.06 * pays) : FULL + Math.min(0.7, 0.06 * pays));

/** The monster that slipped out of its cell by the last thing that was done, and is with the guards again: nothing stood on the page then, and the
 *  break-in looked as if it had come to nothing (2026-12-24). */
export const cameBack = ({ coming, step }: { coming: unknown; step?: Step<Scp> | null }): string | undefined =>
  (coming ? undefined : (step?.beats as unknown as Raw[] | undefined)?.find((b) => b.what === 'slips')?.card as string | undefined);

/** What was behind the last door, and what came of it, as one thing to look at. */
function opened(raw: Raw, step: Step<Scp>, board: Scp): Shown | null {
  const card = raw.card as string | null;
  if (!card || !(card in step.board.cards)) return null;
  const { here, burned, burns, missing, pays, had, brings, hand, set } = cameOf(raw, step.beats as unknown as Raw[], board), find = (what: string) => here.find((b) => b.what === what);
  const steal = find('steal'), lie = find('lie'), thieves = sideOf(board, 'thieves'), laid = board.cards[card];
  const { name } = step.board.cards[card], again = board[thieves].won?.some((c) => board.cards[c]?.name === name);
  const expected = known(laid) && (thieves === 'you' || !!laid.known); // they had looked at it before
  // The same Paperclip Colony filled the page three times (2026-12-24); cards that burn with it are to be read.
  const short = steal ? again && !burned.length && !pays : !!lie && (expected || !(burned.length || pays || brings.length));
  // A monster nobody has got away with stays, whatever kept it there: over one that had burned their last card stood "Not a monster" (2026-12-24).
  const outcome: Outcome = steal ? 'stolen' : lie ? 'lie' : find('slips') ? 'slips' : step.board.cards[card].kind === 'monster' ? 'stays' : 'seen';
  const { text } = step.board.cards[card] as { text?: string }, kept = find('stays') ? `The thieves cannot pay ${/\d+/.exec(text ?? '')?.[0] ?? 'for it'}, and it stays.` : find('slips') ? "It goes back to the guards' hand." : ''; // told in the words of a theft (2026-12-29)
  const arrests = !!find('lost') || (!!lie && /arrests one of the crew/.test(text ?? '') && (board[thieves].table ?? []).some((c) => { const one = board.cards[c]; return known(one) && one.kind === 'crew'; }));
  return {
    kind: 'reveal', shows: card, outcome, sound: null, place: raw.place as string, ...(arrests && { arrests }),
    lasts: missing ? hangs(false, burned.length, pays) + DOOM : hangs(!!short, burned.length, pays), ...(short && !missing && { glance: true }),
    n: Number(steal?.worth ?? lie?.n ?? burns),
    burned, burns, missing, pays, had, brings, hand, set,
    says: sentences(`Behind the last door: ${name}${burned.length ? `, which ${burning(burned, step.board, backIn(here), missing > 0)}` : ''}${missing ? `. The thieves' hand is empty, and ${some(missing, 'card')} more must burn` : ''}${pays || kept || brings.some((b) => b.what === 'money') ? '.' : ''}`, paying(pays), kept, bringing(brings)),
  };
}

export function beat(raw: Record<string, unknown>, board: Scp, step: Step<Scp>): Beat | null {
  const b = raw as Raw, all = step.beats as unknown as Raw[], i = all.indexOf(b), before = all.slice(0, i), alone = all.length === 1;
  const who = b.side as Who | undefined, n = Number(b.n ?? 0), after = step.board;
  const place = typeof b.place === 'string' ? placeNumber(b.place) : -1;
  const name = (id: unknown) => (typeof id === 'string' ? (after.cards[id] ?? board.cards[id])?.name : undefined);
  const path = place > 0 ? `cells.${place - 1}` : 'office';
  const walked = board.run?.on && b.place === board.run.place && before.some((x) => x.what === 'take') ? { 'run.takes': board.run.on.takes } : undefined; // the heat stood at 2, and beside it still what 1 can burn (2026-12-29)
  switch (b.what) {
    case 'run':
      // The guards see them come, through the water and up the ladder (`wayUp`).
      return alone ? null : { kind: 'run', ...(sideOf(board, 'guards') === 'you' && { lasts: 1.7 }), set: { run: after.run ?? { place: b.place, office: place === 0, at: 0, met: 0, path: [], purse: 0, no_way_back: false, door: null, heat: board.cells[place - 1]?.heat ?? 0, lie_burns: 0 } } };
    case 'close': {
      const id = b.card as string | null;
      if (alone || !id || !after.cards[id]) return null;
      return { kind: 'close', card: id, lasts: 1.6, sound: null, set: { [`cards.${id}`]: { ...after.cards[id], shut: true }, ...(board.run && { run: { ...board.run, door: id } }) }, says: `${name(id)} closes` };
    }
    case 'break': {
      const crew = name(b.by), arrives = sideOf(board, 'guards') === 'you' && i === 0 && board.run?.at === 0 && board.run.met <= 1 ? 1.7 : 0; // the guards are on their way in with them (`Corridor`)
      return { kind: 'break', card: b.card, by_crew: b.by, n, source: null, lasts: all.slice(i).some((x) => x.what === 'wreck' && x.card === b.card) ? 2 + arrives : 2.4 + arrives, sound: null, says: `${crew ?? 'The crew'} breaks ${name(b.card) ?? 'the door'}${n ? ` for ${n}` : ''}` };
    }
    case 'way': return { kind: 'way', card: b.card, by_crew: b.by, source: null, lasts: 2.4, sound: null, says: `${name(b.by) ?? 'The crew'} gets past ${name(b.card) ?? 'the door'}` };
    case 'take': return { kind: 'take', card: b.card, n, lasts: 1.6, sound: null, says: `Walks on through ${name(b.card) ?? 'the door'}` };
    case 'open': return opened(b, step, board);
    case 'back': { // the guards see what their curtain has done; at the last door only the thieves' doubt can have turned them back
      const cell = board.cells[place - 1], card = cell?.card ? board.cards[cell.card] : undefined;
      if (sideOf(board, 'guards') !== 'you' || !known(card)) return null;
      const lie = card.kind !== 'monster', tape = board.run?.door !== null ? 'They turn back' : lie ? 'They believed it' : 'They let it lie';
      return { kind: 'back', place: b.place, tape, lasts: 2.2, sound: 'away', set: { run: null }, says: null }; // written on the curtain (`Room`)
    }
    case 'poor': // nobody asks the guards, for they cannot pay: a new player looked for the choice (2026-12-29)
      return place > 0 ? { kind: 'poor', place: b.place, n, lasts: 1.3, sound: 'refuse', says: `The guards have ${board[sideOf(board, 'guards')].money} money and cannot pay ${n}` } : null;
    case 'unasked': { // the thieves are past an open door of yours, and nobody asked you: they waited for it, or looked for it in the list (2026-12-29)
      const purse = board[sideOf(board, 'guards')].money;
      return { kind: 'unasked', place: b.place as string, n, lasts: 1.1, sound: 'refuse', says: n ? `You have ${purse} money, and closing ${name(b.card)} costs ${n}` : `${name(b.card)} stays open: the guards can close no more doors in this break-in` };
    }
    case 'look': { // the guards know what lies there, and see that the thieves do now (`scp-laid-known`)
      const card = b.card as string | null;
      if (sideOf(board, 'thieves') !== 'you' || !card || !known(after.cards[card]) || place < 1) return null;
      const { kind } = after.cards[card];
      return {
        kind: 'look', card, place: b.place as string, lasts: 1.5, sound: null, // the one in the cell stays shut until this one is gone: through an open door the name was read before it tore
        says: `Behind the curtain of ${placeName(place).toLowerCase()}: ${name(card)}, ${kind === 'monster' ? 'a monster' : 'a lie'}`,
      } satisfies Looked;
    }
    case 'lock': {
      const { here, burned, burns, missing, pays, had, brings, hand, set } = cameOf(b, all, board);
      return {
        kind: 'reveal', shows: b.card as string, outcome: 'locked', lasts: hangs(false, burned.length, pays) + (missing ? DOOM : 0), sound: null, place: b.place as string, n: Number(b.worth), burned, burns, missing, pays, had, brings, hand,
        set, says: sentences(`${name(b.card)} is locked up: ${b.worth}${burned.length ? `, and it ${burning(burned, after, backIn(here), missing > 0)}` : ''}${pays || brings.some((x) => x.what === 'money') ? '.' : ''}`, paying(pays), bringing(brings)),
      } satisfies Shown;
    }
    case 'burn': {
      const cards = (b.cards as string[] | undefined) ?? [];
      if (onCurtain(b, all, after)) return null;
      const missing = missingIn(all.slice(i)), back = backIn([b]), by = all.slice(0, i).reverse().find((x) => x.card && ['play', 'use', 'take'].includes(x.what))?.card;
      return {
        kind: 'burn', cards, n, lasts: missing ? 5.2 : cards.length ? 1.6 : 1, ...(missing && { missing, by_card: by ?? null }), set: { ...without(board, cards), ...shownAs(back) },
        says: cards.length ? `Burned: ${cards.map((c) => nameIn(c, back, { ...board.cards, ...after.cards }, missing > 0)).join(', ')}${missing ? `. ${missing} more had to burn, and there was none` : ''}` : 'There is no card left to burn',
      };
    }
    case 'heat':
      if (alone && place > 0) return null;
      if (place === 0) return board.run ? { kind: 'heat', set: { 'run.heat': board.run.heat + n, ...walked } } : null;
      return board.cells[place - 1]?.card ? { kind: 'heat', place: b.place, set: { [`${path}.heat`]: board.cells[place - 1].heat + n, ...walked }, says: `${placeName(place)}: ${n > 0 ? '+' : '−'}${Math.abs(n)} heat` } : null;
    case 'money':
      if (alone || !who || onCurtain(b, all, after)) return null;
      return { kind: 'money', set: { [`${who}.money`]: board[who].money + n }, by: who, says: n > 0 ? `gains ${n} money` : `loses ${-n} money` };
    case 'draw': {
      if (!who || before[before.length - 1]?.what === 'draw' && before[before.length - 1]?.side === who) return null;
      let count = 0;
      while (all[i + count]?.what === 'draw' && all[i + count].side === who) count++;
      if (before.some((x) => x.what === 'turn') || alone) return null; // the card a turn begins with
      return { kind: 'draw', set: { [`${who}.hand_size`]: board[who].hand_size + count, [`${who}.library`]: Math.max(0, board[who].library - count) }, by: who, says: count === 1 ? 'draws a card' : `draws ${count} cards` };
    }
    case 'wreck': return { kind: 'wreck', words: 'Wrecked', ...(!!b.card && board.run?.door === b.card && { lasts: 1.3 }), // both its halves fall (`LIE_MS`)
      targets: wreckAt(b.card, board, step.board), says: `${name(b.card) ?? 'A door'} is wrecked` };
    case 'lost': return { kind: 'lost', ...(after.cards[b.card as string]?.kind === 'crew' ? { lasts: 2.6 } : { words: 'Lost' }), targets: [b.card as string], // somebody is led off, and is seen to be (`Drain`): the word was stamped on them (2026-12-29)
      says: `${name(b.card)} is lost` };
    case 'show': // theirs are read, as many as there are; your own you know. They stood for a quarter of a second (2026-12-24).
      return { kind: 'show', cards: b.cards, ...(sideOf(board, 'guards') === 'foe' && { lasts: 2 + 0.6 * ((b.cards as string[]) ?? []).length }), says: `Shown: ${((b.cards as string[]) ?? []).map(name).join(', ')}` };
    default: return null;
  }
}

/** Whether they are past the door they stand at: it gave way in one of the beats so far, and stays open until they are at the
 *  next one. `walksThrough`: who goes through it shut. */
export const isThrough = (beats: readonly Beat[], door: string | null, walksThrough: (crew: string) => boolean): boolean =>
  door !== null && beats.some((b) => b.card === door && (b.kind === 'break' || b.kind === 'take' || (b.kind === 'way' && !walksThrough(b.by_crew as string))));

const doorsOf = (board: Scp): string[] => placesOf(board).flatMap((cell) => cell.doors ?? []);
/** The door on the board that is wrecked. One that nobody had closed yet is another card there than the one that is turned up as it goes. */
const wreckAt = (card: unknown, was: Scp, is: Scp): string[] => {
  const stood = doorsOf(was), left = doorsOf(is);
  return stood.includes(card as string) ? [card as string] : stood.filter((id) => !left.includes(id)).slice(0, 1);
};
/** The doors that are wrecked in this moment. */
export const wreckedIn = (beats: readonly Beat[]): string[] => beats.flatMap((b) => (b.kind === 'wreck' ? b.targets ?? [] : []));
/** How the door they stand at goes when the blow that breaks it wrecks it: its halves are loose from then on, and `down` with the beat that says so.
 *  `all` are the step's beats as the rules tell them. */
export const fallsOf = (beats: readonly Beat[], all: readonly Beat[] | undefined, door: string | null): 'loose' | 'down' | undefined => (
  door === null || !beats.some((b) => b.kind === 'break' && b.card === door) || !all?.some((b) => b.what === 'wreck' && b.card === door) ? undefined
    : beats.some((b) => b.kind === 'wreck' && b.targets?.includes(door)) ? 'down' : 'loose');
