/** What has happened, a line a step; pressing one puts its board on the screen. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { cardIn, played, springs, type Played } from './beats';
import { turnIn, type GameModule } from './module';
import type { Board, Page, Step, Who } from './types';
import { LIFE } from './heard';
import { UNSEEN, changeAt, diesByDefault, fatesOf, type Change } from './kit/compare';
import type { Table } from './useTable';
import { PlaySign } from './kit/icons';
import { Sheet } from './kit/Sheet';

/** `most`: for a line of so many letters; a longer one goes without what stands in brackets at its end. */
export type Teller = (step: Step, before: Board, most?: number) => ReactNode;

/** Who a side is, as the frame names it: "You", the AI that sits there, or its deck; "They" at a table that says so (`GameModule.they`). */
export function nameOf(page: Omit<Page, 'steps'>, who: Who, game?: Pick<GameModule, 'they'>): string {
  if (page.guest?.side === who) return page.guest.name ?? 'Your AI';
  if (game?.they && who === 'foe' && !page.watch) return 'They';
  return who === 'you' && !page.watch ? 'You' : page.decks[who].name;
}

/** "You play", "They play". */
const MANY = /^(You|They)$/;
/** What else one does in the same line; other words that end so after an "and" are things. */
const ALSO = /(?<= and )(burns|deals|destroys|does|draws|feeds|finds|gains|gets|goes|has|heals|is|leaves|loses|plays|puts|returns|steals|takes|wins)\b/g;
/** "plays a card and draws one" as said to the one who does it: "play a card and draw one". */
export function toYou(said: string): string {
  const yours = (verb: string) => {
    const odd: Record<string, string> = { has: 'have', is: 'are', does: 'do', goes: 'go' };
    if (odd[verb]) return odd[verb];
    if (/[^aeiou]ies$/.test(verb)) return verb.slice(0, -3) + 'y';
    if (/(ss|sh|ch|x|zz)es$/.test(verb)) return verb.slice(0, -2);
    return /[^s]s$/.test(verb) ? verb.slice(0, -1) : verb;
  };
  return said.replace(/^\w+/, yours).replace(ALSO, yours);
}

/** "Your", "Warrior's", "Monarchs'"; where both play the same deck, "Their". */
export function whose(page: Omit<Page, 'steps'>, who: Who): string {
  const name = nameOf(page, who);
  if (name === 'You') return 'Your';
  return who === 'foe' && name === page.decks.you.name ? 'Their' : `${name}${name.endsWith('s') ? "'" : "'s"}`;
}

/** Who won, as the page says it. */
export function resultOf(over: NonNullable<Page['over']>, page: Omit<Page, 'steps'>): string {
  return over.won === null ? 'Nobody won' : `${nameOf(page, 'you')} ${over.won ? 'won' : 'lost'}`;
}

/** Why the match ended. */
export function causeOf(game: GameModule, over: NonNullable<Page['over']>, last: Step, page: Omit<Page, 'steps'>): string {
  if (over.cause === 'conceded') {
    const loser = nameOf(page, over.won ? 'foe' : 'you');
    return `${loser} gave up`;
  }
  const cause = game.cause?.(over, last, page, (who) => whose(page, who)) ?? over.cause;
  return cause.charAt(0).toUpperCase() + cause.slice(1);
}

const listed = (names: string[]): string => {
  const many = new Map<string, number>();
  for (const n of names) many.set(n, (many.get(n) ?? 0) + 1);
  return [...many].map(([n, count]) => (count > 1 ? `${n} (${count})` : n)).join(', ');
};

