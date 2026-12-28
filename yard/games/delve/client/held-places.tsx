// The places that take the card in her hand, told apart where it matters, from the moment it is picked up (2026-12-24, as
// asked: "we should show highlights of the acceptable positions"). Every block that takes it has its frame (course.tsx
// `Aimed`). One where a foe's blow comes down has it in the colour of harm; one where the card would come to more than
// elsewhere shows the ledge a lifted card stands on (lifts.tsx) with the number it would come to; and the ore's block says
// what a card that digs would leave of it. All of it is read off the turn as it would be with the card laid there
// (engine.tsx `whatIf`), so it is what the page shows once the card is over that block.
// And for the cards of that day: over a thing that stands, what that thing's goes would come to with the card on it (One
// Last Job), or what the thing or the card comes to by it (Heaped Cairn, Anvil, Capstone), with a mark for what goes: the
// thing thrown down, the card gone for the fight, the card back in the hand; a block that takes the card where it would change nothing has its frame quieter, and pointed at says why; and
// a card that is for what lies beside it (Both Hands) has its best places marked strongest and those two marked thinner.

import { Fragment, useEffect, useMemo, useReducer } from "react";
import { at as place } from "../../../packages/shell/src/ui/place.ts";
import type { CardFace } from "../../../packages/shell/src/game.ts";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { cardData } from "../mechanics/course/data.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { growsTo } from "../mechanics/course/words.ts";
import { idleWords, rowFace } from "./course.tsx";
import { enamel } from "./enamel.ts";
import { isReckoned, whatIf } from "./engine.tsx";
import { hitsSay, timesSaid } from "./face-words.ts";
import { MossTag, RAISED } from "./lifts.tsx";
import type { DelveObs, GlyphName, Model, Rolls } from "./shape.tsx";
import { OVER_HAND, SEAM_TAKEN_W, type Sign, metWhole, signsOf, spanOf } from "./signs.tsx";
import { INK } from "./skin.tsx";
import type { CourseBox } from "./table.tsx";
import { cellAt, oreOut, playedGame } from "./table.tsx";

const inDeck = (o: DelveObs, uid: number) => o.inner.run.deck.find((x) => (x.uid as unknown as number) === uid);
const dataOf = (o: DelveObs, uid: number) => ((card) => (card === undefined ? null : cardData(playedGame(o.inner), card)))(inDeck(o, uid)?.card);
/** Whether `levels` more change a number of the card (2026-12-28: Double Shift, whose numbers go by its own level, had "+1" on the block behind a Chisel). */
const risesBy = (o: DelveObs, uid: number, levels: number): boolean => ((card, data) => card === undefined || data === null || growsTo(data, card.tier, card.tier + levels, courseTuning(playedGame(o.inner))) !== "none")(inDeck(o, uid), dataOf(o, uid));

/** What of a foe's lands on a block, and on whatever lies there. */
const BLOWS: ReadonlySet<Sign["kind"]> = new Set<Sign["kind"]>(["pick", "rolls", "treads", "bite", "spear", "stretch", "erupts", "heaves", "stomps", "kicks", "bursts"]);

/** A place where the held card would come to more: its first block, how many it takes, and what it would come to ("9", "5×2"), or how many levels it would gain. `short`: what a block a finger wide says of it, where that is less. */
export type Gain = { readonly at: number; readonly width: number; readonly says: string; readonly short?: string; /** What stands there comes to it, and not the card held: that says it nowhere itself. */ readonly thing?: true; /** What becomes of the card, or of the thing it lies on (2026-12-24): thrown down, gone for the fight, or back in the hand. */ readonly goes?: GlyphName };
/** A place between two of the same card, and where each of the two lies. */
export type Between = { readonly at: number; readonly width: number; readonly twins: readonly { readonly at: number; readonly width: number }[] };
/**
 * `harm`: the blocks a blow comes down on. `leaves`: what is left of the ore with the card on the ore's block, where it digs there, or what lies in it again by a card that puts ore back.
 * `idle`: the blocks where it would change nothing, and why. `between`: where it would have the two cards beside it go again.
 */
