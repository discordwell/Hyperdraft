// The trophies that live (2026-12-25, the owner: "it would be cool to make some of them SCPs!"): each moves a little by itself now
// and then, and does its own thing as its rule works, in the bar, small and drawn (art.tsx `TROPHY_DRAWN`), and where it stands
// large, in 3D (skin/trophies.ts). Both are drawn from the same two numbers: `rest`, how far it is through what it does by itself,
// and `work`, how far through what it does as it works; both 0 is how it stands, and each ends there again.
//
// Here is how long each takes, which events of a fight's log are whose, and the one clock they all go by. With motion off, and on
// a page held still for a picture, each stands as it is.

import { useEffect, useLayoutEffect, useRef } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { lived } from "../../../packages/shell/src/app/held.ts";
import { TROPHIES } from "../content/relics.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";
import { useMoves } from "./door.tsx";
import type { BeastEvent, CageTold } from "./shape.tsx";

/** In ms: how long it moves by itself, how long it is still before it does again, and how long its work takes. */
export type Life = { readonly rest: number; readonly every: number; readonly work: number };
export const LIVES: Partial<Readonly<Record<TrophyKey, Life>>> = {
  biscuit: { rest: 1100, every: 4600, work: 1100 },
  clipboard: { rest: 1500, every: 3700, work: 1200 },
  creepy_doll: { rest: 460, every: 5200, work: 1700 },
  // It does not move by itself.
  feedback_loop: { rest: 0, every: 0, work: 1300 },
  snack_bag: { rest: 2600, every: 3400, work: 1500 },
  sticky_note: { rest: 900, every: 5600, work: 1300 },
  collector_shelf: { rest: 3200, every: 2600, work: 1700 },
  boombox: { rest: 1500, every: 4100, work: 1200 },
  gift_bag: { rest: 1200, every: 5300, work: 1500 },
  clown_car: { rest: 2600, every: 3400, work: 1100 },
  spare_key: { rest: 2600, every: 2600, work: 1200 },
  night_light: { rest: 2600, every: 2000, work: 1500 },
  donation_box: { rest: 2400, every: 2400, work: 1700 },
  glow_stick: { rest: 4200, every: 1000, work: 1100 },
  mixed_bag: { rest: 2400, every: 2400, work: 1500 },
  padlock: { rest: 2800, every: 2400, work: 1500 },
  toolbox: { rest: 1400, every: 4600, work: 1600 },
  clicker: { rest: 2600, every: 3000, work: 2000 },
};

/** A trophy's key from its id. */
export const trophyKeyOf = (relic: string): TrophyKey => relic.replace(/^beast_/, "") as TrophyKey;
export const lifeOf = (relic: string): Life | null => LIVES[trophyKeyOf(relic)] ?? null;

// ---- which of them worked ------------------------------------------------------------------------------------------------

/** The cage's events that tell of a trophy by another name than its own; `plain:<key>` and `trophies:<key>` say whose they are. */
const SAYS: Readonly<Partial<Record<string, TrophyKey>>> = { tinHype: "biscuit", "dread:doll": "creepy_doll", "giveaway:bag": "gift_bag", spareKey: "spare_key", "giveaway:donation": "donation_box", "dread:glow": "glow_stick" };

/** The trophy an event tells of, or null. */
export function workedBy(e: BeastEvent): TrophyKey | null {
  if (e.e === "triggered") return e.by.src === "relic" ? trophyKeyOf(e.by.relic) : null;
  if (e.e !== "mech" || e.by !== CAGE) return null;
  const [family, key = ""] = e.ev.split(":");
  return SAYS[e.ev] ?? ((family === "plain" || family === "trophies") && key in TROPHIES ? (key as TrophyKey) : null);
}

/** What the page has been told of a step, with the trophy that works as this is told, or that his turn `ends`: a card kept is told by nothing else. */
export function worked(told: CageTold | null, cue: { readonly t: string; readonly event?: BeastEvent; readonly edge?: string; readonly block?: { readonly block: string } }): CageTold | null {
  const by = cue.event !== undefined ? workedBy(cue.event) : cue.edge === "start" && cue.block?.block === "endTurn" ? "ends" : null;
  return by === null ? told : { ...(told ?? { ran: [], burst: false }), works: { ...told?.works, [by]: (told?.works?.[by] ?? 0) + 1 } };
}

/** How often each trophy has worked since the step began; `keeps`: the one that has a card of his hand stay as his turn ends. */
export const worksOf = (told: CageTold | null | undefined, keeps: string | null): Readonly<Partial<Record<TrophyKey, number>>> | undefined => {
  const works = told?.works;
  return works?.ends === undefined || keeps === null ? works : { ...works, [trophyKeyOf(keeps)]: works.ends };
};

// ---- their clock ---------------------------------------------------------------------------------------------------------

/** What draws one at these two numbers. */
export type Paint = (rest: number, work: number) => void;

/** How often one that moves is drawn, in ms. */
const STEP = 1000 / 30;
const all = new Set<(ms: number) => void>();
let frame = 0, last = 0;
function tick(ms: number): void {
  frame = all.size > 0 ? requestAnimationFrame(tick) : 0;
  if (document.hidden || ms - last < STEP - 4) return;
  last = ms;
  for (const one of all) one(lived(ms));
}

/** How far through its rest one is, `ms` into the page: 0 while it is still. No two on a page begin together: `late` is its own. */
const restAt = (life: Life, ms: number, late: number): number => {
  const at = (ms + late) % (life.rest + life.every);
  return life.rest === 0 || at >= life.rest ? 0 : at / life.rest;
};

/** The works of this step that a bar has shown, by trophy: another page's bar in the same step does not show them again. */
const shown = new Map<string, number>();

/**
 * Draws a trophy by `paint` for as long as it is on the page, where it lives and the page moves: its rest now and then, and its work
 * as `works` goes up (`once`: this one alone shows it, whatever another has). Nothing is drawn while neither changes.
 */
export function useLife(relic: string, paint: { readonly current: Paint | null }, works: number, own?: true): boolean {
  const life = lifeOf(relic), moves = useMoves(), store = useStore();
  const on = life !== null && moves && !store.clock.frozen();
  const since = useRef<number | null>(null), mine = useRef(0);
  useLayoutEffect(() => {
    if (life === null || !on) return;
    const late = [...relic].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);
    let was = -1;
    const one = (ms: number): void => {
      const work = since.current === null ? 0 : (ms - since.current) / life.work;
      if (work >= 1) since.current = null;
      const w = work >= 1 || work < 0 ? 0 : work, r = w > 0 ? 0 : restAt(life, ms, late), now = w > 0 ? 1 + w : r;
      if (now === was) return;
      was = now;
      paint.current?.(r, w);
    };
    all.add(one);
    if (frame === 0) frame = requestAnimationFrame(tick);
    return () => void all.delete(one);
  }, [relic, on]);
  useEffect(() => {
    const seen = own === true ? mine.current : (shown.get(relic) ?? 0);
    if (own === true) mine.current = works;
    else shown.set(relic, works);
    // One at a time: what works again while it is at it goes on with it.
    if (works > seen && on) since.current ??= lived(performance.now());
  }, [works, on]);
  return on;
}
