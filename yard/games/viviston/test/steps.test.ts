// What a card shows of itself: the words on it that open, and the steps it plays.

import { describe, expect, test, vi } from "vitest";
import { written } from "../client/steps/place.ts";
import { steps } from "../client/steps/play.ts";
import type { Role } from "../client/steps/scenes.ts";
import { SCENES } from "../client/steps/scenes.ts";
import { ask, board, events, press, stowKey } from "./board.ts";

vi.mock("../client/ship.ts", async () => ({ KINDS: (await import("../ship/kinds.ts")).MODELS, body: { high: 0.37, rise: () => 0 } }));


const ways = [null, "own", "metal"] as const, played = Object.keys(SCENES).flatMap((card) => ways.map((way) => [card, way] as const));
type Of = (r: Role) => string | undefined;
/** Who is who before the last act and after it (a ship that breaks is a wreck), and the blows that came in it. */
type Turned = { readonly before: ReturnType<typeof board>; readonly after: ReturnType<typeof board>; readonly was: Of; readonly is: Of; readonly came: ((id: string) => number) | null };
/** The same acts on a board of the tests' own, one state for each step, and the one before its last act; null from where the next fight begins. */
function again(card: string, way: "own" | "metal" | null): readonly (Turned | null)[] {
  const { cast, steps: all } = sceneOf(card, way), me = cast.me ?? `${card}${way === null ? "" : `+${way}`}`;
  const others = (["b", "c"] as const).flatMap((r) => cast[r] ?? []), ships = (["f", "g"] as const).filter((r) => cast[r] !== undefined), boxes = (["t", "s", "box"] as const).filter((r) => cast[r] !== undefined);
  const ids = new Map<Role, string>([["me", cast.lies ? `a${others.length}` : "a0"], ...(["b", "c"] as const).filter((r) => cast[r] !== undefined).map((r, i) => [r, `a${i + (cast.lies ? 0 : 1)}`] as [Role, string]), ...ships.map((r, i) => [r, `f${i + 1}`] as [Role, string]), ...boxes.map((r, i) => [r, `c${i}`] as [Role, string]), ["w", cast.w === 0 ? "r4" : "w4"], ["p", `q${cast.p}`], ["q", `q${cast.q}`]]);
  const homes = board({ hand: [], crates: boxes.length }).things.map((x) => x.home ?? 0), at = cast.blow?.at === undefined ? 3 : cast.blow.at === "w" ? 4 : homes[boxes.indexOf(cast.blow.at as "box")] ?? 0;
  let s = board({
    hand: cast.lies ? others : [me, ...others], gone: cast.lies ? [me] : [], crates: boxes.length, people: [cast.p, cast.q].flatMap((q) => q ?? []), deck: cast.deck ? Array.from({ length: 30 }, () => "palm") : [],
    foes: ships.map((r) => ({ hull: cast[r]?.[0] ?? 0, pull: cast[r]?.[1] ?? 0, acts: r === cast.blow?.by ? cast.blow.ns.map((n) => ({ t: "shot", rib: at, n, ...(cast.blow?.blunt === true ? { blunt: true } : {}) })) : [] })).concat(ships.length > 0 ? [] : [{ hull: 99, pull: 99, acts: [] }]),
    ...(cast.w ? { wounds: { 4: cast.w } } : {}), ...(cast.blood === undefined ? {} : { blood: cast.blood }),
  });
  boxes.forEach((r, i) => { const x = s.things[i]; if (x !== undefined) x.n = cast[r] ?? x.n; });
  let before = s, over = false, was = new Map(ids), came: Turned["came"] = null;
  // What she holds stands where the blow will come. Where the scene is about something else, the blow comes where nothing is.
  const aside = () => { if (cast.blow === undefined || cast.blow.at !== undefined) return; const rib = [3, 2, 1, 0].find((r) => ask(s).front(r) === undefined); s = { ...s, foes: s.foes.map((x) => ({ ...x, acts: x.acts.map((a) => ({ ...a, rib })) })) } as typeof s; };
  return all.map(({ acts, now }) => {
    for (const act of acts) {
      over ||= act === "next";
      if (over) return null;
      aside();
      const [verb = "", ...who] = act.split(":") as [string, ...Role[]], key = verb === "stow" ? stowKey(s, ids.get(who[0]!)!) : [verb, ...who.map((r) => (verb === "put" && r === "w" ? 4 : ids.get(r)))].join(":");
      const all = events(s, key) as readonly { t: string; id?: string; by?: string | null; wreck?: string | null }[];
      was = new Map(ids);
      came = verb === "end" ? (id) => all.filter((e) => e.t === "aim" && e.by === id).length : null;
      for (const e of all) if (e.t === "break" && e.wreck) for (const [r, id] of ids) if (id === e.id) ids.set(r, e.wreck);
      before = s;
      s = press(s, key);
      // One that is made anew takes the part of one that is gone.
      for (const e of all) if (e.t === "stow" && e.id && ![...ids.values()].includes(e.id)) { const r = boxes.find((q) => !s.things.some((x) => x.id === ids.get(q))); if (r !== undefined) ids.set(r, e.id); }
      // One that is made, and that nobody plays yet, takes the part that the step says is here.
      for (const e of all) if (e.t === "make" && e.id) { const r = (["box", "s", "t"] as const).find((q) => now?.[q] === "here" && !ids.has(q)); if (r !== undefined) ids.set(r, e.id); }
      if (ids.get("w") === "r4" && (s.wounds[4]?.n ?? 0) > 0) ids.set("w", "w4");
    }
    const here = new Map(ids), then = was;
    return { before, after: s, was: (r: Role) => then.get(r), is: (r: Role) => here.get(r), came };
  });
}
const sceneOf = (card: string, way: "own" | "metal" | null) => { const it = SCENES[card]; if (it === undefined) throw new Error(card); return (way === null ? undefined : it[way]) ?? it.as; };
/** The number the engine has for it. */
const numberOf = (s: ReturnType<typeof board>, id: string | undefined): number | undefined => { const a = s.arms.find((x) => x.id === id); return a === undefined ? s.foes.find((f) => f.id === id)?.hull ?? s.things.find((x) => x.id === id)?.n ?? (id?.[0] === "w" ? s.wounds[Number(id[1])]?.n : undefined) : a.on === null ? a.grip : ask(s).power(a); };

