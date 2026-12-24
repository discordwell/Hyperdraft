// The sounding line: what stands round every page of a run on a desk (the lead's frame, 2026-12-23, in place of the strip on
// top that five other games have too). A line hangs into the water down the page's left side. On it, from its top: the net
// with her catch, the largest number of the line, for it is what one looks for (the lead, 2026-12-23: 24 px or so, and the
// metres 18 or more), the snail and the seahorse that open the settings and the rules, her keepsakes in the order she found
// them, each on a knot of its own, and at its end a lead that hangs as deep as she is, the metres under it. At its foot, at
// one place on every page, stand the map and her cards (corner.ts). A phone has the same line, shorter (phone-line.tsx).
//
// Everything that was pressed or read on the strip is here under the same labels and marks. What moves is each picture
// inside its place, by the compositor alone, and never the place: it is pressed where it stands.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import type { DesignBox, Rect, Send } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { DealInBar } from "../../../packages/shell/src/ui/Deals.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { RULES_TIP, SETTINGS_TIP } from "../../../packages/shell/src/ui/RunBar.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { bubbleArt, knotArt, leadArt, lineArt, netArt } from "../skin/line.ts";
import { KIT_MARK, Kit, SAY, kitLine, spentOf } from "./bar.tsx";
import type { MapSign } from "./corner.ts";
import { SIGNS, cornerAt } from "./corner.ts";
import { DEED_ROW, Deeds } from "./deeds.tsx";
import { GANG_DRAWER, MAP_DRAWER } from "./drawers.ts";
import { LINE_W } from "./frame.ts";
import { depthName, depthNow } from "./run-said.ts";
import type { Shape } from "./shape.tsx";
import { saidOf } from "./stirs.ts";
import { ART, THING, VALUE, keptZone, mechOf } from "./shape.tsx";

// ---- where each thing hangs --------------------------------------------------------------------------------------------------

/** From the top: the net, the snail, the seahorse, and under it the first keepsake; what the lead takes with its metres; a keepsake's picture. */
const AT = { net: 0, snail: 82, horse: 120, first: 176, lead: 64, foot: 10, picture: 36 } as const;
/** How large the numbers on it are, in px. */
const SIZE = { catch: 26, long: 21, metres: 18 } as const;
/** From one keepsake to the next: as they hang with room, and as close as they come before the lead is held down by them. */
const EVERY = { most: 50, least: 27 } as const;

/** Where `n` things and the lead hang on a line in water `foot` high, under the rows of a fight's `deeds`: the lead by how deep she is, but always under them all. */
export function hung(n: number, foot: number, share: number, deeds: number): { readonly first: number; readonly every: number; readonly lead: number } {
  const first = AT.first + deeds * DEED_ROW;
  const deepest = foot - AT.lead - AT.foot;
  const lead = Math.max(first + 14 + (deepest - first - 14) * share, Math.min(deepest, first + n * EVERY.least + 14));
  return { first, every: n === 0 ? 0 : Math.min(EVERY.most, (lead - first - 6) / n), lead: Math.round(lead) };
}

