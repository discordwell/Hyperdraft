// The page after a hunt (the owner's polish, 2026-12-23): the one that was beaten lies where it went down, Maren before it
// (skin/stops/fallen.ts), and what is won comes out of it: the catch to the bar (homing.tsx), a keepsake, then the cards.
// Every one of them can be pressed from the first frame, and a press puts each in its place.

import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import { relicsOffered } from "../../../packages/core/src/index.ts";
import type { DesignBox, Size, ViewProps } from "../../../packages/shell/src/game.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { FIGHTS } from "../content/keys.ts";
import { TERM } from "../content/term-ids.ts";
import { goes } from "../skin/goes.ts";
import { bank, besides, crest } from "../skin/stops/frame.ts";
import { RunBar } from "./bar.tsx";
import { comesOut } from "./homing.tsx";
import { Lying } from "./lying.tsx";
import { Pass } from "./pass.tsx";
import { SaidLine } from "./said.tsx";
import type { Model, Shape } from "./shape.tsx";
import { ART, THING, pageObs } from "./shape.tsx";
import type { StopLayout } from "./stops.tsx";
import { Foot, MoveOn, Offered, STOP_WORDS, StopPage, Title, Treasure, at, facesFor, isWide, keepsakeOffers, keyWhere, othersOf, stopLayout } from "./stops.tsx";

type Point = { readonly x: number; readonly y: number };

/** Where the middle of the beaten one is, in a window `w` by `h` of this page: on its bank, a boss across the page, birds on top of the water; `aside`: beside the cards. */
export function beatenAt(hunt: string, { w, h }: Size, phone: boolean, aside: boolean): Point {
  const high = phone ? 700 : 1000;
  const on = hunt.startsWith("boss-") ? crest(high) - 0.18 : aside ? besides.bank - 0.07 : bank(high) - 0.05;
  return { x: Math.round(aside ? w - (besides.edge / high) * h : w / 2 + 0.05 * h), y: Math.round(h * (on - (goes(hunt) === "up" ? 0.22 : 0))) };
}

/** How long a thing is on its way out of the one that was beaten, ms at Normal; when the first leaves, as the page has turned to it; and each after the one before. */
const OUT = { ms: 520, first: 220, each: 90 } as const;

const DRESS = `
@keyframes pelagic-out {
  0% { opacity: 0; transform: translate(var(--out-x), var(--out-y)) scale(.08) rotate(var(--out-turn)); animation-timing-function: cubic-bezier(.15,.7,.4,1); }
  12% { opacity: 1; }
  44% { opacity: 1; transform: translate(calc(.58 * var(--out-x)), calc(var(--out-y) - var(--out-up))) scale(.46) rotate(calc(-.45 * var(--out-turn))); animation-timing-function: cubic-bezier(.5,.02,.75,.6); }
  84% { transform: translate(0, 10px) scale(1.035); animation-timing-function: ease-out; }
}
@keyframes pelagic-there { from { opacity: 0; } }
[data-out] { animation: pelagic-out var(--out-ms) var(--out-at) backwards; }
[data-late] { animation: pelagic-there 180ms var(--out-at) backwards; }
[data-there] :is([data-out], [data-late]) { animation: none; }
`;

/** How each of `n` things that stand in a row comes out of `from` to its place: what its own element wears. */
export type Out = (i: number) => { readonly "data-out": ""; readonly style: CSSProperties } | null;

