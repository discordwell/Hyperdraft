// What a step did, in short sentences, and what one would do before it is done: the page moves them and draws their ghosts, so each line says who
// goes where, what that takes off whom, and what the turn's end would then cost (fight/board.tsx `tried`).

import { fightOf } from "./game.ts";
import type { Body, Ev, Fight, Pid, Seen, Shown, Stepped, Stuck, Two, Weigh } from "./game.ts";
import { big, endName, fullName, list, nameOf } from "./words.ts";

const s = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;
const seat = (w: Pick<Body, "place">): string => `seat ${w.place + 1}`;
const isLevel = (h: Two): boolean => h[0] === h[1];

/** Names over a whole step: somebody may be gone at its end, or come only in the middle of it. */
function namesOver(p: Pid, boards: readonly Fight[]): (uid: string) => string {
  const ids = new Map(boards.flatMap((f) => f.who.map((w) => [w.uid, w.id] as const)));
  return (uid) => nameOf(p, { uid, id: ids.get(uid)! });
}
/** How a slide counts: places times the slope, and times the seat it began on or the floor it went down to. */
const wayOf = (ev: Extract<Ev, { t: "slide" }>, uid: string): string => `${ev.halved?.[uid] !== undefined ? "half, and " : ""}${ev.counts} x ${ev.each}${ev.times === undefined ? "" : ` x ${ev.times}`}`;

/** Who goes home, and why, where it is not that they want nothing any more: at the lift the last square or the last trip ends it for everybody (fight/beam.ts `levels`, `ride`). */
function goHome(f: Fight, { uids, last }: Extract<Ev, { t: "go" }>, name: (uid: string) => string): string {
  const they = `${list(uids.map(name))} ${uids.length === 1 ? "goes" : "go"} home`, all = last !== true || uids.length === 0 ? "" : `, and ${they}, whatever they still want`;
  return last !== true || (f.cage === undefined && f.lift === null) ? they : f.cage !== undefined ? `the last squares are lit: the piano goes in${all}` : `the lift stays down now${all}`;
}

