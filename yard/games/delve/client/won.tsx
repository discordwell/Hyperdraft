// What a fight won gives, seen and heard coming in (2026-12-23, as asked: "the ore and gold won come in as things and go to
// their places on the bar"): the gold springs out of the one who fell last (2026-12-24), the health and the ore
// from their marks on her plate, and they fly to her plate, her purse and her tin a few at a time, and each count goes up as they land. The count said the sum already as the page
// came. The ore of a dig on (digon.tsx `Swing`) is counted as it lands too.

import type { CSSProperties, ReactNode } from "react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import type { Beat, SoundAsk } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { metalInk } from "./bar.tsx";
import { COMES, type Swung, fliesOut, swingSounds, swungNow } from "./dig-times.ts";
import { digBeats } from "./digon.tsx";
import { cameBack, useFilms } from "./lively.ts";
import { paysOut } from "./place-times.ts";
import { OUT } from "./taken.tsx";
import type { DelveObs, Gained, Model } from "./shape.tsx";
import { HERO, VALUE } from "./shape.tsx";

/**
 * When what was won comes, ms at Normal from the page's coming: the first piece leaves its mark, the next kind so much after
 * it, each piece so much after the one before, and how long one flies. The picture of the fight is gone by the first.
 */
export const WON = { first: 260, kinds: 110, pieces: 45, ms: 460 } as const;
/**
 * When the page's things come, in the same: each card offered is dealt so much after the one before it, and lies so long
 * after it was dealt; a keepsake as a card; then what stands under them, and the forge.
 */
export const DEALT = { first: 560, apart: 120, ms: 300, skip: 1080, forge: 1160 } as const;
/** When her blow opens the rock behind the last foe (skin/theatre.tsx), in the same: as the page comes, and for a second choice on it. */
export const BREAKS = { first: DEALT.first - 80, next: 110 } as const;
/** A second choice on the same page, the card after a hard fight's keepsake, waits only for the page to turn: all of it comes so much sooner. */
const SOONER = DEALT.first - 160;
/** The page is all there. */
const STANDS = DEALT.forge + DEALT.ms;
/** The act's end gives its health back as she goes: a piece flies so long, so much after the one before at the most, and the last is in before the page turns (taken.tsx `OUT`), with some frames over for the page to be drawn before the first leaves. */
const PARTS = { ms: 220, pieces: 30, by: OUT - 60 } as const;
/** The most pieces one count comes in. */
const MOST = 6;

/** Where a kind goes. */
type Count = "health" | "gold" | `ore:${number}`;
type Kind = { readonly to: Count; readonly n: number; /** Its mark on the page. */ readonly mark: string; /** It comes out of the one who fell last where he is seen, in every won fight (2026-12-24, as asked: "The gold comes out of whoever falls last ... one rule for the eye"). */ readonly his?: true };

/** The ore a won fight put in the run, one sum a metal (2026-12-23): `paid`, the part of it the map's fight paid on top of what was dug (`DelveObs.paid`), and that part alone where the page knows no more. */
export type OreWon = { readonly metal: number; readonly n: number; readonly paid: number };
export function oreWon(gained: Gained | null, paid: DelveObs["paid"]): readonly OreWon[] {
  const all = (gained?.ore ?? []).map((x) => ({ ...x, paid: paid != null && paid.metal === x.metal ? paid.n : 0 }));
  return paid == null || all.some((x) => x.metal === paid.metal) ? all : [...all, { metal: paid.metal, n: paid.n, paid: paid.n }];
}

type Won = Pick<Model, "gained" | "healed" | "obs">;
/** What comes in on a page, in the order of its marks; nothing on any page but a won fight's reward. */
function kindsOf(m: Won): readonly Kind[] {
  const s = m.obs?.inner.screen, gained = m.gained ?? null;
  if (m.obs == null || gained === null || s?.view !== "reward" || s.opening === true) return [];
  const healed = m.healed ?? 0;
  return [
    ...(healed > 0 ? [{ to: "health", n: healed, mark: "[data-healed]" } as const] : []),
    ...(gained.gold > 0 ? [{ to: "gold", n: gained.gold, mark: "[data-won-gold]", his: true } as const] : []),
    ...oreWon(gained, m.obs.paid ?? null).map((x) => ({ to: `ore:${x.metal}`, n: x.n, mark: `[data-won-metal="${x.metal}"]` }) as const),
  ];
}

