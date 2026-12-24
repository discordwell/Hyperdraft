// While a card is dragged (SPEC §6.1 item 3): the two destinations light at
// once, the stage labelled PLAY and the case band's panel and clip labelled
// SPEND, and the one under the card turns solid. The card follows the
// pointer, except a card that names a target over the stage: it stands lifted
// in its place and the aim's rings and line (AimLayer) say where it goes, so
// it never covers the target's plate, bar or chips (screen look 1, defect 6).
// For such a card the rings are the play zone, so the stage gets no frame or
// label; the band's frame is drawn round its panel as drawn, its label beside
// it clear of any chip row: the frames and labels of the whole stage and the
// band's strip ran through Big Sal's chips (screen look 2, defect 10).

import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CardFaceView } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { Rect } from "../shared/layout/screens.ts";
import { Strike } from "../shared/ui/Sym.tsx";
import { Card } from "../shared/ui/card/Card.tsx";
import { aimedFace } from "../shared/ui/card/words.ts";
import { paced } from "../shared/app/pace.ts";
import { CARRIED, Carry, PARK_MS } from "./carry.ts";
import type { DragBack, DragState } from "./drag.ts";
import { answerFor } from "./answer.ts";
import { BACK_MS, dragOf, stopsHim } from "./drag.ts";
import { handPlaces } from "./hand-places.ts";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";

/** Whether a card is Paired as it lies in the hand: lifted out of it, it looks as it did there. */
const paired = (m: EncounterModel, uid: number): boolean => m.hand.some((h) => h.uid === uid && h.paired);

/** On a phone the letters of the raised card it is lifted out of (PhoneHand.tsx). */
const floor = (m: EncounterModel): number | undefined => (m.layout.phone === true ? 12 : undefined);

/** The case band's panel and every chip row on the stage, as drawn, in design pixels (none outside a page). */
function drawn(): { readonly panel: Rect | null; readonly rows: readonly Rect[] } {
  if (typeof document === "undefined") return { panel: null, rows: [] };
  const app = document.querySelector<HTMLElement>("[data-region=app]");
  if (app === null) return { panel: null, rows: [] };
  const a = app.getBoundingClientRect();
  const k = app.offsetWidth === 0 ? 1 : a.width / app.offsetWidth;
  const box = (e: Element): Rect => {
    const r = e.getBoundingClientRect();
    return { x: (r.left - a.left) / k, y: (r.top - a.top) / k, w: r.width / k, h: r.height / k };
  };
  const panel = document.querySelector("[data-band]");
  return { panel: panel === null ? null : box(panel), rows: [...document.querySelectorAll("[data-intent-of], [data-arrival-of], [data-tell], [data-scene-chips]")].map(box) };
}

/** The foot of a step's tile on the page, in design pixels; null outside a page. */
function footOf(step: string): number | null {
  const app = typeof document === "undefined" ? null : document.querySelector<HTMLElement>("[data-region=app]");
  const tile = app?.querySelector(`[data-step-key="${step}"]`);
  if (app == null || tile == null) return null;
  const a = app.getBoundingClientRect();
  return (tile.getBoundingClientRect().bottom - a.top) / (app.offsetWidth === 0 ? 1 : a.width / app.offsetWidth);
}

