// What lies open over any page of a run, as large as the page: all of her, and the chart. It has water, hands and a whale of its own, so that the page under it stands as it was, in a fight too:
// a hand that is picked stays picked. The same press, Escape or a press beside what is on it takes it away (asked for so by the owner, 2026-12-24).
import type { ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { closes } from "../../../packages/shell/src/ui/click.ts";
import type { CardOffer } from "../rules/types.ts";
import { wanted } from "../look/wanted.ts";
import { counts, fighting } from "./bar.ts";
import { Bears } from "./bears.ts";
import { Signs } from "./corner.tsx";
import { boxPart, partsOf } from "./her.ts";
import { Pair } from "./her-page.tsx";
import type { HerProps, Layers, Sea } from "./her-layer.tsx";
import { SeaContext, calm, inWindow, layersIn, risen } from "./her-layer.tsx";
import type { Props } from "./parts.tsx";
import { isPhone } from "./parts.tsx";
import { point, usePoint } from "./point.ts";
import type { Her as Living } from "./ship.ts";
import { body as made } from "./ship.ts";

/** A second one of her, made as soon as something is opened and kept from then on. While nothing is open she is out of sight and draws nothing. */
let second: { readonly el: HTMLElement; readonly layers: Layers; readonly ship: Living; readonly bears: Bears } | null = null;
function theSecond(): NonNullable<typeof second> {
  if (second !== null) return second;
  const el = Object.assign(document.createElement("div"), { className: "hf-opened" }), layers = layersIn(el), bears = new Bears(), ship = made.make(layers.her, { still: calm(), quality: innerHeight < 500 ? "low" : "high" });
  bears.made(ship);
  return (second = { el, layers, ship, bears });
}
const sea: Sea = { under: () => theSecond().layers, her: () => theSecond().ship, bear: (what) => theSecond().bears.say(what), Her: HerOver, over: true };

/** She stands there as she is, with nothing thought of; only the containers that something pointed at would cost light up. */
function HerOver({ deck, people, arms, containers, racks, far, size: box, view: asked, away = false, open = true }: HerProps): ReactNode {
  const { will } = usePoint(), pays = Math.min(containers, will?.containers ?? containers), { x, y, w, band } = risen(asked, far), [top, bottom] = band ?? [];
  useLayoutEffect(() => {
    const { layers, ship, bears } = theSecond(), costs = new Set(Array.from({ length: containers - pays }, (_, i) => boxPart(pays + i))), px = (n: number): number => Math.round(n * box.scale + box.offset.y), soft = 14 * box.scale;
    layers.her.style.visibility = away ? "hidden" : "visible";
    layers.her.style.maskImage = top === undefined || bottom === undefined ? "" : `linear-gradient(180deg, transparent ${px(top)}px, #000 ${px(top) + soft}px, #000 ${px(bottom) - soft}px, transparent ${px(bottom)}px)`;
    bears.say({ open, swings: false, hold: racks, wounds: {}, dead: null });
    void ship.tell({ view: { is: "whole", at: inWindow(box, { x, y, w }), long: w * box.scale }, parts: partsOf({ deck, people, arms, containers, racks, ...(far === undefined ? {} : { far }) }).map((p) => (costs.has(p.id) ? { ...p, lit: 1 } : p)) });
  }, [deck, people, arms, containers, pays, racks, far, box, x, y, w, top, bottom, away, open]);
  return null;
}

/** What is not beside it. */
const ON = "button, a, input, [data-solid], .hf-bar, .hf-pair, .lk-foot";
/**
 * `beside`: what a press beside everything takes away first, before the page itself.
 * Whatever is done here is remembered here: the page under it knows nothing of it, and what was pointed at there is so again as this goes.
 */
export function Opened({ children, beside = null, ...props }: Props & { readonly children: (props: Props) => ReactNode; readonly beside?: (() => void) | null }): ReactNode {
  const { box, model } = props, at = useRef<HTMLDivElement>(null), [pair, shows] = useState<CardOffer | null>(null);
  useLayoutEffect(() => {
    const was = point.get(); point.leave();
    return () => { if (was.el === null || was.el.isConnected) point.at(was); else point.leave(); };
  }, []);
  useLayoutEffect(() => {
    // The page before the new look is drawn as it always was, in the page's own water: there the page under it is not drawn meanwhile (`index.tsx`).
    if (!wanted) return;
    const { el, layers } = theSecond();
    at.current?.append(el); layers.her.style.visibility = "visible";
    return () => { layers.her.style.visibility = "hidden"; el.remove(); };
  }, []);
  const send: Props["send"] = (input) => (input.kind === "local" && input.msg.m === "pair" ? shows(input.msg.pair) : props.send(input));
  const now = counts.now(), mine: Props = { box, send, model: { ...model, obs: model.obs === null ? null : fighting(model.obs, now), purse: fighting(model.purse, now), local: { ...model.local, pair } } }, over = (
    <div onClick={(e) => { if (e.target instanceof Element && e.target.closest(ON) === null) (beside === null ? closes(() => props.send({ kind: "drawer", open: null })) : beside)(e); }}>
      <div ref={at} className="hf-opens" style={{ left: -box.offset.x / box.scale, top: -box.offset.y / box.scale, width: innerWidth, height: innerHeight, transform: `scale(${1 / box.scale})` }} />
      {children(mine)}
      {/* The last page has them in its bar, which lies under this one. */}
      {model.obs !== null && "at" in model.obs.page && model.obs.page.at === "end" && <span className="hf-opened-signs"><Signs phone={isPhone(box)} model={model} send={props.send} /></span>}
      {pair !== null && <Pair box={box} card={pair} send={send} />}
    </div>
  );
  return wanted ? <SeaContext.Provider value={sea}>{over}</SeaContext.Provider> : over;
}