/** What a crate takes off whoever stands beside it as it comes down has a moment of its own right after it. */
const newCrate = (p: Pid, was: Fight, now: Fight): Body | undefined => now.who.find((x) => p.beam.isThing(x) && was.who.every((w) => w.uid !== x.uid));
/** The moments of a fight, one sentence for each that shows something. `pulled`: the command was a pull, whose own words have said how it hangs. */
function tellFight(p: Pid, was: Fight, events: readonly Shown[], pulled: boolean): string[] {
  const name = namesOver(p, [was, ...events.map((m) => m.fight)]), out: string[] = [];
  let before = was, put: string | null = null;
  for (const { ev, fight: f } of events) {
    const w = (uid: string): Body => f.who.find((x) => x.uid === uid)!, left = (lost: Readonly<Record<string, number>>, but = ""): string[] => Object.entries(lost).filter(([uid]) => uid !== but).map(([uid, n]) => `${n} off ${name(uid)}, ${w(uid)?.want ?? 0} left`);
    switch (ev?.t) {
      case "tip":
        if (ev.sink === true) out.push(`${big(endName(ev.to[0] === 0 ? 0 : 1))} comes down to the floor: the piano is put down here`);
        else if (isLevel(ev.to) && !(pulled && ev === events[0]!.ev)) out.push("The piano is level again");
        for (const uid of ev.hops ?? []) out.push(`${big(name(uid))} jumps as it tips`);
        break;
      case "slide": {
        const own = ev.lost[ev.uid], where = ev.off !== undefined ? `, and off ${endName(ev.off)}` : ev.hit !== undefined ? `, and into ${name(ev.hit)}` : `, to ${seat(w(ev.uid))}`;
        out.push(`${big(name(ev.uid))} slides ${s(ev.far, "place")} (${wayOf(ev, ev.uid)})${where}${own === undefined ? "" : `: ${left({ [ev.uid]: own })[0]!.replace(` off ${name(ev.uid)}`, " off")}`}${left(ev.lost, ev.uid).map((x) => `; ${x}`).join("")}`);
        break;
      }
      case "act": {
        const it = w(ev.uid), says: Readonly<Record<string, () => string>> = {
          on: () => `gets on, at ${seat(it)}`, hang: () => `hangs from ${endName(it.side)} and pulls`, put: () => "puts a crate on at the other end", play: () => "plays: everybody else wants it more", jump: () => "jumps: 2 more weight this turn",
          settle: () => `settles down, and weighs ${it.weight} now`, out: () => `climbs out of the piano, to ${seat(it)}`,
        };
        out.push(`${big(name(ev.uid))} ${(says[ev.does] ?? (() => (ev.far === 0 ? `stays at ${seat(it)}` : `goes to ${seat(it)}`)))()}`);
        break;
      }
      case "tell": {
        const why = ev.crash !== undefined ? `The crash of ${name(ev.crash.uid)} is music: ` : ev.music === true ? "Music: " : ev.after !== undefined ? "Who went home takes the others with him: " : put !== null ? `Beside ${put}: ` : "";
        const behind = (ev.after?.behind ?? []).flatMap((n, i) => (n > 0 ? [`${n} off ${fullName(p, f.waits[i]!.id)} behind the door`] : [])), all = [...left(ev.lost), ...behind];
        if (all.length > 0) out.push(big(`${why}${all.join("; ")}`));
        break;
      }
      case "strike": out.push(`The hammer strikes: ${left(ev.lost).join("; ")}`); break;
      case "in": out.push(`${big(name(ev.uid))} falls into the piano`); break;
      case "helps": if (ev.carries !== undefined && ev.carries[0] + ev.carries[1] > 0) out.push(`${big(list(ev.uids.map(name)))} ${ev.uids.length === 1 ? "carries" : "carry"} from below: ${ev.carries[0]} at his end, ${ev.carries[1]} at hers`); break;
      case "go": out.push(big(goHome(was, ev, name))); break;
      case "lift": out.push(ev.does === "goes" ? `The lift is just full, and goes down with ${list(ev.uids.map(name))}` : ev.does === "comes" ? `The lift is back, with ${list(ev.uids.map(name))}` : `${big(list(ev.uids.map(name)))} gets out of the lift`); break;
      case "comes": out.push(`${big(fullName(p, w(ev.uid).id))} ${ev.uid} comes out of the door`); break;
      case "thing": out.push(`${p.words.words.name(ev.id)}: ${p.words.words.artifactWords(ev.id)}`.replace(/\.$/, "")); break;
      case "cake": out.push(`${p.words.words.name("cake")} slides off ${endName(ev.off)} and is gone`); break;
      case "crack": out.push(`A rung breaks, ${p.beam.health(f)} left`); break;
      case "weigh": out.push(...([0, 1] as const).flatMap((e) => (ev.short[e] === 0 ? [] : [`${big(endName(e))} asks for ${ev.heavy[e]} and ${e === 0 ? "he" : "she"} carries ${ev.held[e]}: ${((n) => `${s(n, "rung")} ${n === 1 ? "breaks" : "break"}`)(p.beam.breaksOf(f, ev.short[e]))}`]))); break;
      // Keys that set them elsewhere have no moment of their own.
      case "stay": for (const x of f.who) { const old = before.who.find((o) => o.uid === x.uid); if (x.place >= 0 && old?.place !== x.place) out.push(`${big(name(x.uid))} is at ${seat(x)} now`); } break;
      default: break;
    }
    put = newCrate(p, before, f)?.uid ?? null;
    if (put !== null) put = name(put);
    before = f;
  }
  return out;
}