const meets = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** A card springing back from where it was let go to its place in the hand or the clip. */
function Back(props: { readonly m: EncounterModel; readonly back: DragBack; readonly home: Rect; readonly reduced: boolean }) {
  const { m, back, home } = props;
  const [landed, setLanded] = useState(props.reduced);
  useLayoutEffect(() => {
    const raf = requestAnimationFrame(() => setLanded(true));
    return () => cancelAnimationFrame(raf);
  }, [back.id]);
  const face = m.faceOf(back.uid);
  if (face === null) return null;
  const { r, rot, k, grab } = back.drawn ?? { r: { ...home, x: back.x, y: back.y }, rot: 0, k: 1, grab: { x: 0, y: 0 } };
  // Held by the spot it was taken by, so its box at its own size stands off from the one drawn by what it grew.
  const p = landed ? { x: home.x, y: home.y, rot: 0, k: 1 } : { x: r.x - grab.x * (1 - k), y: r.y - grab.y * (1 - k), rot, k };
  return (
    <div data-springing={back.uid} style={{ position: "absolute", left: 0, top: 0, transformOrigin: `${grab.x}px ${grab.y}px`, transform: `translate(${p.x}px, ${p.y}px) rotate(${p.rot}deg) scale(${p.k})`, transition: props.reduced ? undefined : `transform ${paced(BACK_MS)}ms cubic-bezier(.2, 1.3, .4, 1)`, zIndex: "var(--z-flight)", pointerEvents: "none" }}>
      <Card face={face} act={m.act} w={home.w} h={home.h} trueSize typeWord={false} paired={paired(m, back.uid)} textFloor={floor(m)} />
    </div>
  );
}