export const LINE_CSS = `
[data-line] button { min-height: 0; min-width: 0; padding: 0; border: none; background: none; color: var(--paper); display: flex; flex-direction: column; align-items: stretch; justify-content: flex-start; }
[data-line] [data-hangs] { transition: scale 150ms cubic-bezier(.3,1.5,.5,1); transform-origin: 50% 0; }
[data-line] :is(button, [data-tied]):is(:hover, :focus-visible) [data-hangs] { scale: 1.16; }
[data-line] [data-tied]:is(:hover, :focus-within) { z-index: 3; }
[data-line] button:active [data-hangs] { scale: .94; transition-duration: 60ms; }
/* What hangs here is round, and moves under the pointer: no square goes round it as well (the judge's film, 2026-12-23). The keys' ring goes round its bubble. */
[data-line] button:hover:not(:disabled), :root[data-input="keys"] [data-line] button:focus-visible { outline: none; box-shadow: none; }
:root[data-input="keys"] [data-line] button:focus-visible > [data-hangs]:first-child { outline: 3px solid var(--focus); outline-offset: 1px; border-radius: 50%; }
[data-line="alive"] [data-sways] { animation: line-sways 3900ms calc(var(--from, 0ms) - var(--since, 0ms)) ease-in-out infinite alternate; transform-origin: 50% 0; }
[data-line="alive"] [data-spent] [data-sways] { animation: none; }
@keyframes line-sways { from { transform: rotate(calc(-1 * var(--far, 4deg))); } to { transform: rotate(var(--far, 4deg)); } }
[data-net] { transform-origin: 50% 0; }
[data-net][data-lands] { animation: line-net 620ms ease-out; }
[data-net][data-pays] { animation: line-net 200ms ease-out 2; }
@keyframes line-net { 20% { transform: scale(1.14, 1.2) rotate(5deg); } 45% { transform: scale(.98, 1.04) rotate(-6deg); } 70% { transform: rotate(3deg); } }
/* The seahorse stirs: it starts, looks about it twice, and stays lit in its bubble, with the light an animal has. */
[data-stirs] > [data-hangs]:first-child { border-radius: 50%; background: radial-gradient(circle, color-mix(in srgb, var(--hot) 82%, transparent) 40%, color-mix(in srgb, var(--hot) 46%, transparent)); }
[data-line="alive"] [data-stirs] > [data-hangs]:last-child { animation: horse-stirs 1500ms cubic-bezier(.4,0,.3,1); }
[data-line="alive"] [data-stirs] > [data-hangs]:first-child { animation: horse-lights 1500ms ease-out; }
[data-line="alive"] [data-stirs] > [data-hangs]:first-child::after { content: ""; position: absolute; inset: 0; border-radius: 50%; border: 3px solid var(--hot); opacity: 0; pointer-events: none; animation: horse-rings 750ms ease-out 2; }
@keyframes horse-stirs { 12% { translate: 0 -7px; rotate: -16deg; } 30% { translate: 0 0; rotate: 13deg; } 50% { translate: 0 -5px; rotate: -14deg; } 68% { translate: 0 0; rotate: 9deg; } }
@keyframes horse-lights { 12% { scale: 1.3; } 34% { scale: 1; } 50% { scale: 1.24; } 74% { scale: 1; } }
@keyframes horse-rings { from { opacity: 1; scale: .8; } to { opacity: 0; scale: 2.1; } }
.line-number { font-family: var(--font-display); line-height: 1; white-space: nowrap; color: var(--paper); -webkit-text-stroke: 4px var(--ink); paint-order: stroke fill; }
`;

export const picture = (html: string) => ({ __html: html });
/** A picture that sways a little about its top; `i` puts it out of step with the others, `far` in degrees. */
export function Sways(props: { readonly html?: string; readonly i: number; readonly far?: number; readonly style?: CSSProperties; readonly children?: ReactNode }) {
  const style: CSSProperties = { display: "block", ["--from" as string]: `${-1130 * props.i}ms`, ["--far" as string]: `${props.far ?? 4}deg`, ...props.style };
  return (
    <span data-hangs="" aria-hidden={props.html === undefined ? undefined : true} style={{ display: "block" }}>
      {props.html === undefined ? <span data-sways="" style={style}>{props.children}</span> : <span data-sways="" style={style} dangerouslySetInnerHTML={picture(props.html)} />}
    </span>
  );
}

/** Something on the line that is pressed: its picture in a bubble of air (`bubble`: how wide, how far down, and how far beside the line; `w`: the line's room), and the label and mark it had on the strip. */
export function Pressed(props: { readonly w?: number; readonly bubble: readonly [wide: number, top: number, aside?: number]; readonly control: string; readonly label: string; readonly tip: TipWords; readonly at: CSSProperties; readonly onClick: () => void; /** What it is lit for. */ readonly stirs?: string; readonly children: ReactNode }) {
  const tip = useTip(props.tip);
  return (
    <button type="button" {...tip} data-control={props.control} data-stirs={props.stirs} aria-label={props.label} onClick={props.onClick} style={{ position: "absolute", pointerEvents: "auto", ...props.at }}>
      <span data-hangs="" aria-hidden="true" style={{ position: "absolute", left: ((props.w ?? LINE_W) - props.bubble[0]) / 2 + (props.bubble[2] ?? 0), top: props.bubble[1] }} dangerouslySetInnerHTML={picture(bubbleArt(props.bubble[0]))} />
      {props.children}
    </button>
  );
}

