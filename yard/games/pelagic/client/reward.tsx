// The page after a hunt (the frame of 2026-12-23, "who comes along"): no page of its own but the water of the hunt that is
// won, with the one that was beaten lying in it (stilled.tsx). What it leaves of keepsakes lies in the sand before it. Then
// those who would come along swim out of the weed to her, each over its own card, which stands in the sand as her hand does;
// they keep still while she reads, their cards at one height. She holds an arm out to the one pointed at. The one taken
// goes to her deck, and the others turn round and swim home (turns-won.ts).
//
// Everything can be pressed where it will stand from the first frame, and a press puts all of it in its place.

import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import { useEffect, useMemo, useState } from "react";
import { relicsOffered } from "../../../packages/core/src/index.ts";
import type { DesignBox, Point, Rect, Size, ViewProps } from "../../../packages/shell/src/game.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { game } from "../content/index.ts";
import { cardOf } from "../mechanics/fall/data.ts";
import { figureOf } from "../skin/roster.ts";
import { RunBar } from "./bar.tsx";
import { lainAfter, lying } from "./board/left.ts";
import type { Measure } from "./board/measure.ts";
import { letter, lifeBox, measureOf } from "./board/measure.ts";
import { LINE_W, PHONE_LINE_W } from "./frame.ts";
import { Ground, Heaps } from "./ground.tsx";
import { comesOut } from "./homing.tsx";
import { HOVER } from "./hover.ts";
import type { Out } from "./lying.tsx";
import { Things, besideLine } from "./lying.tsx";
import { Pass } from "./pass.tsx";
import { SaidLine } from "./said.tsx";
import type { PlateSize } from "./plate.tsx";
import type { Model, PgObs, Shape } from "./shape.tsx";
import { ART, depthOf, pageObs, placeOf } from "./shape.tsx";
import { footTaken } from "./stays.tsx";
import { Aim, Stilled } from "./stilled.tsx";
import type { StopLayout } from "./stops.tsx";
import { Foot, MoveOn, Offered, STOP_WORDS, StopPage, at, facesFor, isWide, keepsakeOffers, keyWhere, othersOf, stopLayout } from "./stops.tsx";
import { layoutOf } from "./table.tsx";

/** ms at Normal: how long a keepsake is on its way out of the one that was beaten, and one who comes along on its way to her; when the first sets out; and each after the one before. */
const OUT = { ms: 520, comes: 560, first: 40, each: 80 } as const;

const DRESS = `
@keyframes pelagic-out {
  0% { opacity: 0; transform: translate(var(--out-x), var(--out-y)) scale(.08) rotate(var(--out-turn)); animation-timing-function: cubic-bezier(.15,.7,.4,1); }
  12% { opacity: 1; }
  44% { opacity: 1; transform: translate(calc(.58 * var(--out-x)), calc(var(--out-y) - var(--out-up))) scale(.46) rotate(calc(-.45 * var(--out-turn))); animation-timing-function: cubic-bezier(.5,.02,.75,.6); }
  84% { transform: translate(0, 10px) scale(1.035); animation-timing-function: ease-out; }
}
[data-out] { animation: pelagic-out var(--out-ms) var(--out-at) backwards; }
@keyframes pelagic-rises { from { opacity: var(--rises-from); transform: translateY(var(--rises)); } }
[data-rises] .card { animation: pelagic-rises calc(.7 * var(--out-ms)) var(--out-at) cubic-bezier(.2,.8,.3,1.08) backwards; }
@keyframes pelagic-comes {
  0% { opacity: 0; transform: translate(var(--out-x), var(--out-y)) scale(.42) rotate(-9deg); }
  16% { opacity: 1; }
  38% { transform: translate(calc(.55 * var(--out-x)), calc(.42 * var(--out-y))) scale(.7) rotate(7deg); }
  68% { transform: translate(calc(.14 * var(--out-x)), calc(.04 * var(--out-y))) scale(.96) rotate(-4deg); }
  88% { transform: translate(-5px, 0) rotate(1deg); }
}
[data-animal] { pointer-events: none; transition: translate 140ms ease-out, scale 140ms ease-out; }
[data-animal] > * { animation: pelagic-comes var(--out-ms) var(--out-at) cubic-bezier(.3,.55,.4,1) backwards; }
[data-rises] > button:is(${HOVER}, :focus-visible):not(:disabled) { outline: none; box-shadow: none; }
[data-rises] > button:is(${HOVER}, :focus-visible):not(:disabled) > .card { outline: 3px solid var(--focus); }
[data-rises] > button:is(${HOVER}, :focus-visible):not(:disabled) > [data-animal] { translate: -8px -5px; scale: 1.14; }
@keyframes pelagic-stands { from { opacity: 0; } }
[data-won-page] [data-region="foot"] { animation: pelagic-stands calc(.24s * var(--pace)) backwards; }
[data-homing] [data-animal] > *, [data-there] :is([data-out], [data-rises] .card, [data-animal] > *), [data-still] :is([data-out], [data-rises] .card, [data-animal] > *) { animation: none; }
`;

