// The spot's own trick on the stage (mechanics/line/spots.ts; docs/yard/only-skating/spots.md "On the page"): what it pays,
// as pictures; the chalk on the thing it is done to, or the button that lands the line there; and what happens as it is
// done: the thing moves and the pay goes where it goes. Nobody says a word of it. The rule itself is on the place's sign
// (spot-sign.tsx).

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import type { EnemyView } from "../../../packages/core/src/index.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Point, Rect } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { designRect } from "../../../packages/shell/src/ui/drag.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { useTextFactor } from "../../../packages/shell/src/ui/text-px.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { depthAt } from "../mechanics/line/deep-pool.ts";
import { payOf } from "../mechanics/line/spot-verbs.ts";
import { DIPPED, HAULS } from "../mechanics/line/spots-bosses.ts";
import { rowOf } from "../mechanics/line/spots.ts";
import type { SpotMark, SpotPay, SpotTrickView } from "../mechanics/types.ts";
import type { FoeTrait } from "../../../packages/core/src/index.ts";
import { HOLD, STRUCK } from "./beats.tsx";
import { FALLS_MS } from "./hour-at.ts";
import { HourFlies, dialOf } from "./hour.tsx";
import { hangsHere } from "./hung.tsx";
import { ASIDE, FALL, HAULS_MS, SAND_CART, SWINGS_ON, besideHim } from "./hung-at.ts";
import { liesNow } from "./plank.ts";
import { DIPS, TIPPED, TIPS, tipsFor } from "./tips.ts";
import { landingOn, placeTimes, playbackOf } from "./playback.ts";
import { payMark } from "./place-marks.ts";
import type { Priced, SeenPart } from "./costs.ts";
import { Strip } from "./cost.tsx";
import { Scrape, ThingFace, ThingMark, grownBy } from "./land.tsx";
import { CHALK_PX, chalkedAt, useLyingOnChalk } from "./chalked.ts";
import type { End, FightLayout, Landed, LineTurn, LineView, Paid, PlacePaid, Share, SkateObs } from "./shape.tsx";
import { UNSURE } from "./num.tsx";
import { CONTROL, DROP, FIG, VALUE } from "./shape.tsx";
import { COSTS } from "./skin/palette.ts";
import { type Chalk, type Where, asked, chalk, play, run, strike } from "./spot-play.ts";
import { signMeans } from "./spot-sign.tsx";
import { CHALKED_ON } from "./skin/cutouts/chalked-on.ts";
import { signOf, spotOfFight } from "./spots.ts";
import type { Takes } from "./takes.tsx";
import { TakesRing } from "./takes.tsx";
import { INK_EDGE, clamp01, figure, sinceOf, slam, useSince } from "./sum.tsx";
import type { EndNumbers, Numbers, ThingStands } from "./would.ts";

// ---- what it pays, as pictures -----------------------------------------------------------------------------------------------

/** Where a pay goes on the page: her purse, her deck, her parts, her health or the map. */
export function goesTo(p: SpotPay): string | null {
  const field = (v: string): string => `[data-value-of="${v}"]`;
  switch (p.pays) {
    case "coin":
      return field(VALUE.gold);
    case "most":
      return field(valueField.hp(FIG.hero));
    case "tip":
      return `[data-control="${CONTROL.map}"]`;
    case "here":
      return p.later === true ? `[data-control="${CONTROL.map}"]` : null;
    case "part":
      return `[data-region="parts"]`;
    default:
      return `[data-control="${CONTROL.deck}"]`;
  }
}

/** The stamp what a trick pays wears, wherever it is seen being paid. */
export const PAY_STAMP: CSSProperties = { padding: "3px 9px", borderRadius: 999, background: "var(--paper)", color: "var(--on-paper)", border: "2px solid var(--hot)", lineHeight: 1 };

/** One pay's mark, after the kind it is paid for where each kind has its own. `bare`: without the kind, on a stop of the map. */
export function PayMark(props: { readonly pay: SpotPay; readonly size: number }) {
  const { glyphs, n } = payMark(props.pay);
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 2, whiteSpace: "nowrap" }}>
      {glyphs.map((g) => (
        <Glyph key={g} name={g} size={props.size} />
      ))}
      {n}
    </span>
  );
}

/** Once the fight is over: what comes on a page of its own, or is in her purse and on her line already. */
const SEEN_ELSEWHERE: ReadonlySet<SpotPay["pays"]> = new Set<SpotPay["pays"]>(["coin", "better", "card", "rare", "fixed", "fix", "throw", "double", "part"]);

/**
 * Who paid, on a page of the fight's pay: the place by its name, and what it paid for the trick, as pictures, in words under
 * the pointer; on the page that is there for one of them, that one alone. What she has now or has coming flies from here to where it
 * goes (takings.tsx).
 */