export type HeldPlaces = { readonly harm: ReadonlySet<number>; readonly gains: readonly Gain[]; readonly leaves: number | null; readonly idle: ReadonlyMap<number, TipWords>; readonly between: readonly Between[] };
const NONE: HeldPlaces = { harm: new Set(), gains: [], leaves: null, idle: new Map(), between: [] };

/** The number a card's first sentence is about, all its times together, and as a tag says it, which has no "twice" after it. */
function worthOf(face: CardFace | undefined): { readonly word: string; readonly sum: number; readonly says: string } | null {
  const m = /^([A-Z][a-z]*) (\d+)(?:×(\d+))?/.exec(face?.first ?? "");
  const times = Number(m?.[3] ?? (m?.[1] === "Hit" ? timesSaid(face!.text.split("\n")) : 1));
  return m === null ? null : { word: m[1]!, sum: Number(m[2]) * times, says: times === 1 ? m[2]! : `${m[2]}×${times}` };
}

/** What a face opens with where its card gives levels or a status: so much each time it goes. */
const GIVES = /^(?:\+(\d+) levels?|(\d+) ([A-Z][a-z]+))$/;

/**
 * What the thing standing on `at` comes to in the Work as `then` lays it, all its goes together (One Last Job is on it): its
 * hits, its Guard, its ore, the levels it gives a card, a status; or how often it goes, where that is no number.
 */
function goesSay(then: DelveObs, at: number): Pick<Gain, "says" | "short"> | null {
  const turn = then.turn!, uid = turn.course.blocks[at]?.stands?.uid;
  const goes = turn.fires.filter((f) => f.uid === uid && f.after !== true).length;
  if (uid === undefined || goes === 0) return null;
  const said = (word: string, n: string | number) => ({ says: `${word} ${n}`, short: `${n}` }), all = (ns: readonly number[] = []): number => ns.reduce((a, b) => a + b, 0);
  const dealt = turn.dealt[uid] ?? [], guard = all(turn.guards[uid]), dug = all(turn.dug[uid]), lifts = turn.lifts.filter((l) => l.by === uid).map((l) => l.n);
  if (dealt.length > 0) return said("Hit", hitsSay(dealt));
  if (guard > 0) return said("Guard", guard);
  if (dug > 0) return said("Dig", dug);
  if (lifts.length > 0) return { says: `+${Math.max(...lifts)}` };
  const [, levels, stacks, status] = GIVES.exec(rowFace(then, uid)?.face.first ?? "") ?? [];
  if (Number(levels) > 0) return { says: `+${goes * Number(levels)}` };
  return stacks === undefined ? { says: `×${goes}` } : { says: `${goes * Number(stacks)} ${status}`, short: `${goes * Number(stacks)}` };
}

/** What a card laid on the thing at `at` comes to, for the tag there (2026-12-24): the Cairns a Heaped Cairn counts as with it, the levels it returns from the Anvil with, the blocks a Capstone frees. */
function laidOnGain(x: { readonly at: number; readonly width: number; readonly then: DelveObs }, uid: number): readonly Gain[] {
  const got = x.then.turn!.laidOn.find((l) => l.uid === uid && l.at === x.at), place = { at: x.at, width: x.width, thing: true as const };
  if (got === undefined) return [];
  if (got.does === "heaped") return [{ ...place, says: `${got.n} Cairns`, short: `${got.n}`, goes: "exhausted" }];
  if (got.does === "reworked") return [{ ...place, says: `+${got.n} ${got.n === 1 ? "level" : "levels"}`, short: `+${got.n}`, goes: "hand" }];
  return [{ ...place, says: `+${got.n} ${got.n === 1 ? "block" : "blocks"}`, short: `+${got.n}` }];
}

/** When a thing that rolls is off the end, and what it hits every foe for then. */
export const rollsSay = (r: Rolls): Pick<Gain, "says" | "short"> => ({ says: `${r.turns} ${r.turns === 1 ? "turn" : "turns"}, ${r.hits}`, short: `${r.hits} in ${r.turns}` });

/** Each place that takes the card, by its first block, with the page as it would be. */
function placed(o: DelveObs, uid: number): readonly { readonly at: number; readonly then: DelveObs }[] {
  const { turn } = o;
  // Where a laid card lies now takes it as it is.
  return ((turn?.moves[uid] ?? turn?.spots[uid]) ?? []).flatMap((s, at) => {
    const then = s === null ? o : "key" in s ? whatIf(o, s.key) : null;
    return then === null ? [] : [{ at, then }];
  });
}