const vars = (o: Readonly<Record<string, string>>): CSSProperties => o as CSSProperties;

/** When each of `n` in a row sets out, in ms: the middle one first, and then to its sides. On a page she went back to they are there. */
function setsOut(m: Model, n: number): { readonly factor: number; readonly at: (i: number) => number } {
  const { motion, speed } = m.shell.settings, factor = m.shell.back === true || levelOf(motion) === "off" ? 0 : speedFactor[speed];
  const place = (i: number): number => Math.abs(i - (n - 1) / 2), order = [...Array(n).keys()].sort((a, b) => place(a) - place(b) || a - b);
  return { factor, at: (i) => (OUT.first + OUT.each * order.indexOf(i)) * factor };
}

/** The way out of `from` to a row of things with their middles at `row`, `every` apart. */
function outOf(from: Point, row: Point, n: number, every: number, when: ReturnType<typeof setsOut>): Out {
  if (when.factor === 0) return () => null;
  return (i) => {
    const place = i - (n - 1) / 2;
    return {
      "data-out": "",
      style: vars({ "--out-x": `${Math.round(from.x - row.x - place * every)}px`, "--out-y": `${Math.round(from.y - row.y)}px`, "--out-up": `${Math.round(40 + 0.12 * Math.abs(from.y - row.y))}px`, "--out-turn": `${place < 0 ? 26 : -26}deg`, "--out-ms": `${OUT.ms * when.factor}ms`, "--out-at": `${when.at(i)}ms` }),
    };
  };
}

/** Everything is in its place once she presses, whatever still moves; what was under the press keeps it, though it is no longer there. */
function useThere(of: string): { readonly "data-there"?: ""; readonly onPointerDownCapture: (e: ReactPointerEvent) => void } {
  const [there, put] = useState<string | null>(null);
  return { ...(there === of ? { "data-there": "" } : {}), onPointerDownCapture: (e) => ((e.target as Element).closest("[data-out]")?.querySelector("[data-action-key]")?.setPointerCapture(e.pointerId), put(of)) };
}

/** How large one who would come along is over its card, and how far over it. */
const ANIMAL = { desk: { w: 184, h: 112, over: 4 }, phone: { w: 98, h: 60, over: 2 } } as const;

/** One who would come along, at the top of its button, over its card, and turned to her: a follower as itself; a trick or a source, which is nobody, drifts in as its picture in a bubble. */
function Animal(props: { readonly card: string; readonly phone: boolean; readonly come: CSSProperties }) {
  const { w, h } = ANIMAL[props.phone ? "phone" : "desk"];
  const swims = cardOf(game, props.card)?.kind === "follower";
  return (
    <span data-animal="" aria-hidden="true" style={{ position: "absolute", left: "50%", top: 0, width: w, height: h, marginLeft: -w / 2, ...props.come }}>
      <span style={{ display: "block", width: "100%", height: "100%" }}>
        {swims ? (
          <span style={{ display: "block", width: "100%", height: "100%", transform: "scaleX(-1)" }}>
            <Art artKey={ART.crew(props.card)} w={w} h={h} fit="contain" />
          </span>
        ) : (
          <span style={{ display: "block", width: h, height: h, marginInline: "auto", borderRadius: "50%", overflow: "hidden", boxShadow: "0 0 0 2px var(--ink), 0 0 0 4px var(--line)" }}>
            <Art artKey={ART.card(props.card)} w={h} h={h} fit="cover" />
          </span>
        )}
      </span>
    </span>
  );
}

