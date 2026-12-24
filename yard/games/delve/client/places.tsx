// An event as the place it is (2026-12-23, as asked: "Places, not boxes": the place fills the page as the bunk
// does, and one presses the thing itself). What can be had stands side by side with the road on at its
// right (skin/wayside.ts). As asked, 2026-12-24: "What is pressed is the thing with its signs, one field each, with the same
// lit edge as every other press in this game; pointing at it or holding a finger on it says the choice's name and its one
// sentence". One that costs her something is taken up by that press, and its price is the button that pays
// (choice-signs.tsx `PayKey`). One that can't be had now is dark, its signs pale, and says what is missing. Once one is taken, what it gave
// stands where the thing stood, and the road goes on. The desk's page and the phone's both draw it.

import type { CSSProperties, ReactNode } from "react";
import { useRef, useState } from "react";
import type { ActionKey, Legal, Size } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useTaken } from "../../../packages/shell/src/ui/CardList.tsx";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { useTextFactor } from "../../../packages/shell/src/ui/text-px.ts";
import { byPointer, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { openWhy } from "../../../packages/shell/src/wiki/store.ts";
import type { EventChoiceView, EventPage } from "./event.ts";
import { dearAttrs } from "./no.ts";
import { changes } from "./found.tsx";
import { Given } from "./gave.tsx";
import { placeOfAct } from "./grid.tsx";
import { frameCell, usePixels } from "./card.tsx";
import { ChoiceKey, ChoiceSigns, ROAD, keyAt, signsRoom } from "./choice-signs.tsx";
import { edgeOf } from "./answers.ts";
import { onPlank } from "./shelves.ts";
import { Named, heldBy, namedIn } from "./named.tsx";
import { Digging } from "./place-moves.tsx";
import { COSTS, type Dug, atCamp, atCups, paysOut } from "./place-times.ts";
import { Wound } from "./numbers.tsx";
import type { DelveObs, PaidNow, Shape } from "./shape.tsx";
import { ROWS } from "./skin/digs.ts";
import type { Rooms } from "./skin/bunkhouse.ts";
import { Wayside, inTexels, texelsAcross, useStopAhead } from "./skin/theatre.tsx";
import { panAt } from "./skin/camp-scene.ts";
import { digsAt } from "./skin/place-scene.ts";
import { campSpots, cupSpots, digSpots, paidAt, shelfOf, topOf, type How, type Stop } from "./skin/wayside.ts";
import { HandedOver } from "./stall-moves.tsx";
import { CARD, CARD_BUTTON, ON_SLAB, choiceLine } from "./views.tsx";

/** The size of a place's name and how high its plank is, the room under the spots and between two, and the widest one is; how far from the page's foot what a choice gave begins, and half the road's sign with the room beside it: on the desk and on a phone, in px. */
export const LOOK = {
  desk: { name: 28, plank: 42, over: 16, under: 28, gap: 24, w: 420, pad: 12, low: 4, road: 50 },
  phone: { name: 16, plank: 26, over: 4, under: 10, gap: 8, w: 320, pad: 7, low: 2, road: 34 },
} as const;
type Form = keyof typeof LOOK;

/** What a choice says as it is pointed at: what it costs and gives, and why it cannot be had now. */
const saysOf = (c: EventChoiceView): string => (c.short === null ? choiceLine(c) : `${choiceLine(c)} ${c.short}`);

/** What a page has free beside her, from its left (frame/herself.tsx `besideHer`). */
export type Free = { readonly from: number; readonly to: number };
/** Where a place's three spots stand on a page: the first one's box, the room at its foot for its `signs`, and from one to the next. They go by the page alone, so a place stands where it stood once a choice there is taken, or taken back. */
export type Spots = { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly signs: number; readonly pitch: number };
export function spotsOn(page: Size, free: Free, form: Form): Spots {
  const f = LOOK[form], room = free.to - free.from, w = Math.min(f.w, Math.floor((room - 2 * f.gap) / 3)), signs = signsRoom(form);
  const pitch = w + f.gap, x = Math.round(free.from + (room - 2 * pitch - w) / 2);
  const texel = page.h / ROWS, high = topOf(ROWS, { left: x / texel, pitch: pitch / texel, foot: (f.under + signs + 4) / texel });
  const y = Math.max(0, Math.round(page.h - high * texel));
  return { x, y, w, h: page.h - y - f.under, signs, pitch };
}

/** The same as its painter takes it, in shares of the page (skin/wayside.ts). */
export const roomsAt = (page: Size, at: Spots, form: Form): Rooms => ({ left: at.x / page.w, pitch: at.pitch / page.w, foot: (LOOK[form].under + at.signs + 4) / page.h });

/** The action a choice of an event is, by its payload; null for one that can't be had now. */
export function keysOn(legal: readonly Legal<Shape>[]): (payload: string) => ActionKey | null {
  const mech = legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "mech" ? [{ key: l.key, payload: l.action.action.payload }] : []));
  return (payload) => mech.find((x) => x.payload === payload)?.key ?? null;
}
/** Those, by their number. */
export const shutOf = (ev: EventPage, keyOf: (payload: string) => ActionKey | null): readonly number[] => ev.choices.flatMap((c, i) => (keyOf(c.payload) === null ? [i] : []));

