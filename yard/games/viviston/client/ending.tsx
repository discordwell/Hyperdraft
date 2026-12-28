// The last page, won or lost. Her road lies along the edge of Corrigan, from her as she set out to where she came: the city,
// or the ship she was lost to, with the city far off beyond it. What she brought is set down one after another and heard,
// and then the quarters of the city come on; over it all lies she, as she became (asked for so, 2026-12-23).

import type { CSSProperties, ReactNode } from "react";
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { ReadRun } from "./comic/open.tsx";
import { KeepRun } from "../../../packages/shell/src/kept/Keep.tsx";
import type { Observation } from "../rules/observe.ts";
import { WHOLE } from "../rules/siege.ts";
import type { Difficulty } from "../rules/types.ts";
import { painted } from "./art.ts";
import { PartStamp } from "./card.tsx";
import { CITY } from "../look/city/draw.ts";
import { City } from "./city.tsx";
import { groupName, groupSaid, nameOf } from "./engine.ts";
import { lineOf, piles } from "./face.ts";
import { keepLook } from "./last.ts";
import type { Stand } from "./her-layer.tsx";
import { placeOf } from "./her-layer.tsx";
import { Face, Mark, StopBadge } from "./marks.tsx";
import { pace } from "./move/pace.ts";
import type { Props } from "./parts.tsx";
import { Page, Tile, isPhone } from "./parts.tsx";
import { boxPaint, boxPart, paintNumber } from "./racks.ts";
import { arc, passed } from "./road.ts";
import { bledOf } from "./say.ts";
import { met } from "./sound/heard.ts";
import { sound } from "./sound/mouth.ts";
import { stopLine, stopName } from "./stop.ts";
import { CHART, END } from "./words.ts";

/** ms: until she lies still; from one container to the next, and all of them at the most; how long one is on its way; the same for the quarters, and from one that is heard to the next; the road; what she had grown. */
const TOLD = { first: 800, box: 270, boxes: 2700, falls: 460, light: 85, lights: 2000, word: 480, road: 1500, rest: 500 } as const;
type Tale = { readonly boxes: number; readonly lights: number; readonly road: boolean; readonly rest: boolean };
/** How far the tale has come. A press anywhere tells the rest at once, and nothing on the page waits for it. */
function useTale(boxes: number, lights: number): Tale {
  const [steps] = useState(() => {
    const k = pace(), out: { readonly at: number; readonly tale: Tale }[] = [];
    let at = TOLD.first;
    const add = (after: number, more: Partial<Tale>): void => { out.push({ at: at * k, tale: { boxes: 0, lights: 0, road: false, rest: false, ...out.at(-1)?.tale, ...more } }); at += after; };
    for (let i = 1; i <= boxes; i++) add(Math.min(TOLD.box, TOLD.boxes / boxes), { boxes: i });
    if (boxes > 0) at += TOLD.falls;
    for (let i = 1; i <= lights; i++) add(Math.min(TOLD.light, TOLD.lights / lights), { lights: i });
    add(TOLD.road, { road: true });
    add(TOLD.rest, { rest: true });
    return k === 0 ? [{ at: 0, tale: out.at(-1)!.tale }] : out;
  });
  const [n, setN] = useState(pace() === 0 ? 1 : 0), began = useRef(0), word = useRef(-Infinity);
  useEffect(() => { began.current = performance.now(); }, []);
  useEffect(() => {
    const next = steps[n];
    if (next === undefined) return;
    const wait = setTimeout(() => {
      // It is told by the clock: where pictures are slow, what is late comes at once, and the tale is no longer for it.
      const now = performance.now() - began.current, to = Math.max(n + 1, steps.filter(({ at }) => at <= now).length);
      // Now and then a quarter that comes on is heard over the radio: with every one of them it would be a rattle.
      if (steps[to - 1]!.tale.lights > (steps[n - 1]?.tale.lights ?? 0) && now - word.current > TOLD.word * pace()) { word.current = now; sound.word({ gain: -7 }); }
      setN(to);
    }, next.at - (performance.now() - began.current)), all = (): void => setN(steps.length);
    addEventListener("pointerdown", all);
    addEventListener("keydown", all);
    return () => { clearTimeout(wait); removeEventListener("pointerdown", all); removeEventListener("keydown", all); };
  }, [n, steps]);
  return steps[n - 1]?.tale ?? { boxes: 0, lights: 0, road: false, rest: false };
}

