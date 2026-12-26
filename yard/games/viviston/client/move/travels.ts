// From page to page she goes herself, in one movement of the eye: nearer to her or away from her. What a page has round
// her goes by the same lens, and so does the chart she leaves or comes to (asked for so, 2026-12-24). A press ends it, and
// everything stands where it belongs. It is her own drawing all the way: she is drawn anew each time she is seen larger
// than she is drawn, or half as large, and in between her sheets are carried.

import type { Layers } from "../her-layer.tsx";
import type { Seat } from "../ship.ts";
import { opening } from "./pace.ts";

/** What is at `p` of the window is seen at `k * p + (x, y)`. */
export type Lens = { readonly k: number; readonly x: number; readonly y: number };
/** Through which `from` is seen at `to`. */
export function lens(from: Seat, to: Seat): Lens {
  const k = to.long / from.long;
  return { k, x: to.at.x - k * from.at.x, y: to.at.y - k * from.at.y };
}
/** So far on the way, 0 to 1: she grows by the same share in every moment, and one place of the window stays where it is all the while. */
export function between(from: Seat, to: Seat, u: number): Seat {
  const r = to.long / from.long, w = Math.abs(r - 1) < 1e-3 ? u : (r ** u - 1) / (r - 1);
  return { at: { x: from.at.x + (to.at.x - from.at.x) * w, y: from.at.y + (to.at.y - from.at.y) * w }, long: from.long + (to.long - from.long) * w };
}
/** How far it is from the one to the other: 1 is as long as any way. */
export const farFrom = (from: Seat, to: Seat, wide: number): number => Math.min(1, Math.abs(Math.log(to.long / from.long)) / Math.log(4) + Math.hypot(to.at.x - from.at.x, to.at.y - from.at.y) / wide);
/** It takes so long, ms as drawn; nearer than `NEAR` she is there already. */
const SHORT = 260, LONG = 640, NEAR = 0.02;
/** It begins softly, and most of the way is behind her when half of the time is. */
export const eased = (t: number): number => 1 - (1 - t) ** 4 * (1 + 4 * t);
/** When the words of the page begin to come, as a share of the time. */
const WORDS = 0.3;
/** And when the place itself comes. */
const NEARS = 0.18;
/** What she leaves is gone by then. */
const GONE = 0.4;
/** One picture that takes longer than this counts for no more, ms: a page has much to do as it comes, and her way is not over before it was seen. */
const PICTURE = 60;
/** How she is drawn while she is seen like this on her way: never smaller than she is seen, and never much more than twice as large. */
export function drawnFor(seen: Seat, to: Seat, was: Seat, from: Seat): Seat {
  if (was.long >= seen.long * 0.999 && was.long <= seen.long * 2.05) return was;
  const long = to.long > from.long ? Math.min(to.long, seen.long * 2) : seen.long;
  return Math.abs(to.long - from.long) < 1 ? to : at(from, to, long);
}
/** Where on the way she is so long. */
function at(from: Seat, to: Seat, long: number): Seat {
  const w = Math.min(1, Math.max(0, (long - from.long) / (to.long - from.long)));
  return { at: { x: from.at.x + (to.at.x - from.at.x) * w, y: from.at.y + (to.at.y - from.at.y) * w }, long };
}

/** A ground that is seen larger than it is fills the window all the while: its own edge is never seen. */
function covers({ k, x, y }: Lens): Lens {
  if (k <= 1) return { k, x, y };
  const within = (n: number, all: number): number => Math.min(0, Math.max(all * (1 - k), n));
  return { k, x: within(x, innerWidth), y: within(y, innerHeight) };
}
const css = ({ k, x, y }: Lens): string => `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${k.toFixed(5)})`;
/** A fight's sheets lie beside hers: her hands and all numbers go with her. The ships come from elsewhere, and are where they are in the window. */
const board = (): readonly HTMLElement[] => { const at = document.getElementById("hff"); return at === null ? [] : inside(at).filter((el) => !el.matches(".hff-back, .hff-hulls, [data-fleet]")); };
/** The dark a fight comes out of, for as long as it stands (`fight.tsx`). */
const dark = (): HTMLElement | null => document.querySelector<HTMLElement>('.hf-dark[data-up="false"]');
/** On a slow line the shell has a picture of the page she leaves lie over the one she comes to, until that is whole (`app/turn.ts`), and over the first page of all the title from before the script, which fades: nobody would see her go, or see her twice. */
const covered = (): boolean => { const { dataset } = document.documentElement; return "waits" in dataset || "goesTo" in dataset || "turnTo" in dataset || document.querySelector("[data-early]") !== null; };