/** The seahorse, who opens RULES. It has stirred for the word `asks` (stirs.ts): it is lit, says that word where it is pointed at, and opens RULES there. */
export function Seahorse(props: { readonly asks: string | null; readonly send: Send<Shape>; readonly w?: number; readonly bubble: readonly [wide: number, top: number, aside?: number]; readonly at: CSSProperties; readonly style: CSSProperties }) {
  const { asks, send, w, bubble, at } = props;
  const { terms } = useStore().game.words;
  if (terms === undefined) return null;
  const word = asks === null ? undefined : terms.terms.find((t) => t.id === asks);
  const open = (): void => {
    openWiki(word === undefined ? null : THING.term(word.id));
    if (word !== undefined) send({ kind: "local", msg: { t: "heard" } });
  };
  return (
    <Pressed {...(w === undefined ? {} : { w })} {...(word === undefined ? {} : { stirs: word.id })} bubble={bubble} control="rules" label="Rules" tip={word === undefined ? RULES_TIP : { title: word.name, line: saidOf(word) }} at={at} onClick={open}>
      <Sways html={SIGNS.wiki} i={4} far={3} style={props.style} />
    </Pressed>
  );
}

/**
 * The map and her cards, each at its one place, on a page's line and over whatever lies on that page. `deck`: what stands in
 * her cards' place, a hunt's piles on a phone. `metres`: how deep she is, on the map's foot where no lead hangs.
 */
export function Corner(props: { readonly box: DesignBox; readonly map: MapSign; readonly onMap: () => void; readonly onDeck: () => void; readonly deck?: ReactNode; readonly metres?: ReactNode }) {
  const { box, map } = props, phone = box.form === "phone", at = cornerAt(box);
  const here = useTip({ title: SAY.map.tip.title, line: SAY.map.here });
  const lies = (r: Rect): CSSProperties => ({ left: r.x, top: r.y, width: r.w, height: r.h });
  const sheet = <span data-hangs="" aria-hidden="true" style={{ display: "block", width: 46, marginLeft: (at.map.w - 46) / 2, paddingTop: phone ? 0 : 4 * at.k, scale: `${phone ? 0.84 : at.k}`, transformOrigin: "50% 0" }} dangerouslySetInnerHTML={picture(SIGNS.map)} />;
  const [air, cards] = phone ? [[42, 0], [46, 1]] as const : [[Math.round(52 * at.k), 0], [Math.round(56 * at.k), 0]] as const;
  return (
    <div data-region="corner" style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, pointerEvents: "none" }}>
      {map === "opens" && <Pressed w={at.map.w} bubble={air} control="map" label={SAY.map.label} tip={SAY.map.tip} at={lies(at.map)} onClick={props.onMap}>{sheet}{props.metres}</Pressed>}
      {map === "here" && <span {...here} role="img" aria-label={SAY.map.label} data-map-here="" style={{ position: "absolute", pointerEvents: "auto", ...lies(at.map) }}>{sheet}{props.metres}</span>}
      {props.deck !== undefined ? <div style={{ position: "absolute", pointerEvents: "auto", ...lies(at.deck) }}>{props.deck}</div> : (
        <span data-zone="deck">
          <Pressed w={at.deck.w} bubble={cards} control="gang" label={SAY.gang.label} tip={SAY.gang.tip} at={lies(at.deck)} onClick={props.onDeck}>
            <span data-hangs="" aria-hidden="true" style={{ display: "block", width: 48, marginLeft: (at.deck.w - 48) / 2, paddingTop: phone ? 0 : 2 * at.k, scale: `${phone ? 0.8 : at.k}`, transformOrigin: phone ? "50% 12%" : "50% 0" }} dangerouslySetInnerHTML={picture(SIGNS.deck)} />
          </Pressed>
        </span>
      )}
    </div>
  );
}