/** One piece on its way: how much it brings, and when it leaves. */
export type Piece = { readonly to: Count; readonly mark: string; readonly his: boolean; readonly n: number; readonly i: number; readonly of: number; readonly at: number; /** How long it flies. */ readonly ms: number };

/** Every piece that comes in, ms at Normal. */
const inPieces = (kinds: readonly Kind[]): readonly Piece[] =>
  kinds.flatMap(({ to, n, mark, his = false }, k) => {
    const of = Math.min(MOST, n);
    return Array.from({ length: of }, (_, i) => ({ to, mark, his, i, of, n: Math.floor(((i + 1) * n) / of) - Math.floor((i * n) / of), at: WON.first + k * WON.kinds + i * WON.pieces, ms: WON.ms }));
  });

export const piecesOf = (m: Won): readonly Piece[] => inPieces(kindsOf(m));

/** The gold of a tin dug out at the flattened cottage, or of the old camp's pan (place-times.ts), once the page after it stands: it comes in as a won fight's. */
const inTin = (m: Model): number => (paysOut(m.dug ?? null) ? ((m.shown ?? m.obs)?.event?.gave.reduce((n, g) => (g.k === "gold" ? n + g.n : n), 0) ?? 0) : 0);
const outOfTin = (n: number): readonly Piece[] => inPieces([{ to: "gold", n, mark: "[data-tin]" }]);
/** What is heard as it lands, from the step's own replay. */
export const goldLands = (n: number): readonly Beat[] => outOfTin(n).map((p) => ({ beat: "sound", sound: "gold.lands", rate: 1 + 0.045 * p.i, after: p.at + WON.ms }));

/** The gold or the ore a swing broke out at a site that is dug (dig-times.ts): out of its block (dig.tsx `[data-dig-out]`), from the blow on. */
const outOfBlock = (s: Swung | null): readonly Piece[] => {
  const out = s === null ? null : fliesOut(s);
  return s === null || out === null ? [] : inPieces([{ to: out.k === "gold" ? "gold" : `ore:${out.metal}`, n: out.n, mark: "[data-dig-out]" }]).map((p) => ({ ...p, ms: COMES.ms, at: s.hit + p.i * COMES.apart }));
};
/** What is heard as the page shows a swing. */
export function swungSounds(from: Model, to: Model): readonly SoundAsk[] | null {
  const s = swungNow(to);
  return s === null || s === swungNow(from) ? null : swingSounds(s, outOfBlock(s).map((p) => p.at + p.ms), paceOf(to));
}

/** The health an act's end gives back, while the page that names it still stands and she goes. */
export const inParting = (m: Model): number => (m.shown?.inner.screen.view === "reward" && m.obs?.inner.screen.view !== "reward" ? (m.shown.next?.heal ?? 0) : 0);
/** It flies from its mark in the act's last line (views.tsx `NextFight`). Regression (a run filmed, 2026-12-23): 65 was 69 at once, and nothing flew. */
export const atParting = (n: number): readonly Piece[] =>
  inPieces([{ to: "health", n, mark: "[data-act-heal]" }]).map((p) => ({ ...p, ms: PARTS.ms, at: p.of === 1 ? 0 : p.i * Math.min(PARTS.pieces, (PARTS.by - PARTS.ms) / (p.of - 1)) }));

/** How many things the page offers, each dealt by itself: cards, pairs or keepsakes. */
const offeredOf = (m: Pick<Model, "obs">): number => {
  const s = m.obs?.inner.screen;
  return s?.view !== "reward" || s.choice == null ? 0 : s.choice.options.length;
};

const paceOf = (m: Model): number => (levelOf(m.shell.settings.motion) === "off" ? 0 : speedFactor[m.shell.settings.speed]);
const at = (ms: number, pace: number) => ({ after: ms * pace, real: true }) as const;
/** How far into its sound a slab knocks home, ms (audio/patches.ts `slab.stands`). */
const KNOCKS = 240;
/** Each thing offered, as it stands out of the rock: stone on stone, and no card laid (2026-12-23). */
const dealtSounds = (m: Model, sooner: number, pace: number): readonly SoundAsk[] =>
  Array.from({ length: offeredOf(m) }, (_, i) => {
    const from = (DEALT.first - sooner + i * DEALT.apart) * pace;
    return { sound: "slab.stands", rate: 1 + 0.03 * i, after: Math.max(from, from + DEALT.ms * pace - KNOCKS), real: true };
  });