type Way = { readonly from: Seat; to: Seat; readonly ms: number; /** When the last picture was, and how much of the time was gone by then; null: she has not set out. */ last: number | null; gone: number; drawn: Seat };
/** What lies in her layers beside her and is drawn on her: her arms, and what is in them. All else there is what she comes to. */
const ON_HER = "canvas, .hf-hold-layer, .lk-limbs, .lk-adrift";
/** The page that is there now. */
const pageHere = (): HTMLElement | null => document.querySelector<HTMLElement>(".hf:not(#hf-leaving *)");
/** What is carried beside her layers, and how it is put so that it is seen through a lens. */
type Carried = { readonly el: HTMLElement; /** It belongs to the page she leaves. */ readonly old: boolean; readonly by: (q: Lens) => string };
const inside = (...hosts: readonly HTMLElement[]): readonly HTMLElement[] => hosts.flatMap((host) => [...host.children].filter((el): el is HTMLElement => el instanceof HTMLElement));
const leaves = (el: HTMLElement): boolean => el.dataset["leaves"] !== undefined;
/** What makes a layer go away softly. What goes round on it for ever, as the sky's drift does, is none of that, and has no end to be put at. */
export const fading = (el: Pick<HTMLElement, "getAnimations">): readonly Animation[] => el.getAnimations().filter((a) => a.effect?.getComputedTiming().endTime !== Infinity);

export class Travels {
  /** Where she is, and where she is seen; null: she is not. */
  private seat: Seat | null = null;
  private seen: Seat | null = null;
  private way: Way | null = null;
  private carried: readonly Carried[] = [];
  private frame = 0;
  /** Somebody presses just now: what is under the pointer stays there until it is let go. */
  private held = false;
  private readonly round = new Set<HTMLElement>();
  private readonly nears = new Map<Element, Animation>();
  /** What goes and comes with her has no time of its own: it is as far on as she is, however long a picture takes. */
  private readonly fading = new Set<Animation>();

  private readonly layers: () => Layers;
  /** Says how she is to be drawn from now on. */
  private readonly draws: (drawn: Seat | null) => void;
  constructor(layers: () => Layers, draws: (drawn: Seat | null) => void) { this.layers = layers; this.draws = draws; }

  /** Where she is drawn now, on her way or in her place; null: she is not. Her picture lies there too, as long as it stands for her, and so it goes with her. */
  get drawn(): Seat | null { return this.way?.drawn ?? this.seat; }
  /** Whether she is on her way, or waits to set out. */
  get goes(): boolean { return this.way !== null; }

  /** A page has come where she stands there. Said as it is put in, before it is seen: until she is told the same (`stands`) she is still seen where she was. */
  turns(to: Seat, moves: boolean): void {
    const { her } = this.layers(), from = this.now(), k = opening();
    this.stops();
    her.style.translate = "";
    if (from === null || !moves || k === 0 || document.hidden) return;
    const far = farFrom(from, to, innerWidth);
    if (far < NEAR) return;
    const ms = (SHORT + (LONG - SHORT) * far) * k;
    this.way = { from, to, ms, last: null, gone: 0, drawn: this.seat ?? from };
    her.style.transform = css(lens(this.way.drawn, from));
    document.body.dataset["travels"] = "waits";
    const it = dark(); if (it !== null) it.style.visibility = "hidden";
    addEventListener("pointerdown", this.holds, true); addEventListener("pointerup", this.lets, true); addEventListener("pointercancel", this.lets, true); addEventListener("keydown", this.ends, true);
  }
  /** She is told to be there. What comes back is how she is drawn at first. */
  stands(to: Seat | null): Seat | null {
    const { way } = this;
    this.seat = to;
    if (way === null || to === null) { this.stops(); this.seen = to; return null; }
    way.to = to;
    if (this.frame === 0) { this.carries(way.ms); this.step(); }
    return way.drawn === way.to ? null : way.drawn;
  }
  private readonly holds = (): void => { this.held = true; };
  /** The press is counted where it began, and then all is there. */
  private readonly lets = (): void => { if (!this.held) return; this.held = false; setTimeout(this.ends, 0); };
  /** Of a press. A fight that is still dark has nothing to show yet: she waits. */
  private readonly ends = (): void => { if (this.way !== null && !(this.way.last === null && (dark() !== null || covered()))) this.stops(); };
  /** Everything is where it belongs, at once. */
  private readonly stops = (): void => {
    if (this.way === null) return;
    this.way = null; this.seen = this.seat; this.held = false;
    cancelAnimationFrame(this.frame); this.frame = 0;
    removeEventListener("pointerdown", this.holds, true); removeEventListener("pointerup", this.lets, true); removeEventListener("pointercancel", this.lets, true); removeEventListener("keydown", this.ends, true);
    const { her } = this.layers(); her.style.transform = her.style.transformOrigin = "";
    for (const el of this.round) el.style.translate = el.style.scale = el.style.transformOrigin = "";
    this.round.clear();
    for (const a of this.nears.values()) a.cancel();
    this.nears.clear();
    for (const a of this.fading) a.finish();
    this.fading.clear();
    for (const { el, old } of this.carried) if (!old) el.style.transform = el.style.transformOrigin = el.style.willChange = "";
    this.carried = [];
    delete document.body.dataset["travels"];
    this.draws(null);
  };