/** The card in the air, or standing over its slot while it is aimed (carry.ts). */
function Carried(props: { readonly m: EncounterModel; readonly d: DragState; readonly face: CardFaceView; readonly parked: Rect | null; /** Over a step: the foot of its tile. The card hangs under it, so that he sees which one lights. */ readonly under: number | null }) {
  const store = useStore();
  const { m, d, parked, under } = props;
  const box = useRef<HTMLDivElement>(null);
  const size = m.layout.card;
  const carry = useRef<Carry | null>(null);
  if (carry.current === null) carry.current = new Carry({ x: d.x - d.grab.x, y: d.y - d.grab.y, k: d.k }, store.clock.now(), paced(CARRIED.ms));
  const k = parked === null ? CARRIED.k : parked.w / size.w;
  const to = parked === null ? { x: d.x - d.grab.x, y: d.y - d.grab.y, k } : { x: parked.x - d.grab.x * (1 - k), y: parked.y - d.grab.y * (1 - k), k };
  if (parked === null && under !== null) to.y = Math.max(to.y, under + 8 * m.layout.u - d.grab.y * (1 - k));
  const off = parked !== null || under !== null;
  const latest = useRef({ to, off });
  latest.current = { to, off };
  const draw = () => {
    const p = carry.current!.step(latest.current.to, latest.current.off, store.clock.now(), paced(PARK_MS));
    dragOf(store).drawn = { r: { x: p.x + d.grab.x * (1 - p.k), y: p.y + d.grab.y * (1 - p.k), w: size.w * p.k, h: size.h * p.k }, rot: p.lean, k: p.k, grab: d.grab };
    if (box.current !== null) box.current.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.lean}deg) scale(${p.k})`;
  };
  useLayoutEffect(draw);
  useLayoutEffect(() => {
    let on = true;
    store.clock.loop(() => {
      if (on) draw();
      return on;
    });
    return () => void (on = false);
    // One loop for as long as the card is held; it reads the newest place.
  }, []);
  return (
    <div ref={box} data-dragged={d.uid} data-parked={parked === null ? undefined : "true"} style={{ position: "absolute", left: 0, top: 0, transformOrigin: `${d.grab.x}px ${d.grab.y}px`, boxShadow: parked === null ? "var(--shadow-hard)" : "0 0 0 3px var(--aim-ring), var(--shadow-hard)", borderRadius: "var(--radius-card)" }}>
      <Card face={props.face} act={m.act} w={size.w} h={size.h} trueSize typeWord={false} paired={paired(m, d.uid)} textFloor={floor(m)} />
    </div>
  );
}

/** Over a man whose move the card stops: said on his chest, in the room's own word where it has one, as SPEND is beside the case, so that it is not taken for a play. A blow stops him in his slot alone, and there the slot lights, not he. */
function StopLabel(props: { readonly m: EncounterModel; readonly uid: number; readonly ahead: boolean }) {
  const { m, uid } = props;
  const a = answerFor(m, uid, props.ahead);
  const i = m.pv.enemies.findIndex((e) => e.uid === uid);
  const feet = m.layout.enemyFeet[i];
  if (feet === undefined) return null;
  return (
    <span className="enc-zone-label" data-zone-label="answer" data-hot="true" style={{ position: "absolute", left: feet.x, top: feet.y - (m.layout.enemyDrawn[i] ?? m.layout.figureH) * 0.5, transform: "translate(-50%, -50%)", marginTop: 0, zIndex: "var(--z-preview)", whiteSpace: "nowrap" }}>
      {(a !== null && a.symbol !== null ? a.does?.name : undefined)?.toUpperCase() ?? "STOP"}
    </span>
  );
}

export function DragLayer(props: { readonly m: EncounterModel; readonly spendable: ReadonlySet<number>; readonly parked: Rect | null; readonly reduced: boolean }) {
  const store = useStore();
  const snap = useSnap();
  const drag = dragOf(store);
  const d = useSyncExternalStore(drag.subscribe, drag.get, drag.get);
  const back = useSyncExternalStore(drag.subscribe, drag.getBack, drag.getBack);
  const { m } = props;
  if (d === null) {
    if (back === null) return null;
    const slot = back.from === "hand" ? handPlaces(store).of(m).get(back.uid) : m.layout.clipSlots[snap.staging.spend.indexOf(back.uid)];
    return slot === undefined ? null : <Back m={m} back={back} home={back.from === "hand" ? slot : { ...slot, w: m.layout.card.w, h: m.layout.card.h }} reduced={props.reduced} />;
  }
  const l = m.layout;
  const face = aimedFace(m.faceOf(d.uid), stopsHim(d.zone) ? null : d.target);
  const options = m.playsOf(d.uid);
  const targeted = options.some((o) => o.target !== null);
  const canSpend = d.from === "hand" && props.spendable.has(d.uid);
  const page = drawn();
  const panel = page.panel ?? { x: l.band.x, y: l.band.y, w: l.band.h * 3, h: l.band.h };
  const frame = { x: panel.x - 4, y: panel.y - 4, w: panel.w + 8, h: panel.h + 8 };
  // SPEND beside the panel, past any chip row standing there.
  const label = { x: frame.x + frame.w + 10, y: frame.y + frame.h / 2 - 20, w: 100 * l.u, h: 40 };
  for (const r of [...page.rows].sort((a, b) => a.x - b.x)) if (meets(label, r)) label.x = r.x + r.w + 10;
  return (
    <div data-region="drag" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "var(--z-flight)" }}>
      {!targeted && (
        <div className="enc-zone enc-zone-play" data-zone="play" data-hot={d.zone === "play" ? "true" : undefined} style={at({ x: l.stage.x + 8, y: l.stage.y + 8, w: l.stage.w - 16, h: l.stage.h - 16 })}>
          {!stopsHim(d.zone) && (
            <span className="enc-zone-label" data-no-play={options.length === 0 ? "true" : undefined}>
              PLAY ▲{options.length === 0 && <Strike />}
            </span>
          )}
        </div>
      )}
      {stopsHim(d.zone) && !targeted && d.target !== null && <StopLabel m={m} uid={d.target} ahead={d.zone === "ahead"} />}
      {canSpend && (
        <>
          <div className="enc-zone enc-zone-band" data-zone="spend" data-hot={d.zone === "spend" ? "true" : undefined} style={at(frame)} />
          <span className="enc-zone-label" data-zone-label="spend" data-hot={d.zone === "spend" ? "true" : undefined} style={{ position: "absolute", left: label.x, top: label.y, marginTop: 0, zIndex: "var(--z-preview)" }}>
            SPEND ▸
          </span>
          <div className="enc-zone enc-zone-clip" data-zone="spend" data-hot={d.zone === "spend" ? "true" : undefined} style={at({ x: l.clip.x - 4, y: l.clip.y - 4, w: l.clip.w + 8, h: l.endTurn.y - l.clip.y })}>
            <span className="enc-zone-label">SPEND ▸</span>
          </div>
        </>
      )}
      {face !== null && <Carried key={d.uid} m={m} d={d} face={face} parked={props.parked} under={d.step == null ? null : footOf(d.step)} />}
    </div>
  );
}