/** Which way up her containers stand: from the ground, row on row. */
const spot = (i: number, across: number, w: number): CSSProperties => ({ left: (i % across) * w * 1.02, bottom: Math.floor(i / across) * w * 0.735, width: w, height: w * 0.75 });
/** A container comes out of her and is set down on those that stand there. */
function Landed({ i, racks, style, comes }: { readonly i: number; readonly racks: number; readonly style: CSSProperties; readonly comes: boolean }) {
  const el = useRef<HTMLImageElement>(null);
  useLayoutEffect(() => {
    const k = pace(), it = el.current;
    if (it === null || !comes || k === 0) return;
    const at = it.getBoundingClientRect(), from = placeOf(boxPart(i));
    const [x, y] = from === null ? [0, -at.height] : [from.x - at.left - at.width / 2, from.y - at.top - at.height / 2], small = from === null ? 1 : Math.min(1, (from.r * 2) / at.width);
    it.animate([
      { transform: `translate(${x}px, ${y}px) scale(${small})`, opacity: 0.2, easing: "cubic-bezier(.3, 0, .3, 1)" },
      { transform: `translate(0, ${-at.height * 0.5}px) scale(1)`, opacity: 1, offset: 0.72, easing: "cubic-bezier(.5, 0, .9, .6)" },
      { transform: "none", offset: 0.93 }, { transform: `translate(0, ${-at.height * 0.03}px)`, offset: 0.965 }, { transform: "none" },
    ], { duration: TOLD.falls * k, fill: "backwards" });
    sound.rack({ after: TOLD.falls * k * 0.93, gain: -5 - (i % 3), rate: 1 + 0.05 * (i % 3) });
  }, []);
  return <img ref={el} src={painted(`box/${paintNumber(boxPaint(i, racks))}`) ?? undefined} alt="" style={{ position: "absolute", ...style }} />;
}

const Still = ({ id, size }: { readonly id: string; readonly size: number }) => <span {...useTip({ title: nameOf(id), line: lineOf(id) })}><Face id={id} size={size} /></span>;

type Made = Observation["road"][number];
function Passed({ stop, x, y, size, wait, difficulty, end }: { readonly stop: Made; readonly x: number; readonly y: number; readonly size: number; readonly wait: number; readonly difficulty: Difficulty; /** She was lost here. */ readonly end: boolean }) {
  const { kind, group, act } = stop;
  const tip = useTip({ title: stopName(kind, act), line: group === null ? stopLine(kind, act) : groupName(group, difficulty) });
  return <span {...tip} className="hf-made" data-kind={kind} data-end={end} style={{ left: x - size / 2, top: y - size / 2, "--wait": wait } as CSSProperties}><StopBadge kind={kind} size={size} whose={(kind === "boss" || kind === "hard") && group !== null ? met(group, difficulty) : undefined} /></span>;
}
/** The way she came: every stop of it, and what was left of the way. */
const Road = memo(function Road({ obs, box, won, told }: { readonly obs: Observation; readonly box: DesignBox; readonly won: boolean; readonly told: boolean }): ReactNode {
  const { w, h } = box.size, phone = isPhone(box), limb = arc(w, h);
  const [x0, x1] = [w * (phone ? 0.2 : 0.175), w * (won ? 0.955 : 0.9)], size = phone ? 15 : 29;
  const stops = passed(obs.road, obs.acts, won).map(({ at, stop }) => ({ stop, x: x0 + (x1 - x0) * at }));
  const line = (a: number, b: number): string => `M${a} ${limb.y(a)}A${limb.r} ${limb.r} 0 0 1 ${b} ${limb.y(b)}`, end = won ? x1 : (stops.at(-1)?.x ?? x0 + (x1 - x0) * ((obs.act - 0.5) / obs.acts));
  return (
    <div className="hf-road" data-told={told}>
      <svg width={w} height={h} aria-hidden="true">
        {!won && <path d={line(end, x1)} className="hf-left" />}
        <path d={line(x0, end)} pathLength={1} className="hf-gone" />
      </svg>
      {stops.map(({ stop, x }, i) => <Passed key={i} stop={stop} x={x} y={limb.y(x)} size={size * (stop.kind === "boss" ? 1.36 : 1)} wait={(x - x0) / Math.max(1, end - x0)} difficulty={obs.difficulty} end={!won && i === stops.length - 1} />)}
      <p style={{ left: end, top: limb.y(end) + size * 0.95 }} data-won={won}><b>{obs.day}</b> {END.days(obs.day, won ? null : (CHART.act[obs.act - 1] ?? "").replace(/^The /, "the "))}</p>
    </div>
  );
});

/** Where she lies: before the city, or alone. */
const lies = ({ size: { w, h } }: DesignBox, won: boolean): Stand => (won ? { x: w * 0.66, y: h * 0.43, w: w * 0.44 } : { x: w * 0.63, y: h * 0.375, w: w * 0.55 });

