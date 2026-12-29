/** What the signs at the edge of the street mean, in a sentence with their number in it: the frame tells it under a pointer or a held finger. */
import type { Who } from '../../types';
import { type Day, type FinanceBoard, list, num, type Purse, type Took } from './types';

const ofWho = (who: Who) => (who === 'you' ? 'Your' : 'Their');
const upper = (s: string) => s[0].toUpperCase() + s.slice(1);
const have = (who: Who) => (who === 'you' ? 'You' : 'They');
/** Until they have blocked nobody knows what an attack will do. `now`: blocks stand, or it is seen that nobody can. */
export type Blocked = 'open' | 'now' | null;
const BLOCKED = { open: ', if nobody blocks', now: ', as it is blocked now' } as const;
/** Whether something can still come between an attack and `who`: one of theirs who can block, or an order that lies face down. */
export const stoppable = ({ attack, ...board }: FinanceBoard, who: Who): boolean => board[who].face_down.length > 0 || Object.values(attack?.may_block ?? {}).some((ids) => list(ids).length > 0);
export const attackSays = (by: Who, n: number, blocked: Blocked): string => `${ofWho(by)} attack takes ${n}${blocked ? BLOCKED[blocked] : ''}.`;

export const sum = (parts: readonly Took[]): number => parts.reduce((all, p) => all + p.n, 0);

/** "Hyena takes 6 and Monopoly takes 1.", or "Fat Cat gives 3 back."; three and more are counted first. `more`: they give more than all of it takes. */
function cardsSay({ n, cards = [] }: Took, more = false): string {
  const gives = n < 0, all = Math.abs(n), back = gives && !more ? ' back' : '';
  if (cards.length > 2) return `${cards.length} cards ${gives ? 'give' : 'take'} ${all}${back}: ${cards.map((c) => `${c.name} ${Math.abs(c.n)}`).join(', ').replace(/, (?=[^,]*$)/, ' and ')}.`;
  return `${cards.map((c) => `${c.name} ${gives ? 'gives' : 'takes'} ${Math.abs(c.n)}${back}`).join(' and ') || `Cards ${gives ? 'give' : 'take'} ${all}${back}`}.`;
}

/** What takes it, thing by thing; what is smaller comes after. A card may give some back. */
function each(parts: readonly Took[], who: Who, purse: Purse, blocked: Blocked, more = false): string[] {
  const other = who === 'you' ? 'foe' : 'you';
  return parts.map((part) => {
    const { why, n } = part;
    if (why === 'cards') return cardsSay(part, more);
    if (why === 'attack') return attackSays(other, n, blocked);
    if (why === 'rate') return `${ofWho(who)} next bill takes ${n}${purse.debt * purse.rate === n ? `: ${purse.debt} Debt at Rate ${purse.rate}` : ''}.`;
    if (why === 'due') return `The Debt of those who die takes ${n}.`;
    return `Drawing from an empty library takes ${n}.`;
  });
}

/** The black strip. `card`: what the move that is looked at takes by itself. */
export const fightSays = (who: Who, purse: Purse, card: number, blocked: Blocked): string =>
  [...(card > 0 ? [`This move takes ${card}.`] : []), ...each(purse.fight_takes, who, purse, blocked)].join(' ') || `${ofWho(who)} Capital goes down by this much.`;

/** The red one. What else happens until the bill is paid is in it too. */
export const billSays = (who: Who, purse: Purse, n: number): string =>
  (sum(purse.bill_takes) === n ? each(purse.bill_takes, who, purse, null).join(' ') : `${ofWho(who)} next bill takes ${n}.`);

/** The strip that is yet to be sewn on: more comes in until the bill is paid than goes. `struck`: no black strip tells of the attack. */
export const gainSays = (who: Who, purse: Purse, n: number, struck: boolean, blocked: Blocked): string =>
  [`${have(who)} gain ${n} more than ${have(who).toLowerCase()} pay.`, ...each([...(struck ? purse.fight_takes : []), ...purse.bill_takes], who, purse, blocked, true)].join(' ');

