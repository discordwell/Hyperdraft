// A turn as the page plays it: the fight before it, changed event by event as the replay's clock comes to each (pace.ts lays them), so
// that every number on the board is the one that is true at that moment. When it is over the fight that came of it stands there.

import { useEffect, useReducer, useRef } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Shown } from "./door.ts";
import type { Plays } from "./floor.tsx";
import { type Lying, type Worth, lying, picksUp } from "./lying.ts";
import { lay } from "./pace.ts";
import type { Ev, Fight, Man } from "./rules.ts";
import { clone, seat } from "./rules.ts";

/** What the page shows at a moment. `night`: the round it is in, or null by day. `total`: the hours handed over since the morning, or since he ended the turn, as the button says and the page a fight ends on counts them. */
export type Now = { readonly fight: Fight; readonly playing: boolean; readonly night: number | null; readonly total: number; /** His own are done, and it is not yet morning: who is up there now signs a letter, and nobody else. */ readonly evening: boolean; /** And by each of his, who has handed over anything. */ readonly by: ReadonlyMap<number, number>; /** Whose the phones and the paper are. */ readonly lies: Plays | null; /** Who has a receiver at their ear, and what came of each time those with calls have done their job since they began on it. */ readonly calls: Calls };
/** `on`: by a phone, and not by itself. */
export type Calls = { readonly ear: number | null; readonly jobs: ReadonlyMap<number, readonly (Worth & { readonly on: boolean })[]> };
const NO_CALLS: Calls = { ear: null, jobs: new Map() };
/** What an event does to that. `takes`: whose job it is to pick up. */
function called({ ear, jobs }: Calls, e: Ev, takes: ReadonlySet<number>): Calls {
  const more = (id: number, w: Worth): Calls => ({ ear, jobs: new Map([...jobs, [id, [...(jobs.get(id) ?? []), { ...w, on: ear === id }]]]) });
  switch (e.t) {
    case "work": return takes.has(e.id) && e.id !== ear ? { ear: null, jobs: new Map([...jobs, [e.id, []]]) } : e.why === ear ? { ear, jobs } : { ear: null, jobs };
    case "picks": return { ear: e.by, jobs };
    case "strike": return takes.has(e.by) && jobs.has(e.by) ? more(e.by, { sign: "hours", n: e.n }) : { ear, jobs };
    case "make": return e.what === "emails" && takes.has(e.by) && jobs.has(e.by) ? more(e.by, { sign: "email", n: e.n }) : { ear, jobs };
    // What came of the phones is still seen while theirs are at it.
    case "theirs": return { ear: null, jobs };
    case "night": case "evening": case "morning": return NO_CALLS;
    default: return { ear, jobs };
  }
}

/** Somebody of the fight, wherever they are in it. */
export const find = (f: Fight, id: number): Man | undefined => f.crew.find((m) => m.id === id) ?? f.room.find((m) => m.id === id) ?? f.lift.find((m) => m.id === id);
const gone = (f: Fight, id: number): void => {
  f.room = f.room.filter((m) => m.id !== id);
  f.crew = f.crew.filter((m) => m.id !== id);
  f.aim = f.aim.filter((x) => x !== id);
};