/** Her catch, in its net: what is in it is a fish for so much, and the number stands on a plate tied under it, as her health does under her. */
function Net(props: { readonly n: number }) {
  const say = SAY.catch(props.n);
  const tip = useTip(say.tip);
  const long = props.n > 999;
  return (
    <span {...tip} role="img" aria-label={say.label} data-tied="" style={{ position: "absolute", left: 0, top: AT.net, width: LINE_W, height: 82, pointerEvents: "auto" }}>
      <span data-net="" style={{ display: "block" }}><Sways html={netArt(props.n)} i={1} far={3} /></span>
      {/* The fish that stands by every price. What swims to the net and out of it is a copy of it (homing.tsx). */}
      <span style={{ position: "absolute", left: 1, minWidth: LINE_W - 2, height: 33, top: 48, boxSizing: "border-box", display: "flex", gap: 3, alignItems: "center", justifyContent: "center", padding: "0 6px 0 4px", background: "var(--ink)", border: "2px solid var(--line)", borderRadius: 11 }}>
        <span aria-hidden="true" style={{ flex: "none", lineHeight: 0 }}><Glyph name="catch" size={long ? 15 : 19} /></span>
        <span data-value-of={VALUE.gold} style={{ display: "inline-block", lineHeight: 1, fontWeight: 800, fontVariantNumeric: "tabular-nums", fontSize: long ? SIZE.long : SIZE.catch }}>{props.n}</span>
      </span>
    </span>
  );
}

/** A keepsake on its knot, saying its name and what it does; `room`: what a finger has round it. */
export function Keepsake(props: { readonly held: Observation["run"]["relics"][number]; readonly i: number; readonly spent: boolean; readonly room?: { readonly w: number; readonly h: number } }) {
  const { held, i, spent, room = { w: AT.picture, h: AT.picture } } = props;
  const tip = useTip({ title: held.name, line: held.text }, { page: THING.relic(held.relic) });
  const art = ART.relic(held.relic);
  return (
    // What it does in a hunt comes out of here, and it jumps (board/live.ts).
    <span data-kept={held.relic} data-zone={keptZone(held.relic)} {...(spent ? { "data-spent": "" } : {})} style={{ display: "block", ...(spent ? { opacity: 0.4, filter: "grayscale(1)" } : {}) }}>
      <Sways i={i + 2} far={5}>
        <span {...tip} role="img" aria-label={held.name} data-held={art} style={{ display: "grid", placeItems: "center", width: room.w, height: room.h, borderRadius: "50%" }}>
          <Art artKey={art} w={AT.picture} h={AT.picture} fit="contain" />
        </span>
      </Sways>
    </span>
  );
}

/** The mark of a run that plays no usual tuning of the game, or a deal. */
export function Variant(props: { readonly name: string | null }) {
  const store = useStore();
  const deal = store.deal();
  const v = props.name === null ? undefined : store.game.engine.variants.find((x) => x.name === props.name);
  const tip = useTip({ title: v?.title ?? "", line: `A tuning of the game.${store.commit === null ? "" : ` Build ${store.commit}.`}` });
  if (deal !== null) return <DealInBar deal={deal} named={false} />;
  if (v === undefined || v.isDefault) return null;
  return <span {...tip} data-variant={v.name} role="img" aria-label={v.title} className="line-number" style={{ fontSize: 16 }}>{v.title.toUpperCase()}</span>;
}

/** Where the lead hung last, so that on the next page it goes from there to where it hangs now. */
let hangs: { readonly share: number; readonly lead: number } | null = null;

