/** What the server says happened inside a move (`beats` in `src/table/games/finance.py`), as the frame shows it. */
import type { Beat, Step, Who } from '../../types';
import { BARS_MS, comesMs, END_LANDS, endsIt, FLIES_MS, LARGE_LOAN, LENT_MS, PRESSES_MS, sentMs, stringMs, WAKES_MS } from './blow';
import { list, num, type Card, type FinanceBoard } from './types';

type Raw = Record<string, unknown> & { what?: string; id?: string; seat?: Who; n?: number; by?: string };
const SIDES: Who[] = ['you', 'foe'];
/** What is told of a move after the card itself. */
const DOES = /^(hurt|debt|leave|grow|now|lends|take|capital|clash|rate|tape|come|spring|link|insured|burn|ready)$/;
const n0 = (v: unknown): number => num(v) ?? 0;
/** What a beat that `lasts` 1 has at the usual pace, in ms: of your own move, and of theirs. */
const OWN = 546, THEIRS = 390;
/** What strikes them all at once has struck, and the first of them bursts, after this many ms. */
const HIT = 300;
/** Whoever has eaten several is told of all of it. */
const GULP = 400;
/** Debt that brings no Attack this turn: the event after it takes the Attack away again, and that is no event to be seen. */
const idle = (r: Raw | undefined, then: Raw | undefined): boolean => r?.what === 'debt' && then?.what === 'now' && then.id === r.id && n0(then.attack) === -n0(r.n);

const strikes = (r: Raw): boolean => r.what === 'capital' && r.why === 'attack', due = (r: Raw) => r.what === 'capital' && r.why === 'due', dies = (r: Raw) => r.what === 'leave' && r.to !== 'hand' && !r.into;
/** Capital that a Trader costs without striking: its own Debt, or what is written on it. */
const tolls = (r: Raw): boolean => r.what === 'capital' && n0(r.n) < 0 && !!r.by && !strikes(r) && r.why !== 'rate';
const summed = (all: Raw[], of: (r: Raw) => string, sum: (a: Raw, b: Raw) => Raw): Raw[] => {
  const by = new Map<string, Raw>();
  for (const r of all) by.set(of(r), by.has(of(r)) ? sum(by.get(of(r))!, r) : r);
  return [...by.values()];
};
/** What one card takes or gives by its text, over and over in one move, is one sum: a Monopoly beside a line of five attackers. */
const added = (told: Raw[]): Raw[] => {
  const its = (r: Raw) => r.what === 'capital' && !!r.by && !strikes(r) && !due(r) && r.why !== 'rate', out: Raw[] = [];
  for (let i = 0; i < told.length; i++) {
    if (!its(told[i])) { out.push(told[i]); continue; }
    const row = [told[i]];
    while (told[i + 1] && its(told[i + 1])) row.push(told[++i]);
    out.push(...summed(row, (r) => `${r.seat} ${r.by} ${Math.sign(n0(r.n))}`, (a, b) => ({ ...a, n: n0(a.n) + n0(b.n) })));
  }
  return out;
};
/** Who dies at once (`dead`) is dealt with one after another by the rules, each with all it sets off: a Crash on four with a Vulture beside them was four
 *  bursts and a meal after each, 4.7 s (a critic, 2026-12-23). It is told as it is seen: who is insured stays; then all the others go, with the
 *  Debt of each; and then what comes of it, every sum once. `ate`: of how many deaths it grew. */
function atOnce(told: Raw[]): Raw[] {
  const out: Raw[] = [];
  for (let i = 0; i < told.length; i++) {
    if (told[i].what !== 'dead') { out.push(told[i]); continue; }
    const mark = told[i], ids = mark.ids as string[], all: Raw[] = [];
    const ofIt = (r: Raw) => (r.what === 'leave' || r.what === 'debt' ? ids.includes(r.id!) : r.what === 'capital' ? tolls(r) || r.why === 'dry' : /^(insured|grow|come|draw|burn|cash)$/.test(r.what ?? ''));
    while (told[i + 1] && ofIt(told[i + 1])) all.push(told[++i]);
    const go = all.filter((r) => r.what === 'leave'), stays = (r: Raw) => !go.some((g) => g.id === r.id);
    out.push(
      { ...mark, ids: go.map((r) => r.id!) }, ...all.filter((r) => r.what === 'insured' && stays(r)), ...go, ...all.filter(due),
      ...summed(all.filter((r) => tolls(r) && !due(r)), (r) => `${r.seat} ${r.by}`, (a, b) => ({ ...a, n: n0(a.n) + n0(b.n) })),
      ...summed(all.filter((r) => r.what === 'grow' && stays(r)).map((r) => ({ ...r, ate: 1 })), (r) => r.id!, (a, b) => ({ ...a, attack: n0(a.attack) + n0(b.attack), health: n0(a.health) + n0(b.health), ate: n0(a.ate) + 1 })),
      ...SIDES.flatMap((s) => all.filter((r) => r.what === 'come' && r.seat === s).map((r) => ({ ...r, ate: 1 }))), ...all.filter((r) => /^(draw|burn|cash)$/.test(r.what!) || r.why === 'dry'),
    );
  }
  return out;
}
const ending = (step: Step<FinanceBoard>): Who | undefined => SIDES.find((s) => step.board[s].capital <= 0);
/** Whoever dies of a clash bursts right after it, and their Debt is paid, instead of standing there dead until the last blow of all has fallen;
 *  and who tramples goes on through what is left of the other. Not one who does something first, or dies of more than that. */