export function PlacePays(props: { readonly paid: PlacePaid; readonly large?: boolean; /** It has little room across: the pays stand under the name where they do not fit beside it. */ readonly narrow?: boolean; readonly phone?: boolean }) {
  const { paid } = props;
  const px = props.phone === true ? 16 : props.large === true ? 26 : 20;
  const here = paid.pays.filter((_, i) => paid.here === null || paid.here === i);
  const tip = useTip({ title: paid.place, line: `Its trick paid ${here.map((p) => payOf(p).words).join(" and ")}.` }, { focusable: false });
  return (
    <span {...tip} data-place-pays="" className="display" style={{ ...PAY_STAMP, display: "inline-flex", alignItems: "center", gap: props.phone === true ? 8 : 12, fontSize: px, whiteSpace: "nowrap", flexShrink: 0, ...(props.narrow === true ? { flexWrap: "wrap", justifyContent: "center", rowGap: 4, boxSizing: "border-box", maxWidth: "100%", borderRadius: 12, whiteSpace: "normal" } : {}) }}>
      <span style={{ opacity: 0.7 }}>{paid.place}</span>
      {paid.pays.map((p, i) => {
        if (paid.here !== null && paid.here !== i) return null;
        const to = SEEN_ELSEWHERE.has(p.pays) ? null : goesTo(p);
        return (
          <span key={i} data-spot-pays={p.pays} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <span {...(to === null ? {} : { "data-flies-to": to })} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
              <PayMark pay={p} size={px} />
            </span>
          </span>
        );
      })}
    </span>
  );
}

// ---- whether it would be done ------------------------------------------------------------------------------------------------

/** Whether the line as it stands would do the trick, by one end of the turn or another, or has the place on its side already. */
export const wouldDo = (turn: LineTurn | null, trick: Pick<SpotTrickView, "good">): boolean => trick.good || turn?.ends.some((e) => e.trick !== undefined && !onlyCosts(e.trick.mark)) === true;
/** What is no doing of it: an end that only costs her here, as riding on under the Cook's pot does. */
const onlyCosts = (mark: SpotMark | undefined): boolean => mark?.does === "costs" && mark.most !== true;
/** How much of the trick a landing does as the line lies: the same on whomever she lands. */
export const trickIn = (turn: LineTurn | null): number | null => turn?.ends.find((e) => e.trick !== undefined)?.trick?.n ?? null;
/** Whether the thing's chalk is awake: the line would do the trick, or it would with the card looked at (`then`). */
export const wakes = (turn: LineTurn | null, trick: Pick<SpotTrickView, "good">, then: Numbers["spot"] | undefined): boolean => (then == null ? wouldDo(turn, trick) : then.does === true || then.state === "done");

// ---- the thing on the stage ----------------------------------------------------------------------------------------------------

/** Where the thing the trick is done to stands on the page: its set's own point, else the floor between her and them. */
export function thingAt(l: Pick<FightLayout, "stage" | "hero" | "foes">, key: string): { readonly at: Point; readonly own: boolean } {
  const id = spotOfFight(key);
  const s = id === null ? null : signOf(id, l.stage.w / l.stage.h);
  if (s !== null) {
    return { at: { x: Math.round(l.stage.x + s.x * l.stage.w), y: Math.round(l.stage.y + s.y * l.stage.h) }, own: true };
  }
  const first = l.foes.reduce((x, f) => Math.min(x, f.feet.x), l.stage.x + l.stage.w);
  return { at: { x: Math.round((l.hero.feet.x + first) / 2), y: Math.round(l.hero.feet.y) }, own: false };
}

/**
 * Where the ring is chalked on it, or null in a place with none. Regression (a stranger's run, 2027-01-01): in 24 fights the picture had its ring in another place than the
 * page, and it said nothing when pointed at.
 */
export function ringAt(l: Pick<FightLayout, "stage">, key: string): Point | null {
  const id = spotOfFight(key), on = id === null ? undefined : CHALKED_ON[id];
  return on === undefined ? null : { x: Math.round(l.stage.x + on[0] * l.stage.w), y: Math.round(l.stage.y + on[1] * l.stage.h) };
}

/** The Block the boss of this place has as the page shows it, or null where the place has none (spots-bosses.ts `boss`). */
export function guardOf(key: string, foes: readonly { readonly uid: unknown; readonly enemy: unknown; readonly block: number }[], shown: readonly { readonly uid: unknown; readonly block: number }[] | undefined): number | null {
  const boss = rowOf(key)?.boss;
  const e = boss === undefined ? undefined : foes.find((x) => x.enemy === boss);
  return e === undefined ? null : (shown?.find((x) => x.uid === e.uid)?.block ?? e.block);
}

/**
 * The things of a place that go by what the page shows at this moment, and not by the fight as it rests: the Two Brothers'
 * plank goes over as her landing hits, by their health while a turn plays; and the Giant lifts the hammer that would hit her
 * by the `end` of the turn she points at: none where he falls by it.
 */