// Asked for by the lead, 2026-12-23: a card that a sentence cannot say shows what it does, and the engine plays it.
describe("the steps of a card", () => {
  test.each(played)("%s %s: every number drawn is the engine's", (card, way) => {
    const all = steps(card, way) ?? [], runs = again(card, way), scene = sceneOf(card, way);
    all.forEach((frame, i) => {
      const run = runs[i], step = scene.steps[i];
      if (run === null || run === undefined || step === undefined) return;
      const { before, after, was, is, came } = run, s = step.during ? before : after, f = ask(s), id = step.during ? was : is;
      for (const b of frame.bodies) {
        if (b.gone) { expect(numberOf(after, is(b.role))).toBeUndefined(); continue; }
        const sum = b.hits.reduce((p, q) => p + q, 0), foe = s.foes.find((x) => x.id === id(b.role)), had = numberOf(before, was(b.role)) ?? 0, has = numberOf(after, was(b.role)) ?? 0;
        // Beside a change stands the number from before it, and the change is what the engine did, or that part of it which the step is about.
        if (b.n !== null) expect(step.during ? b.n : b.n + sum, `${frame.says}: ${b.role}`).toBe(numberOf(s, id(b.role)));
        if (sum !== 0 && numberOf(after, was(b.role)) !== undefined && b.is !== "rib" && foe !== undefined) { if (step.by === undefined && step.since === undefined) expect(sum, `${frame.says}: ${b.role}`).toBe(has - had); else expect(Math.abs(sum)).toBeLessThanOrEqual(Math.abs(has - had)); }
        if (foe !== undefined) {
          expect(written(b).ring, `${frame.says}: ${b.role}`).toBe(f.caught(foe) ? "caught" : f.gripOn(foe.id) === 0 ? null : `${f.gripOn(foe.id)} of ${f.pullOf(foe)}`);
          expect(b.blows, `${frame.says}: ${b.role}`).toEqual(step.during && came !== null ? foe.acts.slice(0, came(foe.id)).map((x) => x.n) : f.caught(foe) || foe.still > 0 ? [] : foe.acts.map((x) => x.n));
        }
      }
      // Where a container has saved her, it took more than she had: what the wound bled, as it is when the turn is over.
      const bled = step.during ? after.blood - before.blood : 0, saved = after.things.length < before.things.length;
      if (frame.blood !== null) expect([frame.blood.n, frame.blood.by]).toEqual([s.blood, saved && bled !== 0 ? -(after.wounds[4]?.n ?? 0) : bled]);
      if (frame.blood !== null && saved && bled !== 0) expect(frame.blood.n + frame.blood.by).toBeLessThanOrEqual(0);
      if (frame.places !== null) expect(frame.places.n).toBe(f.taken());
    });
  });
});