/** What tells the places apart that take this card (`uid`), as the row lies in `m`. */
export function heldPlaces(m: Model, uid: number): HeldPlaces {
  const o = m.obs, turn = o?.turn ?? null;
  if (o === null || turn === null || m.view === null || m.view.fired > 0) return NONE;
  const spots = placed(o, uid).map(({ at, then }) => ({ at, then, width: then.turn!.widths[uid] ?? 1 }));
  // Given to a thing it does nothing itself, so nothing else tells such a place apart (2026-12-24).
  const [given, own] = [true, false].map((is) => spots.filter((x) => (turn.onThing[uid]?.[x.at]?.given === true) === is)) as [typeof spots, typeof spots];
  const all = own.map((x) => ({ ...x, worth: worthOf(rowFace(x.then, uid)?.face), blows: blowsOn({ ...m, shown: x.then, view: { ...m.view!, row: x.then.row } }, uid, x.at, x.width) }));
  const harm = new Set(turn.course.blocks.map((b) => b.at).filter((b) => {
    const over = all.filter((x) => x.at <= b && b < x.at + x.width);
    return over.some((x) => x.blows.on.has(b)) || (over.length > 0 && over.every((x) => x.blows.card || x.blows.on.size > 0) && over.some((x) => x.blows.card));
  }));
  const least = new Map<string, number>();
  for (const { worth: w } of all) if (w !== null) least.set(w.word, Math.min(w.sum, least.get(w.word) ?? Infinity));
  // What stands is there for the turns to come: this Work alone does not say of it that it changes nothing, but where none come after it.
  const data = dataOf(o, uid), stands = data?.kind === "stands" || data?.kind === "spike";
  const idles = all.map(({ at, then, width }) => ({ at, width, idle: then.turn!.idle.find((x) => x.uid === uid && (!stands || x.why === "unfired")) }));
  // Where it would change nothing on any block yet, that tells no block apart: what it is for may still be laid.
  const tells = idles.some((x) => x.idle === undefined || x.idle.why === "falls" || x.idle.why === "wants");
  const idle = new Map(turn.course.blocks.flatMap((b): readonly (readonly [number, TipWords])[] => {
    const over = idles.filter((x) => x.at <= b.at && b.at < x.at + x.width), first = over[0]?.idle;
    return !tells || first === undefined || given.some((x) => x.at <= b.at && b.at < x.at + x.width) || over.some((x) => x.idle === undefined) ? [] : [[b.at, idleWords(first, data)]];
  }));
  const gains = [...given.flatMap((x) => laidOnGain(x, uid)), ...all.flatMap(({ at, then, width, worth: w }): readonly Gain[] => {
    // Where it is laid is how long it takes and what it hits for, so every place says both (Runaway Cart, 2026-12-24, as asked: "4 turns, 40").
    const rolls = then.turn!.after.rolls?.find((x) => x.uid === uid);
    if (rolls !== undefined) return [{ at, width, ...rollsSay(rolls), thing: true }];
    if (data?.on === "cairn") return laidOnGain({ at, then, width }, uid);
    if (data?.on === "standing") return ((x) => (x === null || idle.has(at) ? [] : [{ at, width, ...x, thing: true, goes: "thrown" }]))(goesSay(then, at));
    // A level more of nothing is no gain (2026-12-25: a Build Higher with no wall to build on had "+1" on the block behind a Staircase).
    if (idle.has(at)) return [];
    if (w !== null && w.sum > least.get(w.word)!) return [{ at, width, says: w.says }];
    const levels = then.turn!.lifts.filter((l) => l.to === uid).reduce((n, l) => n + l.n, 0);
    if (levels > 0 && risesBy(o, uid, levels)) return [{ at, width, says: `+${levels}` }];
    // What the block gives for its hits (2026-12-24, Drill the Line): the most one foe gets of it.
    const cracks = Math.max(0, ...then.turn!.blockGave.filter((g) => g.card === uid).map((g) => g.n));
    return cracks === 0 ? [] : [{ at, width, says: `+${cracks} Cracks`, short: `+${cracks}` }];
  })];
  const digs = turn.course.seam.all === true ? [] : all.filter(({ then }) => (then.turn!.dug[uid] ?? []).some((n) => n > 0));
  // What it would put back there, where it is laid to put back the most.
  const backs = all.flatMap(({ then }) => (data?.ops.some((op) => op.op === "putBack") === true && then.turn!.putBack > 0 ? [turn.course.seam.ore - oreOut(then.turn!)] : []));
  const liesNow = (then: DelveObs, x: number) => ((laid, on) => (laid !== undefined ? [{ at: laid.at, width: turn.widths[x] ?? 1 }] : on.length === 0 ? [] : [{ at: on[0]!.at, width: on.length }]))(then.row.find((l) => l.uid === x), turn.course.blocks.filter((b) => b.stands?.uid === x));
  const between = all.flatMap(({ at, then, width }): readonly Between[] => ((p) => (p === undefined ? [] : [{ at, width, twins: p.twins.flatMap((x) => liesNow(then, x)) }]))(then.turn!.pairs.find((x) => x.by === uid)));
  return { harm, gains, idle, between, leaves: backs.length > 0 ? Math.max(...backs) : digs.length === 0 ? null : Math.max(0, turn.course.seam.ore - Math.max(...digs.map(({ then }) => oreOut(then.turn!)))) };
}

