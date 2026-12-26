// A foe's moves as a row of signs with their numbers, the next one marked, under its two sentences. As asked (2026-12-23):
// "then his moves as a row of signs with their numbers, the next one marked. No sentence says a move that a sign shows."
// The numbers are what each would land for as the game stands (course/foes `movesNow`), his Rise in them; in the dark a
// move shows what it is and never how hard it hits (rule light.order).

import type { ReactNode } from "react";
import type { Effect, EnemyId, IntentView, MovesView, Observation, PartView } from "../../../packages/core/src/index.ts";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTextFactor } from "../../../packages/shell/src/ui/text-px.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { Words } from "../../../packages/shell/src/ui/Words.tsx";
import { IT, calledOf } from "../mechanics/course/foes/called.ts";
import type { CourseView } from "./shape.tsx";
import type { Mark } from "./table.tsx";
import { HOUSED, bothSides, encounterOf, metByWalls, movesLine, partsOf, playedGame, stepSign, turnedMove } from "./table.tsx";

type MoveSign = { readonly glyph: string; readonly n: number | null; readonly times: number };
type Move = { readonly signs: readonly MoveSign[]; readonly next: boolean };
/** The row: the moves it makes once, before its round, and those it makes over and over, or picks among at random. */
export type MovesRow = { readonly once: readonly Move[]; readonly round: readonly Move[]; readonly random: boolean; readonly said: string };

const num = (n: unknown): number => (typeof n === "number" ? n : 0);

/** A move as its content writes it, part by part: of a foe who has not come in, or stands in the dark (`stands`). What the one in the dark would give to a kind that no longer stands here is nothing, as over his head in the light. */
function written(o: Observation, effect: Effect, stands: boolean): PartView[] {
  const { content } = playedGame(o), gone = (enemy: EnemyId): boolean => stands && encounterOf(o)?.enemies.some((e) => e.enemy === enemy) !== true;
  return effect.flatMap((op): PartView[] => {
    switch (op.op) {
      case "attack":
        return [{ part: "hit", how: null, hits: num(op.times), perHit: num(op.amount), byThen: [], ...(op.flags === undefined ? {} : { flags: op.flags }) }];
      case "gainBlock":
        return op.target.sel === "named" ? [{ part: "block", amount: gone(op.target.enemy) ? 0 : op.amount, to: "named", enemy: op.target.enemy, name: content.enemies[op.target.enemy]?.name ?? "" }] : [{ part: "block", amount: op.amount, to: op.target.sel === "self" ? "self" : "left" }];
      case "applyStatus":
        return [{ part: "status", status: op.status, stacks: num(op.stacks), on: op.target.sel === "self" ? "self" : "enemies" }];
      case "summon":
        return [{ part: "arrives", arrivals: [{ enemy: op.enemy, name: "", count: 1, said: "" }] }];
      case "if":
        return written(o, op.else, stands);
      case "mech":
        // What it heals is counted from the health it has lost, which this page does not say.
        return op.ev === "mends" ? [] : [{ part: "mech", by: op.id, ev: op.ev, n: num(op.n), text: "" }];
      default:
        return [];
    }
  });
}

/** What a kind of foe's move does by its content: the move at `at` of its order, as two may have one name (the King's Call the Rows), or by name one that is not in its order. */
function writtenMove(o: Observation, enemy: EnemyId, at: number | null, name: string, stands: boolean): PartView[] {
  const p = playedGame(o).content.enemies[enemy]?.pattern;
  const id = p === undefined || at === null ? undefined : [...p.opener, ...(p.then.kind === "cycle" ? p.then.order : p.then.options.map((x) => x.action))][at];
  const def = p?.actions.find((a) => (id === undefined ? a.name === name : a.id === id));
  return def === undefined ? [] : written(o, o.run.difficulty === "hard" ? (def.hardEffect ?? def.effect) : def.effect, stands);
}

const NOTHING: MoveSign = { glyph: "void", n: null, times: 1 };
/** A move's parts as signs; in the dark without a number. */
function signsOf(enemy: EnemyId, parts: readonly PartView[], dark: boolean): readonly MoveSign[] {
  // Its words are read by nobody here.
  const all = parts.flatMap((p): readonly MoveSign[] => partsOf(p, IT) ?? [{ glyph: "act", n: null, times: 1 }]);
  return all.length === 0 ? [NOTHING] : all.map(({ glyph: g, n, times }) => ({ glyph: enemy === HOUSED ? stepSign(g) : g, ...(dark ? { n: null, times: 1 } : { n, times }) }));
}

/** What a foe on the page brings to its row: its move as its head shows it, and what the course says of it (none of a foe who has not come in). */
type Here = { readonly intent: IntentView | null; readonly course: CourseView | null; readonly uid: number; /** Her walls meet every hit now (`reachHeld`). */ readonly held: boolean; /** How many times as hard it hits the front foe in Wren's place (`turnedIn`). Absent: it hits her. */ readonly turned?: number };

