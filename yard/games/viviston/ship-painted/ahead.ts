// Her arms and their ships before they are wanted. The pictures are fetched and put on the graphics card while the title and the chart are looked at, so that a fight
// opens with everybody there. For that both drawings are kept from fight to fight, each on its one canvas. Nothing here touches the page until it is called.
import type { Arms } from "../client/fight/arms-types.ts";
import { forge } from "../client/fight/forge.ts";
import type { Hulls } from "../client/fight/hulls-types.ts";
import { isPainted } from "../look/ships.ts";
import { wanted } from "../look/wanted.ts";
import { cardFree } from "../ship/card.ts";
import { inSlices } from "../ship/slices.ts";
import { CONTEXT, WORDS, createArms } from "./arms.ts";
import { begin } from "./gl.ts";
import { type Covers, createCovers } from "./covers.ts";
import { gritting } from "./grit.ts";
import { createHulls } from "./hulls.ts";
import { SHIELD_WORDS } from "./shield.ts";

/** Who will be seen: what her hands are (as `Reach.looks`), and the ships (as `Hull.kind`). */
export type Cast = { readonly hands: readonly string[]; readonly foes: readonly string[] };
/** A drawing that outlives a fight. */
export type Kept = {
  /** Settles when the pictures for these are on the card, or did not come. */
  ready(names: readonly string[]): Promise<void>;
  /** The fight is over: it forgets who was in it. */
  rest(): void;
  /** The browser has taken the graphics card away from it. */
  lost(): boolean;
};
type Place<T> = { readonly canvas: HTMLCanvasElement; readonly it: T; out: boolean };

const keeper = <T extends Kept & { dispose(): void }>(make: (canvas: HTMLCanvasElement) => T, words: Parameters<typeof begin>[1]): { open(): void; made(): boolean; have(): Place<T>; take(host: HTMLElement, name: string): T } => {
  let kept: Place<T> | null = null, spare: HTMLCanvasElement | null = null;
  const fresh = (): Place<T> => { const canvas = spare ?? document.createElement("canvas"); spare = null; return { canvas, it: make(canvas), out: false }; };
  const have = (): Place<T> => (kept === null || kept.it.lost() ? (kept = fresh()) : kept);
  return {
    /** Has the graphics card take hold of a canvas for it and begin what it is drawn with, and no more: that by itself takes long. */
    open() { if (kept !== null || spare !== null) return; const canvas = document.createElement("canvas"), gl = canvas.getContext("webgl2", CONTEXT); if (gl !== null) { begin(gl, words); spare = canvas; } },
    made: () => kept !== null && !kept.it.lost(),
    have,
    take(host, name) {
      const spare = have().out, mine = spare ? fresh() : have(); mine.out = true; mine.canvas.className = name; host.append(mine.canvas);
      return { ...mine.it, dispose() { mine.canvas.remove(); if (spare) mine.it.dispose(); else { mine.it.rest(); mine.out = false; } } };
    },
  };
};
const arms = keeper(createArms, WORDS), covers = keeper(createCovers, SHIELD_WORDS), hulls = keeper(createHulls, []);
/** The one drawing of her arms, on its canvas at the end of `host`, over what `her` is drawn on: they take their first colour from her. Its `dispose` gives it back. Throws where there is no WebGL 2. */
export const takeArms = (host: HTMLElement, name: string, her: () => HTMLCanvasElement | null): Arms => { const it = arms.take(host, name); it.over(her); return it; };
/** Whether they are made already: else the page stands still while the card takes hold of a canvas for them. */
export const coversOpen = (): boolean => covers.made();
/** The one drawing of the shields alone. Throws where there is no WebGL 2. */
export const takeCovers = (host: HTMLElement, name: string): Covers => covers.take(host, name);
export const takeHulls = (host: HTMLElement, name: string): Hulls => hulls.take(host, name);

/** Whoever is drawn here: the new look brings its own arms, and the ships it has painted. */
const here = ({ hands, foes }: Cast): Cast => (wanted ? { hands: [], foes: foes.filter((f) => !isPainted(f)) } : { hands, foes });
/** Without WebGL 2 there is nothing to wait for: the page draws its plain ones. */
const bring = async (what: { have(): Place<Kept> }, names: readonly string[]): Promise<void> => { if (names.length === 0) return; try { await what.have().it.ready(names); } catch (e) { console.warn("nothing painted can be brought", e); } };
/** And what the ships strike and take with. */
const arm = async (foes: readonly string[], until?: number): Promise<void> => { try { await forge(foes, until); } catch (e) { console.warn("no weapon can be made ahead", e); } };
/** Makes the drawing of her arms, without a picture of them yet, in pieces between which a press is heard. */
export const armsOpen = async (): Promise<void> => {
  try { await inSlices(gritting()); await cardFree(); arms.open(); await cardFree(); arms.have(); } catch (e) { console.warn("nothing painted can be brought", e); }
};
/** As large as the page already: a canvas that grows makes the page wait for all that the card has still to do. */
const fitted = (it: { size(w: number, h: number, dpr: number): void; draw(all: readonly never[], now: number, calm: boolean): void }): void => { it.size(innerWidth, innerHeight, Math.min(2, devicePixelRatio || 1)); it.draw([], 0, false); };
/** Those that the new look still takes from here, the ships and the shields, one after the other: the card takes hold of a canvas in one piece, and as a fight opened the page stood still for that (measured 2026-12-23: a second and a half). So it is done while the chart is read, and what is left of it waits while a page opens: `stands` settles when it is there. */
export const drawingsOpen = async (stands: () => Promise<void>): Promise<void> => {
  /* a worker that asks whether the card is free takes it longer than the shields do */
  const next = async (ms: number, does: () => void): Promise<void> => { await new Promise((done) => setTimeout(done, ms)); await stands(); does(); };
  try { await inSlices(gritting()); await next(0, hulls.open); await next(120, () => fitted(hulls.have().it)); await next(120, covers.open); await next(120, () => fitted(covers.have().it)); } catch (e) { console.warn("nothing painted can be brought", e); }
};
/** Brings them in good time: her own hands first, then the ships in the order given. */
export const ahead = async (cast: Cast): Promise<void> => {
  const { hands, foes } = here(cast); if (hands.length > 0) { await armsOpen(); await bring(arms, hands); }
  for (const f of new Set(foes)) { await bring(hulls, [f]); await arm([f]); }
};
/** The outlines of these ships, whoever paints them: their shields are cut to them. */
export const outlines = (foes: readonly string[]): Promise<void> => bring(hulls, foes);
/** Settles when all of them can be drawn, or after `most` milliseconds. The fight opens then. */
export const ready = async (cast: Cast, most = 1500): Promise<void> => { const { hands, foes } = here(cast); await Promise.race([Promise.all([bring(arms, hands), bring(hulls, foes), arm(foes, performance.now() + most)]), new Promise((r) => setTimeout(r, most))]); };
