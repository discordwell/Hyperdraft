// Ore that is dug goes to where it is kept (2026-12-23): it leaves her pick at the face and flies to its count on the run
// bar, which holds until it is there. The count stepped up in a corner as the pick struck, and nothing said what the dig
// gave. It costs the Work no time.

import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { Beat } from "../../../packages/shell/src/game.ts";
import { ATTR } from "../../../packages/shell/src/page.ts";
import { domLocate } from "../../../packages/shell/src/stage/fx/fx.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { oreInks } from "./bar.tsx";
import { useLively } from "./lively.ts";
import { isPhone } from "./phone/fight.tsx";
import { HERO } from "./shape.tsx";
import { type FightLayout, blockAt } from "./table.tsx";

/** ms at Normal: how long a piece flies, and how long after the one before it leaves; the most pieces that are drawn. */
const ORE = { flies: 420, each: 70, most: 4 } as const;
const SIZE = { desk: 26, phone: 18 } as const;

type Dug = { readonly n: number; readonly metal: number; readonly block: number; /** It goes from her tin into the rock (Put It Back, 2026-12-24). */ readonly back?: true };
type OreBeat = Extract<Beat, { readonly beat: "hold" }> & { readonly ore: Dug };
const dugIn = (b: Beat): readonly Dug[] => (b.beat === "hold" && "ore" in b ? [(b as OreBeat).ore] : []);

/** `ore.n` ore of `ore.metal` leaves the block, over a hold of `ms`, and each piece is heard as it is in her tin. */
export const oreBeats = (ms: number, ore: Dug): readonly Beat[] => [
  { beat: "hold", ms, ore } as OreBeat,
  ...Array.from({ length: Math.min(ORE.most, ore.n) }, (_, i): Beat => ({ beat: "sound", sound: "ore.lands", after: ORE.flies + i * ORE.each, gain: -6, rate: 1 + 0.045 * i })),
];

/** `ore.n` ore leaves her tin for the rock over a hold of `ms`, and each piece is heard as it is in. */
export const oreBack = (ms: number, ore: Dug): readonly Beat[] => [
  { beat: "hold", ms, ore: { ...ore, back: true } } as OreBeat,
  ...Array.from({ length: Math.min(ORE.most, ore.n) }, (_, i): Beat => ({ beat: "sound", sound: "ore.lands", after: ORE.flies + i * ORE.each, gain: -6, rate: 0.84 - 0.045 * i })),
];

type Flight = Dug & { readonly key: string; readonly from: { readonly x: number; readonly y: number }; readonly to: { readonly x: number; readonly y: number } };

const CSS_ORE = "@keyframes delve-ore{from{transform:translate(-50%,-50%) translate(var(--from-x),var(--from-y)) scale(.5)}22%{transform:translate(-50%,-50%) translate(calc(var(--from-x)*.94),calc(var(--from-y) - 34px)) scale(1.25)}to{transform:translate(-50%,-50%) scale(.8)}}";

/** On her belt's ore while the first of a fight is on its way: its "+1" is not there before it. */
const FIRST = "data-ore-first";
const CSS_FIRST = `[${FIRST}]>[data-dug]{display:none!important}`;
/** What her belt's ore does as a piece lands in it, ms at Normal. */
const TAKES = 220;
/** How many frames it looks for its count on her belt. */
const TRIES = 3;