export function EndPage(props: Props) {
  const { box, model, send } = props;
  const { obs } = model;
  const page = obs !== null && "at" in obs.page && obs.page.at === "end" ? obs.page : null, won = page?.won === true;
  const lands = won ? page.arrived : 0;
  const tale = useTale(lands, won ? (obs?.lights ?? 0) : 0);
  useEffect(() => keepLook(box, lies(box, won)), [box, won]);
  const parts = useMemo(() => (obs === null ? [] : piles(obs.deck)), [obs?.deck]);
  if (obs === null || page === null) return null;
  const phone = isPhone(box);
  const { w, h } = box.size, before = painted("ship/start"), limb = arc(w, h);
  const how = (won ? [] : [obs.tally.lostTo === null ? "" : END.lostLine(groupSaid(obs.tally.lostTo, obs.difficulty), model.local.played?.step.near ?? null), bledOf(model.local.played?.step.events ?? [])]).filter((line) => line !== "");
  const count = won ? tale.boxes : obs.containers, all = won ? page.arrived : obs.containers;
  const small = phone ? (parts.length > 14 ? 24 : 30) : Math.min(58, w * 0.0336);
  const across = all > 12 ? 6 : 5, wide = phone ? 36 : Math.min(100, w * 0.055), rows = Math.ceil(all / across), base = h * (phone ? 0.19 : 0.28) + rows * wide * 0.735;
  // The city hangs over the edge of the planet; where she was lost, it is as far off as it was.
  const city = won ? { w: w * 0.64, x: w * 0.37, y: limb.y(w * 0.6) - w * 0.64 * CITY + h * 0.015 } : { w: w * 0.11, x: w * 0.878, y: limb.y(w * 0.94) - w * 0.11 * CITY - h * 0.012 };
  const lit = won ? tale.lights : obs.lights, sum = (n: number, words: string): ReactNode => <li><b>{n}</b><span>{words.replace(/^\d+ /, "")}</span></li>;
  return (
    <Page {...props} at="end" dead={!won} place={won ? (obs.lights > 0 ? "arrived" : "dark") : "end"} last stand={lies(box, won)} hidden={Array.from({ length: tale.boxes }, (_, i) => boxPart(i))} foot={<><ReadRun obs={obs} className="hf-plain" /><KeepRun labels={END.keep} className="hf-plain" /><button type="button" className="hf-plain" data-control="to-title" onClick={() => send({ kind: "title" })}>{END.title}</button><button type="button" className="hf-go" data-control="again" data-move-on="again" onClick={() => send({ kind: "newRun", difficulty: obs.difficulty, variant: null, again: true })}>{END.again(obs.difficulty === "hard")}<Mark name="go" size={18} /></button></>}>
      <City box={box} {...city} near={won ? "near" : "far"} lit={lit} of={obs.lightsMax} drawn={obs.city} />
      <div className="hf-end" data-won={won}>
        <h1>{won ? END.won : obs.lights <= -WHOLE ? END.fallen : END.lost}{how.map((line) => <small key={line}>{line}</small>)}</h1>
        <ul className="hf-sums">
          {sum(count, (won ? END.arrived : END.carried)(all))}
          {sum(lit, (won ? END.held : END.lights)(lit))}
        </ul>
        {won && <div className="hf-landed" style={{ top: base }}>{Array.from({ length: tale.boxes }, (_, i) => <Landed key={i} i={i} racks={obs.racks.all} comes={tale.lights === 0} style={spot(i, across, wide)} />)}</div>}
        <figure className="hf-before" style={{ top: limb.y(0) - h * (phone ? 0.09 : 0.065) }}>{before !== null && <img src={before} alt="" />}<figcaption>{END.before}</figcaption></figure>
        <Road obs={obs} box={box} won={won} told={tale.road} />
        <div className="hf-became" data-told={tale.rest}>
          <span className="hf-had">{parts.map(({ card, n }, i) => <span key={card.uid} style={{ "--i": i } as CSSProperties}><Tile card={card} send={send}><PartStamp card={card} w={small} h={small * 0.86} size={0} />{n > 1 && <small>×{n}</small>}</Tile></span>)}</span>
          <span className="hf-still-aboard"><span>{END.aboard}</span>{obs.people.length === 0 ? <em>{END.nobody}</em> : obs.people.map((p) => <Still key={p.id} id={p.id} size={phone ? 26 : Math.min(46, w * 0.0268)} />)}</span>
        </div>
      </div>
    </Page>
  );
}