export const liveThings = (trick: Pick<SpotTrickView, "key" | "who">, foes: readonly Pick<EnemyView, "uid" | "enemy" | "maxHp">[], shown?: Parameters<typeof liesNow>[2], end?: Pick<End, "kind" | "took">): SpotTrickView["things"] => {
  if (trick.key === "a1-giant") {
    const he = foes.find((f) => f.enemy === "giant")?.uid, hits = end !== undefined && !end.took.some((t) => t.falls && t.uid === he);
    return { asks_lands: +(hits && end.kind !== "ride"), asks_rides: +(hits && end.kind === "ride") };
  }
  if (trick.key !== "a2-plank" || shown === undefined) return {};
  const lies = liesNow(trick.who, foes, shown);
  return { plank: lies, plank2: lies };
};

/** What of a trick says that it is done, or done once more. */
type Did = Pick<SpotTrickView, "state" | "on" | "things">;
/**
 * How the chalk stands on the page: a line that would have done the trick (`was`, as she clicked) keeps it awake until the
 * trick is struck, though that line is spent already. `next`: the trick as it is once all of this has been shown, null
 * where the fight is over by then.
 */
export function stands(at: { readonly trick: Did; readonly next: Did | null; readonly lit: boolean; readonly was: boolean; readonly struck: boolean }): Chalk {
  const { trick, next } = at;
  const comes = next === null || (next.state !== "gone" && (next.state !== trick.state || next.on.length > trick.on.length || Object.entries(next.things).some(([k, far]) => far > (trick.things[k] ?? 0))));
  return at.was && comes && !at.struck ? "lit" : trick.state !== "open" ? trick.state : at.lit ? "lit" : "plain";
}

/**
 * Keeps the things of the place where the fight has them, and plays one's move as it moves, at the feet of whoever it is
 * done to. What came down on somebody stays on him; what comes again (the tram, the barrow) is back in its place as her next
 * turn begins (`turn`). The chalk on the thing is awake while the line would do the trick (`lit`), and struck as it is done.
 * `guard`: the Block a boss has as the page shows it now, whose plates go as it does.
 */
export function SpotMoves(props: { readonly trick: SpotTrickView; readonly turn: number; readonly lit: boolean; /** The trick as the step being shown leaves it: this one, where none is. */ readonly next: SpotTrickView | null; readonly paid: Paid | null; /** Her last landing: a thing left loose on the place goes at the first of the fight (`LOOSE`). */ readonly landed: Landed | null; readonly guard: number | null; /** What hangs on their health, as the page shows that now. */ readonly live: SpotTrickView["things"]; readonly l: Pick<FightLayout, "stage" | "foes" | "hero"> }) {
  const { turn, paid, guard, next } = props, store = useStore();
  const now = props.trick.things;
  const trick: SpotTrickView = { ...props.trick, things: { ...now, ...(hangsHere(props.trick) ? { [ASIDE]: +besideHim(props.l) } : {}), ...(guard === null || props.trick.n === 0 || now["plates"] === undefined ? {} : { plates: Math.min(1, guard / props.trick.n) }), ...props.live } };
  const { stage, foes } = props.l;
  const own = rowOf(trick.key)?.thing ?? null;
  /** Where each of them stands, as shares of the stage: who has left it is still found where he stood. */
  const stood = useRef(new Map<number, Where>());
  for (const f of foes) stood.current.set(f.uid, { x: (f.feet.x - stage.x) / stage.w, y: (f.feet.y - stage.y) / stage.h, high: f.height / stage.h });
  const where = (uid: number | null): Where | undefined => (uid === null ? undefined : stood.current.get(uid));
  /** Whom the place's own thing is at, each with one of his own: the second one's is called as the first's, with a 2. */
  const at = trick.who.map(where), places = JSON.stringify(at);
  const things = JSON.stringify(trick.things);
  useEffect(() => {
    for (const [name, far] of Object.entries(trick.things)) {
      const him = name === own ? at[0] : name === `${own}2` ? at[1] : undefined;
      if (far < 1 || him !== undefined || asked.get(name)?.where === undefined) play(name, far, him);
    }
    // The record is new with every step: its things are set when one of them is elsewhere, or a turn begins.
  }, [things, turn, places]);
  const was = useRef(false);
  if (next === props.trick) was.current = props.lit;
  // Only what can be done something to is ringed.
  const mark = trick.here !== "trick" ? "off" : stands({ trick: props.trick, next, lit: props.lit, was: was.current, struck: paid !== null && paid.to === null });
  useEffect(() => {
    chalk(mark);
    return () => chalk("off");
  }, [mark]);
  const when = paid === null ? null : `${paid.replay}:${paid.at}`;
  useEffect(() => {
    if (paid !== null && paid.to === null) strike();
    const name = paid?.thing ?? own;
    if (name === null || paid === null) return;
    // The hand is at one from here on, whatever the page still says of the turn that is over.
    if (paid.thing === "falls" && own !== null && paid.to !== null) play(own, paid.to);
    // What goes under the glass stands there before it comes down.
    if (name === "case") play("kept", paid.n / 10);
    if (paid.thing !== null || paid.to === null || (paid.to === 1 && (trick.things[name] ?? 0) < 1)) run(name, (LASTS[name] ?? (name.startsWith("fall-") ? FALL.ms : HOLD.trick)) / 1000, where(paid.foe), paid.rests, () => sinceOf(store, paid) ?? 0);
    else play(name, paid.to, where(paid.foe));
    // Once a trick, by its moment.
  }, [when]);
  const down = props.landed === null ? null : `${props.landed.replay}:${props.landed.at}`;
  useEffect(() => {
    if (down !== null && !asked.has(LOOSE)) run(LOOSE, 0.9);
  }, [down]);
  // Regression (2026-12-24): with motion off the stage draws only a new scene, and pointing at an end of the turn makes none: the
  // Giant held up the hammer of the end she had pointed at before.
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  useEffect(() => {
    if (still) store.stageApi?.draw();
  }, [still, things, turn, places, mark, when, down]);
  if (paid === null) return null;
  const tower = paid.thing === "bell" ? foes.find((f) => f.uid === paid.foe) : undefined;
  if (tower !== undefined) return <Struck paid={paid} from={dialOf(tower)} to={{ x: props.l.hero.feet.x, y: props.l.hero.feet.y - props.l.hero.height * 0.55 }} size={stage.h * 0.1} />;
  return paid.to === null && paid.thing === "wall" ? <NewNumber paid={paid} stage={stage} over={props.l.hero.plate.y} /> : null;
}