/** The hunt's water, by its backdrop's key (table.tsx `backdropOf`): a boss has his own. */
const waterAfter = (o: PgObs, hunt: string): string => (hunt.startsWith("boss-") ? ART.backdrop(depthOf(o), figureOf("foe", `hunter_${hunt.replaceAll("-", "_")}`)) : placeOf(o));

export function Won(props: ViewProps<Shape>) {
  const { model: m, box, send } = props;
  const store = useStore();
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
  const l = stopLayout(box, true);
  const n = cards?.options.length ?? offers.length;
  const part = cards !== null ? "cards" : "keepsake";
  const there = useThere(part);
  const aim = useMemo(() => new Aim(), []);

  const hunt = o.won ?? `a${o.run.act}`;
  const { stage, bandTop } = layoutOf(box);
  const u = measureOf(stage, phone);
  const backdrop = waterAfter(o, hunt);
  const row = cards === null ? null : rowAt(box, l, bandTop, n, u, footTaken(m, box));
  const things = cards === null ? thingsAt(box, l, bandTop, n) : null;
  const { w: animalW, h: animalH } = ANIMAL[phone ? "phone" : "desk"];
  const when = setsOut(m, n);
  // Out of the one that was beaten: a keepsake, and the catch. Where it went away alive they lie in the sand under it.
  const beaten = lainAfter(o, u), lain = beaten !== null ? lying(beaten, Infinity).figure : { x: u.hunter.x, y: u.food.y, h: 0 };
  const from = { x: stage.x + lain.x * u.k, y: stage.y + lain.y * u.k };
  // Where one that ploughed on along the bed lies behind their cards, all of them hang over it.
  const up = row === null || beaten === null || from.x - 0.4 * lain.h * u.k > row.x + n * (row.size.w + row.gap) ? 0 : Math.round(Math.max(0, Math.min(0.55 * animalH, row.y - from.y + 0.3 * lain.h * u.k)));
  /** How far over a card the top of its animal is. */
  const over = animalH + ANIMAL[phone ? "phone" : "desk"].over + up;
  const middle = (i: number): Point => (row !== null ? { x: row.x + (i + 0.5) * row.size.w + i * row.gap, y: row.y } : things !== null ? { x: (besideLine(box) + box.size.w) / 2 + (i - (n - 1) / 2) * (things.w + things.gap), y: things.line - things.pic / 2 } : from);
  const stirs = cards !== null && row === null ? [] : [...Array(n).keys()].map((i) => ({ at: when.at(i) + (row === null ? 0 : 0.6 * OUT.comes * when.factor), ...(row === null ? from : { x: middle(i).x, y: row.y - over + 0.5 * animalH }) })).sort((a, b) => a.at - b.at);
  useEffect(() => comesOut(m, store.clock, from, stirs), [part]);

  const foot = alone ? null : (
    <Foot box={box} others={others}>
      {on === null ? null : cards?.pass !== undefined ? <Pass k={on} pays={cards.pass} tap={l.tap} /> : cards !== null ? <MoveOn k={on} word={STOP_WORDS.skip} moveOn="skip" tip={STOP_WORDS.skipTip} box={box} /> : <MoveOn k={on} word={STOP_WORDS.leave} moveOn="leave" tip={STOP_WORDS.leaveKeepsakes} box={box} />}
    </Foot>
  );
  const offered = (size: Size, gap: number) => (
    <Offered
      zone="reward"
      size={size}
      gap={gap}
      cards={(cards?.options ?? []).map((f, i) => ({ face: f, uid: 1000 + i, key: takes[i] ?? null, ...(row === null ? {} : { over: { who: <Animal card={f.card} phone={phone} come={comeTo({ x: middle(i).x, y: row.y - over + animalH / 2 }, stage, i, when)} />, high: over, rises: risesTo(size, phone, when.at(i), when.factor) } }) }))}
    />
  );
  // More of them than stand in one row: a page of cards that scrolls.
  if (cards !== null && row === null) {
    return (
      <StopPage m={m} box={box} send={send} region="reward" foot={foot} head={null}>
        {offered(facesFor(box, l, n), l.gap)}
      </StopPage>
    );
  }
  // She makes room for those who come to her: her plate ends before the first of them.
  const her = row !== null ? { x: Math.min(u.maren.x, herAt(row, u, phone, stage)), y: u.maren.y } : phone && things !== null ? besideThings(things, n, box, u, stage) : u.maren;
  const point = (i: number | null): void => {
    const p = i === null || i >= n ? null : row !== null ? { x: middle(i).x - 0.36 * animalW, y: row.y - over + 0.5 * animalH } : { x: middle(i).x - 0.4 * things!.pic, y: middle(i).y };
    aim.to(p === null ? null : { x: (p.x - stage.x) / u.k, y: (p.y - stage.y) / u.k });
  };
  const points = (i: number) => ({ onPointerEnter: () => point(i), onPointerLeave: () => point(null), onFocus: () => point(i), onBlur: () => point(null) });
  return (
    <div data-won-page="" {...there} {...(when.factor === 0 ? { "data-still": "" } : {})} style={vars({ display: "contents", "--pace": `${when.factor}` })}>
      <style>{DRESS}</style>
      <Stilled m={m} stage={stage} u={u} high={box.size.h} backdrop={backdrop} hunt={hunt} known={beaten !== null} her={her} aim={aim}>
        <Ground backdrop={backdrop} top={bandTop - stage.y} w={box.size.w} h={box.size.h - bandTop} phone={phone} />
      </Stilled>
      <div data-region="reward" role="group" aria-label={cards !== null ? STOP_WORDS.reward : STOP_WORDS.keepsake} style={{ position: "absolute", left: 0, top: l.body.y, width: box.size.w, height: box.size.h - l.body.y, overflow: "hidden" }}>
        {row !== null ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: row.y - over - l.body.y, paddingLeft: row.x, display: "flex" }} onPointerOver={(e) => point(indexOf(e.target))} onPointerLeave={() => point(null)} onFocus={(e) => point(indexOf(e.target))} onBlur={() => point(null)}>
            <span style={{ flex: "none", width: n * (row.size.w + row.gap) + 1 }}>{offered(row.size, row.gap)}</span>
          </div>
        ) : (
          <Things offers={offers} lies={{ ...things!, line: things!.line - l.body.y }} box={box} out={outOf(from, middle((n - 1) / 2), n, things!.w + things!.gap, when)} each={points} />
        )}
      </div>
      {row !== null && <Heaps backdrop={backdrop} cards={[...Array(n).keys()].map((i) => ({ uid: 1000 + i, rect: { x: row.x + i * (row.size.w + row.gap), y: row.y, ...row.size } }))} />}
      <RunBar m={m} box={box} send={send} her={{ x: stage.x + (her.x + u.marenBar.x - u.maren.x) * u.k, y: stage.y + u.marenBar.y * u.k, size: plateOf(u) }} />
      {l.foot !== null && <SaidLine o={o} box={box} foot={l.foot} wide={isWide(box)} alone={alone} />}
      {l.foot !== null && foot !== null && (
        <div data-region="foot" className="row" style={{ ...at(l.foot), alignItems: "center", justifyContent: phone ? "center" : "flex-end", gap: l.gap, padding: `0 ${l.pad}px`, flexWrap: "nowrap", pointerEvents: "none" }}>
          <span className="row" style={{ pointerEvents: "auto", gap: l.gap }}>{foot}</span>
        </div>
      )}
    </div>
  );
}

