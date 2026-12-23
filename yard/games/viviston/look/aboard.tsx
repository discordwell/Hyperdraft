// "Take them aboard?" in the new look (asked for so, 2026-12-23): each of them stands in her open hand, large, held out to us from behind her back. Whoever is pulled to her ribs is
// inside, and their face goes up into the bar; and if nobody comes the hand goes down behind her with them. What they were, do and cost stands beside them on nothing.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { nameOf } from "../client/engine.ts";
import { rowsOf } from "../client/fit.ts";
import { linesOf } from "../client/face.ts";
import type { Spot } from "../client/fight/arms-types.ts";
import { her } from "../client/her-layer.tsx";
import { Figure, seen } from "../client/marks.tsx";
import type { AskOf, Props } from "../client/parts.tsx";
import { Choice, Page } from "../client/parts.tsx";
import { pace } from "../client/move/pace.ts";
import { point } from "../client/point.ts";
import { wasOf } from "../client/say.ts";
import { Said } from "../client/steps/said.tsx";
import { ABOARD } from "../client/words.ts";
import { useCarry } from "./carry.tsx";
import type { InHand } from "./hands.tsx";
import { Hands } from "./hands.tsx";
import { Places, meets, onHer } from "./places.tsx";
import type { Sized } from "./row.ts";
import type { Shot } from "./people.ts";
import { shotOf } from "./people.ts";
import { PALM, SHUT } from "./holds.ts";
import { url } from "./art.ts";
import { Painting, dark, faded, over } from "./somebody.tsx";
import { standsOf } from "./stand.ts";
import { useThere } from "./there.ts";

/** Into her, or left behind. */
type Goal = "side" | "gone";
const GOALS = ["side", "gone"] as const satisfies readonly Goal[];

/** One who asks: their painting and how broad it is for its height; whoever has none for this look is `null`, and their old picture. */
type One = { readonly shot: Shot | null; readonly aspect: number; /** What they do, and what that costs. */ readonly says: readonly [does: string, costs: string];
  /** Which edge of the page they come in over. There is one place at each side: the next one stands between the others, and is cut off softly there. */
  readonly from: ReturnType<typeof comesFrom> };
/** `hand`: how large the hand is that has them. */
type Laid = { readonly thing: Sized; readonly words: CSSProperties; readonly hand: number };
/** Which edges their painting goes over, if it is one that a page has at hand; whoever goes over their lower edge is behind her palm there. */
const comesFrom = (shot: Shot | null): "above" | "left" | "right" | null => (shot === null || shot.over === "below left right" ? null : (["above", "left", "right"] as const).find((e) => over(shot, e)) ?? null);
/** Whoever comes in over a side of the page stands at that side. */
const inOrder = (who: readonly string[]): readonly string[] => { const at = (id: string): number => ({ left: 0, right: 2 } as Readonly<Record<string, number>>)[comesFrom(shotOf(id)) ?? ""] ?? 1; return [...who].sort((a, b) => at(a) - at(b)); };

