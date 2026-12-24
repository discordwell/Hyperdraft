// An event as the place it is (2026-12-23, as asked: "Places, not boxes": the place fills the page as the bunk
// does, and one presses the thing itself). What can be had stands side by side with the road on at its
// right (skin/wayside.ts), each with its words under it, the whole of it the button; one that can't be had now is dark and
// says why. Once one is taken, what it gave stands where the thing stood, and Go on is the road. The desk's page and the
// phone's both draw it; the other events keep the page of views.tsx `EventPage`.

import type { CSSProperties, ReactNode } from "react";
import { useRef, useState } from "react";
import type { ActionKey, Legal, Size } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { EventChoiceView, EventPage } from "./event.ts";
import { dearAttrs } from "./no.ts";
import { changes } from "./found.tsx";
import { Given } from "./gave.tsx";
import { placeOfAct } from "./grid.tsx";
import { Named, heldBy, namedIn, readsFirst } from "./named.tsx";
import { Digging } from "./place-moves.tsx";
import { COSTS, type Dug } from "./place-times.ts";
import { Wound } from "./numbers.tsx";
import type { DelveObs, PaidNow, Shape } from "./shape.tsx";
import { TAP, lineH, wrap } from "./phone/rect.tsx";
import { ROWS } from "./skin/digs.ts";
import type { Rooms } from "./skin/bunkhouse.ts";
import { Wayside, inTexels, texelsAcross, useStopAhead } from "./skin/theatre.tsx";
import { digsAt } from "./skin/place-scene.ts";
import { digSpots, paidAt, shelfOf, topOf, type How, type Stop } from "./skin/wayside.ts";
import { HandedOver } from "./stall-moves.tsx";
import { CARD, CARD_BUTTON, ON_SLAB, PAD, choiceLine } from "./views.tsx";

/** The type of a spot's words, the room under the spots and between two, and the widest one is, on the desk and on a phone, in px. */
const LOOK = {
  desk: { name: 28, title: 26, line: 17, under: 28, gap: 24, w: 420, pad: 12 },
  phone: { name: 16, title: 15, line: 12, under: 10, gap: 8, w: 320, pad: 7 },
} as const;
type Form = keyof typeof LOOK;

/** What a choice costs and gives, and why it cannot be had now; nothing for the road. */
const saysOf = (c: EventChoiceView): string | null => (c.walk ? null : c.short === null ? choiceLine(c) : `${choiceLine(c)} ${c.short}`);

/** What a page has free beside her, from its left (frame/herself.tsx `besideHer`). */
export type Free = { readonly from: number; readonly to: number };
/** Where a place's three spots stand on a page: the first one's box, its `words` at its foot, and from one to the next. */
export type Spots = { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly words: number; readonly pitch: number };
export function spotsOn(page: Size, free: Free, choices: readonly EventChoiceView[], form: Form): Spots {
  const f = LOOK[form], room = free.to - free.from, w = Math.min(f.w, Math.floor((room - 2 * f.gap) / 3));
  const lines = (text: string, px: number, wide = 1): number => wrap(text, px * wide, w - 2 * f.pad).lines * lineH(px);
  // A name stands in capitals, which are a fifth wider.
  const words = Math.max(TAP, ...choices.map((c) => 12 + lines(c.label, f.title, 1.2) + (saysOf(c) === null ? 0 : 4 + lines(saysOf(c)!, f.line))));
  const pitch = w + f.gap, x = Math.round(free.from + (room - 2 * pitch - w) / 2);
  const texel = page.h / ROWS, high = topOf(ROWS, { left: x / texel, pitch: pitch / texel, foot: (f.under + words + 4) / texel });
  const y = Math.max(0, Math.round(page.h - high * texel));
  return { x, y, w, h: page.h - y - f.under, words, pitch };
}

/** The same as its painter takes it, in shares of the page (skin/wayside.ts). */
export const roomsAt = (page: Size, at: Spots, form: Form): Rooms => ({ left: at.x / page.w, pitch: at.pitch / page.w, foot: (LOOK[form].under + at.words + 4) / page.h });

/** The action a choice of an event is, by its payload; null for one that can't be had now. */
export function keysOn(legal: readonly Legal<Shape>[]): (payload: string) => ActionKey | null {
  const mech = legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "mech" ? [{ key: l.key, payload: l.action.action.payload }] : []));
  return (payload) => mech.find((x) => x.payload === payload)?.key ?? null;
}
/** Those, by their number. */
export const shutOf = (ev: EventPage, keyOf: (payload: string) => ActionKey | null): readonly number[] => ev.choices.flatMap((c, i) => (keyOf(c.payload) === null ? [i] : []));