/** Her blow on the rock, where it opens on something. */
const opens = (m: Model, ms: number, pace: number): readonly SoundAsk[] => (offeredOf(m) === 0 ? [] : [{ sound: "course.dug", ...at(ms, pace) }]);

/** What is heard as the page comes: each piece as it lands, a little higher each time, and each slab as it stands. The health has its own sound as it leaves its mark: the replay's. */
export function wonSounds(m: Model): readonly SoundAsk[] {
  const pieces = piecesOf(m), pace = paceOf(m);
  if (pace === 0) return pieces.length === 0 ? [] : [{ sound: "ore.pay" }];
  return [...opens(m, BREAKS.first, pace), ...pieces.filter((p) => p.to !== "health").map((p) => ({ sound: p.to === "gold" ? "gold.lands" : "ore.lands", rate: 1 + 0.045 * p.i, ...at(p.at + WON.ms, pace) })), ...dealtSounds(m, 0, pace)];
}

/** What is heard as another choice comes on the page of the first. */
export function nextDealtSounds(from: Model, to: Model): readonly SoundAsk[] | null {
  const choice = (m: Model) => (m.obs?.inner.screen.view === "reward" ? (m.obs.inner.screen.choice?.choice ?? null) : null);
  const [was, is] = [choice(from), choice(to)], pace = paceOf(to);
  return was === null || is === null || was === is || pace === 0 ? null : [...opens(to, BREAKS.next, pace), ...dealtSounds(to, SOONER, pace)];
}

const REWARD = '[data-region="reward"]';
/** The marks of what the fight gave: what flies leaves from them, so they are there first. */
const MARKS = "[data-healed],[data-won-gold],[data-won-metal],[data-next-fight]";
const OFFERED = `:is(${REWARD}>[data-zone="reward"],${REWARD}>[data-region="options"])`;
/**
 * The page's things as they come: its words and marks at once, each card dealt off the pack on her belt one after another,
 * and then what stands under them. `pace`: how long a ms at Normal lasts.
 */
const comesCss = (pace: number, sooner: number): string => {
  const at = (name: string, ms: number, from: number, ease = "ease-out"): string => `animation:${name} ${ms * pace}ms ${Math.max(0, from - sooner) * pace}ms ${ease} backwards`;
  return `
@keyframes delve-room-comes{from{opacity:0;translate:0 12px}}
@keyframes delve-marks-come{from{opacity:0}}
@keyframes delve-card-dealt{0%{opacity:0;translate:90px -120px;rotate:9deg;scale:.86}30%{opacity:1}62%{translate:0 0;rotate:-1.2deg;scale:1.03}80%{rotate:.4deg;scale:.995}100%{rotate:none;scale:1}}
${REWARD}>:not([data-behind],[data-opens]){${at("delve-room-comes", 280, DEALT.skip)}}
${REWARD}>:is(h2,:has([data-won],${MARKS}),[data-next-fight]){${at("delve-marks-come", 220, 120)}}
${REWARD}>span.display{${at("delve-room-comes", 220, DEALT.first - 160)}}
${REWARD}>:is([data-zone="reward"],[data-region="options"]){animation:none}
${[1, 2, 3, 4, 5].map((i) => `${OFFERED}>:nth-child(${i}){${at("delve-card-dealt", DEALT.ms, DEALT.first + (i - 1) * DEALT.apart, "cubic-bezier(.3,.2,.4,1)")}}`).join("\n")}
${REWARD}>[data-region="forge"]{${at("delve-room-comes", 280, DEALT.forge)}}
@media (hover:hover){
${REWARD}>[data-zone="reward"] [data-card-uid]{transition:translate ${120 * pace}ms ease-out,scale ${120 * pace}ms ease-out}
${REWARD}>[data-zone="reward"] button:is(:hover,:focus-visible) [data-card-uid]{translate:0 -7px;scale:1.04}
}`;
};

/**
 * In the room a fight was won in (slabs.tsx) the marks stand on the ground at once, and each slab comes out of the dark of
 * its bed once her blow has opened the rock, one after another.
 */
const slabsCss = (pace: number, sooner: number): string => `
@keyframes delve-slab-out{0%{opacity:0;filter:brightness(.15);translate:0 6px}20%{opacity:1;filter:brightness(.3)}55%{filter:brightness(.65);translate:0 -3px}100%{filter:none;translate:0 0}}
${[1, 2, 3, 4, 5].map((i) => `${OFFERED}>:nth-child(${i}){animation:delve-slab-out ${DEALT.ms * pace}ms ${(DEALT.first + (i - 1) * DEALT.apart - sooner) * pace}ms steps(5) backwards}`).join("\n")}
${REWARD}>[data-won]{animation:none}
${REWARD}>[data-won]>:nth-child(2),${REWARD}>:is([data-pit],[data-way-on],[data-dig-on]){${`animation:delve-marks-come ${220 * pace}ms ${120 * pace}ms ease-out backwards`}}`;