/** The blocks of the card's own a blow comes down on with it laid at `at`, and whether one comes down on the card with no block of it told apart. */
function blowsOn(m: Model, uid: number, at: number, width: number): { readonly on: ReadonlySet<number>; readonly card: boolean } {
  const signs = signsOf(m), on = new Set<number>(), its = (b: number): boolean => b >= at && b < at + width;
  let card = false;
  for (const s of signs) {
    if (!BLOWS.has(s.kind) || metWhole(s)) continue;
    const span = spanOf(s);
    if (span !== null) for (let b = span[0]; b <= span[1]; b++) if (its(b)) on.add(b);
    if (!("card" in s.on) || s.on.card !== uid) continue;
    // Which of a wide card's blocks: the one that foe is at.
    const his = signs.flatMap((x) => (x.foe === s.foe && "block" in x.on && its(x.on.block) ? [x.on.block] : []));
    if (width === 1) on.add(at);
    else if (his.length > 0) for (const b of his) on.add(b);
    else card = true;
  }
  return { on, card };
}

/** How long a page may take over the places it does not know yet, in ms: the rest of them come with the next ones. */
const SLICE_MS = 5;

/**
 * `heldPlaces` for the card held now, or for none. The page looks at each place ahead (offered.tsx), so they are told apart as
 * the card is picked up; where it had no time to, they are over the next frames, all at once, and the card waits for none of it.
 */
export function useHeldPlaces(m: Model, uid: number | null): HeldPlaces {
  const [n, again] = useReducer((x: number) => x + 1, 0);
  const places = useMemo((): HeldPlaces | null => {
    const o = m.obs, from = performance.now();
    if (uid === null || o === null) return NONE;
    // A page made as text has no next frame.
    const ends = typeof requestAnimationFrame === "function" ? from + SLICE_MS : Infinity;
    for (const s of (o.turn?.moves[uid] ?? o.turn?.spots[uid]) ?? []) {
      if (s === null || !("key" in s) || isReckoned(o, s.key)) continue;
      if (performance.now() > ends) return null;
      whatIf(o, s.key);
    }
    return heldPlaces(m, uid);
  }, [m.obs, m.view, uid, n]);
  useEffect(() => {
    if (places !== null) return;
    const id = requestAnimationFrame(again);
    return () => cancelAnimationFrame(id);
  }, [places, n]);
  return places ?? NONE;
}

/** The frame of a block that takes the held card: her own colour, or that of harm where a blow comes down on it; `quiet` where the card would change nothing there. */
export const frameOf = (harm: boolean, quiet = false): string => ((ink) => `var(--stroke-heavy) solid ${quiet ? `color-mix(in srgb, ${ink} 45%, transparent)` : ink}`)(harm ? INK.rose : "var(--focus)");

