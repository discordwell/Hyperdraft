// What opens over any page: all of her, with every part to point at; and one part with both ways it can grow.

import { tongue } from "../content/game.ts";
import type { Observation } from "../rules/observe.ts";
import type { CardOffer } from "../rules/types.ts";
import type { ReactNode } from "react";
import { useEffect } from "react";
import { PartCard, PartFits, PartTile } from "./card.tsx";
import { groupName, nameOf } from "./engine.ts";
import { briefOf, faceOf, lineOf, piles, saysOn, waysOf } from "./face.ts";
import { below, fit, laid } from "./fit.ts";
import { armPart, cardPart, personPart } from "./her.ts";
import { Her, Tendon, useTouch, within } from "./her-layer.tsx";
import { Face, Hand, Mark } from "./marks.tsx";
import type { Props } from "./parts.tsx";
import { Water } from "./water.tsx";
import { OnHer, Peeked, barOf, bodyOf, isPhone } from "./parts.tsx";
import { point } from "./point.ts";
import { sound } from "./sound/mouth.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { HerPage as LookHerPage } from "../look/her-page.tsx";
import { wanted } from "../look/wanted.ts";
import { StoryPage } from "./story.tsx";
import { CITY } from "../wiki/words.ts";
import { BERTH, HER, PAIR, SEAM } from "./words.ts";

/** A mark over her lights its part of her. No tendon goes there: it would lie across all of her. */
const lights = (part: string) => ({ onPointerEnter: () => point.at({ lit: part }), onPointerLeave: () => point.leave() });

export function HerPage(props: Props) {
  const { box, model, send } = props;
  const { obs, local } = model;
  useTouch(local.pair === null);
  // What was pointed at on the page under this one is not on it.
  useEffect(() => { point.leave(); return () => point.leave(); }, []);
  if (obs === null) return null;
  const phone = isPhone(box);
  const { w, h } = box.size;
  const gap = phone ? 5 : 10;
  const of = piles([...obs.deck].sort((a, b) => order(a).localeCompare(order(b))));
  const across = w - (phone ? 24 : 110);
  // The more parts there are, the smaller she stands over them.
  const table = phone ? { ...laid([], 0, 0, 0), top: 178 } : below(of.map((p) => faceOf(p.card)), of.map((p) => briefOf(p.card)), across, h - 24, gap, [h * 0.5, h * 0.44, h * 0.38, h * 0.33]);
  const { top } = table;
  const view = phone ? within(box, 48, top - 4) : within(box, 78, top - 12);
  const tile = fit(of.length, across, h - top - (phone ? 10 : 24), 1.02, phone ? 90 : 150, gap);
  const close = (): void => send({ kind: "local", msg: { m: "look", look: null } });
  return (
    <div className="hf hf-over-all" data-form={box.form ?? "desk"} data-page="her" data-act={obs.act} style={{ width: w, height: h, ["--bar" as string]: `${barOf(box)}px` }}>
      <Water place="her" act={obs.act} />
      <Her {...bodyOf(obs)} size={box} view={view} />
      <Tendon box={box} />
      <div className="hf-her-top">
        <h1>{HER.title}</h1><small>{HER.deck(obs.deck.length)}. {!phone && HER.hint}</small>
        <span className="hf-her-crew">{obs.people.map((p) => <Aboard key={p.id} id={p.id} size={phone ? 26 : 48} />)}{obs.arms.map((a, i) => (a === "plain" ? null : <Arm key={i} kind={a} i={i} size={phone ? 24 : 40} />))}</span>
        <button type="button" className="hf-plain" data-control="close" onClick={close}><Mark name="close" size={16} />{HER.close}</button>
      </div>
      <div className="hf-many" style={{ top, gap }}>
        {of.map(({ card, n }) => {
          const says = saysOn(table, card);
          return <On key={card.uid} card={card} peek={says?.brief !== false} send={send}>{says !== null ? <PartFits card={card} w={table.w} h={table.h} says={says} times={n} /> : <PartTile card={card} w={table.size > 0 ? Math.min(table.w, table.h / 1.02) : tile} times={n} />}</On>;
        })}
      </div>
      <OnHer box={box} obs={obs} send={send} />
      <Peeked box={box} />
      {local.pair !== null && <Pair box={box} card={local.pair} send={send} />}
    </div>
  );
}
const order = (c: CardOffer): string => { const v = tongue.card(c.id, c.way); return `${{ start: 0, grown: 1, taken: 2 }[v.family]}${c.id}${c.level}`; };