/** An event's place on a page `page` large, its choices or what came of the one taken. `keyOf`: a choice's action, by its payload; `on`: Go on's. */
export function EventPlace(props: { readonly stop: Stop; readonly ev: EventPage; readonly o: DelveObs; readonly healed: number; readonly dug: Dug | null; readonly paid: PaidNow | null; readonly page: Size; readonly free: Free; readonly form: Form; readonly keyOf: (payload: string) => ActionKey | null; readonly on: ActionKey | null; readonly children?: ReactNode }) {
  const { stop, ev, o, page, form, keyOf } = props, larger = useTextFactor();
  // What the choice took of her, once it is taken.
  const had = useRef(o.inner.run.hp), lost = ev.chose === null ? 0 : had.current - o.inner.run.hp;
  if (ev.chose === null) had.current = o.inner.run.hp;
  const f = LOOK[form], at = spotsOn(page, props.free, form);
  const goTip = useTip({ title: "Go on", line: "Back to the map." });
  const chosen = ev.chose;
  // What is pointed at is so on this page alone: one that a press or UNDO took from under the pointer tells of no leaving.
  const [rests, setRests] = useState<{ readonly on: number; readonly chosen: number | null } | null>(null);
  const taken = useTaken(o), risen = chosen === null && taken.up !== null ? ev.choices.findIndex((c) => keyOf(c.payload) === taken.up) : -1;
  const up = risen >= 0 ? risen : rests?.chosen === chosen ? rests.on : null, setUp = (on: number | null): void => setRests(on === null ? null : { on, chosen });
  const out = chosen === null ? shutOf(ev, keyOf) : [];
  const spot = (i: number): CSSProperties => ({ position: "absolute", left: at.x + i * at.pitch, top: at.y, width: at.w, height: at.h });
  // Only what rests on a spot lights it, a mouse or the keys, as at the bunk.
  const lights = (i: number) => ({ onPointerEnter: (e: { readonly pointerType: string }) => e.pointerType === "mouse" && setUp(i), onPointerLeave: () => setUp(null), onFocus: (e: { readonly target: Element }) => e.target.matches(":focus-visible") && setUp(i), onBlur: () => setUp(null) });
  const road = ev.choices.findIndex((c) => c.walk);
  const place = placeOfAct(o.inner.run.act), rooms = roomsAt(page, at, form);
  const how = ev.said === null ? "well" : "ill";
  useStopAhead({ stop, place, rooms, out, took: chosen, how }, page.w, page.h, WAYS[stop]);
  // What is dug out there is seen before the page says what it came to: the choices make room for it.
  const digs = props.dug !== null && chosen === null;
  const card = ev.gave.some((g) => g.k === "card"), held = heldBy(o);
  return (
    <>
      <div role="img" aria-label={ev.name} data-event-art={ev.id} style={{ position: "absolute", inset: 0, zIndex: -1 }}>
        <Wayside stop={stop} place={place} rooms={rooms} out={out} up={up !== null && (out.includes(up) || digs || (chosen !== null && up !== road)) ? null : up} took={chosen} how={how} />
        {props.dug !== null && paysOut(props.dug) && chosen !== null && <span data-tin="" style={{ position: "absolute", ...tinAt(page, rooms, props.dug) }} />}
        {props.dug !== null && <Digging dug={props.dug} past={chosen !== null} place={place} page={page} rooms={rooms} />}
      </div>
      {lost > 0 && chosen !== null && <Wound n={lost} at={woundAt(page, rooms, props.dug, { x: at.x + chosen * at.pitch + at.w / 2, y: at.y + (at.h - at.signs) / 2 })} after={props.dug === null ? 0 : COSTS[props.dug]} />}
      {PAYS.has(stop) && <Slot stop={stop} took={chosen} page={page} rooms={rooms} />}
      <HandedOver paid={props.paid} o={o} />
      {chosen === null ? (
        <div data-region="choices" style={{ ...edgeOf(place), transition: "opacity 160ms ease-out", ...(digs ? { opacity: 0, pointerEvents: "none" } : {}) }}>
          {ev.choices.map((c, i) => {
            const k = keyOf(c.payload), costs = k !== null && keyAt(c) !== null;
            return (
              <div key={c.payload} {...lights(i)} {...(costs ? taken.on(k) : {})} style={spot(i)}>
                <SpotButton c={c} k={k} costs={costs} at={at} form={form} held={held} />
                {costs && taken.up === k && <ChoiceKey c={c} by={{ action: k }} w={at.w} form={form} held={held} />}
              </div>
            );
          })}
        </div>
      ) : (
        <>
          {/* A card stands on the trestle its stone stood on; the rest where the signs stood, over none of the thing. */}
          <div style={{ ...(card ? { ...spot(chosen), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end" } : givenAt(at, chosen, form)), pointerEvents: "none" }}>
            <div className="col" style={{ ...(card ? { marginBottom: Math.min(at.h - CARD.h, (shelfOf(ROWS, inTexels(rooms, texelsAcross(page.w, page.h), ROWS)) * page.h) / ROWS - f.under) } : { ...ON_SLAB, padding: f.pad }), pointerEvents: "auto", alignItems: "center", gap: 10, maxWidth: "100%", boxSizing: "border-box" }}>
              {ev.said !== null && (
                <p data-event-said="" data-words="story" className="display" style={{ margin: 0, textAlign: "center", fontSize: form === "desk" ? "var(--fs-lg)" : asText(14), textWrap: "balance" }}>
                  <Named text={ev.said} story />
                </p>
              )}
              <Given gave={ev.gave} healed={props.healed} o={o} {...(form === "phone" ? { phone: { w: at.w, h: Math.min(CARD.h, at.h - 60 * larger) } } : {})} />
            </div>
          </div>
          <div {...lights(road)} style={{ ...edgeOf(place), ...spot(road) }}>
            <ActionButton actionKey={props.on} moveOn="leave" tip={goTip} label="Go on" attrs={{ "data-place-spot": "" }} style={pressed(at)}>
              <ChoiceSigns c={ROAD} w={at.w} under={f.under} form={form} held={held} pale={false} />
            </ActionButton>
          </div>
        </>
      )}
      {/* After what is pressed, so that the keys come to that first. */}
      <PlaceName ev={ev} held={held} form={form} />
      {props.children}
    </>
  );
}

/** A stop's name on its board, at the top of the page. */
export function PlaceName(props: { readonly ev: EventPage; readonly held: readonly string[]; readonly form: Form }) {
  const { ev, held, form } = props, f = LOOK[form], tip = useTip({ title: ev.name, line: ev.opening ?? "", ...namedIn(ev.opening ?? "", held) }), cell = frameCell(usePixels(), form === "phone");
  return (
    <h2 {...(ev.opening === null ? {} : tip)} className="display" style={{ ...onPlank(cell, f.plank), position: "absolute", left: "50%", top: f.over, transform: "translateX(-50%)", zIndex: 1, margin: 0, display: "flex", alignItems: "center", whiteSpace: "nowrap", fontSize: asText(f.name), lineHeight: 1 }}>
      {ev.name}
    </h2>
  );
}

/** How each place may stand once a choice there is taken, to be painted before it is. */
const WAYS = { bench: [[0, "well"], [1, "well"]], tinker: [[0, "well"], [1, "well"]], cottage: [[0, "well"], [1, "gone"], [1, "well"], [1, "ill"]], melt: [[0, "well"], [1, "well"]], camp: [[0, "well"], [0, "ill"], [1, "well"]], cups: [[0, "gone"], [0, "well"], [0, "ill"], [1, "well"], [1, "ill"]] } as const satisfies Readonly<Record<Stop, readonly (readonly [number, How])[]>>;
/** The places where one pays into something that stands there. */
const PAYS: ReadonlySet<Stop> = new Set<Stop>(["bench", "tinker", "melt", "cups"]);

/** Where what is paid goes, over the painted one: it lights as each coin gets there (stall-moves.tsx). */
function Slot(props: { readonly stop: Stop; readonly took: number | null; readonly page: Size; readonly rooms: Rooms }) {
  const { stop, took, page, rooms } = props, w = texelsAcross(page.w, page.h), cell = page.h / ROWS, at = paidAt(stop, took, w, ROWS, inTexels(rooms, w, ROWS));
  return <span aria-hidden="true" data-slot="" style={{ position: "absolute", left: (at.x - at.w / 2) * cell, top: at.y * cell - 3, width: at.w * cell, height: 6, background: "var(--game-lit)", opacity: 0, pointerEvents: "none" }} />;
}

/** Where the coins of the tin come out of it, or of the pan she has in her hands, or from under her cup, as large as they do (won.tsx). */
function tinAt(page: Size, rooms: Rooms, dug: Dug): CSSProperties {
  const w = texelsAcross(page.w, page.h), cell = page.h / ROWS, inside = inTexels(rooms, w, ROWS), { sets, unit } = digSpots(w, ROWS, inside), size = page.h < 500 ? 20 : 30;
  const { x, y } = dug === "pan" ? panAt(w, ROWS, inside) : atCups(dug) ? cupSpots(w, ROWS, inside).coins : { x: sets.x, y: sets.y - 8 * unit };
  return { left: x * cell - size / 2, top: y * cell - size / 2, width: size, height: size };
}

/** Where a wound of hers is said: over her head where she digs, at the hook the pan hung on, else over the thing she took. */
function woundAt(page: Size, rooms: Rooms, dug: Dug | null, thing: { readonly x: number; readonly y: number }): { readonly x: number; readonly y: number } {
  if (dug === null || atCups(dug) || (atCamp(dug) && dug !== "pan")) return thing;
  const w = texelsAcross(page.w, page.h), cell = page.h / ROWS;
  if (atCamp(dug)) {
    const { hook, unit } = campSpots(w, ROWS, inTexels(rooms, w, ROWS));
    return { x: hook.x * cell, y: (hook.y + 13 * unit) * cell };
  }
  const she = digsAt(dug, w, ROWS, inTexels(rooms, w, ROWS));
  return { x: she.x * cell, y: (she.y - 1.2 * she.tall) * cell };
}

/** The room of what the choice of the spot `took` gave, before its thing: as wide as goes before the road's sign, and in the middle of the spot, or from its left where the first one's is wider. */
function givenAt(at: Spots, took: number, form: Form): CSSProperties {
  const f = LOOK[form], w = 2 * (at.pitch - f.road), left = at.x + took * at.pitch;
  return { position: "absolute", left: took === 0 ? left : left + (at.w - w) / 2, width: w, bottom: f.low, minHeight: f.under + at.signs - f.low, display: "grid", gridTemplateColumns: took === 0 ? `minmax(${at.w}px, max-content)` : "100%", justifyItems: "center", alignContent: "center" };
}

/** A spot's button is the whole of it, the thing and its signs. */
const pressed = (at: Spots): CSSProperties => ({ ...CARD_BUTTON, width: at.w, height: at.h, minHeight: at.h, display: "flex", flexDirection: "column", justifyContent: "flex-end", opacity: 1 });

/** One choice: its thing, and before it the signs of what it takes and gives. `costs`: a press takes it up. */
function SpotButton(props: { readonly c: EventChoiceView; readonly k: ActionKey | null; readonly costs: boolean; readonly at: Spots; readonly form: Form; readonly held: readonly string[] }) {
  const { c, at, form, held } = props, line = saysOf(c), words = { title: c.label, line, ...namedIn(line, held) };
  // A finger on one that can't be had reads the same, and may ask why, as on every refused control.
  const tip = useTip(words), why = useTip({ ...words, more: { label: "Why?", go: () => openWhy(line, c.label) } });
  return (
    <ActionButton goods={props.costs} actionKey={props.k} label={`${c.label}. ${line}`} short={c.lacks} tip={c.short === null ? tip : byPointer(tip, why)} {...(c.walk ? { moveOn: "leave" } : {})} attrs={{ "data-place-spot": "", "data-choice": c.payload, ...dearAttrs(c.short), ...changes(c.deck ?? {}) }} style={pressed(at)}>
      <ChoiceSigns c={c} w={at.w} under={LOOK[form].under} form={form} held={held} pale={props.k === null} />
    </ActionButton>
  );
}