/** What has been seen to come in, so that a page drawn again brings none of it a second time. */
const came = new WeakSet<Gained>();

type Place = { readonly x: number; readonly y: number; readonly size: number };
type Air = { readonly host: HTMLElement; readonly all: readonly { readonly p: Piece; readonly from: Place; readonly to: Place; readonly into: Element }[] };

/** Where the one who fell last lies on the page (slabs.tsx `WonPlace`). */
const FELL = "[data-fell]";
const glyphIn = (sel: string): Element | null => document.querySelector(`${sel} [data-glyph]`) ?? document.querySelector(sel);
/** Where what is won goes, to where it is kept (as asked, 2026-12-23: "gold into the purse, ore into the tin"): health to the number on her plate. */
const placeOf = (to: Count): Element | null => document.querySelector(to === "gold" ? "[data-purse]" : to === "health" ? `[data-value-of="${valueField.hp(HERO)}"]` : "[data-tin-of-ore]");

/** What holds a count answers what lands in it. */
const answers = (into: Element | null) => void into?.animate?.([{ transform: "scale(1)" }, { transform: "scale(1.4)", offset: 0.3 }, { transform: "scale(1)" }], { duration: 170, easing: "ease-out" });

/** One piece, from its mark to its count. */
function Flies(props: Air["all"][number] & { readonly pace: number; readonly over: () => void }) {
  const { p, from, to, into, pace } = props;
  const ref = useRef<HTMLSpanElement | null>(null), over = useRef(props.over);
  over.current = props.over;
  useLayoutEffect(() => {
    const el = ref.current;
    if (el === null || typeof el.animate !== "function") return over.current();
    const dx = to.x - from.x, dy = to.y - from.y, out = (p.i - (p.of - 1) / 2) * 15, up = -26 - 9 * (p.i % 3), end = to.size / from.size;
    const run = el.animate(
      [
        { transform: "scale(.3)", opacity: 0, easing: "cubic-bezier(.1, .8, .4, 1)" },
        { transform: `translate(${out}px, ${up}px) scale(1.1)`, opacity: 1, offset: 0.34, easing: "cubic-bezier(.6, 0, .9, .6)" },
        { transform: `translate(${out + (dx - out) * 0.5}px, ${up + (dy - up) * 0.36}px) scale(${(1.1 + end) / 2})`, offset: 0.7, easing: "linear" },
        { transform: `translate(${dx}px, ${dy}px) scale(${end})`, opacity: 1 },
      ],
      { duration: p.ms * pace, delay: p.at * pace, fill: "both" },
    );
    run.onfinish = () => {
      answers(into);
      over.current();
    };
    return () => run.cancel();
  }, []);
  const glyph = p.to === "gold" || p.to === "health" ? p.to : "ore", ink = glyph === "ore" ? metalInk(Number(p.to.slice(4))) : undefined;
  const fill = ink === undefined ? {} : { "--ore-fill": ink, "--ore-vein": "var(--game-ink-paper)" };
  return (
    <span ref={ref} aria-hidden="true" data-comes={p.to} style={{ position: "absolute", left: from.x - from.size / 2, top: from.y - from.size / 2, width: from.size, height: from.size, zIndex: "var(--z-flight)", pointerEvents: "none", ...fill } as CSSProperties}>
      <Glyph name={glyph} size={from.size} />
    </span>
  );
}

/** The ore a dig on has just broken loose, until it lands in her tin. */
function useDugOre(model: Model): { readonly to: Count; readonly n: number } | null {
  const lively = useFilms(), o = model.shown ?? model.obs, face = o?.face, made = face?.made ?? 0;
  const held = face === undefined || o == null ? 0 : (o.ore[String(face.metal)] ?? 0);
  const [seen, setSeen] = useState<{ readonly made: number; readonly held: number; readonly flies: { readonly to: Count; readonly n: number } | null }>({ made, held, flies: null });
  if (made !== seen.made || held !== seen.held) setSeen({ made, held, flies: lively && face !== undefined && made > seen.made && held > seen.held ? { to: `ore:${face.metal}`, n: held - seen.held } : made === seen.made ? seen.flies : null });
  const { flies } = seen;
  useEffect(() => {
    if (flies === null) return;
    const id = setTimeout(() => {
      setSeen((s) => ({ ...s, flies: null }));
      answers(placeOf(flies.to));
    }, digBeats().lands);
    return () => clearTimeout(id);
  }, [flies]);
  return flies;
}