/** The ore on its way to her belt, over the fight's page. */
export function OreFlies(props: { readonly l: FightLayout }) {
  const store = useStore(), lively = useLively(), k = speedFactor[useSnap().shell.settings.speed], at = useRef(props.l);
  useLayoutEffect(() => { at.current = props.l; });
  const [flights, setFlights] = useState<readonly Flight[]>([]);
  useEffect(() => {
    if (!lively) return;
    let n = 0, looks = 0;
    const holds = new Map<Element, number>(), timers = new Set<ReturnType<typeof setTimeout>>();
    const land = (count: Element): void => {
      const left = (holds.get(count) ?? 1) - 1;
      if (left > 0) return void holds.set(count, left);
      holds.delete(count);
      count.removeAttribute(ATTR.valueWaits);
      count.removeAttribute(FIRST);
      count.animate([{ transform: "none" }, { transform: "scale(1.15)", offset: 0.3 }, { transform: "none" }], { duration: TAKES * k, easing: "ease-out" });
    };
    /** A press skipped it, or the page goes: her belt says what it has. */
    const drop = (): void => {
      cancelAnimationFrame(looks);
      for (const t of timers) clearTimeout(t);
      for (const count of holds.keys()) for (const mark of [ATTR.valueWaits, FIRST]) count.removeAttribute(mark);
      timers.clear();
      holds.clear();
      setFlights((was) => (was.length === 0 ? was : []));
    };
    const leaves = (ore: Dug, tries: number): void => {
      const l = at.current, where = `[data-ore="${ore.metal}"]`, count = document.querySelector(where), belt = domLocate(where), her = l.figures.find((f) => f.id === HERO);
      // Her belt has a metal she holds none of only once the first of it is dug.
      if (count === null || belt === null) return void (tries > 0 && (looks = requestAnimationFrame(() => leaves(ore, tries - 1))));
      if (her === undefined) return;
      const face = ore.block < 0 ? l.beside : blockAt(l.course, ore.block), key = String(++n);
      const rock = { x: face.x + face.w / 2, y: her.feet.y - her.height * 0.45 }, tin = { x: belt.x + 9, y: belt.y + belt.h / 2 };
      const ends = (): ReturnType<typeof setTimeout> => {
        const gone = setTimeout(() => { timers.delete(gone); setFlights((was) => was.filter((f) => f.key !== key)); }, (ORE.flies + ORE.each * (Math.min(ORE.most, ore.n) - 1)) * k);
        return gone;
      };
      if (ore.back === true) {
        setFlights((was) => [...was, { ...ore, key, from: tin, to: rock }]);
        return void timers.add(ends());
      }
      holds.set(count, (holds.get(count) ?? 0) + 1);
      if (!count.hasAttribute(ATTR.valueWaits) && (tries < TRIES || count.querySelector("[data-dug]") === null)) count.setAttribute(FIRST, "");
      count.setAttribute(ATTR.valueWaits, "");
      setFlights((was) => [...was, { ...ore, key, from: rock, to: tin }]);
      const t = setTimeout(() => { timers.delete(t); land(count); }, ORE.flies * k);
      timers.add(t).add(ends());
    };
    const stop = store.replayer.subscribe((d) => {
      if (d.snap) return drop();
      for (const ore of d.beats.flatMap(dugIn)) leaves(ore, TRIES);
    });
    return () => {
      stop();
      drop();
    };
  }, [store, lively, k]);
  if (flights.length === 0) return lively ? <style>{CSS_FIRST}</style> : null;
  const size = isPhone(props.l) ? SIZE.phone : SIZE.desk;
  return (
    <div data-ore-flies="" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: "var(--z-flight)" }}>
      <style>{CSS_FIRST + CSS_ORE}</style>
      {flights.flatMap((f) =>
        Array.from({ length: Math.min(ORE.most, f.n) }, (_, i) => {
          const goes: CSSProperties = { ["--from-x" as never]: `${f.from.x - f.to.x + i * 9}px`, ["--from-y" as never]: `${f.from.y - f.to.y - (i % 2) * 14}px`, animation: `delve-ore ${Math.round(ORE.flies * k)}ms ${Math.round(i * ORE.each * k)}ms cubic-bezier(.4,0,.75,.75) both` };
          return (
            <span key={`${f.key}-${i}`} style={{ position: "absolute", left: f.to.x, top: f.to.y, display: "inline-flex", ...oreInks(f.metal), ...goes }}>
              <Glyph name="ore" size={size} />
            </span>
          );
        }),
      )}
    </div>
  );
}