/** What the clock strikes, on its way: the health it costs her comes off the dial over the square and is with her as her bar goes (beats.tsx `STRUCK`). */
function Struck(props: { readonly paid: Paid; readonly from: Point; readonly to: Point; /** How large its ring is, px. */ readonly size: number }) {
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  const ms = useSince(props.paid);
  if (still || ms === null || ms < STRUCK.on || ms > STRUCK.there + 60) return null;
  return <span data-struck={props.paid.n}><HourFlies says={`\u2212${props.paid.n}`} from={props.from} to={props.to} far={clamp01((ms - STRUCK.on) / (STRUCK.there - STRUCK.on))} size={props.size} /></span>;
}

/**
 * Up out of the Deep End with a landing: the wall goes back past her a step at a time as the count beside her takes each
 * (playback.ts `mark`), and at the blow what it does to the place (skin/cutouts/deep.ts).
 */
export function WayUp(props: { readonly landed: Landed | null; readonly obs: SkateObs }) {
  const { landed, obs } = props;
  const level = levelOf(useSnap().shell.settings.motion), t = useSince(landed);
  const landing = landed === null ? null : (landed.own ?? landingOn(obs, landed.foe));
  const p = landing === null || placeTimes(landing) === 1 ? null : playbackOf(landing, level);
  const steps = p === null || t === null ? 0 : p.steps.filter((s) => s.mark !== undefined && s.at <= t).length, hit = p !== null && t !== null && t >= p.hit;
  useEffect(() => {
    if (p === null || level === "off") return;
    if (steps > 0) play("deep", depthAt((p.steps.filter((s) => s.mark !== undefined)[steps - 1]?.mark?.on ?? 1) - 1));
  }, [steps]);
  useEffect(() => {
    if (hit && level !== "off") run("boom", 1.1);
  }, [hit]);
  return null;
}

/** What was in the pots, ms at Normal: how long it stands after the last of them, how much of that it takes to go, and how fast the ones before it make room for the next. */
const POUR = { stays: 640, goes: 200, moves: 120 } as const;
/**
 * What each pot a landing tips has in it, as that goes over: a number after the other where the place's thing is, each
 * under the ones before it, or on a phone, which has no height for that, beside them, so that at the last they all stand
 * there. What they do to them stands on them.
 */
export function Pours(props: { readonly landed: Landed | null; readonly paid: Paid | null; readonly at: Point; readonly unit?: number }) {
  const { landed, paid, at, unit: u = 1 } = props;
  const still = levelOf(useSnap().shell.settings.motion) === "off", t = useSince(paid), pours = landed?.own?.pours;
  if (still || t === null || paid === null || paid.to !== null || pours === undefined || landed!.replay !== paid.replay || landed!.at > paid.at) return null;
  const since = (i: number): number => t - TIPS.down - TIPS.apart * i, px = (u < 1 ? 52 : 64) * u, left = POUR.stays - since(pours.length - 1);
  const beside = u < 1 ? px * (0.47 * Math.max(...pours.map((n) => figure(n).length)) + 0.35) : 0;
  if (left <= 0) return null;
  return (
    <div aria-hidden="true" className="display" style={{ position: "absolute", left: at.x, top: at.y, fontSize: px, lineHeight: 1, color: "var(--paper)", textShadow: INK_EDGE, opacity: clamp01(left / POUR.goes), pointerEvents: "none", zIndex: "var(--z-live)" }}>
      {pours.map((n, i) => {
        if (since(i) < 0) return null;
        const after = pours.reduce((sum, _, j) => (j > i ? sum + clamp01(since(j) / POUR.moves) : sum), 0);
        return (
          <span key={i} data-pour={n} style={{ position: "absolute", left: -beside * after, top: beside === 0 ? -px * after : 0, transform: `translate(-50%, -50%) scale(${slam(since(i), 1.4)})` }}>
            {figure(n)}
          </span>
        );
      })}
    </div>
  );
}