/** The places between two of the same card, marked strongest, and the two thinner. With the card over one of them (`over`, its first block) that place is marked already, and the only two marked are its own. */
export function Betweens(props: { readonly between: readonly Between[]; readonly over: number | null; readonly course: CourseBox & { readonly gap: number } }) {
  const { over, course } = props, here = props.between.filter((x) => x.at === over), on = here.length > 0 ? here : props.between;
  const twins = [...new Map(on.flatMap((x) => x.twins).map((t) => [t.at, t] as const)).values()];
  return (
    <>
      {here.length === 0 && on.map((x) => <span key={`between-${x.at}`} data-between={x.at} aria-hidden="true" style={{ ...place(cellAt(course, x.at, x.width)), borderRadius: 6, background: "color-mix(in srgb, var(--focus) 30%, transparent)", pointerEvents: "none", zIndex: 1 }} />)}
      {twins.map((t) => <span key={`twin-${t.at}`} data-twin={t.at} aria-hidden="true" style={{ ...place(cellAt(course, t.at, t.width)), borderRadius: 6, outline: "var(--stroke-hair) solid var(--focus)", outlineOffset: 3, pointerEvents: "none", zIndex: 3 }} />)}
    </>
  );
}

/** How high the ledge is under a place that takes the card, in px: it is seen over the foot of that place's frame. */
const LEDGE = { desk: RAISED.desk + 3, phone: RAISED.phone + 3 } as const;

/**
 * The ledge under each place where the held card would come to more, and that number on it, in the middle of the place, where
 * the card's own middle goes. On a phone the number stands before the ledge and not on it: higher up it lay on the sign of a
 * blow, which is wider than its block there. `lies`: the blocks the card lies on now, which it says itself. `walls`: the
 * blocks of her walls. On a phone it hangs under one, whose health now and after the Work fill it (regression, 2026-12-24,
 * seen at 667x331: One Last Job's "×3" lay on the wall's "→17").
 */
export function Gains(props: { readonly gains: readonly Gain[]; readonly lies: { readonly at: number; readonly width: number } | null; readonly walls: ReadonlySet<number>; readonly course: CourseBox & { readonly gap: number }; readonly phone: boolean }) {
  const { course, lies, phone, walls } = props, up = LEDGE[phone ? "phone" : "desk"];
  return props.gains.map((g) => {
    const r = cellAt(course, g.at, g.width), mid = g.at + g.width / 2, y = r.y + r.h - up, under = phone && walls.has(g.at);
    return (
      <Fragment key={g.at}>
        <span aria-hidden="true" style={{ ...place({ x: r.x, y, w: r.w, h: up }), background: INK.moss, zIndex: 1, pointerEvents: "none" }} />
        {(g.thing === true || lies === null || mid <= lies.at || mid >= lies.at + lies.width) && (
          <span style={{ ...place({ x: r.x + r.w / 2, y: phone ? r.y + r.h + (under ? 12 : 0) : y + 1, w: 0, h: 0 }), zIndex: under ? OVER_HAND : 4, pointerEvents: "none" }}>
            <span style={{ position: "absolute", left: 0, bottom: 0, translate: "-50% 0" }}><MossTag {...(g.goes === undefined ? {} : { goes: g.goes })} says={phone ? (g.short ?? g.says) : g.says} phone={phone} attrs={{ "data-gains": g.at }} /></span>
          </span>
        )}
      </Fragment>
    );
  });
}

const BURNT_CSS = "@keyframes delve-embers{0%,100%{opacity:.55}38%{opacity:1}64%{opacity:.7}}@keyframes delve-gap-shuts{from{transform:none;opacity:1}}";
/**
 * The blocks a laid card burns, dark at the card's edges, and by each thing that stands right of one the arrow of where it
 * will stand, with that place marked thinner (Burn That Bridge, 2026-12-24, as asked). `now`: only laid yet; the
 * row acts, and has not come to it; its edges glow, and it is a gap in the row as the foes run at her; and the course has closed up over it.
 */