/** The way out of `from` to a row of `n` things, `every` apart, their middles at `row`; null where nothing moves. */
function outOf(m: Model, from: Point, row: Point, n: number, every: number): { readonly out: Out; readonly leaves: readonly number[]; readonly late: { readonly "data-late": ""; readonly style: CSSProperties } | null } {
  const { motion, speed } = m.shell.settings;
  const factor = speedFactor[speed];
  if (levelOf(motion) === "off" || factor === 0) return { out: () => null, leaves: [], late: null };
  // The middle one first, and then to its sides.
  const place = (i: number): number => i - (n - 1) / 2;
  const turn = (i: number): number => [...Array(n).keys()].sort((a, b) => Math.abs(place(a)) - Math.abs(place(b)) || a - b).indexOf(i);
  const leaves = (i: number): number => (OUT.first + OUT.each * turn(i)) * factor;
  const vars = (o: Readonly<Record<string, string>>): CSSProperties => o as CSSProperties;
  return {
    out: (i) => ({
      "data-out": "",
      style: vars({ "--out-x": `${Math.round(from.x - row.x - place(i) * every)}px`, "--out-y": `${Math.round(from.y - row.y)}px`, "--out-up": `${Math.round(40 + 0.12 * Math.abs(from.y - row.y))}px`, "--out-turn": `${place(i) < 0 ? 26 : -26}deg`, "--out-ms": `${OUT.ms * factor}ms`, "--out-at": `${leaves(i)}ms` }),
    }),
    leaves: [...Array(n).keys()].map(leaves).sort((a, b) => a - b),
    late: { "data-late": "", style: vars({ "--out-at": `${OUT.first * factor}ms` }) },
  };
}

/** Everything is in its place once she presses, whatever still moves. */
function useThere(of: string): { readonly "data-there"?: ""; readonly onPointerDownCapture: () => void } {
  const [there, put] = useState<string | null>(null);
  return { ...(there === of ? { "data-there": "" } : {}), onPointerDownCapture: () => put(of) };
}

/** The catch, and the water stirred at `from` as each thing leaves it: as the page comes, and as its next part does. */
function useComesOut(m: Model, part: string, from: Point, leaves: readonly number[]): void {
  const store = useStore();
  useEffect(() => comesOut(m, store.clock, from, leaves), [part]);
}

/**
 * After a fight: one card of three to take, or none (PASS); after a hard fight or a boss, a keepsake to take or leave
 * first. All of it lies before the hunter that was beaten.
 */
export function Reward(props: ViewProps<Shape>) {
  const o = pageObs(props.model);
  if (o === null || o.screen.view !== "reward") return null;
  return o.screen.choice.choice === "prizeRelic" ? <Treasure {...props} /> : <Won {...props} />;
}