const wordsIn = (said: string): Set<string> => new Set((said.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).map((w) => (w.length > 3 ? w.replace(/s$/, '') : w)));
const listAt = (board: Board, path: string): readonly unknown[] | null => {
  const [whom, ...field] = path.split('.');
  const at = [...(whom in board.cards ? ['cards', whom] : [whom]), ...field].reduce<unknown>((here, key) => (here as Record<string, unknown> | undefined)?.[key], board);
  return Array.isArray(at) ? at : null;
};
const lessOf = (all: readonly unknown[], those: readonly unknown[]): unknown[] => {
  const left = [...those];
  return all.filter((one) => { const i = left.indexOf(one); if (i >= 0) left.splice(i, 1); return i < 0; });
};
const SPOKEN: Record<string, RegExp | undefined> = { you: /\byour?\b/i, foe: /\bthe(y|m|irs?)\b/i };
/** Whether the sentence of the step says already what became of one value: of a list all that came or went, of a number what it counts and how many. */
function saidBy(told: Told, path: string, name: string, change: Change, before: Board, board: Board, called: (id: string) => string | undefined): boolean {
  const { said, by } = told, [whom, ...field] = path.split('.'), names = (one: string | undefined) => !!one && said.toLowerCase().includes(one.toLowerCase());
  const was = listAt(before, path), is = listAt(board, path);
  if (was && is) return [...lessOf(is, was), ...lessOf(was, is)].every((one) => typeof one === 'string' && names(called(one) ?? one));
  if (whom !== by && !names(name) && !SPOKEN[whom]?.test(said)) return false;
  const words = wordsIn(said), much = Math.abs(change.by!);
  return [...wordsIn(field.join(' ').replace(/_/g, ' '))].some((w) => w.length > 3 && words.has(w)) && (much === 1 || words.has(String(much)) || words.has(String(change.to)));
}

/** The sentence that a beat is told under, and whose step it is. */
interface Told { said: string; by: Who | null }

/** One beat as a line, or null when it has nothing to say: the game's words for it, or its names and numbers, without what the sentence over it has said. */
export function tellBeat({ beat, board }: Played, before: Board, game: GameModule, page: Omit<Page, 'steps'>, told?: Told): string | null {
  if (beat.says === null) return null;
  if (beat.says) {
    if (beat.by !== 'you' && beat.by !== 'foe') return beat.says; // a game may say there what did it: "battle"
    const name = nameOf(page, beat.by, game);
    return `${name} ${MANY.test(name) ? toYou(beat.says) : beat.says}`;
  }
  const called = (id: string | null | undefined) => (id ? (board.cards[id] ?? before.cards[id])?.name : undefined);
  const shown = called(cardIn(beat));
  const source = shown ?? called(beat.source);
  const at = listed((beat.targets ?? []).flatMap((id) => (id === beat.source ? [] : called(id) ?? [])));
  const words = beat.words === source ? undefined : beat.words;
  const parts: string[] = [];
  if (words) parts.push(!at ? words : /^[-+−]?\d+$/.test(words) ? `${at} ${words}` : `${at}: ${words}`);
  for (const path of Object.keys(beat.set ?? {})) {
    const change = changeAt(before, board, path);
    const [whom, ...field] = path.split('.');
    if (!change?.by || UNSEEN.test(path)) continue; // how many cards a hand holds is no news
    const name = whom === 'you' || whom === 'foe' ? nameOf(page, whom, game) : called(whom);
    if (name && !(told && saidBy(told, path, name, change, before, board, called))) parts.push(`${name}: ${field.join(' ').replace(/_/g, ' ')} ${change.from} → ${change.to}`);
  }
  const gone = [...fatesOf(before, board, game.dies ?? diesByDefault)].flatMap(([id, f]) => (f.kind === 'dies' ? before.cards[id]?.name ?? called(id) ?? [] : [])); // as it was called when it stood there
  if (gone.length) parts.push(`gone: ${listed(gone)}`);
  const head = shown && springs(beat) ? `${shown} springs` : source;
  if (!parts.length && told && !(shown && springs(beat)) && [source, ...(beat.targets ?? []).map(called)].every((one) => !one || told.said.includes(one))) return null;
  if (!parts.length) return shown ? head! : source && at ? `${source}, ${at}` : null;
  return `${head ? `${head}. ` : ''}${parts.join(', ')}`;
}