/** The things that take longer than a trick, ms: the sand of the Deep End's cart is on her as his blow lands, his collection goes back up on its chains, and the Ditch's flood stands until it has cost her what it costs. */
const LASTS: Readonly<Record<string, number>> = { falls: FALLS_MS, ...Object.fromEntries(Object.entries(TIPPED).map(([name, pots]) => [name, tipsFor(pots)])), water: 2300, cart: SAND_CART.ms, [DIPPED]: DIPS.ms, [HAULS]: HAULS_MS + SWINGS_ON };

/** What stands loose on a stair and rolls to its foot as she first comes down there; where the barrow (`pram`) is the trick's own thing, the trick has it. */
const LOOSE = "pram";

/** Where a new best is cut on the Stairs of Old: on the low wall, under her name as it goes up it (skin/cutouts/places.ts), clear of the ring, as shares of the stage. */
const BY_HER_NAME: Share = { x: 0.2235, y: 0.712 };

/** The number of a new best, cut into the stone beside her name as the chisel goes over it. */
function NewNumber(props: { readonly paid: Paid; readonly stage: Rect; /** The top of her plate, which reaches up to it on a low window. */ readonly over: number }) {
  const { paid, stage } = props;
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  const ms = useSince(paid);
  const size = Math.round(stage.h * 0.045);
  const cut = still ? 1 : clamp01((ms ?? 0) / (HOLD.trick * 0.8));
  return (
    <span aria-hidden="true" data-new-best={paid.n} className="display" style={{ position: "absolute", left: stage.x + BY_HER_NAME.x * stage.w, top: Math.min(stage.y + BY_HER_NAME.y * stage.h, props.over - size * 0.6), transform: "translateY(-50%)", clipPath: `inset(-10% ${Math.round((1 - cut) * 100)}% -10% -5%)`, fontSize: size, lineHeight: 1, color: "var(--on-paper)", textShadow: "1px 2px 0 var(--paper)", pointerEvents: "none", zIndex: "var(--z-live)" }}>
      {figure(paid.n)}
    </span>
  );
}

/** Places whose number is written on a thing that goes when the trick is done: it goes with it, and the next one's comes with that. */
const GOES_WITH_THE_THING: ReadonlySet<string> = new Set(["a2-boss"]);

/** The numbers as they stand while what the place did is played: `paid` is the last of it, or null with nothing playing. What another thing of the place does (the Cook dips her) leaves them. */
const chalkedNow = (trick: Pick<SpotTrickView, "key" | "chalked">, paid: Paid | null, since: number | null): SpotTrickView["chalked"] => (paid === null || (paid.to !== null && paid.thing !== null) || !GOES_WITH_THE_THING.has(trick.key) ? trick.chalked : [paid.to === null || (since ?? BROUGHT_MS) < BROUGHT_MS ? null : paid.n]);
/** How long the next one is on its way to its place, ms at Normal (skin/cutouts/places.ts). */
const BROUGHT_MS = 500;

/** Places whose numbers are one each for what may happen: only the one that would is lit. */
const ONE_LIT: ReadonlySet<string> = new Set(["a1-bells"]);

/**
 * The rule's own numbers, in chalk on the place. `under`: what lies on the stage while a landing is
 * pointed at, besides what says so itself (chalked.ts `useLiesOnChalk`); a number that would show from under one of those is not there for as long. `does`: how much of the trick would be done.
 * Regression (2026-12-25, somebody new to the Two Brothers): the 300 on the barrel stood in the middle of a large 1424, half
 * hidden and green, and was read as health given back to somebody.
 */