/** What is heard of a dig on: her blow as it lands, what stirs in its hole, comes out and goes on ahead, and the ore on the heap; the blow alone, at once, where nothing moves. */
export function dugOnSounds(from: Model, to: Model): readonly SoundAsk[] | null {
  const [was, is] = [from.obs?.face, to.obs?.face];
  if (was === undefined || is === undefined || is.made <= was.made) return null;
  if (paceOf(to) === 0) return [{ sound: "course.dug" }];
  const t = digBeats(), then = (sound: string, ms: number, gain?: number) => ({ sound, ...(gain === undefined ? {} : { gain }), ...at(ms, 1) });
  return [then("course.dug", t.blow), then("noise.tell", t.eyes, -4), then("foe.arrive", t.out, -5), then("ore.lands", t.lands), then("foe.flee", t.goes, -6)];
}

/** What her belt shows of what was won: `short`, how much of a count is still on its way, and `air`, what flies. */
export function useWon(model: Model): { readonly short: (to: Count) => number; readonly air: ReactNode } {
  const lively = useFilms(), pace = speedFactor[useSnap().shell.settings.speed], gained = model.gained ?? null;
  // Read once, as the page comes with her belt.
  const [out, setOut] = useState<readonly Piece[]>(() => (lively && typeof document !== "undefined" && gained !== null && !came.has(gained) ? piecesOf(model) : []));
  const [air, setAir] = useState<Air | null>(null);
  const tin = inTin(model), swung = swungNow(model), parting = lively ? inParting(model) : 0, later = parting > 0 ? atParting(parting) : !lively ? [] : tin > 0 ? outOfTin(tin) : outOfBlock(swung), what = `${tin} ${parting} ${swung?.was.dug.length ?? ""}`, [had, setHad] = useState(what);
  if (what !== had) {
    setHad(what);
    if (later.length > 0 || swung !== null) setOut(later);
  }
  const lands = useCallback((p: Piece) => setOut((all) => all.filter((x) => x !== p)), []);
  useLayoutEffect(() => {
    if (out.length === 0) return;
    if (gained !== null) came.add(gained);
    const host = document.querySelector<HTMLElement>('[data-region="app"]');
    const b = host?.getBoundingClientRect(), k = host === null || host.offsetWidth === 0 ? 1 : b!.width / host.offsetWidth;
    const at = (el: Element): Place => {
      const r = el.getBoundingClientRect();
      return { x: (r.left + r.width / 2 - b!.left) / k, y: (r.top + r.height / 2 - b!.top) / k, size: r.height / k };
    };
    const all = out.flatMap((p) => {
      const mark = (p.his ? glyphIn(FELL) : null) ?? glyphIn(p.mark), into = placeOf(p.to);
      if (mark === null || into === null) return [];
      const from = at(mark), to = at(into);
      return [{ p, from, to: { ...to, size: Math.min(from.size, to.size) }, into }];
    });
    // A count with no place, or no mark on the page, has come already.
    setOut(all.map((x) => x.p));
    if (host !== null) setAir({ host, all });
  }, [had]);
  const dug = useDugOre(model);
  const flying = air?.all.filter((x) => out.includes(x.p)) ?? [];
  return {
    short: (to) => out.reduce((n, p) => (p.to === to ? n + p.n : n), dug?.to === to ? dug.n : 0),
    air: air === null || flying.length === 0 ? null : createPortal(flying.map((x) => <Flies key={`${x.p.mark}${x.p.i}`} {...x} pace={pace} over={() => lands(x.p)} />), air.host),
  };
}

/** The page's sheet: how its things come, and once it stands, how those of a second choice do. */
export function useComes(stays = false): string {
  const { model, shell } = useSnap(), pace = cameBack(model as unknown as Model) ? 0 : speedFactor[shell.settings.speed], [stands, setStands] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setStands(true), STANDS * pace);
    return () => clearTimeout(id);
  }, []);
  return comesCss(pace, stands ? SOONER : 0) + (stays ? slabsCss(pace, stands ? SOONER : 0) : "");
}
