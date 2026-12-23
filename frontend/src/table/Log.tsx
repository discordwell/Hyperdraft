/** What has happened, a line a step; pressing one puts its board on the screen. */
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { cardIn, played, springs, type Played } from './beats';
import type { GameModule } from './module';
import type { Board, Page, Step, Who } from './types';
import { LIFE } from './heard';
import { UNSEEN, changeAt, diesByDefault, fatesOf } from './kit/compare';
import type { Table } from './useTable';
import { Sheet } from './kit/Sheet';

/** `most`: for a line of so many letters; a longer one goes without what stands in brackets at its end. */
export type Teller = (step: Step, before: Board, most?: number) => ReactNode;

/** Who a side is, as the frame names it: "You", the AI that sits there, or its deck. */
export function nameOf(page: Omit<Page, 'steps'>, who: Who): string {
  if (page.guest?.side === who) return page.guest.name ?? 'Your AI';
  return who === 'you' && !page.watch ? 'You' : page.decks[who].name;
}

/** "plays a card" as said to the one who does it: "play a card". */
export function toYou(said: string): string {
  return said.replace(/^\w+/, (verb) => {
    const odd: Record<string, string> = { has: 'have', is: 'are', does: 'do', goes: 'go' };
    if (odd[verb]) return odd[verb];
    if (/[^aeiou]ies$/.test(verb)) return verb.slice(0, -3) + 'y';
    if (/(ss|sh|ch|x|zz)es$/.test(verb)) return verb.slice(0, -2);
    return /[^s]s$/.test(verb) ? verb.slice(0, -1) : verb;
  });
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

/** One beat as a line, or null when it has nothing to say: the game's words for it, or its names and numbers. */
export function tellBeat({ beat, board }: Played, before: Board, game: GameModule, page: Omit<Page, 'steps'>): string | null {
  if (beat.says === null) return null;
  if (beat.says) {
    if (beat.by !== 'you' && beat.by !== 'foe') return beat.says; // or something of the game's own that does it
    const name = nameOf(page, beat.by);
    return `${name} ${name === 'You' ? toYou(beat.says) : beat.says}`;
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
    const name = whom === 'you' || whom === 'foe' ? nameOf(page, whom) : called(whom);
    if (name) parts.push(`${name}: ${field.join(' ').replace(/_/g, ' ')} ${change.from} → ${change.to}`);
  }
  const gone = [...fatesOf(before, board, game.dies ?? diesByDefault)].flatMap(([id, f]) => (f.kind === 'dies' ? before.cards[id]?.name ?? called(id) ?? [] : [])); // as it was called when it stood there
  if (gone.length) parts.push(`gone: ${listed(gone)}`);
  const head = shown && springs(beat) ? `${shown} springs` : source;
  if (!parts.length) return shown ? head! : source && at ? `${source}, ${at}` : null;
  return `${head ? `${head}. ` : ''}${parts.join(', ')}`;
}

/** A thing that happened inside a step. `hurt`: which side itself had less life after it. */
export interface Line { says: string; card: string | null; hurt: Who[] }
const SIDES: readonly Who[] = ['you', 'foe'];
const hurtIn = (was: Board, is: Board): Who[] => SIDES.filter((who) => Object.entries(is[who]).some(([key, value]) => LIFE.test(key) && Number(value) < Number(was[who][key])));

/** What happened inside a step, a line each; last, who is gone that no beat has told of. */
export function insideOf(step: Step, before: Board, game: GameModule, page: Omit<Page, 'steps'>): Line[] {
  const lines: Line[] = [];
  let at = before;
  for (const one of played(step, before, game.beat)) {
    const says = tellBeat(one, at, game, page);
    if (says) lines.push({ says, card: cardIn(one.beat) ?? one.beat.source ?? null, hurt: hurtIn(at, one.board) });
    at = one.board;
  }
  if (step.undoes === null) {
    const gone = [...fatesOf(at, step.board, game.dies ?? diesByDefault)].filter(([, f]) => f.kind === 'dies').map(([id]) => at.cards[id]?.name).filter((name) => name && !game.saysGone?.(step, name));
    if (gone.length) lines.push({ says: `Gone: ${listed(gone)}`, card: null, hurt: [] });
  }
  return lines;
}

export function teller(game: GameModule, page: Omit<Page, 'steps'>): Teller {
  return (step, before, most = Infinity) => {
    if (step.by === null) return step.label;
    const name = nameOf(page, step.by), draw = game.signs ?? String;
    const who = <b className="t-who" data-who={step.by}>{name}</b>;
    if (!game.tell) return <>{who}: {draw(step.label)}</>;
    const all = game.tell(step, before), said = name.length + all.length > most ? all.replace(/ \([^()]*\)$/, '') : all;
    if (/^· /.test(said)) return draw(said.slice(2));
    return said && <>{who} {draw(name === 'You' ? toYou(said) : said)}</>;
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

export function Log({ table, game, tell, onClose }: { table: Table; game: GameModule; tell: Teller; onClose: () => void }) {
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
  useEffect(() => {
    list.current?.querySelector('[aria-current]')?.scrollIntoView?.({ block: 'nearest' });
  }, [count, step]);
  let turn: string | null = null;
  return (
    <Sheet title="What happened" onClose={onClose} side className="t-log" opened="log">
      <ol ref={list}>
        {told.map(({ s, at, said }) => {
          const of = s.kind === 'turn' ? s.board : at, name = of && (game.turnName?.(of) ?? `Turn ${of.turn}`);
          const head = name && name !== turn ? (turn = name) : null;
          return (
            <li key={s.n}>
              {head && <h3>{head}</h3>}
              <button
                type="button" data-by={s.by ?? 'table'} data-kind={s.kind} data-look={s.source ?? undefined} aria-current={s === now ? 'step' : undefined}
                onClick={() => {
                  table.revisit(s.n === steps.length - 1 ? null : s.n);
                  if (window.innerWidth < 700) onClose();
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

function Inside({ step, before, game, page }: { step: Step; before: Board; game: GameModule; page: Omit<Page, 'steps'> }) {
  const lines = useMemo(() => insideOf(step, before, game, page), [step, before, game, page]);
  return lines.length ? <ul>{lines.map((l, i) => <li key={i} data-look={l.card ?? undefined}>{game.signs?.(l.says) ?? l.says}</li>)}</ul> : null;
}