/** Changes `v` as this event did the fight. `end` is where it all leads, for what an event does not say. */
export function tell(v: Fight, e: Ev, end: Fight): void {
  switch (e.t) {
    case "card": v.hand = v.hand.filter((uid) => uid !== e.uid); break;
    case "stays": v.stays = [...v.stays, e.uid]; break;
    case "strike":
      if (e.side === 1) ((v.patience = e.left), (v.desk[0].shrug -= e.held));
      else {
        const m = find(v, e.at);
        if (m !== undefined) m.free = e.left;
        v.desk[1].shrug -= e.held;
      }
      break;
    case "make": v.desk[e.side][e.what] += e.n; break;
    case "picks": if (e.stays !== true) v.desk[e.side].calls -= e.n; break;
    case "tired": v.patience = e.left; break;
    case "pay": ((m) => m !== undefined && m.cans--)(find(v, e.id)); break;
    case "cans": for (const m of e.side === 1 ? v.room : v.crew) if (m.id !== e.by && !(e.by === 0 && m.asleep)) m.cans += e.n; break;
    case "step": ((m) => m !== undefined && (m.step = e.step))(find(v, e.id)); break;
    case "pair":
      for (const m of v.crew) m.rivals = m.rivals.filter((id) => id !== e.b);
      find(v, e.a)?.rivals.push(e.b);
      break;
    case "sits": v.sits = e.on; break;
    case "chute": v.patience = e.left; break;
    case "answer": v.asks = (v.asks ?? []).filter((x) => x.by !== e.id); break;
    case "horn": v.horn = { left: false, now: true }; break;
    case "aim": v.aim = [e.id, ...v.aim.filter((id) => id !== e.id)]; break;
    case "seat": seat(v, e.id, e.to); break;
    case "signs": ((m) => m !== undefined && (m.free = 0))(find(v, e.id)); break;
    case "join":
      gone(v, e.man.id);
      v.crew.splice(e.to ?? v.crew.length, 0, { ...e.man, rivals: [] });
      if (e.out !== undefined) v.crew = v.crew.map((m) => (e.out!.includes(m.id) ? { ...m, going: true } : m));
      break;
    case "home": gone(v, e.id); break;
    case "arrive": {
      const i = v.lift.findIndex((m) => m.id === e.id), m = i >= 0 ? v.lift.splice(i, 1)[0]! : e.man;
      if (!v.room.some((x) => x.id === m.id)) ((v.room = [...v.room, { ...m }]), (v.aim = [...v.aim, m.id]));
      break;
    }
    case "full": {
      const m = find(v, e.id);
      if (m !== undefined) ((m.free = 0), (m.full = true));
      v.aim = v.aim.filter((id) => id !== e.id);
      break;
    }
    case "done": ((m) => m !== undefined && Object.assign(m, { free: 0 }))(find(v, e.id)); break;
    case "anew": ((m) => m !== undefined && Object.assign(m, { more: e.more, step: e.step, free: e.free }))(find(v, e.id)); break;
    case "many": ((m) => {
      if (m === undefined) return;
      if (e.many > 1) m.many = e.many;
      else delete m.many;
      if (e.free !== undefined) m.free = e.free;
      if (e.from !== undefined) v.lift = v.lift.filter((x) => x.id !== e.from);
    })(find(v, e.id)); break;
    case "letter":
      ((m) => m !== undefined && Object.assign(m, { full: false, free: e.free, week: e.free, returned: e.nth }))(find(v, e.id));
      if (!v.aim.includes(e.id)) v.aim = [...v.aim, e.id];
      if (e.with !== undefined) v.lift = [...e.with.map((m) => ({ ...m })), ...v.lift];
      break;
    case "closes": ((m) => m !== undefined && Object.assign(m, { free: e.free, step: e.step, money: end.room.find((x) => x.id === e.id)?.money ?? m.money }))(find(v, e.id)); break;
    case "back": v.sent = true; break;
    case "reopen": {
      const m = find(v, e.id);
      if (m !== undefined) Object.assign(m, { full: false, free: e.free, week: e.week });
      if (!v.aim.includes(e.id)) v.aim = [...v.aim, e.id];
      break;
    }
    case "poach":
      gone(v, e.man.id);
      for (const m of v.crew) m.rivals = m.rivals.filter((id) => id !== e.man.id);
      v.room = [...v.room, { ...e.man }];
      v.aim = [...v.aim, e.man.id];
      break;
    case "sleep": ((m) => m !== undefined && (m.asleep = true))(find(v, e.id)); break;
    case "theirs": v.desk[1] = { emails: 0, calls: 0, push: 0, shrug: 0 }; break;
    case "morning":
      v.desk = [{ ...end.desk[0] }, { ...end.desk[1] }];
      v.day = e.day;
      break;
    default:
  }
}