/** The small number over them. It stops at 0, and here it is said what is wanting: "-8" stood over the "-14" of one attack (2026-12-28). */
export const leftSays = (who: Who, left: number, after: { card: boolean; attack: boolean; bill: boolean; gain: number }, blocked: Blocked): string => {
  const taken = [after.card && 'this move', after.attack && 'the attack', after.bill && 'the bill', after.gain > 0 && `what ${have(who).toLowerCase()} gain`].filter(Boolean) as string[];
  const all = [taken.slice(0, -1).join(', '), taken[taken.length - 1]].filter(Boolean).join(' and '), open = after.attack && blocked === 'open' ? BLOCKED.open : '';
  if (left > 0 && after.gain && taken.length < 2) return `${have(who)} have ${left} once ${have(who).toLowerCase()} have gained ${after.gain}.`;
  if (left > 0) return `${have(who)} have ${left} left after ${all}${open}.`;
  if (!taken.length) return `${have(who)} have nothing left.`;
  return `${upper(all)} ${taken.length > 1 ? 'take' : 'takes'} ${left ? `${-left} more than` : 'all'} ${have(who).toLowerCase()} have${open}.`;
};

/** The numbers printed on a card, each told when it is pointed at (`data-if-asked`): in the first hand nobody has seen them on the street yet. `worn`: on gear. */
export const printedSays = {
  cost: (n: number) => `It costs ${n} Cash.`,
  attack: (n: number, worn = false) => (worn ? (n ? `Whoever wears it has ${n} more Attack.` : 'It gives no Attack.') : `Attack ${n}: what it hits for. Each Debt on it is 1 more.`),
  credit: (n: number, worn = false) => `${worn ? `Whoever wears it has ${n} more Credit: it can take ${n} more Debt.` : `Credit ${n}: it can take ${n} Debt.`} Each is 1 Cash now and 1 more Attack, for the day’s Rate every turn.`,
  health: (n: number, worn = false) => (worn ? (n ? `Whoever wears it has ${n} more Health.` : 'It gives no Health.') : `Health ${n}: what it can take in one turn before it dies.`),
};
export const ifAsked = (says: string) => ({ 'data-say': says, 'data-if-asked': '' });

const WHEN = ['today', 'tomorrow', 'in 2 days', 'in 3 days'];

/** A red slip under a flag. `owes`: their Debt now; by then a card may have made it more. */
export function slipSays(who: Who, day: Day, i: number, owes: number): string {
  const bill = num(who === 'you' ? day.your_bill : day.their_bill) ?? 0, rate = num(who === 'you' ? day.your_rate : day.their_rate) ?? 0, debt = rate ? bill / rate : 0;
  const from = (who === 'you' ? day.your_debt_from : day.their_debt_from) ?? [], told = debt === owes + from.reduce((all, f) => all + f.n, 0); // else something has wiped some off again
  return `${have(who)} pay ${bill} ${WHEN[i]}${Number.isInteger(debt) && debt ? `: ${debt} Debt${debt === owes ? '' : ' by then'} at Rate ${rate}` : ''}.${told ? from.map((f) => ` ${f.name} gives ${f.n} of it.`).join('') : ''}`;
}

/** What one side pays for a Debt that day, where the flag says another Rate. */
export const ownSays = (who: Who, i: number, rate: number): string => `${upper(WHEN[i])} each Debt costs ${who === 'you' ? 'you' : 'them'} ${rate} Capital.`;

/** The flag: for both sides, or for the one that has yet to pay, and what it said before a card changed it. */
export function flagSays(i: number, rate: number, day: Day): string {
  const you = num(day.your_rate), foe = num(day.their_rate), printed = num(day.rate) ?? rate, when = `${upper(WHEN[i])} each Debt costs`;
  if (you !== null && foe !== null && you !== foe) return `${when} you ${you} Capital and them ${foe}: a card has changed it.`;
  return printed === rate ? `${when} ${rate} Capital.` : `${when} ${foe === null ? 'you ' : you === null ? 'them ' : ''}${rate} Capital, and not ${printed}: a card has changed it.`;
}