function withTheirBlow(all: Raw[]): Raw[] {
  let out = [...all];
  for (const clash of all.filter((r) => r.what === 'clash')) {
    const two = [clash.attacker, clash.blocker], own = (r: Raw, i: number) => strikes(r) || (r.what === 'hurt' && i - all.indexOf(clash) <= 2 && i > all.indexOf(clash));
    const free = two.filter((id) => { const goes = all.findIndex((r) => dies(r) && r.id === id); return goes >= 0 && !all.some((r, i) => i < goes && (r.id === id || r.by === id) && !own(r, i)); });
    const go = out.filter((r) => (dies(r) && free.includes(r.id)) || (due(r) && free.includes(r.by))), on = out.filter((r) => strikes(r) && r.by === clash.attacker);
    if (!go.length) continue;
    out = out.filter((r) => !go.includes(r) && !on.includes(r));
    const hurts = out.slice(out.indexOf(clash) + 1).findIndex((r, i) => i > 1 || r.what !== 'hurt' || !two.includes(r.id));
    out.splice(hurts < 0 ? out.length : out.indexOf(clash) + 1 + hurts, 0, ...(free.includes(clash.attacker) ? [...on, ...go] : [...go, ...on]));
  }
  return out;
}
/** The rules take off the Capital before anybody dies of a fight. It is told the way it is seen: who tramples goes on through what is left of
 *  its blocker, and the blow that ends the match is the last thing that happens. */
export function inOrder(given: Raw[], last: boolean): Raw[] {
  const told = added(atOnce(given)), taken = told.filter((r, i) => idle(told[i - 1], r)), end = told.indexOf(taken[taken.length - 1]) + 1;
  const all = taken.length ? [...told.slice(0, end).filter((r) => !taken.includes(r)), ...taken, ...told.slice(end)] : told; // all who get that Debt get it at once
  const out = last ? [...all] : withTheirBlow(all);
  for (const r of all.filter(strikes)) {
    const blocker = all.find((c) => c.what === 'clash' && c.attacker === r.by)?.blocker, from = out.indexOf(r);
    let to = last ? out.reduce((i, x, j) => (dies(x) || due(x) ? j : i), -1) : blocker === undefined ? -1 : out.findIndex((x, j) => j > from && dies(x) && x.id === blocker);
    while (to > from && out[to + 1] && (dies(out[to + 1]) || due(out[to + 1]))) to++;
    if (to < from || out.slice(from, to + 1).some((x) => dies(x) && x.id === r.by)) continue;
    out.splice(from, 1);
    out.splice(to, 0, r);
  }
  return out;
}