export function happened(p: Pid, was: Seen, done: Stepped, now: Seen, key: string): string[] {
  const f = fightOf(was), then = fightOf(now), moments = done.events.flatMap((e) => (e.e === "fight" ? [e.event as Shown] : []));
  const drawn = f === null || then === null ? [] : p.client.pitched(then, then.hand.filter((uid) => key === "f:end" || !f.hand.includes(uid))).map((uid) => ((c) => p.client.cardName(c.id, c.level))(p.door.cardOf(then, uid)));
  return [...(f === null ? [] : tellFight(p, f, moments, key.startsWith("f:lift:"))), ...(drawn.length === 0 ? [] : [`You draw ${list(drawn)}`]), ...p.client.engine.narrate(done.events).map((x) => (f === null ? x : x.replace(/^It takes/, "The fight took")).replace(/\.$/, ""))];
}

// ---------------------------------------------------------------------------
// Before it is done.

export type Ending = { readonly weigh: Weigh | null; readonly end: Fight; readonly breaks: number };
/** What the turn's end would do as it stands. */
export function endingOf(p: Pid, f: Fight): Ending {
  const log: Shown[] = [], end = structuredClone(f);
  p.beam.turnOver(end, log);
  return { weigh: log.map((m) => m.ev).find((ev): ev is Weigh => ev?.t === "weigh") ?? null, end, breaks: p.beam.health(f) - p.beam.health(end) };
}
/** Whoever has somebody before him who does not slide stays too, as the sign between the two says before anything is thrown (fight/board.tsx `stuck`). */
export const inTheWay = (p: Pid, f: Fight, { uid, by }: Stuck): string => ((w) => `${nameOf(p, w)} would not slide to ${endName(by.place < w.place ? 0 : 1)}, however low it is pulled: ${nameOf(p, by)} is in the way`)(f.who.find((x) => x.uid === uid)!);
export const endingWords = (p: Pid, { end, breaks }: Ending): string => (end.down !== null ? "the last rung breaks and the run is lost" : `${p.beam.over(end) === "won" ? "the fight is won, and " : ""}${breaks === 0 ? "no rung breaks" : breaks === 1 ? "1 rung breaks" : `${breaks} rungs break`}`);