function ChalkedNumbers(props: { readonly under: readonly Rect[]; readonly trick: SpotTrickView; readonly paid: Paid | null; readonly l: Pick<FightLayout, "stage" | "foes" | "u">; readonly lit: boolean; readonly does: NonNullable<Numbers["spot"]>["n"]; readonly phone: boolean }) {
  const since = useSince(props.paid), under = [...props.under, ...useLyingOnChalk()];
  return (
    <>
      {chalkedNow(props.trick, props.paid, since).map((n, i) => {
        const to = chalkedAt(props.trick.key, i, props.l, props.phone);
        if (to === null || n === null) return null;
        const high = CHALK_PX[props.phone ? "phone" : "desk"], half = (high * Math.max(2, String(n).length)) / 4;
        if (under.some((r) => r.x < to.x + half && to.x - half < r.x + r.w && r.y < to.y && to.y - high < r.y + r.h)) return null;
        const lit = props.lit && (!ONE_LIT.has(props.trick.key) || n === props.does);
        return (
          <span key={i} aria-hidden="true" data-chalked={n} className="display" style={{ position: "absolute", left: to.x, top: to.y, transform: "translate(-50%, -100%) rotate(-5deg)", fontSize: high, lineHeight: 1, color: lit ? "var(--hot)" : "var(--paper)", opacity: lit ? 1 : 0.85, textShadow: "0 2px 6px var(--ink)", pointerEvents: "none", zIndex: "var(--z-live)" }}>
            {n}
          </span>
        );
      })}
    </>
  );
}

/** What of the trick stands on the page over the stage: the button on a thing she can land on, and the rule's numbers. The ring round the thing is the stage's own (skin/chalk.ts). */
export function SpotThing(props: { /** The thing and her line as the ride she points at would leave them. */ readonly next?: ThingStands | null; /** The numbers that lie on them while a landing is pointed at. */ readonly under: readonly Rect[]; readonly line: LineView; readonly paid: Paid | null; readonly turn: LineTurn | null; readonly l: Pick<FightLayout, "stage" | "hero" | "foes" | "kerb" | "u">; readonly legal: ReadonlySet<string>; readonly name: (uid: number) => string; readonly hp: number | null; readonly block: number; readonly live: boolean; /** A card that goes anywhere on the stage is up: a press here plays it, as one on a foe's landing does (fight.tsx `StageTake`). */ readonly taken: boolean; /** Her line is held, and can go on the thing (takes.tsx). */ readonly takes?: Takes | null; /** What landing on it comes to. */ readonly price: Priced | undefined; /** What it costs her that stands nowhere else on the page (costs.ts `Costs.strips`). */ readonly parts: readonly SeenPart[]; /** Told when that landing is pointed at. */ readonly onAsk: (on: boolean) => void; readonly phone?: boolean; /** With the card looked at: whether an end would do it, and what the landing on the thing comes to. */ readonly then?: { readonly spot: Numbers["spot"]; readonly end: EndNumbers | null | undefined; /** What the line would come to. */ readonly total: Numbers["line"]["total"] } | undefined }) {
  const trick = props.line.spot.trick, text = useTextFactor(), next = props.next ?? null;
  if (trick === null) return null;
  const to = thingAt(props.l, trick.key).at, ring = ringAt(props.l, trick.key);
  const p = props.phone === true ? stripAt(props.l, to, props.line) : to;
  const end = props.turn?.ends.find((e) => e.kind === "thing");
  if (end !== undefined && props.price !== undefined && props.line.thing !== null && props.live && props.legal.has(end.key)) {
    const size = THING[props.phone === true ? "phone" : "desk"], strip = props.phone === true ? "phone" : "wide", landed = { size: strip, parts: 1, energy: true, k: grownBy(strip, text) } as const;
    return (
      <>
        <div data-drop={DROP.thing} aria-hidden="true" style={{ position: "absolute", left: p.x - size.w / 2, top: p.y - size.h * 0.64, width: size.w, height: size.h, pointerEvents: "none" }} />
        {props.takes != null && <TakesRing place={DROP.thing} at={{ x: p.x, y: p.y + size.h * 0.2 }} wide={size.w} takes={props.takes} phone={props.phone === true} />}
        <ThingMark end={end} on={props.line.thing.name} thing={rowOf(trick.key)?.thing ?? ""} at={p} look={landed} foeName={props.name} hp={props.hp} block={props.block} price={props.price} parts={props.parts} then={props.then?.end} taken={props.taken} onAsk={props.onAsk} />
        {next !== null && <NextTurn next={next} thing={rowOf(trick.key)?.thing ?? ""} at={p} low phone={props.phone === true} />}
      </>
    );
  }
  if (next !== null)
    return (
      <>
        <NextTurn next={next} thing={rowOf(trick.key)?.thing ?? ""} at={to} phone={props.phone === true} />
        <ChalkedNumbers under={props.under} trick={{ ...trick, chalked: next.chalked }} paid={props.paid} l={props.l} lit={next.lands !== null} does={null} phone={props.phone === true} />
      </>
    );
  // As much of it as the line still lacks, or with the card looked at would.
  const { wants, comes } = props.line, made = comes?.deals ?? 0, then = props.then?.total ?? made, will = then === UNSURE ? null : (then as number), lacks = wants === null || !props.live || will === null || made >= wants || Math.max(made, will) === 0 ? null : Math.max(0, wants - will);
  return (
    <>
      {lacks !== null && <Lacks wants={wants!} lacks={lacks} would={will !== made} at={to} phone={props.phone === true} />}
      {ring !== null && <RingSays trick={trick} lacks={lacks === null ? null : Math.max(0, wants! - made)} at={ring} r={Math.max(props.phone === true ? FINGER : 0, Math.round((props.l.stage.h * RING_R) / 1000))} />}
      <ChalkedNumbers under={props.under} trick={trick} paid={props.paid} l={props.l} lit={props.live && rowOf(trick.key)?.asksAfter !== true && wakes(props.turn, trick, props.then?.spot)} does={props.then?.spot == null ? trickIn(props.turn) : props.then.spot.n} phone={props.phone === true} />
    </>
  );
}