/** An event's place on a page `page` large, its choices or what came of the one taken. `keyOf`: a choice's action, by its payload; `on`: Go on's. */
export function EventPlace(props: { readonly stop: Stop; readonly ev: EventPage; readonly o: DelveObs; readonly healed: number; readonly dug: Dug | null; readonly paid: PaidNow | null; readonly page: Size; readonly free: Free; readonly form: Form; readonly keyOf: (payload: string) => ActionKey | null; readonly on: ActionKey | null; readonly children?: ReactNode }) {
  const { stop, ev, o, page, form, keyOf } = props;
  // Once one is taken the others may say something else, now that it is paid for: the place stays where it stood.
  const asked = useRef(ev.choices);
  if (ev.chose === null) asked.current = ev.choices;
  // What the choice took of her, once it is taken.
  const had = useRef(o.inner.run.hp), lost = ev.chose === null ? 0 : had.current - o.inner.run.hp;
  if (ev.chose === null) had.current = o.inner.run.hp;
  const f = LOOK[form], at = spotsOn(page, props.free, asked.current, form);
  const [up, setUp] = useState<number | null>(null);
  const goTip = useTip({ title: "Go on", line: "Back to the map." });
  const chosen = ev.chose;
  const out = chosen === null ? shutOf(ev, keyOf) : [];
  const spot = (i: number): CSSProperties => ({ position: "absolute", left: at.x + i * at.pitch, top: at.y, width: at.w, height: at.h });
  // Only what rests on a spot lights it, a mouse or the keys, as at the bunk.
  const lights = (i: number) => ({ onPointerEnter: (e: { readonly pointerType: string }) => e.pointerType === "mouse" && setUp(i), onPointerLeave: () => setUp(null), onFocus: (e: { readonly target: Element }) => e.target.matches(":focus-visible") && setUp(i), onBlur: () => setUp(null) });
  const line = chosen === null ? ev.opening : null;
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
        {props.dug === "tin" && chosen !== null && <span data-tin="" style={{ position: "absolute", ...tinAt(page, rooms) }} />}
        {props.dug !== null && <Digging dug={props.dug} past={chosen !== null} place={place} page={page} rooms={rooms} />}
      </div>
      {lost > 0 && chosen !== null && <Wound n={lost} at={woundAt(page, rooms, props.dug, { x: at.x + chosen * at.pitch + at.w / 2, y: at.y + (at.h - at.words) / 2 })} after={props.dug === null ? 0 : COSTS[props.dug]} />}
      {PAYS.has(stop) && <Slot stop={stop} took={chosen} page={page} rooms={rooms} />}
      <HandedOver paid={props.paid} o={o} />
      <div className="col" style={{ ...ON_SLAB, position: "absolute", left: "50%", top: form === "desk" ? PAD : 6, transform: "translateX(-50%)", zIndex: 1, alignItems: "center", gap: 2, padding: form === "desk" ? "4px 16px" : "2px 10px", textAlign: "center", whiteSpace: "nowrap" }}>
        <h2 className="display" style={{ margin: 0, fontSize: f.name, lineHeight: 1.2 }}>
          {ev.name}
        </h2>
        {line !== null && (
          <p data-words="story" style={{ margin: 0, fontSize: form === "desk" ? "var(--fs-lg)" : 13, lineHeight: 1.3 }}>
            <Named text={line} story />
          </p>
        )}
      </div>
      {chosen === null ? (
        <div data-region="choices" style={{ transition: "opacity 160ms ease-out", ...(digs ? { opacity: 0, pointerEvents: "none" } : {}) }}>
          {ev.choices.map((c, i) => (
            <div key={c.payload} {...lights(i)} style={spot(i)}>
              <SpotButton c={c} k={keyOf(c.payload)} at={at} form={form} held={held} />
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="col" style={{ ...spot(chosen), pointerEvents: "none", alignItems: "center", justifyContent: "flex-end" }}>
            {/* A card stands on the trestle its stone stood on. */}
            <div className="col" style={{ ...(card ? { marginBottom: Math.min(at.h - CARD.h, (shelfOf(ROWS, inTexels(rooms, texelsAcross(page.w, page.h), ROWS)) * page.h) / ROWS - f.under) } : { ...ON_SLAB, padding: f.pad }), pointerEvents: "auto", alignItems: "center", gap: 10, maxWidth: "100%", boxSizing: "border-box" }}>
              {ev.said !== null && (
                <p data-event-said="" data-words="story" className="display" style={{ margin: 0, textAlign: "center", fontSize: form === "desk" ? "var(--fs-lg)" : 14, textWrap: "balance" }}>
                  <Named text={ev.said} story />
                </p>
              )}
              <Given gave={ev.gave} healed={props.healed} o={o} {...(form === "phone" ? { phone: { w: at.w, h: Math.min(CARD.h, at.h - 60) } } : {})} />
            </div>
          </div>
          <div {...lights(road)} style={spot(road)}>
            <ActionButton actionKey={props.on} moveOn="leave" tip={goTip} style={pressed(at)}>
              <span className="display" style={{ ...slab(at), fontSize: f.title }}>
                Go on
              </span>
            </ActionButton>
          </div>
        </>
      )}
      {props.children}
    </>
  );
}

/** How each place may stand once a choice there is taken, to be painted before it is. */
const WAYS = { bench: [[0, "well"], [1, "well"]], tinker: [[0, "well"], [1, "well"]], cottage: [[0, "well"], [1, "gone"], [1, "well"], [1, "ill"]], melt: [[0, "well"], [1, "well"]], camp: [[0, "well"], [0, "ill"], [1, "well"]] } as const satisfies Readonly<Record<Stop, readonly (readonly [number, How])[]>>;
/** The places where one pays into something that stands there. */
const PAYS: ReadonlySet<Stop> = new Set<Stop>(["bench", "tinker", "melt"]);

/** Where what is paid goes, over the painted one: it lights as each coin gets there (stall-moves.tsx). */
function Slot(props: { readonly stop: Stop; readonly took: number | null; readonly page: Size; readonly rooms: Rooms }) {
  const { stop, took, page, rooms } = props, w = texelsAcross(page.w, page.h), cell = page.h / ROWS, at = paidAt(stop, took, w, ROWS, inTexels(rooms, w, ROWS));
  return <span aria-hidden="true" data-slot="" style={{ position: "absolute", left: (at.x - at.w / 2) * cell, top: at.y * cell - 3, width: at.w * cell, height: 6, background: "var(--game-lit)", opacity: 0, pointerEvents: "none" }} />;
}

/** Where the coins of the tin come out of it, as large as they do (won.tsx). */
function tinAt(page: Size, rooms: Rooms): CSSProperties {
  const w = texelsAcross(page.w, page.h), cell = page.h / ROWS, { sets, unit } = digSpots(w, ROWS, inTexels(rooms, w, ROWS)), size = page.h < 500 ? 20 : 30;
  return { left: sets.x * cell - size / 2, top: (sets.y - 8 * unit) * cell - size / 2, width: size, height: size };
}

/** Where a wound of hers is said: over her head where she digs, else over the thing she took. */
function woundAt(page: Size, rooms: Rooms, dug: Dug | null, thing: { readonly x: number; readonly y: number }): { readonly x: number; readonly y: number } {
  if (dug === null) return thing;
  const w = texelsAcross(page.w, page.h), cell = page.h / ROWS, she = digsAt(dug, w, ROWS, inTexels(rooms, w, ROWS));
  return { x: she.x * cell, y: (she.y - 1.2 * she.tall) * cell };
}

/** A spot's button is the whole of it, the thing and its words. */
const pressed = (at: Spots): CSSProperties => ({ ...CARD_BUTTON, width: at.w, height: at.h, minHeight: at.h, display: "flex", flexDirection: "column", justifyContent: "flex-end", opacity: 1 });
const slab = (at: Spots): CSSProperties => ({ ...ON_SLAB, width: "100%", height: at.words, boxSizing: "border-box", flex: "none", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, padding: "4px 6px", textAlign: "center" });

/** One choice: its name, and under it what it costs and gives, as rules words. */
function SpotButton(props: { readonly c: EventChoiceView; readonly k: ActionKey | null; readonly at: Spots; readonly form: Form; readonly held: readonly string[] }) {
  const { c, at, held } = props;
  const f = LOOK[props.form], says = saysOf(c), tells = says ?? choiceLine(c);
  const words = { title: c.label, line: tells, ...namedIn(tells, held) }, tip = useTip(words);
  return (
    <ActionButton actionKey={props.k} reason={c.short ?? undefined} short={c.lacks} tip={tip} {...(c.walk ? { moveOn: "leave" } : {})} attrs={{ "data-choice": c.payload, ...dearAttrs(c.short), ...changes(c.deck ?? {}) }} style={pressed(at)}>
      <span style={slab(at)}>
        <span className="display" style={{ fontSize: f.title, lineHeight: 1.15, ...(props.k === null ? { opacity: 0.55 } : {}) }}>
          {c.label}
        </span>
        {says !== null && (
          <span data-words="rules" {...readsFirst(words)} style={{ fontSize: f.line, lineHeight: 1.32, textWrap: "balance" }}>
            <Named text={says} held={held} />
          </span>
        )}
      </span>
    </ActionButton>
  );
}