function On({ card, peek, send, children }: { readonly card: Observation["deck"][number]; /** It is too small for its words. */ readonly peek: boolean; readonly send: Props["send"]; readonly children: ReactNode }) {
  return (
    <span className="hf-tile-at" data-solid="" data-control="part" onPointerEnter={(e) => point.at({ lit: cardPart(card.uid), el: e.currentTarget, peek: peek ? { card, el: e.currentTarget } : null })} onPointerLeave={(e) => { if (e.pointerType !== "touch") point.leave(); }} onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); send({ kind: "local", msg: { m: "pair", pair: card } }); }}>
      {children}
    </span>
  );
}
function Aboard({ id, size }: { readonly id: string; readonly size: number }) {
  const tip = useTip({ title: nameOf(id), line: lineOf(id) });
  const on = lights(personPart(id));
  return <span {...tip} data-solid="" onPointerEnter={(e) => { on.onPointerEnter(); tip.onPointerEnter?.(e); }} onPointerLeave={(e) => { on.onPointerLeave(); tip.onPointerLeave?.(e); }}><Face id={id} size={size} /></span>;
}
function Arm({ kind, i, size }: { readonly kind: string; readonly i: number; readonly size: number }) {
  const tip = useTip({ title: nameOf(kind), line: lineOf(kind) });
  const on = lights(armPart(i));
  return <span className="hf-arm-mark" {...tip} data-solid="" onPointerEnter={(e) => { on.onPointerEnter(); tip.onPointerEnter?.(e); }} onPointerLeave={(e) => { on.onPointerLeave(); tip.onPointerLeave?.(e); }}><Hand size={size} /></span>;
}

/** A part as it is and as both ways would leave it, side by side. */
export function Pair({ box, card, send }: { readonly box: Props["box"]; readonly card: CardOffer; readonly send: Props["send"] }) {
  const phone = isPhone(box);
  const ways = waysOf(card.id).length > 0;
  const [w, h] = phone ? [206, 202] : [290, 412];
  const shown: readonly { readonly tag: string; readonly card: CardOffer; readonly now: boolean }[] = [
    ...(ways ? [{ tag: PAIR.own, card: { id: card.id, level: 1 as const, way: "own" as const }, now: card.way === "own" }] : []),
    { tag: card.level === 0 ? PAIR.now : "", card: { id: card.id, level: 0, way: null }, now: card.level === 0 },
    ...(ways ? [{ tag: PAIR.metal, card: { id: card.id, level: 1 as const, way: "metal" as const }, now: card.way === "metal" }] : []),
  ];
  const close = (): void => send({ kind: "local", msg: { m: "pair", pair: null } });
  return (
    <div className="hf-pair" role="dialog" aria-label={nameOf(card.id)} onClick={close} onContextMenu={(e) => { e.preventDefault(); close(); }}>
      {shown.map((x) => <figure key={x.card.way ?? "now"} data-now={x.now}><figcaption>{x.tag}</figcaption><PartCard card={x.card} w={phone || x.card.way !== null ? w : w * 0.86} tall={h / w} wide={phone} phone={phone} /></figure>)}
      {!ways && <p>{PAIR.none}</p>}
    </div>
  );
}

/** The last ship, before its fight: its painting, and how the lights that still burn strike it (asked for so, 2026-12-23). */
function LastMeeting(props: Props) {
  const { model: { obs }, send } = props;
  // Its music comes with it, in the fight: on this page there is only the one tone it is met by, and that ends with the page (asked for so, 2026-12-23).
  useEffect(() => { sound.still(0); sound.absolute(); return () => sound.hush(); }, []);
  if (obs === null) return null;
  const last = obs.chart.stops.find((s) => s.kind === "boss"), ship = last?.group ?? null;
  return (
    <StoryPage {...props} at="seam" slot="log/lastMeeting" last foot={<button type="button" className="hf-go" data-control="go-on" data-move-on="on" onClick={() => send({ kind: "local", msg: { m: "met" } })}>{SEAM.on}<Mark name="go" size={18} /></button>}>
      <h1>{ship === null ? BERTH : groupName(ship)}</h1>
      <p>{obs.lights > 0 ? (last?.back === undefined ? CITY.fires : CITY.among) : SEAM.dark}</p>
    </StoryPage>
  );
}

/** Whatever is open over the page. */
export function Over(props: Props) {
  const { local } = props.model;
  if (local.meeting) return <LastMeeting {...props} />;
  if (local.look === "her") return wanted ? <LookHerPage {...props} /> : <HerPage {...props} />;
  return local.pair === null ? null : <div className="hf" data-form={props.box.form ?? "desk"} data-page="pair" style={{ width: props.box.size.w, height: props.box.size.h }}><Pair box={props.box} card={local.pair} send={props.send} /></div>;
}