/** A thing that happened inside a step. `hurt`: which side itself had less life after it. */
export interface Line { says: string; card: string | null; hurt: Who[] }
const SIDES: readonly Who[] = ['you', 'foe'];
const hurtIn = (was: Board, is: Board): Who[] => SIDES.filter((who) => Object.entries(is[who]).some(([key, value]) => LIFE.test(key) && Number(value) < Number(was[who][key])));

/** What happened inside a step, a line each; last, who is gone that no beat has told of. `under`: it is told below the step's own sentence. */
export function insideOf(step: Step, before: Board, game: GameModule, page: Omit<Page, 'steps'>, under = false): Line[] {
  const told = under ? { said: game.tell?.(step, before) ?? step.label, by: step.by } : undefined;
  const lines: Line[] = [], gone: string[] = [];
  /** Who dies between two boards and is named in no sentence. */
  const dies = (was: Board, is: Board, says = '') => gone.push(...[...fatesOf(was, is, game.dies ?? diesByDefault)].filter(([, f]) => f.kind === 'dies').map(([id]) => was.cards[id]?.name).filter((name) => name && !says.includes(name) && !game.saysGone?.(step, name)));
  let at = before;
  for (const one of played(step, before, game.beat)) {
    const says = tellBeat(one, at, game, page, told);
    if (says) lines.push({ says, card: cardIn(one.beat) ?? one.beat.source ?? null, hurt: hurtIn(at, one.board) });
    if (step.undoes === null) dies(at, one.board, says ?? '');
    at = one.board;
  }
  if (step.undoes === null) {
    dies(at, step.board);
    if (gone.length) lines.push({ says: `Gone: ${listed(gone)}`, card: null, hurt: [] });
  }
  return lines;
}

export function teller(game: GameModule, page: Omit<Page, 'steps'>): Teller {
  return (step, before, most = Infinity) => {
    if (step.by === null) return step.label;
    const name = nameOf(page, step.by, game), draw = game.signs ?? String;
    const who = <b className="t-who" data-who={step.by}>{name}</b>;
    if (!game.tell) return <>{who}: {draw(step.label)}</>;
    const all = game.tell(step, before), said = name.length + all.length > most ? all.replace(/ \([^()]*\)$/, '') : all;
    if (/^· /.test(said)) return draw(said.slice(2));
    return said && <>{who} {draw(MANY.test(name) ? toYou(said) : said)}</>;
  };
}

/** The steps that still stand: without the ones taken back, and without the taking back. */
export function standing(steps: readonly Step[]): Step[] {
  const gone = new Set<number>();
  for (const s of steps) {
    if (s.undoes === null) continue;
    for (let n = s.undoes; n <= s.n; n++) gone.add(n);
  }
  return steps.filter((s) => !gone.has(s.n));
}

/** The turn that cost a lost match, found where people look for the reason (three of four new players opened this list at once, and passed the line on the last page by; 2026-12-29): the step it began
 * after, the words, and what a press on them does. */
export interface Cost { at: number; says: string; onPress: () => void }