/** Which of the row an element of it is in. */
const indexOf = (el: EventTarget): number | null => {
  const mine = (el as Element).closest?.("[data-offered]") ?? null;
  return mine?.parentElement == null ? null : [...mine.parentElement.querySelectorAll(":scope > [data-offered]")].indexOf(mine);
};

/** Out of the weed at the far side of the water to its place over its card. */
const comeTo = (to: Point, stage: Rect, i: number, { at, factor }: ReturnType<typeof setsOut>): CSSProperties =>
  vars({ "--out-x": `${Math.round(stage.x + 0.93 * stage.w - to.x)}px`, "--out-y": `${Math.round(stage.y + (0.2 + 0.13 * (i % 3)) * stage.h - to.y)}px`, "--out-ms": `${OUT.comes * factor}ms`, "--out-at": `${at(i)}ms` });
/** Up out of the sand, as the one it is of comes. */
const risesTo = (size: Size, phone: boolean, at: number, factor: number): CSSProperties =>
  vars({ "--rises": `${phone ? 60 : size.h + 20}px`, "--rises-from": phone ? "0" : "1", "--out-ms": `${OUT.comes * factor}ms`, "--out-at": `${at}ms` });

type Row = Point & { readonly size: Size; readonly gap: number };
/** How far the foot of a card stands over the page's, on a desk; on a phone how deep it stands in the sand. */
const STANDS = { desk: 8, phone: 4 } as const;
/** Her plate as the hunt's water has it (board/water.tsx `Life`). */
const plateOf = (u: Measure): PlateSize => {
  const { w, h } = lifeBox(u, { moves: false, doubt: false, marks: 0 });
  return { w, h, n: letter(u, 27, 15) };
};
/** The least room PASS has at the foot's right. */
const PASS_W = 190;
/**
 * Where `n` cards stand in one row in the sand, all at one height, and how large: as large as they always were (2026-12-23).
 * Beside PASS, or over it where the page is too narrow for that, and over what else the page's foot holds (`taken`); null where they need more than one row.
 */