/** So long somebody is on the way into her, in milliseconds. */
const INTO = 420;
/** So low a painting goes down: she holds it up over her back. They are guests, and nobody comes out of her (asked for so, 2026-12-23). */
const FOOT = 0.526;
/** Where each of them stands, how large, and where the words are: beside one alone, and beside whoever hangs down from above; over each of several otherwise. The painting decides (asked for so, 2026-12-23). */
function layOf({ size: { w, h }, form }: Pick<Props["box"], "size" | "form">, all: readonly One[]): readonly Laid[] {
  const n = all.length, phone = form === "phone", hand = (t: Sized): number => Math.min(n === 1 ? 0.96 : 0.62, Math.max((0.52 * Math.min(t.h, t.w * 1.5)) / 200, t.w / 520));
  /** Their place goes on in the dark of the page: so words may begin over its edge. */
  const place = (one: One): boolean => one.shot?.is === "place", deep = (one: One): boolean => one.shot !== null && dark(one.shot), room = (one: One, t: Sized): number => t.w * (deep(one) ? 0.42 : 0.5);
  /** Of a painting with a place only her fingertips are seen, on its lower edge. */
  const holds = (one: One, t: Sized): number => (place(one) ? (n === 1 ? 0.6 : 0.42) * (phone ? 0.5 : 1) : hand(t));
  /** From the edge of the page they come in over, or with their foot at `foot`. */
  const at = (one: One, x: number, foot: number, most: { readonly w: number; readonly h: number }): Sized => {
    const { from } = one, wide = Math.min(most.w, (from === "above" ? foot : most.h) * one.aspect), high = wide / one.aspect;
    return { x: from === "left" ? wide / 2 - 20 : from === "right" ? w - wide / 2 + 20 : x, y: from === "above" ? high / 2 - 4 : Math.min(foot - high / 2, /* a side of the page is cut by the bar */ n === 1 && from !== null && place(one) ? high / 2 + 30 : Infinity), w: wide, h: high };
  };
  if (n === 1) {
    const [one] = all as readonly [One], right = one.from === "right", thing = at(one, w * (right ? 0.65 : place(one) ? 0.33 : 0.375), h * (place(one) ? FOOT : 0.505), place(one) ? { w: w * 0.58, h: h * FOOT } : { w: w * 0.36, h: h * 0.42 }), left = right ? w * 0.06 : Math.max(w * (phone ? 0.53 : 0.6), thing.x + room(one, thing) + 40);
    return [{ thing, hand: holds(one, thing), words: { left, top: h * 0.14, width: (right ? thing.x - room(one, thing) - 40 : w - (phone ? 24 : 90)) - left } }];
  }
  // On a phone there is no room over them: the words stand beside each, clear of the hand, which is 1.2 times as broad as they are high and reaches further to the side its arm comes from.
  if (phone) {
    const gap = 10, col = Math.min(330, (w - 20 - gap * (n - 1)) / n), left = (w - col * n - gap * (n - 1)) / 2, high = Math.min(h * 0.33, col * 0.345), room = high * 1.26;
    return all.map((one, i) => { const from = left + i * (col + gap), thing = at(one, from + high * (from + room / 2 > w * 0.55 ? 0.5 : 0.72), h * 0.52, place(one) ? { w: room * 1.15, h: high * 1.35 } : { w: high, h: high }); return { thing, hand: 0.0026 * high, words: { left: from + room, top: 46, width: col - room } }; });
  }
  /* Their words are over them and as long as they are: whoever stands there is no higher than that leaves room for. */ const under = (one: One, wide: number): number => 128 + 22.1 * one.says.reduce((n, p) => n + rowsOf(p, wide - 60, 17), 0);
  const gap = 36, col = Math.min(520, (w - 120 - gap * (n - 1)) / n), left = (w - col * n - gap * (n - 1)) / 2;
  return all.map((one, i) => {
    const from = left + i * (col + gap), hangs = one.from === "above", thing = at(one, from + col / 2, h * FOOT, { w: col * (hangs ? 0.46 : deep(one) ? 1.04 : place(one) ? 1 : 0.76), h: hangs ? h * 0.25 : Math.min(h * (place(one) ? 0.32 : 0.25), (deep(one) ? 1.08 : 1) * (h * FOOT - under(one, col))) });
    if (hangs) return { thing: { ...thing, x: from + thing.w / 2 }, hand: holds(one, thing), words: { left: from + thing.w + 14, top: 66, width: col - thing.w - 14 } };
    return { thing, hand: holds(one, thing), words: { left: from, top: 66, width: col } };
  });
}

/** How broad each picture is for its height: the old ones differ, and say so once they are there. */
function useOnes(who: readonly string[]): readonly One[] {
  const [known, learn] = useState<Readonly<Record<string, number>>>({});
  useEffect(() => {
    for (const id of who) { const { src } = seen(id); if (src === null || shotOf(id) !== null) continue; const im = new Image(); im.onload = () => learn((had) => ({ ...had, [id]: im.naturalWidth / im.naturalHeight })); im.src = src; }
  }, [who.join()]);
  return who.map((id, i) => { const shot = shotOf(id), from = comesFrom(shot); return { shot, from: (from === "left" && i > 0) || (from === "right" && i < who.length - 1) ? null : from, says: [linesOf(id).gives, linesOf(id).asks ?? ABOARD.nothing], aspect: shot === null ? (known[id] ?? 0.74) : shot.size[0] / shot.size[1] }; });
}

/** For a moment, once, when they have stood there for two seconds and nothing was pointed at. */
function useNod(touched: boolean): boolean {
  const [is, set] = useState<"waits" | "nods" | "done">("waits");
  useEffect(() => {
    if (is === "done" || pace() === 0) return;
    if (touched) return set("done");
    const wait = setTimeout(() => set(is === "waits" ? "nods" : "done"), is === "waits" ? 2000 : 420);
    return () => clearTimeout(wait);
  }, [is, touched]);
  return is === "nods";
}
/** Whether she stands there, and can be told something. */
function useStands(): boolean {
  const [there, set] = useState(false);
  useEffect(() => { if (there) return; const look = setInterval(() => { if (onHer() !== null) set(true); }, 120); return () => clearInterval(look); }, [there]);
  return there;
}