/** The bar on a thing that takes a landing of so much, as a foe's under him: how wide and high it is, and how far under the ring's middle, px. */
const LACKS = { desk: { wide: 116, high: 22, under: 10 }, phone: { wide: 66, high: 14, under: 6 } } as const;

/** As much of what the thing takes as the line is short of. */
function Lacks(props: { readonly wants: number; readonly lacks: number; readonly would: boolean; readonly at: Point; readonly phone: boolean }) {
  const { wants, lacks, at: to } = props, bar = LACKS[props.phone ? "phone" : "desk"];
  return (
    <span data-lacks={lacks} aria-hidden="true" style={{ display: "flex", position: "absolute", left: to.x - bar.wide / 2, top: to.y + bar.under, width: bar.wide, height: bar.high, background: COSTS.theirs, outline: `2px solid ${COSTS.ink}`, pointerEvents: "none" }}>
      <Scrape of={{ hp: wants, max: wants, leaves: lacks, falls: lacks === 0, signs: lacks === 0 ? ["land"] : [], up: null, would: props.would }} wide={bar.wide} high={bar.high} f={bar.high * 0.86} />
    </span>
  );
}

/** With the ride pointed at, the thing against the line as that would leave it: how much that is short, or what landing it there next turn would do. */
function NextTurn(props: { readonly next: ThingStands; readonly thing: string; readonly at: Point; /** LAND stands on the thing: under that. */ readonly low?: boolean; readonly phone: boolean }) {
  const { next, phone } = props, z = NEXT_TURN[phone ? "phone" : "desk"], gives = next.lands?.gives, to = { x: props.at.x, y: props.at.y + (props.low === true ? z.under : 0) };
  if (next.lands === null) return <Lacks wants={next.wants} lacks={Math.max(0, next.wants - next.comes)} would at={to} phone={phone} />;
  return (
    <span data-next-turn="" aria-hidden="true" style={{ position: "absolute", left: to.x, top: to.y, transform: "translateX(-50%)", pointerEvents: "none", zIndex: "var(--z-live)" }}>
      <Strip h={z.h} f={z.f} endPad={`0 ${z.h * 0.16}px`} end={<Glyph name="turns" style={{ width: "1em", height: "1em" }} />}>
        <span style={{ display: "inline-flex", alignItems: "center" }}><ThingFace thing={props.thing} n={gives?.pours ?? next.lands.hit} gives={{ n: gives === undefined || gives.rest !== undefined ? next.comes : gives.n, of: next.comes }} px={z.f * 0.86} /></span>
      </Strip>
    </span>
  );
}
/** That strip's height and letters, and how far under the thing's middle it hangs where LAND stands on that, px. */
const NEXT_TURN = { desk: { h: 36, f: 26, under: 34 }, phone: { h: 24, f: 18, under: 20 } } as const;

/** How far the chalked ring reaches from its middle, in thousandths of the stage's height (skin/chalk.ts `RADIUS`). */
const RING_R = 60;
/** As much about its middle as a finger finds it by, px. */
const FINGER = 22;
/** What the ring on a thing of the place is for: pointed at, it brings the place's sentence back as its sign does (spot-sign.tsx `SAYS_PLACE`), and says what each number of that is, and the one on its bar (`lacks`). A card held over the stage goes to the stage. */
function RingSays(props: { readonly trick: SpotTrickView; readonly lacks: number | null; readonly at: Point; readonly r: number }) {
  const { trick, lacks, at: to, r } = props;
  const row = rowOf(trick.key), tip = useTip({ title: row?.name ?? "", line: `${lacks === null ? "" : `Your line is ${lacks} short of it. `}${trick.rule}`, extra: signMeans(trick.sign, trick.state === "open" ? trick.pays : [], row?.either === true) }, { focusable: false, page: "t:spot" });
  return <span {...tip} aria-hidden="true" data-says-place="" data-ring-says="" style={{ position: "absolute", left: to.x - r, top: to.y - r, width: r * 2, height: r * 2, borderRadius: "50%", zIndex: 0 }} />;
}