export function rowAt(box: DesignBox, l: StopLayout, bandTop: number, n: number, u: Measure, taken: number): Row | null {
  const { w, h } = box.size, phone = box.form === "phone";
  const size = facesFor(box, l, n, { under: phone ? 0 : 0.18 * h }), gap = l.gap;
  const wide = n * (size.w + gap) - gap;
  const from = besideLine(box);
  if (wide > w - from - 2 * (l.pad + l.side)) return null;
  const middle = from + (w - from - wide) / 2;
  if (phone) return { x: middle, y: bandTop + STANDS.phone - size.h, size, gap };
  // Whoever comes first stands clear of her plate.
  const least = LINE_W + 8 + plateOf(u).w + 8 - Math.max(0, (size.w - ANIMAL.desk.w) / 2);
  const most = w - l.pad - PASS_W - wide, beside = most >= least;
  const foot = Math.min(beside ? h - STANDS.desk : l.foot?.y ?? h, taken > 0 ? h - taken : h);
  return { x: Math.min(Math.max(middle, least), beside ? most : w - l.pad - wide), y: foot - size.h, size, gap };
}

/** How far right she stands at the most, in the water's units: her plate, or on a phone she herself, ends before the first who comes. */
function herAt(row: Row, u: Measure, phone: boolean, stage: Rect): number {
  if (phone) return ((PHONE_LINE_W + row.x) / 2 - stage.x) / u.k;
  const life = plateOf(u).w, first = row.x + (row.size.w - ANIMAL.desk.w) / 2 - 8;
  return (Math.max(LINE_W + 8 + life / 2, first - life / 2) - stage.x) / u.k - (u.marenBar.x - u.maren.x);
}

/** On a phone the shells of the keepsakes reach into her place: she keeps left of them, or, where they fill the page, over the first. */
function besideThings(d: ReturnType<typeof thingsAt>, n: number, box: DesignBox, u: Measure, stage: Rect): Point {
  const from = besideLine(box), free = (box.size.w - from - n * (d.w + d.gap) + d.gap) / 2, room = 0.5 * HER_W;
  return { x: (from + (free >= HER_W ? free / 2 : room) - stage.x) / u.k, y: free >= HER_W ? u.maren.y : Math.min(u.maren.y, (d.line - 0.46 * HER_W - stage.y) / u.k) };
}
/** How wide she is on a phone, in the page's px. */
const HER_W = 112;

/** Where `n` keepsakes lie: on a desk in the sand before the one that left them; on a phone, whose sand is low, over it. */
function thingsAt(box: DesignBox, l: StopLayout, bandTop: number, n: number): { readonly w: number; readonly gap: number; readonly pic: number; readonly line: number } {
  const phone = box.form === "phone", most = phone ? 312 : isWide(box) ? 390 : 320;
  const w = Math.min(most, Math.floor((box.size.w - besideLine(box) - 2 * l.pad - (n - 1) * l.gap) / Math.max(1, n)));
  const pic = phone ? 62 : Math.round(Math.min(0.48 * (box.size.h - bandTop), 0.5 * w));
  return { w, gap: l.gap, pic, line: phone ? bandTop - 138 : Math.min(bandTop + 12 + pic, box.size.h - PLATE_H - 12) };
}
/** How high the shell of a keepsake is, on a desk, that says what it does in four lines. */
const PLATE_H = 166;