/** What one act of a fight would do, as the ghosts show it: to each of them, and then, after the bar, what ending the turn right after it costs. `stuck`: who has somebody in his way already. */
export function preview(p: Pid, f: Fight, key: string, stuck: readonly Stuck[]): string {
  const { state: now, events } = p.door.door.step(f, p.door.door.read(f, key)!), name = namesOver(p, [f, now, ...events.map((m) => m.fight)]), why = new Map<string, string[]>(), off = new Map<string, 0 | 1>(), out: string[] = [];
  const because = (uid: string, x: string): void => void why.set(uid, [...(why.get(uid) ?? []), x]), hops = new Set<string>(), put = newCrate(p, f, now);
  for (const { ev } of events) {
    if (ev?.t === "tip") for (const uid of ev.hops ?? []) hops.add(uid);
    if (ev?.t === "cake") out.push(`${p.words.words.name("cake")} slides off`);
    if (ev?.t === "slide" && ev.off !== undefined) off.set(ev.uid, ev.off);
    if (ev !== null && "lost" in ev) for (const [uid, n] of Object.entries(ev.lost)) because(uid, ev.t === "slide" ? (uid === ev.uid ? wayOf(ev, uid) : `${n} by ${name(ev.uid)}`) : ev.t === "strike" ? `${n} by the hammer` : ev.t === "tell" && ev.crash !== undefined ? `${n} by the crash` : ev.t === "tell" && ev.music === true ? `${n} by music` : ev.t === "tell" && ev.after !== undefined ? `${n} for who goes home` : put !== undefined ? `${n} beside the crate` : String(n));
  }
  // A push at one who has somebody right before him sends that one.
  const does = p.door.readKey(key), aim = does !== null && "uid" in does ? f.who.find((w) => w.uid === does.aim) : undefined, sent = events.map((m) => m.ev).find((ev) => ev?.t === "slide");
  if (aim !== undefined && aim.place >= 0 && sent?.t === "slide" && sent.uid !== aim.uid) out.push(`${name(aim.uid)} hands it on to ${name(sent.uid)}`);
  for (const e of [0, 1] as const) {
    const gone = f.who.filter((w) => p.beam.isThing(w) && now.who.every((x) => x.uid !== w.uid) && (off.get(w.uid) ?? w.side) === e);
    if (gone.length > 0) out.push(`${list(gone.map((w) => name(w.uid)))} off ${endName(e)}`);
  }
  // Whoever goes down in the lift is home, whatever he still wants, and so is everybody once the lift is beaten.
  const rode = events.flatMap(({ ev }) => (ev?.t === "lift" && ev.does === "goes" ? ev.uids : [])), last = events.map((m) => m.ev).find((ev): ev is Extract<Ev, { t: "go" }> => ev?.t === "go" && ev.last === true && (f.cage !== undefined || f.lift !== null));
  for (const w of f.who) {
    const x = now.who.find((o) => o.uid === w.uid), fell = off.get(w.uid);
    if (x === undefined && (p.beam.isThing(w) || rode.includes(w.uid) || last?.uids.includes(w.uid) === true)) continue;
    const to = x === undefined ? "goes home" : x.inside !== undefined && w.inside === undefined ? "into the piano" : x.place === w.place && fell === undefined ? "" : x.place >= 0 ? `to ${seat(x)}` : `off ${endName(fell ?? x.side)}`;
    const wants = p.beam.isThing(w) || (x?.want ?? 0) === w.want ? "" : `${w.want} to ${x?.want ?? 0}${why.has(w.uid) ? ` (${why.get(w.uid)!.join(" + ")})` : ""}`;
    if (to !== "" || wants !== "") out.push(`${name(w.uid)} ${[wants, to].filter((t) => t !== "").join(", ")}`);
    else if (hops.has(w.uid)) out.push(`${name(w.uid)} jumps and stays`);
  }
  for (const x of now.who) if (f.who.every((w) => w.uid !== x.uid)) out.push(`${name(x.uid)} comes, at ${seat(x)}`);
  now.waits.forEach((x, i) => { const n = f.waits[i]?.want; if (n !== undefined && n !== x.want) out.push(`${fullName(p, x.id)} behind the door ${n} to ${x.want}`); });
  if (key.startsWith("lift:")) {
    for (const { uid, by } of p.outcomes.stuckIn(f, now)) out.push(`${name(uid)} stays, ${name(by.uid)} is in the way`);
    if (now.tips === f.tips) out.push("nobody slides, so it is no throw yet");
  } else if (p.beam.over(now) === null) {
    for (const x of p.outcomes.outcomesOf(now).blocked) if (stuck.every((o) => o.uid !== x.uid || o.by.uid !== x.by.uid)) out.push(inTheWay(p, now, x));
  }
  if (rode.length > 0) out.push(`the lift goes down with ${list(rode.map(name))}`);
  else if (f.lift?.here === true && p.beam.lit(now) !== p.beam.lit(f)) out.push(`${p.beam.lit(now)} in the lift, which takes ${p.beam.signOf(now)}`);
  if (p.beam.health(now) < p.beam.health(f)) out.push(`${s(p.beam.health(f) - p.beam.health(now), "rung")} of yours at once`);
  if (last !== undefined) out.push(goHome(f, last, name));
  if (p.beam.over(now) === "won") return [...out, "the fight is won"].join("; ");
  const ending = endingOf(p, now);
  if (f.cage !== undefined && ending.end.cage!.lit > f.cage.lit) out.push(`${s(ending.end.cage!.lit, "square")} lit once it is level again`);
  return `${out.join("; ")} | ${endingWords(p, ending)}`.trim();
}