/** How far about the thing the line may be let go to land on it, on a desk and on a phone. */
const THING = { desk: { w: 204, h: 170 }, phone: { w: 152, h: 138 } } as const;
/** On a phone the place's rule is said over the top of the stage: the button and the name of what it does stay under it. */
const UNDER_THE_RULE = 88;
/** And under who is next in, who stands there under the rule: that sign lay over LAND on the pots (2026-12-23). */
const NEXT_IN = 38;
/** And the button's middle stands this far over the kerb, which covers the foot of the stage. */
const OVER_KERB = 24;
/** So there on a phone it stands, about the thing `to`. */
const stripAt = (l: Pick<FightLayout, "kerb">, to: Point, line: Pick<LineView, "next">): Point => ({ x: to.x, y: Math.min(Math.max(to.y, UNDER_THE_RULE + (line.next.length > 0 ? NEXT_IN : 0)), l.kerb.y - OVER_KERB) });
/** What the button lies on there: LAND, what it is landed on with how many of them it hits and how much of the line it takes, and its price (land.tsx `ThingMark`). */
const STRIP = { w: 264, h: 36, right: 112 } as const;
/** That, for whatever else comes to stand beside her on a phone, or null where a place has no thing of its own to land on. The Styles in play lay under the button on the pots (2026-12-28). */
export function thingStrip(l: Pick<FightLayout, "stage" | "hero" | "foes" | "kerb" | "u">, line: LineView): Rect | null {
  const { trick } = line.spot;
  if (trick === null || rowOf(trick.key)?.thing === undefined) return null;
  const { at, own } = thingAt(l, trick.key), p = stripAt(l, at, line), w = STRIP.w * l.u, h = STRIP.h * l.u;
  return own ? { x: p.x + STRIP.right * l.u - w, y: p.y - h / 2, w, h } : null;
}

// ---- done ----------------------------------------------------------------------------------------------------------------------

/** How long each pay takes to where it goes, and how long after the one before it leaves. */
const FLIES_MS = 560;
const LEAVES_MS = 110;

/** Over a foe's intent, what an earlier place's trick has paid here (the men she sent home), on the turn she first sees him. */
export function PaysHere(props: { readonly traits: readonly FoeTrait[] | undefined; readonly phone?: boolean }) {
  const pays = (props.traits ?? []).find((t) => t.id === "sent_home");
  const tip = useTip({ title: pays?.name ?? "", line: pays?.says ?? "" });
  if (pays === undefined) return null;
  return (
    <span {...tip} data-pays-here={pays.n} className="display" style={{ ...PAY_STAMP, position: "absolute", left: "50%", bottom: "calc(100% + 6px)", transform: "translateX(-50%)", whiteSpace: "nowrap", fontSize: asText(props.phone === true ? 12 : 18) }}>
      {pays.name}
    </span>
  );
}

/** What the trick paid, on its way from the place's sign to where it goes. */
export function PayFlight(props: { readonly paid: Paid | null; readonly phone?: boolean }) {
  const { paid } = props;
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  const t = useSince(paid);
  const here = useRef<HTMLDivElement>(null);
  const [from, setFrom] = useState<Point | null>(null);
  const [to, setTo] = useState<readonly (Point | null)[]>([]);
  const when = paid === null ? null : `${paid.replay}:${paid.at}`;
  useEffect(() => {
    if (paid === null) return;
    const middle = (by: string): Point | null => {
      const el = here.current?.closest('[data-region="fight"]')?.querySelector(by) ?? null;
      const r = el === null ? null : designRect(el);
      return r === null ? null : { x: r.x + r.w / 2, y: r.y + r.h / 2 };
    };
    setFrom(middle("[data-sign-pays]") ?? middle("[data-sign]"));
    setTo(paid.pays.map((p) => (goesTo(p) === null ? null : middle(goesTo(p)!))));
    // Where things are is asked once a trick: the bar doesn't move under it.
  }, [when]);
  if (paid === null || t === null || t > HOLD.trick + 200) return null;
  const phone = props.phone === true;
  return (
    <div ref={here} aria-hidden="true" data-pay-flight="" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "calc(var(--z-live) + 3)" }}>
      {from !== null && paid.pays.map((p, i) => {
        const goal = to[i] ?? null;
        const far = still || goal === null ? 0 : clamp01((t - 160 - i * LEAVES_MS) / FLIES_MS);
        const eased = far * far * (3 - 2 * far);
        const x = goal === null ? from.x : from.x + (goal.x - from.x) * eased;
        const y = (goal === null ? from.y : from.y + (goal.y - from.y) * eased) + Math.sin(far * Math.PI) * (phone ? 24 : 60) + (still ? i * 30 : 0);
        if (payMark(p).glyphs.length === 0 || far >= 1 || (paid.over === true && p.pays !== "coin" && p.pays !== "better")) return null;
        return (
          <span key={i} className="display" style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${1 + 0.35 * Math.sin(far * Math.PI)})`, ...PAY_STAMP, fontSize: phone ? 15 : 24 }}>
            <PayMark pay={p} size={phone ? 16 : 26} />
          </span>
        );
      })}
    </div>
  );
}