/** Lets the lead down from where it hung to `lead`, and the line with it, by the compositor alone. */
export function useLetDown(lead: number, share: number, still: boolean) {
  const [end, line] = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)];
  useLayoutEffect(() => {
    const was = hangs;
    hangs = { share, lead };
    // A run that begins again, or a step taken back, has it there at once.
    if (still || was === null || was.lead === lead || share < was.share) return;
    // While the page turns it is seen where it was (turns.ts), and goes from there.
    const root = document.documentElement;
    const turns = root.dataset["turnFrom"] === undefined ? 0 : Number.parseFloat(root.style.getPropertyValue("--turn-ms")) || 0;
    const timing: KeyframeAnimationOptions = { delay: turns, duration: 900, easing: "cubic-bezier(.3,.1,.2,1)", fill: "backwards" };
    const by = (px: number): Keyframe[] => [{ transform: `translateY(${px}px)` }, { transform: "none" }];
    const all = [end.current?.animate?.(by(was.lead - lead), timing), line.current?.animate?.(by(was.lead - lead), timing), line.current?.firstElementChild?.animate?.(by(lead - was.lead), timing)];
    return () => all.forEach((a) => a?.cancel());
  }, [lead, share, still]);
  return { end, line };
}

/** `o`: the page's observation; `now`: what she holds, which may be a step ahead of it; `foot`: where the water ends. */
export function Line(props: { readonly o: Observation; readonly now: Observation; /** What the map's sign does here. */ readonly map: MapSign; readonly box: DesignBox; readonly send: Send<Shape>; readonly foot: number | undefined; /** Whether each of the fight's deeds is done as this turn would leave it. */ readonly deedsThen?: readonly boolean[] | null | undefined; /** The word the seahorse has stirred for (stirs.ts). */ readonly asks: string | null }) {
  const { o, now, box, send } = props;
  const store = useStore();
  const { shell } = useSnap();
  const level = levelOf(shell.settings.motion);
  const frozen = typeof document !== "undefined" && document.documentElement.dataset["frozen"] !== undefined;
  const hunt = o.screen.view === "encounter";
  const deeds = hunt ? (mechOf(o)?.fall.deeds ?? []) : [];
  const kit = kitLine(o);
  const spent = spentOf(now);
  const tuned = store.deal() !== null || store.game.engine.variants.some((v) => v.name === o.run.tuning?.name && !v.isDefault);
  const things: readonly { readonly key: string; readonly it: ReactNode }[] = [
    ...(kit === null ? [] : [{ key: KIT_MARK, it: <Kit line={kit} /> }]),
    ...(tuned ? [{ key: "variant", it: <Variant name={o.run.tuning?.name ?? null} /> }] : []),
  ];
  const { relics } = now.run;
  const { metres, share } = depthNow(o.run);
  // The map and her cards stand under the lead at its deepest.
  const at = hung(relics.length + things.length, Math.min(props.foot ?? box.size.h, cornerAt(box).map.y), share, deeds.length);
  const down = deeds.length * DEED_ROW;
  const { end, line } = useLetDown(at.lead, share, level === "off" || frozen);
  // Each page has a line of its own, and it sways on from where the last one was.
  const whole = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => whole.current?.style.setProperty("--since", `${Math.round(performance.now()) % 7800}ms`), []);
  /** The `i`th on the line: beside each other, one to each side, where they hang close. */
  const aside = (i: number): number => (at.every < 42 ? 9 : 2) * (i % 2 ? 1 : -1);
  const tied = (i: number): CSSProperties => ({ position: "absolute", left: LINE_W / 2 + aside(i) - AT.picture / 2, top: at.first + i * at.every, width: AT.picture, pointerEvents: "auto" });
  const knot = (y: number): ReactNode => <span aria-hidden="true" style={{ position: "absolute", left: LINE_W / 2 - 7, top: y - 6 }} dangerouslySetInnerHTML={picture(knotArt)} />;
  const name = depthName(o.run.act);
  const lead = <Sways html={leadArt} i={0} far={2} style={{ width: 34, marginInline: "auto" }} />;
  return (
    <div ref={whole} data-region="run-bar" data-line={level === "off" || frozen ? "" : "alive"} className="display" style={{ position: "absolute", left: 0, top: 0, width: LINE_W, height: box.size.h, zIndex: 5, pointerEvents: "none", textTransform: "none", color: "var(--paper)" }}>
      <style>{LINE_CSS}</style>
      {/* What is said of one thing on it stands beside the line and not over the others. */}
      <span aria-hidden="true" data-tip-clear="" style={{ position: "absolute", left: 0, top: 0, width: LINE_W, height: at.lead + AT.lead }} />
      {/* The water is darker where it hangs, so that it reads before anything a page has there. */}
      <span aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: 96, height: props.foot ?? "100%", background: "linear-gradient(to right, color-mix(in srgb, var(--ink) 58%, transparent), color-mix(in srgb, var(--ink) 40%, transparent) 45%, transparent)" }} />
      <div ref={line} aria-hidden="true" style={{ position: "absolute", left: LINE_W / 2 - 6, top: 0, width: 12, height: at.lead + 3, overflow: "hidden" }}>
        <div dangerouslySetInnerHTML={picture(lineArt(box.size.h))} />
      </div>
      <Net n={now.run.gold} />
      {deeds.length > 0 && <span style={{ position: "absolute", left: 1, top: AT.net + 84 }}><Deeds deeds={deeds} then={props.deedsThen ?? null} phone={false} level={frozen ? "off" : level} /></span>}
      <Pressed bubble={[40, -2, -6]} control="settings" label="Settings" tip={SETTINGS_TIP} at={{ left: 0, top: AT.snail + down, width: LINE_W, height: 38 }} onClick={() => store.send({ kind: "drawer", open: SETTINGS_DRAWER })}>
        <Sways html={SIGNS.menu} i={3} far={0} style={{ marginLeft: LINE_W / 2 - 22, width: 34 }} />
      </Pressed>
      <Seahorse asks={props.asks} send={send} bubble={[50, -2, 7]} at={{ left: 0, top: AT.horse + down, width: LINE_W, height: 47 }} style={{ marginLeft: LINE_W / 2 - 4, width: 28 }} />
      {relics.length > 0 && (
        <span data-region="relics">
          {relics.map((r, i) => (
            <span key={r.relic} data-tied="" style={tied(i)}>
              <span aria-hidden="true" style={{ position: "absolute", left: AT.picture / 2 - aside(i) - 7, top: -7 }} dangerouslySetInnerHTML={picture(knotArt)} />
              <Keepsake held={r} i={i} spent={spent.has(r.relic)} />
            </span>
          ))}
        </span>
      )}
      {things.map((t, i) => <span key={t.key} data-tied="" style={{ ...tied(relics.length + i), left: 0, width: LINE_W, display: "flex", justifyContent: "center" }}>{t.it}</span>)}
      {knot(AT.net + 2)}
      <div ref={end} style={{ position: "absolute", left: 0, top: at.lead, width: LINE_W, height: AT.lead }}>
        <Depth name={name}>{lead}</Depth>
        <span role="img" aria-label={`${name}, ${metres} metres`} style={{ position: "absolute", left: 0, minWidth: LINE_W, top: 44, display: "flex", justifyContent: "center" }}><span className="line-number" style={{ fontSize: SIZE.metres }}>{metres} m</span></span>
      </div>
      <Corner box={box} map={props.map} onMap={() => send({ kind: "drawer", open: MAP_DRAWER })} onDeck={() => send({ kind: "drawer", open: GANG_DRAWER })} />
      {shell.saveError !== null && <span className="ink small" style={{ position: "absolute", left: LINE_W + 8, bottom: 8, padding: "4px 10px", whiteSpace: "nowrap" }}>Not saving: this browser blocked storage.</span>}
    </div>
  );
}

/** How deep she is, by the lead. */
export function Depth(props: { readonly name: string; readonly children: ReactNode }) {
  const tip = useTip({ title: props.name, line: "" });
  return <span {...tip} role="img" aria-label={props.name} style={{ position: "absolute", inset: 0, pointerEvents: "auto" }}>{props.children}</span>;
}