  /** Where she is seen now. On the chart she sails by a shift of her layer (`chart.tsx`). */
  private now(): Seat | null {
    const { seen } = this; if (seen === null) return null;
    const [x = 0, y = 0] = this.layers().her.style.translate.split(" ").map((q) => parseFloat(q) || 0);
    return { at: { x: seen.at.x + x, y: seen.at.y + y }, long: seen.long };
  }
  /** The chart, whether she leaves it or comes to it, is what she lies on; and all of the page she leaves goes off with her, her arms as well. */
  private carries(ms: number): void {
    const page = pageHere(), chart = page?.dataset["page"] === "chart", { sheet } = this.layers();
    const grounds = inside(sheet).map((el): Carried => ({ el, old: leaves(el), by: (q) => css(covers(q)) })).filter((q) => q.old || chart);
    const gone = [...document.querySelectorAll<HTMLElement>("#hf-leaving > *")].map((el): Carried => { const lay = el.style.transform; return { el, old: true, by: (q) => `${css(covers(q))} ${lay}` }; });
    const main = chart ? page.querySelector<HTMLElement>(":scope > .hf-main") : null, comes: Carried[] = [];
    if (page !== undefined && page !== null && main !== null) {
      // It is laid out in the page's own measure, and its corner is not that of the window.
      const { left: x, top: y } = main.getBoundingClientRect(), k = page.getBoundingClientRect().width / page.offsetWidth;
      comes.push({ el: main, old: false, by: (lens) => { const q = covers(lens); return css({ k: q.k, x: (q.k * x + q.x - x) / k, y: (q.k * y + q.y - y) / k }); } });
    }
    this.carried = [...grounds, ...gone, ...comes];
    for (const q of this.carried) this.takes(q, ms);
    this.armsToo(ms);
  }
  /** What she leaves stays as it is until she sets out, and all of it goes together. */
  private takes({ el, old }: Carried, ms: number): void {
    el.style.transformOrigin = "0 0"; el.style.willChange = "transform";
    if (old) for (const a of fading(el)) { a.pause(); a.effect?.updateTiming({ duration: GONE * ms }); this.fading.add(a); }
  }
  /** Her arms of the page she leaves are put back by that page as it is cleared away, some of them a picture later. */
  private armsToo(ms: number): void {
    const { hold, front } = this.layers(), news = inside(hold, front).filter((el) => leaves(el) && !this.carried.some((q) => q.el === el)).map((el): Carried => ({ el, old: true, by: css }));
    for (const q of news) this.takes(q, ms);
    if (news.length > 0) this.carried = [...this.carried, ...news];
  }
  private readonly step = (): void => {
    const { way } = this; if (way === null) return;
    this.frame = requestAnimationFrame(this.step);
    if (this.held) return;
    const now = performance.now();
    // The pictures of a fight may still be on their way: until they are here all stays as it was.
    if (way.last === null && dark() === null && !covered()) { way.last = now; document.body.dataset["travels"] = "goes"; }
    if (way.last !== null) { way.gone += Math.min(PICTURE, now - way.last); way.last = now; }
    const t = Math.min(1, way.gone / way.ms);
    if (t >= 1) return this.stops();
    if (t >= WORDS) document.body.dataset["travels"] = "near";
    for (const a of this.fading) if (t < GONE) a.currentTime = way.gone; else { a.finish(); this.fading.delete(a); }
    const seen = this.seen = between(way.from, way.to, eased(t)), drawn = drawnFor(seen, way.to, way.drawn, way.from);
    if (drawn !== way.drawn) { way.drawn = drawn; this.draws(drawn === way.to ? null : drawn); }
    this.armsToo(way.ms);
    const { her } = this.layers(), to = lens(way.to, seen), from = lens(way.from, seen);
    her.style.transformOrigin = "0 0"; her.style.transform = css(lens(way.drawn, seen));
    this.nearsHer(to, way.ms);
    for (const { el, old, by } of this.carried) el.style.transform = by(old ? from : to);
  };
  /** What is drawn on her where she will be goes with her. What she comes to stands there from the first, and is seen as she comes near. */
  private nearsHer(to: Lens, ms: number): void {
    const { hold, front } = this.layers(), beside = inside(hold, front).filter((el) => !leaves(el));
    for (const el of beside) if (!el.matches(ON_HER) && !this.nears.has(el)) { const a = el.animate([{ opacity: 0 }, { opacity: 0, offset: NEARS }, {}], { duration: ms, easing: "ease-out" }); a.pause(); this.nears.set(el, a); }
    for (const a of this.nears.values()) a.currentTime = this.way?.gone ?? ms;
    for (const el of [...beside.filter((q) => q.matches(ON_HER)), ...(pageHere()?.querySelectorAll<HTMLElement>(".lk-crew > *") ?? []), ...board()]) {
      this.round.add(el); el.style.transformOrigin = "0 0"; el.style.translate = `${to.x.toFixed(2)}px ${to.y.toFixed(2)}px`; el.style.scale = to.k.toFixed(5);
    }
  }
}