export function Burnt(props: { readonly burns: NonNullable<NonNullable<DelveObs["turn"]>["burns"]>; readonly now: "laid" | "waits" | "burns" | "closed"; readonly course: CourseBox & { readonly gap: number }; readonly phone: boolean }) {
  const { burns, now, course, phone } = props, rim = phone ? 3 : 7;
  return (
    <>
      {now !== "laid" && <style>{BURNT_CSS}</style>}
      {burns.gaps.map((at) => (
        <span key={`gap-${at}`} data-gap={at} data-now={now} aria-hidden="true" style={{ ...place(cellAt(course, at)), borderRadius: 3, background: INK.soot, boxShadow: `0 0 0 ${rim}px ${INK.soot}`, pointerEvents: "none", zIndex: 1, ...(now === "closed" ? { opacity: 0, transform: "scaleX(0)", animation: "delve-gap-shuts var(--t-slow) ease-in-out" } : {}) }}>
          {now === "burns" && <span style={{ position: "absolute", inset: -rim, borderRadius: 4, boxShadow: `inset 0 0 0 ${phone ? 1 : 2}px ${INK.amber}, inset 0 0 ${phone ? 6 : 14}px ${phone ? 1 : 3}px ${INK.amber}`, animation: "delve-embers 700ms ease-in-out infinite" }} />}
        </span>
      ))}
      {now === "laid" && burns.moves.map((x) => <Moves key={`moves-${x.uid}`} {...x} course={course} phone={phone} />)}
    </>
  );
}

/** Where a thing goes: the arrow at its edge on that side, with the blocks where it is more than one, and its new place marked thinner; off the end (null) the arrow alone. */
function Moves(props: { readonly at: number; readonly to: number | null; readonly width: number; readonly course: CourseBox & { readonly gap: number }; readonly phone: boolean }) {
  const { at, to, width, course, phone } = props, r = cellAt(course, at, width), left = to !== null && to < at, n = Math.abs((to ?? at + 1) - at);
  return (
    <>
      {to !== null && <span aria-hidden="true" style={{ ...place(cellAt(course, to, width)), borderRadius: 6, outline: "var(--stroke-hair) solid var(--focus)", outlineOffset: phone ? 1 : 3, pointerEvents: "none", zIndex: 3 }} />}
      <span data-moves={`${at}-${to ?? "off"}`} aria-hidden="true" className="display" style={{ position: "absolute", left: left ? r.x : r.x + r.w, top: r.y + r.h / 2, translate: "-50% -50%", display: "inline-flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box", minWidth: phone ? 20 : 28, height: phone ? 18 : 24, padding: "0 4px", ...enamel("moss"), fontSize: phone ? 14 : 18, pointerEvents: "none", zIndex: 4 }}>
        {left ? (n > 1 ? `←${n}` : "←") : n > 1 ? `${n}→` : "→"}
      </span>
    </>
  );
}

/** By each thing of hers that rolls: its next block, and at its foot when it is off the end and what it hits every foe for then (Runaway Cart, 2026-12-24, as asked). The one she holds has those two on every block it may lie on (`Gains`). */
export function Rolling(props: { readonly rolls: readonly Rolls[]; readonly held: number | null; readonly course: CourseBox & { readonly gap: number }; readonly phone: boolean }) {
  const { course, phone } = props;
  return props.rolls.map((x) => {
    const r = cellAt(course, x.at), { says, short } = rollsSay(x);
    return (
      <Fragment key={`rolls-${x.uid}`}>
        <Moves at={x.at} to={x.to} width={1} course={course} phone={phone} />
        {x.uid !== props.held && (
          <span style={{ ...place({ x: r.x + r.w / 2, y: r.y + r.h, w: 0, h: 0 }), zIndex: 4, pointerEvents: "none" }}>
            <span style={{ position: "absolute", left: 0, bottom: 0, translate: "-50% 0" }}><MossTag says={phone ? short! : says} phone={phone} attrs={{ "data-rolls": x.at }} /></span>
          </span>
        )}
      </Fragment>
    );
  });
}

/** What the held card would leave of the ore, beside the ore's own number. */
export const OreLeft = (props: { readonly n: number }) => (
  <span data-ore-left={props.n} aria-hidden="true" className="display" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box", width: SEAM_TAKEN_W, height: 20, ...enamel("moss"), fontSize: 16, lineHeight: 1, pointerEvents: "none" }}>
    {`→${props.n}`}
  </span>
);
