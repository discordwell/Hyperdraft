// What a step did, in short sentences: the page moves them, so each line says who goes where and what that takes off whom. What one would do
// before it is done stands in the page (page-fight.ts `triedOf`).

import { big, list, s } from "../hold/say.ts";
import { fightOf } from "./game.ts";
import type { Body, Ev, Fight, Pid, Seen, Shown, Stepped, Two } from "./game.ts";
import { endName, fullName, nameOf } from "./words.ts";

const seat = (w: Pick<Body, "place">): string => `seat ${w.place + 1}`;
/** It hangs as it does while nobody pulls: level everywhere but at the corner. */
const rests = (p: Pid, f: Fight, h: Two): boolean => ((r) => h[0] === r[0] && h[1] === r[1])(p.beam.rest(f));

/** Names over a whole step: somebody may be gone at its end, or come only in the middle of it. */
export function namesOver(p: Pid, boards: readonly Fight[]): (uid: string) => string {
  const ids = new Map(boards.flatMap((f) => f.who.map((w) => [w.uid, w.id] as const)));
  return (uid) => nameOf(p, { uid, id: ids.get(uid)! });
}
/** How a slide counts: places times the slope, and times the seat it began on or the floor it went down to. */
export const wayOf = (ev: Extract<Ev, { t: "slide" }>, uid: string): string => `${ev.halved?.[uid] !== undefined ? "half, and " : ""}${ev.counts} x ${ev.each}${ev.times === undefined ? "" : ` x ${ev.times}`}`;

/** Who goes home, and why, where it is not that they want nothing any more: at the lift the last square or the last trip ends it for everybody, and the last bit at the corner (fight/beam.ts `levels`, `ride`, `marks`). `f`: as they go. */
export function goHome(p: Pid, f: Fight, { uids, last }: Extract<Ev, { t: "go" }>, name: (uid: string) => string): string {
  const they = `${list(uids.map(name))} ${uids.length === 1 ? "goes" : "go"} home`, all = last !== true || uids.length === 0 ? "" : `, and ${they}, whatever they still want`;
  return last === true && p.beam.isRound(f) ? `it is round the corner${all}` : last !== true || (f.cage === undefined && f.lift === null) ? they : f.cage !== undefined ? `the last squares are lit: the piano goes in${all}` : `the lift stays down now${all}`;
}

/** What a crate takes off whoever stands beside it as it comes down has a moment of its own right after it. */
export const newCrate = (p: Pid, was: Fight, now: Fight): Body | undefined => now.who.find((x) => p.beam.isThing(x) && was.who.every((w) => w.uid !== x.uid));
/** The moments of a fight, one sentence for each that shows something. `pulled`: the command was a pull, whose own words have said how it hangs. */
function tellFight(p: Pid, was: Fight, events: readonly Shown[], pulled: boolean): string[] {
  const name = namesOver(p, [was, ...events.map((m) => m.fight)]), out: string[] = [];
  let before = was, put: string | null = null;
  for (const { ev, fight: f } of events) {
    const w = (uid: string): Body => f.who.find((x) => x.uid === uid)!, left = (lost: Readonly<Record<string, number>>, but = ""): string[] => Object.entries(lost).filter(([uid]) => uid !== but).map(([uid, n]) => `${n} off ${name(uid)}, ${w(uid)?.want ?? 0} left`);
    switch (ev?.t) {
      case "tip":
        if (ev.sink === true) out.push(`${big(endName(ev.to[0] === 0 ? 0 : 1))} comes down to the floor: the piano is put down here`);
        else if (rests(p, f, ev.to) && !(pulled && ev === events[0]!.ev)) out.push(f.corner === undefined ? "The piano is level again" : `Nobody pulls now: his end hangs at rung ${ev.to[0]}, hers at rung ${ev.to[1]}`);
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
      case "go": out.push(big(goHome(p, f, ev, name))); break;
      case "wakes": for (const [uid, n] of Object.entries(ev.more)) out.push(`${big(name(uid))} wakes up${n > 0 ? `, and wants it ${n} more` : ""}`); break;
      case "round": out.push(`The piano comes round a bit: ${f.corner!.n} of ${p.beam.bitsOf(f)}`); break;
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
    const crate = newCrate(p, before, f);
    put = crate === undefined ? null : name(crate.uid);
    // One that somebody puts on, or that comes round again from the other end, has no moment of its own: it was simply there on the next page.
    if (crate !== undefined && ev?.t !== "stay") out.push(`${big(name(crate.uid))} is ${crate.place < 0 ? `on the floor at ${endName(crate.side)}` : `at ${seat(crate)}`} now`);
    before = f;
  }
  return out;
}

export function happened(p: Pid, was: Seen, done: Stepped, now: Seen, key: string): string[] {
  const f = fightOf(was), then = fightOf(now), moments = done.events.flatMap((e) => (e.e === "fight" ? [e.event as Shown] : []));
  const drawn = f === null || then === null ? [] : p.client.pitched(then, then.hand.filter((uid) => key === "f:end" || !f.hand.includes(uid))).map((uid) => ((c) => p.client.cardName(c.id, c.level))(p.door.cardOf(then, uid)));
  return [...(f === null ? [] : tellFight(p, f, moments, key.startsWith("f:lift:"))), ...(drawn.length === 0 ? [] : [`You draw ${list(drawn)}`]), ...p.client.engine.narrate(done.events).map((x) => (f === null ? x : x.replace(/^It takes/, "The fight took")).replace(/\.$/, ""))];
}