/** Who picks up next, at each event of a turn: in his row whoever does so tomorrow, once nobody does today. */
function nextUp({ ev, fight }: Shown): readonly (readonly [number | null, number | null])[] {
  const out: [number | null, number | null][] = [], now: [number | null, number | null] = [picksUp(fight)?.id ?? null, null];
  for (let i = ev.length; i >= 0; i--) {
    const e = ev[i];
    out[i] = [...now];
    if (e?.t === "picks") ((now[e.side] = e.by), (out[i] = [...now]));
  }
  return out;
}

/** So long may the replay take to begin, in ms, before what it was to show is shown at once. */
const STARTS = 600;

/** Plays `shown` for as long as the shell's replay runs, and tells `each` of every event as it comes (`late`: many at once, so none of them moves anything). */
export function usePlay(shown: Shown, each: (e: Ev, v: Fight, late: boolean) => void): Now {
  const store = useStore(), [, again] = useReducer((n: number) => n + 1, 0);
  type Run = { readonly of: Shown; readonly at: readonly number[]; v: Fight; i: number; night: number | null; total: number; by: Map<number, number>; done: boolean; readonly lies: Lying | null; readonly next: ReturnType<typeof nextUp>; calls: Calls; readonly takes: ReadonlySet<number> };
  const run = useRef<Run | null>(null), tells = useRef(each);
  tells.current = each;
  if (run.current?.of !== shown) {
    // Whoever was set down on another place by hand sits there already.
    const sat = shown.ev[0]?.t === "seat" ? 1 : 0, plays = shown.ev.length > sat && shown.was !== null;
    run.current = { of: shown, at: plays ? lay(shown.ev, shown.fight.over).at : [], v: clone(plays ? shown.was! : shown.fight), i: sat, night: null, total: plays ? (shown.was!.handed ?? 0) : 0, by: new Map(), done: !plays, lies: plays ? lying(shown.was!, shown.ev, shown.fight.over !== null) : null, next: plays ? nextUp(shown) : [], calls: NO_CALLS, takes: new Set(shown.ev.flatMap((e) => (e.t === "picks" ? [e.by] : []))) };
    if (plays && sat === 1) tell(run.current.v, shown.ev[0]!, shown.fight);
  }
  useEffect(() => {
    const r = run.current!;
    if (r.done) return;
    let frame = 0, drew = 0, seen = false;
    const began = performance.now();
    const go = (now: number): void => {
      const p = store.replayer.progress(), { ev, fight } = r.of, from = r.i;
      // The clock starts a moment after the step, and is gone once the replay is over or was passed over.
      seen ||= p !== null;
      const t = p !== null ? p.t / p.factor : seen || now - began > STARTS ? Infinity : -1;
      while (r.i < ev.length && r.at[r.i]! <= t) {
        const e = ev[r.i++]!;
        tell(r.v, e, fight);
        r.calls = called(r.calls, e, r.takes);
        if (e.t === "evening") r.total = 0;
        else if (e.t === "night") r.night = 0;
        else if (e.t === "round") r.night = e.r;
        else if (e.t === "theirs") r.night = null;
        else if (e.t === "strike" && e.side === 0) ((r.total += e.n - e.held), r.by.set(e.by, (r.by.get(e.by) ?? 0) + e.n));
        tells.current(e, r.v, t === Infinity || r.i - from > 14);
      }
      if (r.i > from && (now - drew > 45 || r.i === ev.length)) ((drew = now), (r.v = clone(r.v)), again());
      if (r.i < ev.length) frame = requestAnimationFrame(go);
      else if (r.v !== fight) ((r.v = clone(fight)), again());
    };
    frame = requestAnimationFrame(go);
    return () => cancelAnimationFrame(frame);
  }, [shown]);
  const r = run.current!;
  return { fight: r.done ? shown.fight : r.v, playing: !r.done && r.i < r.of.ev.length, night: r.night, total: r.total, by: r.by, lies: r.lies === null ? null : { lies: r.lies, next: r.next[Math.min(r.i, r.next.length - 1)]! }, calls: r.calls, evening: !r.done && r.of.ev.slice(0, r.i).findLast((e) => e.t === "theirs" || e.t === "morning")?.t === "theirs" };
}