export function Log({ table, game, tell, onClose, cost = null }: { table: Table; game: GameModule; tell: Teller; onClose: () => void; cost?: Cost | null }) {
  const { steps, step, page } = table;
  const lines = useMemo(() => standing(steps), [steps]);
  const list = useRef<HTMLOListElement>(null);
  const seen = lines.filter((s) => s.n <= (table.lookingBack ? Infinity : step?.n ?? 0));
  const count = seen.length;
  const told = seen.flatMap((s) => {
    const at = steps[s.n - 1]?.board; // the turn it was made in
    const said = s.kind === 'over' && page?.over ? `${resultOf(page.over, page)}. ${causeOf(game, page.over, s, page)}` : tell(s, at ?? s.board);
    return said ? [{ s, at, said }] : [];
  });
  // What is on the table was last told of here: the step itself may say nothing, or be the taking back of another.
  const now = told.filter(({ s }) => s.n <= (step?.n ?? 0)).pop()?.s;
  const costly = cost && steps[cost.at] ? turnIn(game, steps[cost.at].board) : null, [opensAt] = useState(costly !== null);
  const opened = useRef(false);
  useEffect(() => {
    const body = list.current?.closest<HTMLElement>('.t-sheet-body'), at = !opened.current && opensAt ? list.current?.querySelector<HTMLElement>('[data-cost]') : null;
    opened.current = true;
    if (body && at) { // it opens at that turn; what becomes known while somebody reads moves nothing
      body.scrollTop = at.offsetTop - body.offsetTop - 14; // not by where they are drawn: the panel is still growing out of its button
      return;
    }
    list.current?.querySelector('[aria-current]')?.closest('li')?.scrollIntoView?.({ block: 'nearest' }); // with what came of it, which stands under it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, step]);
  useAsideTable(list, !!table.over || table.lookingBack);
  let turn: string | null = null;
  return (
    <Sheet title="What happened" onClose={onClose} side className="t-log" opened="log">
      <ol ref={list}>
        {told.map(({ s, at, said }) => {
          const of = s.kind === 'turn' ? s.board : at, name = of && turnIn(game, of);
          const head = name && name !== turn ? (turn = name) : null;
          return (
            <li key={s.n}>
              {head && (head !== costly ? <h3>{head}</h3> : (
                <h3 data-cost=""><button type="button" className="t-button" onClick={cost!.onPress}><PlaySign />{cost!.says}</button></h3>
              ))}
              <button
                type="button" data-by={s.by ?? 'table'} data-kind={s.kind} data-look={s.source ?? undefined} aria-current={s === now ? 'step' : undefined}
                onClick={() => {
                  table.revisit(s.n === steps.length - 1 ? null : s.n);
                  if (window.innerWidth < PHONE) onClose();
                }}
              >{said}</button>
              {at && page && <Inside step={s} before={at} game={game} page={page} />}
            </li>
          );
        })}
      </ol>
    </Sheet>
  );
}

const PHONE = 700, FREE = 12; // px: an upright phone's page; between the table and the list
/** Whoever looks back wants the table: it steps aside, smaller and whole, beside the list, and over it on an upright phone. The list lay over their own half (three new players, 2026-12-29).
 *  Not in a match that goes on: there the table is played on, and the list is glanced at. */
function useAsideTable(list: RefObject<HTMLElement>, back: boolean): void {
  useLayoutEffect(() => {
    const sheet = list.current?.closest<HTMLElement>('.t-sheet'), page = sheet?.closest<HTMLElement>('.t-table'), play = page?.querySelector<HTMLElement>('.t-play');
    if (!back || !sheet || !page || !play) return;
    const stand = () => {
      page.dataset.lies = '';
      const { offsetWidth: w, offsetHeight: h } = play, above = window.innerWidth < PHONE;
      if (!w || !h) return;
      const k = above ? (h - sheet.offsetHeight - 2 * FREE) / h : (sheet.offsetLeft - 2 * FREE) / w;
      page.style.setProperty('--lies', String(Math.max(0.3, Math.min(1, k))));
      page.style.setProperty('--lies-at', above ? '0px' : `${FREE}px`);
    };
    stand();
    window.addEventListener('resize', stand);
    return () => { window.removeEventListener('resize', stand); delete page.dataset.lies; for (const of of ['--lies', '--lies-at']) page.style.removeProperty(of); };
  }, [list, back]);
}

function Inside({ step, before, game, page }: { step: Step; before: Board; game: GameModule; page: Omit<Page, 'steps'> }) {
  const lines = useMemo(() => insideOf(step, before, game, page, true), [step, before, game, page]);
  return lines.length ? <ul>{lines.map((l, i) => <li key={i} data-look={l.card ?? undefined}>{game.signs?.(l.says) ?? l.says}</li>)}</ul> : null;
}