/** A foe's moves as its row; null where the game does not show them. */
export function movesRow(o: Observation, enemy: EnemyId, m: MovesView | undefined, here?: Here): MovesRow | null {
  if (m === undefined) return null;
  const now = here?.course?.foes.find((f) => f.uid === here.uid)?.moves, dark = here !== undefined && now === undefined;
  const shown = here?.intent ?? null, lands = shown !== null && !shown.hesitate && shown.nothing === null ? shown : null;
  const random = m.then.kind === "pick", names = [...m.opener, ...(m.then.kind === "pick" ? m.then.options : m.then.order)];
  const move = (name: string, i: number | null): Move => {
    const next = i === null || i === m.next || (random && m.next === undefined && m.instead === undefined && shown?.name === name && !shown.hesitate);
    if (next && lands?.name === name) return { signs: signsOf(enemy, lands.parts, false), next };
    const at = i === null ? undefined : now?.[i];
    // The same blow from behind her, and past her walls, as its head shows them.
    const read = (parts: readonly PartView[]): readonly PartView[] => {
      const it = bothSides(turnedMove({ action: "" as IntentView["action"], name, text: name, hesitate: false, nothing: null, parts }, here?.turned ?? 0), here?.course);
      return (here?.held === true ? metByWalls(it) : it)!.parts;
    };
    return { signs: signsOf(enemy, at === undefined ? writtenMove(o, enemy, i, name, here !== undefined) : read(at), dark), next };
  };
  const all = names.map(move), first = m.opener.length;
  return {
    // Those of its opener it has made never come again; one its own rule puts in the round's place comes before it.
    once: m.instead !== undefined ? [move(m.instead, null)] : m.next !== undefined && m.next >= first ? [] : all.slice(0, first),
    round: all.slice(first),
    random,
    said: movesLine(m, calledOf(enemy)) ?? "",
  };
}

/** The mark before a round: two arrows that chase each other, over and over. */
const ROUND = "M4.8 10.2C5.6 6.6 8.4 4.4 12 4.4C15 4.4 17.4 5.9 18.7 8.2M19.2 13.8C18.4 17.4 15.6 19.6 12 19.6C9 19.6 6.6 18.1 5.3 15.8M19.4 3.4V8.8H14M4.6 20.6V15.2H10";
/** The mark before moves it picks among at random: a die. */
const DIE = "M4.2 4.2H19.8V19.8H4.2Z";
const PIPS = [[8.4, 8.4], [15.6, 8.4], [12, 12], [8.4, 15.6], [15.6, 15.6]] as const;
const Turning = (props: { readonly random: boolean }): ReactNode => (
  <svg width={18} height={18} viewBox="0 0 24 24" aria-hidden="true" data-moves-kind={props.random ? "random" : "round"} style={{ display: "block", flex: "none" }}>
    <path d={props.random ? DIE : ROUND} fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="square" />
    {props.random && PIPS.map(([x, y]) => <rect key={`${x}-${y}`} x={x - 1.4} y={y - 1.4} width={2.8} height={2.8} fill="currentColor" />)}
  </svg>
);

/** The row as it stands in a tooltip: each move in a frame of its own, the next one's filled and heavier. */
function MovesStrip(props: { readonly row: MovesRow }): ReactNode {
  const { once, round, random, said } = props.row, larger = useTextFactor();
  const move = (m: Move, key: string): ReactNode => (
    <span key={key} data-move={m.signs.map((s) => `${s.glyph}${s.n === null ? "" : `:${s.times > 1 ? `${s.times}x` : ""}${s.n}`}`).join(" ")} data-next={m.next ? "" : undefined} style={{ display: "inline-flex", alignItems: "center", gap: 5, minHeight: 24, padding: "1px 5px", borderRadius: 5, border: `2px solid ${m.next ? "currentColor" : "color-mix(in srgb, currentColor 28%, transparent)"}`, background: m.next ? "color-mix(in srgb, currentColor 20%, transparent)" : undefined }}>
      {m.signs.map((s, i) => (
        <span key={i} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 2, fontSize: 15 * larger, lineHeight: 1 }}>
          <Glyph name={s.glyph} size={18 * larger} />
          {s.n !== null && <span>{s.times > 1 && <span style={{ fontSize: "0.8em" }}>{s.times}×</span>}{s.n}</span>}
        </span>
      ))}
    </span>
  );
  return (
    <div data-moves="" role="img" aria-label={said} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 4 }}>
      {once.map((m, i) => move(m, `once-${i}`))}
      <Turning random={random} />
      {round.map((m, i) => move(m, `round-${i}`))}
    </div>
  );
}

/**
 * A foe's words with the one sign of his rule beside its sentence, under what he does next, in the size of the words over it
 * (2026-12-24, as asked: "One sign for one thing in the whole game, the explanation of each in one or two sentences").
 */
export function withRule(name: string, { next, rule }: { readonly next: string; readonly rule: string }, own: Mark | null): TipWords {
  if (own === null) return { title: name, line: `${next} ${rule}`.trim() };
  const node = (
    <div data-rule-said={own.glyph} style={{ display: "grid", gridTemplateColumns: "22px 1fr", gap: 6, alignItems: "start", fontSize: "var(--fs-sm)", lineHeight: "var(--lh-body)" }}>
      <span style={{ display: "grid", placeItems: "center", height: "1.4em" }}><Glyph name={own.glyph} size={20} /></span>
      <span><b>{own.tip.title}.</b> <Words text={rule} /></span>
    </div>
  );
  return { title: name, line: next, extra: { key: `${own.glyph}:${own.tip.title}:${rule}`, node } };
}

/** A foe's words with its row of moves under them. */
export function withMoves(words: TipWords, row: MovesRow | null): TipWords {
  if (row === null) return words;
  const over = words.extra, key = JSON.stringify(row), strip = <MovesStrip row={row} />;
  return { ...words, extra: over === undefined ? { key, node: strip } : { ...over, key: `${over.key}|${key}`, node: <div style={{ display: "grid", gap: 8 }}>{over.node}{strip}</div> } };
}