export function beat(given: Raw, board: FinanceBoard, step: Step<FinanceBoard>): Beat | null {
  const told = step.beats as unknown as Raw[], out = ending(step), all = inOrder(told, !!out);
  const at = told.indexOf(given), raw = all[at];
  if (!raw) return null; // summed up with another
  if (out && (board[out].capital <= 0 || (all.some(strikes) && /^(grow|now|debt|come|cash|lends)$/.test(raw.what ?? '')))) return null; // it is over: nothing after the last blow, and nothing small before it
  const { id = '', n = 0, seat = 'you' } = raw;
  const poised = step.kind === 'done'; // while the blocks were chosen they have drawn back already
  /** What goes on with their answer is told faster (`goesOn`, GOES_ON in pace.ts), but not your blow at them: it has its weight. */
  const whole = poised && step.by === 'foe' ? { lasts: 1.4 } : {};
  const card = board.cards[id] as Card | undefined;
  const home = SIDES.find((s) => board[s].floor.includes(id));
  /** What the log calls it, always from your side of the street: "your Fox 2", "their Hawk". */
  const named = (of: unknown): string => {
    const c = [board.cards[String(of)], step.board.cards[String(of)]].find((one) => typeof (one as Card | undefined)?.name === 'string') as Card | undefined;
    return !c ? 'somebody' : `${c.side === 'you' ? 'your ' : ''}${c.called ?? c.name}`;
  };
  const both = (ids: string[]) => ids.map(named).join(', ').replace(/, (?=[^,]*$)/, ' and ');
  const line = (said: string) => said[0].toUpperCase() + said.slice(1);
  /** A number of a Trader that stands there, and what it has become. */
  const more = (of: string, key: 'attack' | 'health' | 'debt', by: number) => {
    const c = board.cards[of] as Card | undefined;
    const was = num(c?.[key]);
    if (was === null || !SIDES.some((s) => board[s].floor.includes(of))) return {};
    const is = key === 'attack' ? attackOf(of, was, by) : was + by;
    return is === was && by ? {} : { [`${of}.${key}`]: is };
  };
  /** No Attack is less than 0, whatever takes it, and what is under 0 comes back first: Bear Market made 1 into -1, and 0 into -2 and then +2 (2026-12-29). What the rules say in the end is right
   *  where nothing more happens to it in this step. */
  const attackOf = (of: string, was: number, by: number): number => {
    const own = all.findIndex((r, i) => i >= at && r.id === of && r.what === raw.what), end = num((step.board.cards[of] as Card | undefined)?.attack);
    const goesOn = all.slice(Math.max(own, at) + 1).some((r) => r.id === of && (r.what === 'debt' || ((r.what === 'grow' || r.what === 'now' || r.what === 'lends') && n0(r.attack))));
    const to = was + by, last = !goesOn && end !== null && end >= Math.min(was, to) && end <= Math.max(was, to);
    return last ? end : Math.max(0, to);
  };
  /** The two blows of a clash have been shown with it. */
  const ofClash = (i: number): boolean => {
    const r = all[i], clash = [all[i - 1], all[i - 2]].find((c) => c?.what === 'clash');
    return !!clash && ((r.id === clash.blocker && r.n === clash.there) || (r.id === clash.attacker && r.n === clash.back));
  };
  /** What happens to several at once is one beat, not one after another: they who share this one, or null when an earlier one has told it. */
  const together = (like: (r: Raw, i: number) => boolean): string[] | null => {
    const stands = (i: number) => i >= 0 && i < all.length && SIDES.some((s) => board[s].floor.includes(all[i].id ?? '')) && like(all[i], i);
    let from = at;
    while (stands(from - 1)) from--;
    for (;;) {
      const ids = [all[from].id!];
      while (stands(from + ids.length) && !ids.includes(all[from + ids.length].id!)) ids.push(all[from + ids.length].id!);
      if (from === at) return ids;
      if (at < from + ids.length) return null;
      from += ids.length;
    }
  };
  /** What is played is paid as it is let go, not when all it does is over. */
  const pays = (who = seat) => ({ [`${who}.cash`]: n0(board[who].cash) + n0(all.slice(0, all.findIndex((r) => r.what === 'play')).find((r) => r.what === 'cash' && r.seat === who)?.n) });
  /** Those who die together burst together, on both sides, and each side pays for all of it at once: the events of it that follow this one, or go before it. */
  const falling = (from: number, step: 1 | -1): Raw[] => {
    const row: Raw[] = [];
    for (let i = from + step; all[i] && ((all[i].what === 'leave' && !all[i].into) || tolls(all[i])); i += step) row.push(all[i]);
    return row;
  };
  const floors = (id: string | undefined) => SIDES.some((s) => board[s].floor.includes(id ?? '')), here = (id: string | undefined) => floors(id) || SIDES.some((s) => board[s].fixtures.includes(id ?? ''));
  /** Whoever does this by his own text is seen to: he swells and is named (`doers`), and a line goes from him to another it is done to (`source`). */
  const doneBy = (ids: string[], row: Raw[]) => { const doers = [...new Set(row.flatMap((r) => (here(r.by) ? [r.by!] : [])))]; return { doers, ...(doers.length === 1 && ids.some((c) => c !== doers[0]) && { source: doers[0] }) }; };
  /** Whose Credit goes with this, for good: his places for Debt are broken off. */
  const cut = (r: Raw) => r.what === 'grow' && n0(r.attack) < 0 && n0((board.cards[r.id!] as Card | undefined)?.credit) > 0 && n0((step.board.cards[r.id!] as Card | undefined)?.credit) === 0;
  /** So many ms at the usual pace, for something that falls on you or not. */
  const takes = (ms: number, onYou: boolean) => ms / (step.by === 'you' || onYou ? OWN : THEIRS);
  switch (raw.what) {
    case 'turn': // the light goes over to them, they draw and are paid; and only then do they begin
      // And yours: the bill of theirs has fallen, then the sign, and only then your card and your Cash. What somebody gets as a turn begins waits until the sign is gone: it hung over a
      // Squirrel's +1/+1 (2026-12-29). The first two times the sign is longer (`SIGN` in kit/Over.tsx).
      const known = board.turn > 2, sees = all.slice(at + 1).some((r) => !/^(cash|draw|tape|turn)$/.test(r.what ?? ''));
      if (seat === 'you') return step.kind !== 'end' ? null : { kind: 'turn', by: seat, says: null, calls: true, lasts: sees ? (known ? 1.4 : 2.3) : known ? 0.8 : 1.2, set: { active: seat } };
      return { kind: 'turn', by: seat, says: null, lasts: sees ? (known ? 1 : 1.65) : known ? 0.45 : 0.65, set: { active: seat, 'foe.cash': all.filter((r) => r.what === 'cash' && r.seat === seat).reduce((cash, r) => cash - n0(r.n), step.board.foe.cash), 'foe.hand_size': step.board.foe.hand_size, 'foe.library': step.board.foe.library } };
    case 'play': {
      // An order goes to what it is for, and its paper to the discard. (A Trader and a fixture come to stand; gear is put on.)
      const its = step.board.cards[id];
      if (!its || typeof its.draw !== 'string' || its.kind !== 'order') return null;
      const stands = (t: unknown): t is string => typeof t === 'string' && SIDES.some((s) => board[s].floor.includes(t) || board[s].fixtures.includes(t) || board[s].face_down.includes(t));
      const hit = all.slice(at + 1).filter((r) => /^(hurt|debt|leave|now|grow|take)$/.test(r.what ?? '')).map((r) => r.id);
      const seats = all.slice(at + 1).filter((r) => r.what === 'capital').map((r) => r.seat as string);
      const rate = !(raw.aims as unknown[] | undefined)?.length && all.slice(at + 1).some((r) => r.what === 'rate' || r.what === 'tape'); // the weather is thrown at the weather
      const aims = rate ? ['tape'] : [raw.aims as unknown[], hit].map((ids) => [...new Set((ids ?? []).filter(stands))]).find((ids) => ids.length) ?? [...new Set(seats)];
      const alone = !all.slice(at + 1).some((r) => DOES.test(r.what ?? '')); // else what it does is heard as it gets there
      return { kind: 'throw', thrown: its.draw, at: aims, alone, lasts: (all.slice(at + 1).some(cut) ? PRESSES_MS : FLIES_MS) / (seat === 'you' ? OWN : THEIRS), set: { ...pays(), ...(seat === 'you' && { 'you.hand': board.you.hand.filter((c) => c !== id) }) } };
    }
    case 'wear': { // out of the card held up, onto the Trader; its numbers come once it is on
      const worn = (step.board.cards[id] as Card | undefined)?.gear, on = (board.cards[id] as Card | undefined)?.gear ?? [];
      return !home || !worn || worn.length <= on.length ? null : { kind: 'wear', says: null, lasts: 0.9, set: { [`${id}.gear`]: worn, ...pays(), ...(seat === 'you' && { 'you.hand': board.you.hand.filter((c) => c !== step.source) }) } };
    }
    case 'clash': {
      const a = String(raw.attacker), b = String(raw.blocker);
      return { kind: 'blow', poised, striker: a, struck: b, dealt: Number(raw.there), back: Number(raw.back), ...(!Number(raw.back) && whole), says: line(`${named(a)} hits ${named(b)} for ${raw.there}${Number(raw.back) > 0 ? ` and takes ${raw.back}` : ''}`), set: { ...more(b, 'health', -Number(raw.there)), ...more(a, 'health', -Number(raw.back)) } };
    }
    case 'hurt': {
      if (ofClash(at) || !home) return null;
      const ids = together((r, i) => r.what === 'hurt' && r.by === raw.by && !ofClash(i));
      if (!ids) return null;
      const of = (i: number) => Number(all[at + i].n);
      const says = ids.every((_, i) => of(i) === n) ? `${both(ids)} ${ids.length > 1 ? 'take' : 'takes'} ${n} damage` : ids.map((c, i) => `${named(c)} takes ${of(i)} damage`).join('; ');
      const source = raw.by && !ids.includes(raw.by) ? raw.by : null, flies = floors(source ?? undefined);
      const then = all[at + ids.length], goes = !flies && then?.what === 'dead' ? ids.filter((c) => (then.ids as string[]).includes(c)) : []; // who bursts in a moment has no more numbers
      return { kind: 'hurt', source, flies, goes, targets: ids, set: Object.assign({}, ...ids.map((c, i) => more(c, 'health', -of(i)))), says: line(says), ...(ids.length === 1 ? { lasts: 0.75 } : goes.length > 1 && { lasts: takes(HIT, ids.some((c) => board.cards[c]?.side === 'you')) }) };
    }
    case 'capital': {
      const much = (lost: number) => (lost > board[seat].capital ? `the last ${board[seat].capital} Capital` : `${lost} Capital`); // as the end page has it: "loses 11", when they had 3 left (2026-12-28)
      if (due(raw)) { // its slips flew as they burst; what others take for it is theirs, and comes after it
        const ours = (r: Raw) => due(r) && r.seat === seat;
        if (falling(at, -1).some(ours)) return null;
        const after = falling(at, 1), paid = [raw, ...after.filter(ours)], sum = paid.reduce((all, r) => all - Number(r.n), 0);
        const { capital, capital_after_bill: left } = board[seat], string = [...falling(at, -1), ...after].filter(dies).length > 1 && !all.some((r) => r.what === 'clash');
        const then = after.some((r) => due(r) && r.seat !== seat) ? 0.25 : after.some((r) => tolls(r) && !due(r)) ? 0.3 : all[at + after.length + 1]?.ate ? 0.6 : null; // the other banner is torn right after this one, or who has eaten or takes his own is waiting
        return { kind: 'capital', source: seat, targets: [seat], set: { [`${seat}.capital`]: Math.max(0, capital - sum), ...(all[at + after.length + 1] || after.some((r) => tolls(r) && !due(r)) ? { [`${seat}.capital_after_bill`]: left - sum } : { [`${seat}.capital_after_bill`]: step.board[seat].capital_after_bill, tape: step.board.tape }) /* what they owed is no longer in the bill */ }, good: false, by: seat, says: `loses ${much(sum)} for the Debt of ${both(paid.map((r) => r.by!))}`, lost: sum, ends: endsIt(board, seat, sum), ...(endsIt(board, seat, sum) ? { lasts: takes(END_LANDS / 0.86, seat === 'you'), owed: true, ...(step.by === 'you' && { shown: Math.min(sum, capital) }) } : then ? { lasts: then } : string && { lasts: 1 }) };
      }
      const left = board[seat].capital_after_bill;
      const set = { [`${seat}.capital`]: Math.max(0, board[seat].capital + n), ...(raw.why === 'rate' ? { [`${seat}.bill`]: 0 } : { [`${seat}.capital_after_bill`]: left + n }) };
      if (raw.why === 'attack') return { kind: 'blow', poised, striker: raw.by, struck: seat, dealt: -n, ends: endsIt(board, seat, -n), ...(seat === 'foe' && whole), set, by: seat, says: `loses ${much(-n)} to ${named(raw.by)}` };
      const it = board.cards[raw.by ?? ''] as Card | undefined;
      const card = raw.why && !/^(rate|dry|gain)$/.test(raw.why as string); // the card that does it: named, and seen to do it while it stands there
      const source = it && here(raw.by) ? raw.by! : null;
      const why = raw.why === 'dry' ? ': no card left to draw' : card ? ` to ${source ? named(source) : String(raw.why)}` : source ? ` from ${named(source)}` : '';
      if (n < 0 && floors(raw.by) && !/^(rate|dry)$/.test(String(raw.why))) return { kind: 'blow', striker: raw.by, struck: seat, dealt: -n, ends: endsIt(board, seat, -n), set, by: seat, says: `loses ${much(-n)} to ${named(raw.by)}` }; // whoever stands there and takes some by his own text goes and takes it: a Loan Shark stood still beside a thin line (2026-12-29)
      const debt = raw.why === 'rate'; // its red slips have flown there: no line is drawn to say who did it
      const says = raw.why === 'rate' ? `pays the bill of ${-n} Capital` : `${n > 0 ? `gains ${n} Capital` : `loses ${much(-n)}`}${why}`;
      const words = raw.why === 'dry' ? 'No cards left' : undefined;
      return { kind: raw.why === 'rate' ? 'bill' : 'capital', ...(debt && -n >= 7 && { lasts: 1.6 }), source: debt ? seat : source, doers: source ? [source] : [], targets: [seat], set, words, good: n > 0, by: seat, says, lost: Math.max(0, -n), ends: n < 0 && endsIt(board, seat, -n), ...(n < 0 && endsIt(board, seat, -n) && { lasts: takes(END_LANDS / 0.86, seat === 'you'), owed: debt, ...(step.by === 'you' && !debt && { shown: Math.min(-n, board[seat].capital) }) }) }; // `shown`: what the look at one's own move had promised (side 16, 2026-12-29)
    }
    case 'bill':
      return { kind: 'owing', owes: board[seat].floor.flatMap((c) => { const its = (board.cards[c]?.debt ?? 0) * Number(raw.rate); return its > 0 ? [{ id: c, n: its }] : []; }), to: seat, lasts: 1.2 };
    case 'debt': {
      // Your own hand has just done it; what they borrow is worth seeing.
      const borrowed = step.kind === 'borrow' || step.kind === 'repay'; // the move says so itself
      if (!home || (step.by === 'you' && borrowed)) return null;
      const ids = together((r) => r.what === 'debt' && r.n === n && r.by === raw.by);
      if (!ids) return null;
      const cash = borrowed ? 0 : all.reduce((sum, r, i) => { const of = all[i - 1]; return i > at && r.what === 'cash' && r.seat === home && !r.by && of.what === 'debt' && ids.includes(of.id!) ? sum + n0(r.n) : sum; }, 0); // "To the Moon" brought 7 Cash, and nothing told of it (2026-12-28)
      const from = raw.by && !ids.includes(raw.by) && board.cards[raw.by] ? ` from ${named(raw.by)}` : ''; // Compound Interest's stood under "You end the turn", as if one had borrowed (2026-12-28)
      const idles = (c: string) => all.slice(at).some((r) => r.what === 'now' && idle({ what: 'debt', id: c, n }, r));
      return {
        kind: 'air', ...doneBy(ids, [raw]), targets: ids, good: n < 0, much: Math.abs(n), ...(n >= LARGE_LOAN && { lasts: takes(LENT_MS, false) }), says: borrowed ? null : line(`${both(ids)} ${ids.length > 1 ? 'have' : 'has'} ${Math.abs(n)} ${n > 0 ? 'more' : 'less'} Debt${from}${cash ? `, for ${cash} Cash` : ''}${ids.every(idles) ? ', and no Attack from it this turn' : ''}`),
        set: Object.assign(cash ? { [`${home}.cash`]: n0(board[home].cash) + cash } : {}, ...ids.map((c) => ({ ...more(c, 'debt', n), ...(!idles(c) && more(c, 'attack', n)) }))),
      };
    }
    case 'use': { // whoever does something to another of his side goes and does it, and then it is done
      const on = step.targets.find((t) => t !== id && floors(t));
      return home && on ? { kind: 'blow', striker: id, struck: on, dealt: 0, says: null } : null;
    }
    case 'ready': // the clock has got to him and rings: he is up, and may attack once more
      return home ? { kind: 'wake', targets: [id], says: line(`${named(id)} is ready again`), lasts: takes(WAKES_MS, home === 'you'), set: { [`${id}.spent`]: false, [`${id}.can_attack`]: step.board.cards[id]?.can_attack ?? true } } : null;
    case 'grow':
    case 'now': {
      if (home && list(raw.words).includes('no block')) return { kind: 'barred', targets: [id], says: line(`${named(id)} cannot block this turn`), lasts: takes(BARS_MS, home === 'you'), set: { [`${id}.cannot_block_this_turn`]: true } };
      const ids = home ? together((r) => r.what === raw.what && r.attack === raw.attack && r.health === raw.health && (r.by === r.id) === (raw.by === raw.id) && (r.by === r.id || r.by === raw.by)) : null;
      if (!home || !ids || all.slice(0, at).some((r) => idle(r, raw))) return null;
      const joined = all.slice(0, at).filter((r) => r.what === 'leave' && r.into === id).map((r) => r.id);
      const by = [raw.attack, raw.health].map((v) => `${Number(v) < 0 ? '−' : '+'}${Math.abs(Number(v))}`).join('/');
      const cuts = all.slice(at, at + ids.length).filter(cut).map((r) => r.id!);
      return { kind: 'grow', ...doneBy(ids, all.slice(at, at + ids.length)), targets: ids, ...(cuts.length > 0 && { cuts, lasts: takes(700, home === 'you') }), ...(joined.length > 0 && { joined: true, lasts: 1.3 }), ...(n0(raw.ate) > 1 && { ate: raw.ate, lasts: takes(GULP, home === 'you') }), good: n0(raw.attack) + n0(raw.health) >= 0, says: by === '+0/+0' ? null : line(`${both(ids)} ${ids.length > 1 ? 'get' : 'gets'} ${by}${raw.what === 'now' ? ' this turn' : ''}`), set: { ...Object.assign({}, ...ids.map((c) => ({ ...more(c, 'attack', Number(raw.attack)), ...more(c, 'health', Number(raw.health)) }))), ...(joined.length ? { [`${id}.debt`]: step.board.cards[id]?.debt ?? card?.debt ?? 0, [`${home}.floor`]: board[home].floor.filter((c) => !joined.includes(c)) } : {}) } };
    }
    case 'lends': { // by standing there: it stands there with this, where nothing told of it before
      const ids = together((r) => r.what === 'lends' && r.attack === raw.attack && r.health === raw.health), of = raw.by!, owner = SIDES.find((s) => step.board[s].floor.includes(of) || step.board[s].fixtures.includes(of));
      if (!ids || !owner) return null;
      const by = [raw.attack, raw.health].map((v) => `${n0(v) < 0 ? '−' : '+'}${Math.abs(n0(v))}`).join('/');
      return { kind: 'grow', source: of, doers: [of], targets: ids, good: n0(raw.attack) + n0(raw.health) > 0, lasts: 0.6, says: line(`${both(ids)} ${ids.length > 1 ? 'get' : 'gets'} ${by} from ${named(of)}`), set: {
        ...(!here(of) && { [`cards.${of}`]: step.board.cards[of], [`${owner}.fixtures`]: [...board[owner].fixtures, of], ...pays(owner), ...(owner === 'you' && { 'you.hand': board.you.hand.filter((c) => c !== of) }) }),
        ...Object.assign({}, ...ids.map((c) => ({ ...more(c, 'attack', n0(raw.attack)), ...more(c, 'health', n0(raw.health)) }))),
      } };
    }
    case 'cash': { // the coins of who earns them by himself, all of them at once
      const earns = (r: Raw | undefined) => r?.what === 'cash' && r.seat === seat && here(r.by), mine = all.filter(earns), after = all.slice(at + 1).filter((r) => r.what === 'cash' && r.seat === seat && !earns(r));
      if (!earns(raw) || mine[0] !== raw) return null;
      const doers = mine.map((r) => r.by!), sum = mine.reduce((all, r) => all + n0(r.n), 0);
      return { kind: 'cash', doers, by: seat, much: sum, good: true, lasts: 0.8, says: `gets ${sum} Cash from ${both(doers)}`, set: { [`${seat}.cash`]: after.reduce((all, r) => all - n0(r.n), step.board[seat].cash) } };
    }
    case 'come': {
      const now = step.board.cards[id] as Card | undefined, stays = step.board[seat].floor.includes(id), played = id === step.source;
      // A Trader that is played stands there before what it does, and theirs before what they do next. Yours that does nothing more just comes to stand: nobody waits for it.
      if (!now || !(played ? seat === 'foe' || all.slice(at + 1).some((r) => DOES.test(r.what ?? '')) : stays)) return null;
      const come: Card = { ...now, side: seat };
      for (const r of stays ? all.slice(at + 1) : []) { // as it came, before what happens to it now
        if (r.id !== id) continue;
        const by = r.what === 'debt' ? { debt: n0(r.n), attack: n0(r.n) } : r.what === 'grow' || r.what === 'now' ? { attack: n0(r.attack), health: n0(r.health) } : r.what === 'hurt' ? { health: -n0(r.n) } : {};
        for (const [key, more] of Object.entries(by) as ['attack' | 'health' | 'debt', number][]) if (typeof come[key] === 'number') come[key] -= more;
      }
      const set = { [`cards.${id}`]: come, [`${seat}.floor`]: [...board[seat].floor, id] };
      if (!played && raw.ate) { // out of those who have burst they come all at once
        const like = (r: Raw | undefined) => r?.what === 'come' && !!r.ate && r.seat === seat && step.board[seat].floor.includes(r.id!);
        if (like(all[at - 1])) return null;
        const ids = [id];
        while (like(all[at + ids.length])) ids.push(all[at + ids.length].id!);
        return { kind: 'come', by: seat, comes: ids, says: `gets ${ids.map((c) => named(c).replace(/^(their|your) /, '')).join(' and ')}`, set: { ...Object.fromEntries(ids.map((c) => [`cards.${c}`, { ...step.board.cards[c], side: seat }])), [`${seat}.floor`]: [...board[seat].floor, ...ids] } };
      }
      if (!played) return { kind: 'come', by: seat, says: `gets ${(now.called ?? now.name).replace(/^their /, '')}`, set };
      return { kind: 'come', by: seat, down: true, says: null, lasts: seat === 'you' ? (all.slice(at + 1).some((r) => r.what !== 'lends' && DOES.test(r.what ?? '')) ? comesMs(now.cost ?? 1) / OWN : 0.45) : comesMs(now.cost ?? 1) / THEIRS, set: { ...set, ...pays(), ...(seat === 'you' && { 'you.hand': board.you.hand.filter((c) => c !== id) }) } };
    }
    case 'leave': {
      if (!home) return null;
      /** Debt that nobody has to pay as he goes: it falls off him, and lies there. */
      const letsGo = (ids: string[]) => ids.flatMap((c) => { const had = num(all.slice(at).find((r) => r.what === 'leave' && r.id === c)?.debt) ?? 0; return had && !debts([c]).length ? [{ id: c, n: had }] : []; });
      const debts = (ids: string[]) => ids.flatMap((c) => { const due = -Number(all.slice(at).find((r) => r.what === 'capital' && r.why === 'due' && r.by === c)?.n ?? 0); return due ? [{ id: c, n: due }] : []; });
      if (raw.to === 'hand') { // all that one card sends back go together; a token and a card that a full hand drops are gone
        const go = all.slice(at).flatMap((r) => (r.what === 'leave' && r.to === 'hand' && board[home].floor.includes(r.id!) ? [r.id!] : []));
        const lost = go.filter((c) => (board.cards[c] as Card).token || SIDES.some((s) => step.board[s].discard.includes(c))), back = go.filter((c) => !lost.includes(c));
        const said = [back.length && `${both(back)} ${back.length > 1 ? 'go' : 'goes'} back to hand`, lost.length && `${both(lost)} ${lost.length > 1 ? 'are' : 'is'} gone`];
        const owes = debts(go), sends = step.kind === 'play' && step.source && !go.includes(step.source) && floors(step.source) ? step.source : undefined; // whose wave it is
        const water = sends ? 'wave' as const : all.slice(0, at).some((r) => r.what === 'spring') ? 'rises' as const : undefined;
        return { kind: 'home', targets: back, burst: lost, owes, drops: letsGo(go), sends, water, to: home, lasts: takes(sentMs(go.length, water, owes.length > 0), home === 'you'), says: line(said.filter(Boolean).join('; ')), set: {
          [`${home}.floor`]: board[home].floor.filter((c) => !go.includes(c)), ...(home === 'foe' && { 'foe.hand_size': board.foe.hand_size + back.length }),
          ...(home === 'you' && { 'you.hand': [...board.you.hand, ...back], ...Object.fromEntries(back.flatMap((c) => (step.board.cards[c] ? [[`cards.${c}`, step.board.cards[c]]] : []))) }), // yours is seen to get there
        } };
      }
      if (raw.into) return { kind: 'join', joins: id, into: raw.into, says: line(`${named(id)} becomes one with ${named(raw.into)}`), lasts: 1.1 }; // it goes in there; the board of the next beat is without it
      const row = falling(at, 1), go = [id, ...row.filter(dies).map((r) => r.id!)], owes = debts(go);
      const took = row.filter((r) => tolls(r) && !due(r) && go.includes(r.by!)).map((r) => ({ id: r.by!, n: -Number(r.n), to: r.seat })), pay = owes.length + took.length > 0; // whose Debt the other side pays
      const pair = go.length === 2 && all.some((r) => r.what === 'clash' && go.includes(String(r.attacker)) && go.includes(String(r.blocker)));
      const eats = all.slice(at).flatMap((r) => (r.what === 'grow' && r.ate && floors(r.id) ? [{ id: r.id!, of: r.ate }] : [])); // they swell at every bang, and are told once of all of it
      const lasts = go.length < 2 || pair ? (pay ? 1.25 : 1) + (pair ? 0.14 : 0) : takes(stringMs(go.length), home === 'you' || go.some((c) => board.you.floor.includes(c)));
      const again = go.filter((c) => !(board.cards[c] as Card).token && SIDES.every((s) => ![...step.board[s].discard, ...step.board[s].floor].includes(c))), mine = again.filter((c) => step.board.you.hand.includes(c)); // out of its ashes, into the hand
      return { kind: 'burst', burst: go, pair, eats, again, owes: [...owes, ...took], drops: letsGo(go), to: home, lasts, says: line(`${both(go)} ${go.length > 1 ? 'die' : 'dies'}`), set: {
        ...Object.fromEntries(SIDES.map((s) => [`${s}.floor`, board[s].floor.filter((c) => !go.includes(c))])),
        ...(mine.length > 0 && { 'you.hand': [...board.you.hand, ...mine], ...Object.fromEntries(mine.map((c) => [`cards.${c}`, step.board.cards[c]])) }), ...(again.length > mine.length && { 'foe.hand_size': board.foe.hand_size + again.length - mine.length }),
      } };
    }
    case 'take':
      if (!home || home === seat) return null;
      return { kind: 'take', taken: id, by: seat, says: `takes over ${named(id)}`, set: { [`${id}.side`]: seat, [`${home}.floor`]: board[home].floor.filter((c) => c !== id), [`${seat}.floor`]: [...board[seat].floor, id] } };
    case 'spring': {
      // It comes out of its envelope and is read; then what is painted on it flies at all it is for, and is there as the next beat begins.
      const next = all.findIndex((r, i) => i > at && r.what === 'spring'), does = all.slice(at + 1, next < 0 ? undefined : next);
      const hit = [...new Set(does.flatMap((r) => (r.id && SIDES.some((s) => board[s].floor.includes(r.id!)) ? [r.id] : [])))];
      const its = step.board.cards[id] ?? card;
      const called = String(raw.card ?? its?.name ?? 'a face-down order');
      return { kind: 'spring', by: seat, says: `springs ${called}`, tells: `${seat === 'you' ? 'Your' : 'Their'} ${called} goes off`, source: id, targets: hit.length ? hit : [String(raw.at)], thrown: its?.draw, at: hit.length ? hit : [String(raw.at)], lasts: 1.6, set: {
        [`${seat}.face_down`]: board[seat].face_down.filter((c) => c !== id),
        ...(board.attack?.as_it_stands && { attack: { ...board.attack, as_it_stands: null } }), // what the attack would do was reckoned without this
      } };
    }
    case 'insured': { // it is hurt no more, and owes nothing
      const ids = together((r) => r.what === 'insured');
      if (!ids) return null;
      const set = Object.fromEntries(ids.flatMap((c) => { const now = step.board.cards[c] as Card | undefined, stays = floors(c) && now?.health != null; return stays ? [[`${c}.health`, now.health], [`${c}.debt`, 0], [`${c}.attack`, now.attack], [`${c}.gear`, now.gear ?? []]] : []; }));
      return { kind: 'insured', targets: ids, good: true, drops: ids.flatMap((c) => { const had = num((board.cards[c] as Card).debt) ?? 0; return had ? [{ id: c, n: had }] : []; }), set, says: line(ids.length > 1 ? `${both(ids)} are insured: they stay, and their Debt is gone` : `${named(id)} is insured: it stays, and its Debt is gone`) };
    }
    case 'link': return { kind: 'bet', source: id, targets: [String(raw.to)], words: 'Bet', says: line(`${named(id)} bets against ${named(raw.to)}`) };
    case 'rate': return { kind: 'rate', targets: ['tape'], set: { tape: step.board.tape }, says: `The Rate is ${Math.abs(n)} ${n > 0 ? 'higher' : 'lower'}` };
    case 'tape': return { kind: 'rate', targets: ['tape'], set: { tape: step.board.tape }, says: `The Rate of day ${String(raw.day)} is now ${String(raw.rate)}` };
    case 'burn': return { kind: 'burn', targets: [seat], words: 'Hand full', by: seat, says: 'has a full hand: the card drawn is lost' };
    default: return null;
  }
}