function Won(props: ViewProps<Shape>) {
  const { model: m, box, send } = props;
  const o = pageObs(m)!;
  const choice = o.screen.view === "reward" ? o.screen.choice : null;
  const cards = choice?.choice === "card" ? choice : null;
  const offers = choice === null || cards !== null ? [] : keepsakeOffers(m, relicsOffered(choice));
  const takes = (cards?.options ?? []).map((f) => keyWhere(m.legal, (a) => a.t === "takeCard" && a.card === f.card));
  // PASS on the cards, or LEAVE the keepsakes.
  const on = keyWhere(m.legal, (a) => a.t === (cards !== null ? "skipCard" : "leaveRelic"));
  const others = othersOf(m, new Set<string>([...takes, ...offers.map((r) => r.key), on].flatMap((k) => (k === null ? [] : [k]))));
  // Where the foot has no control, the line stands in the same place.
  const alone = on === null && others.length === 0;
  const phone = box.form === "phone";
  const hunt = o.won ?? `a${o.run.act}`;
  const l = stopLayout(box, o, true);
  const window = { w: l.body.w, h: box.size.h - l.body.y };
  // On a phone the cards of an ordinary hunt stand between the two of them, for there is no room under them.
  const aside = phone && cards !== null && FIGHTS.find((f) => f.key === hunt)?.tier === "normal";
  const from = beatenAt(hunt, window, phone, aside);
  const part = cards !== null ? "cards" : "keepsake";
  const there = useThere(part);
  const said = l.foot !== null && <SaidLine o={o} box={box} foot={l.foot} wide={isWide(box)} alone={alone} />;

  const lies = cards === null ? null : cardsUnder(box, l, window, cards.options.length, hunt.startsWith("boss-"));
  const row = lies === null ? { x: window.w / 2, y: window.h * 0.62 } : { x: window.w / 2, y: lies.top + lies.size.h / 2 };
  const n = cards?.options.length ?? offers.length;
  const way = outOf(m, from, row, n, lies === null ? window.w / (n + 1) : lies.size.w + l.gap);
  useComesOut(m, part, { x: l.body.x + from.x, y: l.body.y + from.y }, cards !== null && lies === null ? [] : way.leaves);

  const picture = ART.stop(`fallen-${hunt}${aside ? "-aside" : ""}`);
  if (cards === null) {
    return (
      <div {...there} style={{ display: "contents" }}>
        <style>{DRESS}</style>
        <Lying m={m} box={box} send={send} region="reward" art={picture} bank={choice?.choice !== "bossRelic"} title={<Title word={STOP_WORDS.keepsake} thing={THING.term(TERM.keepsake)} box={box} />} offers={offers} leave={on} others={others} out={way.out}>
          {said}
        </Lying>
      </div>
    );
  }
  const title = <Title word={cards.take ?? STOP_WORDS.reward} box={box} />;
  const foot = alone ? null : (
    <Foot box={box} others={others}>
      {on !== null && (cards.pass !== undefined ? <Pass k={on} pays={cards.pass} tap={l.tap} /> : <MoveOn k={on} word={STOP_WORDS.skip} moveOn="skip" tip={STOP_WORDS.skipTip} box={box} />)}
    </Foot>
  );
  const offered = (size: Size) => (
    <Offered zone="reward" size={size} gap={l.gap} {...(lies === null ? {} : { out: way.out })} cards={cards.options.map((f, i) => ({ face: f, uid: 1000 + i, key: takes[i] ?? null, tip: STOP_WORDS.takeCard(f.name) }))} />
  );
  // More of them than stand in one row before it: a page of cards that scrolls.
  if (lies === null) {
    return (
      <>
        <StopPage m={m} box={box} send={send} region="reward" foot={foot} head={title} behind={{ art: picture }}>
          {offered(facesFor(box, l, cards.options.length))}
        </StopPage>
        {said}
      </>
    );
  }
  return (
    <div {...there} style={{ display: "contents" }}>
      <style>{DRESS}</style>
      <div data-region="reward" style={{ position: "absolute", left: l.body.x, top: l.body.y, width: window.w, height: window.h, overflow: "hidden" }}>
        <div aria-hidden="true" data-region="lain" style={{ position: "absolute", inset: 0 }}>
          <Art artKey={picture} w={window.w} h={window.h} />
        </div>
        <div {...(way.late ?? {})} className="col" style={{ position: "absolute", left: 0, right: 0, top: phone ? 4 : 14, alignItems: phone ? "flex-start" : "center", padding: `0 ${PHONE.edge}px`, pointerEvents: "none", ...way.late?.style }}>
          <span className="plate" style={{ pointerEvents: "auto", padding: phone ? "0 14px" : "4px 22px" }}>{title}</span>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: lies.top }}>{offered(lies.size)}</div>
      </div>
      <RunBar m={m} box={box} send={send} />
      {said}
      {l.foot !== null && foot !== null && (
        <div data-region="foot" className="row" style={{ ...at(l.foot), alignItems: "center", justifyContent: phone ? "center" : "flex-end", gap: l.gap, padding: `0 ${l.pad}px`, flexWrap: "nowrap", pointerEvents: "none" }}>
          <span className="row" style={{ pointerEvents: "auto", gap: l.gap }}>{foot}</span>
        </div>
      )}
    </div>
  );
}

/** Where `n` cards stand in one row under the one that was beaten, and how large; null where they need more than one row. */
export function cardsUnder(box: DesignBox, l: StopLayout, window: Size, n: number, boss: boolean): { readonly top: number; readonly size: Size } | null {
  const phone = box.form === "phone";
  const high = phone ? 700 : 1000;
  const under = Math.round(window.h * (boss ? crest(high) - 0.1 : bank(high)) + (phone ? -14 : 40));
  const foot = window.h - (l.foot?.h ?? 0);
  const least = phone ? 0 : under - l.pad - l.head - l.gap;
  const size = facesFor(box, l, n, { under: Math.max(0, least) });
  const h = Math.min(size.h, foot - (phone ? 8 : under));
  const face = { w: Math.round((h * size.w) / size.h), h: Math.round(h) };
  if (n * (face.w + l.gap) - l.gap > window.w - 2 * l.pad || foot - face.h < 0) return null;
  return { top: Math.min(under + Math.round(Math.max(0, foot - under - face.h) * 0.4), foot - face.h - (phone ? 4 : 0)), size: face };
}