/** Whoever floats holds on to her hand, and whoever hangs or leans in reaches down before it. Who goes over their lower edge stands behind her palm; and of a painting with a place she holds the lower edge with her fingertips (asked for so, 2026-12-23). */
const holdsOn = (one: One): boolean => one.shot?.is === "free" && (one.from !== null || one.shot.holds === true);
function Whoever({ id, one: { shot, from } }: { readonly id: string; readonly one: One }) {
  if (shot === null) return <Figure id={id} w="100%" h="100%" />;
  return <span className="lk-who" {...(from === comesFrom(shot) ? {} : { "data-cut": "" })} {...(shot.is === "free" && over(shot, "below") ? { "data-stands": "" } : {})} style={{ "--round": faded(shot), "--alone": faded(shot, true), "--rests": over(shot, "below") ? "linear-gradient(to top, transparent, #000 16%)" : undefined } as CSSProperties}><Painting id={id} shot={shot} /></span>;
}

export function AskedPage(props: Props) {
  const { obs } = props.model, page = obs?.page !== undefined && "ask" in obs.page && obs.page.ask === "aboard" ? (obs.page as AskOf<"aboard">) : null;
  return page === null || obs === null ? null : <Asked {...props} page={page} />;
}
function Asked(props: Props & { readonly page: AskOf<"aboard"> }): ReactNode {
  const { box, model, send, page: { who: all, from } } = props, who = inOrder(all), k = box.scale, { w, h } = box.size, refuse = model.legal.has("nobody" as ActionKey);
  const ones = useOnes(who), laid = layOf(box, ones), [near, nears] = useState<string | null>(null), took = useRef<string | null>(null), soon = useRef<ReturnType<typeof setTimeout>>(undefined), [taken, takes] = useState<string | null>(null);
  /** On the screen: her side, and below her the words that nobody comes. */
  const where = (): Readonly<Record<Goal, Sized>> | null => { const on = onHer(); return on === null ? null : { side: on.side, gone: { x: box.offset.x + w * 0.5 * k, y: box.offset.y + h * 0.94 * k, w: w * 0.3 * k, h: h * 0.07 * k } }; };
  /** Her hand closes and they go into her, and then the page does what they came for (asked for so, 2026-12-23). */
  const comes = (id: string): void => { if (took.current !== null) return; const goes = (): void => send({ kind: "act", key: `yes:${id}` as ActionKey }); took.current = id; if (pace() === 0) return goes(); takes(id); soon.current = setTimeout(goes, INTO * pace()); };
  useEffect(() => () => clearTimeout(soon.current), []);
  const { carried, at, root, thing, place, page: pressed } = useCarry<Goal>({
    busy: model.shell.busy || taken !== null,
    over: (_, p) => { const all = where(); return all === null ? null : meets(all.side, p) ? "side" : refuse && p.y > all.gone.y - 0.72 * all.gone.h ? "gone" : null; },
    lifts: (id) => { const { x, y } = (laid[who.indexOf(id)] ?? laid[0] as (typeof laid)[number]).thing; return { x: x * k + box.offset.x, y: (y + 14) * k + box.offset.y }; },
    held: (goal) => where()?.[goal] ?? null,
    put: (id, goal) => { if (goal === "side") return comes(id); took.current = "nobody"; send({ kind: "act", key: "nobody" as ActionKey }); },
  });
  const now = taken ?? (carried !== null && who.includes(carried.id) ? carried.id : null), looked = now ?? (near !== null && who.includes(near) ? near : null), nods = useNod(looked !== null), goal = taken !== null ? "side" : now === null ? null : (carried?.goal ?? null);
  useEffect(() => {
    if (looked === null) return;
    if (goal !== "gone") point.at({ maybe: { is: "person", id: looked } });
    return () => point.leave();
  }, [looked, goal]);
  // One rib glows a little and says where they can go, without a word; more for whoever is pointed at, and all her side for whoever is held to it (asked for so, 2026-12-23).
  const lit = goal === "side" ? 1 : goal === "gone" ? 0 : looked === null ? 0.34 : 0.62, stands = useStands();
  useEffect(() => { const on = onHer(); if (on !== null) void her()?.tell({ gapes: 0, lamps: taken !== null ? /* what light they bring stays where they went in */ [{ x: on.side.x, on: 1 }, { x: on.ribs.x, on: 0.4 }] : [{ x: on.ribs.x, on: lit }, { x: on.racks.x, on: goal === "side" ? 1 : 0 }] }); }, [lit, stands, taken]);
  // The rib keeps the light of whoever came for as long as they are on their way into it.
  useEffect(() => () => { setTimeout(() => { void her()?.tell({ gapes: 0, lamps: [] }); }, took.current !== null && took.current !== "nobody" ? 520 * pace() : 0); }, []);
  // The others go down with the hands that have them.
  const leaves = (id: string): { readonly to: Spot | null } | null => (took.current === null || (took.current === id && pace() !== 0) ? null : { to: null });
  // Where nobody comes the hand that has them goes down behind her, and before that it leans over to that rib, once (asked for so, 2026-12-23).
  const moved = (id: string, t: Sized): Sized => (goal === "gone" && id === now ? { ...t, y: t.y + h * 0.1 } : nods ? { ...t, x: t.x + Math.max(-16, Math.min(16, w * 0.6 - t.x)), y: t.y + 9 } : t);
  // A hand comes up with whoever is in it, never before them.
  const pictureOf = (id: string, i: number): readonly string[] => { const { shot } = ones[i]!, src = shot === null ? seen(id).src : url(shot.file); return [PALM.src, SHUT.src, ...(src === null ? [] : [src])]; }, there = useThere(who.flatMap(pictureOf));
  const things = who.map((id, i): InHand => ({ id, thing: moved(id, laid[i]!.thing), arm: i, whole: null, palm: true, size: laid[i]!.hand, before: holdsOn(ones[i]!), find: null, looks: <Whoever id={id} one={ones[i]!} />, ...(id === taken ? { shuts: where()?.side ?? { x: innerWidth / 2, y: innerHeight * 0.7 } } : {}), ...(ones[i]!.shot?.is === "place" ? { grasps: true as const, grows: id !== now ? 1 : goal === "side" ? 0.62 : 0.84 } : {}) })).filter(({ id }) => there(pictureOf(id, who.indexOf(id))));
  return (
    <Page {...props} at="aboard" stand={standsOf(box)} rest={h * 0.42} without="touch">
      <Hands things={things} arms={who.length} box={box} root={root} near={who.length > 1 && looked !== null ? looked : null} lifted={goal === "gone" ? null : now} at={at} leaves={leaves} />
      <div ref={root} className="hf-hold hf-asks" data-n={who.length} {...(now === null ? {} : { "data-lifted": "" })} {...(now !== null && carried?.by === "pull" ? { "data-pulled": "" } : {})} {...pressed} onClickCapture={(e) => { pressed.onClickCapture(e); const key = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-action-key]")?.dataset["actionKey"] : undefined; if (e.isPropagationStopped() || key === undefined) return; if (key === "nobody") took.current = key; else { e.preventDefault(); e.stopPropagation(); comes(key.slice("yes:".length)); } }}>
        {who.map((id, i) => {
          const { thing: t, words } = laid[i]!, [does, costs] = ones[i]!.says, held = now === id;
          return (
            <button key={id} type="button" className="hf-one" data-control={`lift-${id}`} data-solid="" {...(held ? { "data-up": "" } : now !== null ? { "data-off": "" } : {})} {...thing(id)} onPointerEnter={(e) => { if (e.pointerType !== "touch") nears(id); }} onPointerLeave={() => nears(null)} onFocus={(e) => { if (e.target.matches(":focus-visible")) nears(id); }} onBlur={() => nears(null)} onDragStart={(e) => e.preventDefault()}>
              <span className="hf-hold-find" data-find={id} data-card={`q${id}`} style={{ left: t.x - t.w / 2, top: t.y - t.h / 2, width: t.w, height: t.h }} />
              <span className="hf-one-says" style={words}>
                <b>{nameOf(id)}</b>
                <small>{wasOf(id)}</small>
                <span className="hf-does"><i>{ABOARD.does}</i><span><Said text={does} /></span></span>
                <span className="hf-costs"><i>{ABOARD.costs}</i><span><Said text={costs} /></span></span>
              </span>
            </button>
          );
        })}
        <Places all={refuse ? GOALS : GOALS.slice(0, 1)} where={where} box={box} lifted={now !== null} goal={goal} shows={(g) => (g === "side" ? looked !== null && goal !== "gone" : now !== null)} says={{ side: looked === null || box.form === "phone" ? null : nameOf(looked), gone: null }}>
          {(g) => <span {...place(g)}>{(g === "side" ? who : [""]).map((id) => <ActionButton key={id} actionKey={g === "side" ? `yes:${id}` : "nobody"} className="hf-put" control={g === "side" ? "yes" : "sinks"} tip={null} attrs={now !== null && (g === "gone" || id === now) ? { "data-on": "" } : {}}>{null}</ActionButton>)}</span>}
        </Places>
        <div className="hf-nobody" {...(goal === "gone" ? { "data-hot": "" } : {})}>
          {refuse && <Choice k="nobody" className="hf-word" control="nobody">{ABOARD.nobody.act}</Choice>}
          <p>{ABOARD.under(from, who.length, refuse)}</p>
        </div>
      </div>
    </Page>
  );
}
