// The Wood Chipper (mechanics/line/chipper.ts) on the page: a machine that stands in front of her in every fight, its
// hopper open until it has had this fight's card. A card of the hand is fed to it as one is played: dragged onto it, or
// picked up by a click and then the machine clicked, so no click alone ever spends one. While a card it takes is held, its
// front is down and it shows how many come out. The card goes down its hopper a bite at a time, and what comes out flies
// from there to her hand (beats.tsx); then its lid stays shut for the fight. The stage draws the machine itself
// (skin/cutouts/chipper.ts); a page with no 3D has its picture.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useSyncExternalStore } from "react";
import type { ActionKey, CardFace, Legal, Rect } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { relicId } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { PARTS } from "../content/parts.ts";
import { partWords } from "../mechanics/line/parts.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import type { ChipperView } from "../mechanics/types.ts";
import { machine, onStage } from "./machine.ts";
import type { FightLayout, Shape } from "./shape.tsx";
import { CONTROL, DRAWN_SHARE, DROP, FEET_DROP, ZONE } from "./shape.tsx";
import type { PartPop } from "./pops.tsx";
import { KIND_INK } from "./skin.tsx";
import { faceOf, type HandCard } from "./table.tsx";
import { TakesRing, type Takes } from "./takes.tsx";

const PART = "wood_chipper";
/** The pictures (art/painted/pages.py): each `wide` times the machine's own width, for the heap under its neck, and `high` of its own; `mouth`: where the machine's neck ends, as shares of its place. */
const PICTURE = { open: "thing/chipper", shut: "thing/chipper_fed", wide: 1.4, high: 125 / 140, mouth: { x: 0.09, y: 0.49 } } as const;
/** How high it is, of its width. */
const HIGH = 0.9;
/** How wide it stands, as a share of her height. */
const WIDE = 0.86;
/** Its hopper's mouth, as shares of its place: the middle, the lip a card goes down behind, and how wide a card stands in it. */
const MOUTH = { x: 0.54, lip: 0.07, card: 0.44 } as const;
/** How far its open lid stands over it, of its height. */
const LID = 0.24;
/** The size a card is drawn at before it is made as small as the mouth. */
const MEAL = { w: 150, h: 210 } as const;

/** On the machine while a card is up that it won't have: a press there is no press on the stage behind it. */
export const REFUSES = "data-refuses";

/** The act that feeds it this card now, or null: the card is not one it takes, or it has had its card. */
export function feedOf(legal: readonly Legal<Shape>[], uid: number): ActionKey | null {
  return legal.find((l) => l.action.t === "mech" && (l.key as string) === `mech:line:feed:${uid}`)?.key ?? null;
}

/** The face of the card held, for the machine to eat; null with none. */
export function mealOf(hand: readonly HandCard[], uid: number | null): CardFace | null {
  const h = uid === null ? undefined : hand.find((x) => x.uid === uid);
  return h === undefined ? null : faceOf(h);
}

/** How far in front of the foes' row it stands, down the page, of her height. */
const NEARER = 0.03;

/** Where it stands: on the ground in front of her, a little nearer than the lowest foe's soles, over the kerb. */
export function placeOf(l: Pick<FightLayout, "hero" | "foes" | "kerb">): Rect {
  const w = Math.round(l.hero.height * WIDE), h = Math.round(w * HIGH);
  const ground = Math.min(l.kerb.y - 4, Math.max(...l.foes.map((f) => f.feet.y - FEET_DROP * DRAWN_SHARE * f.height)) + l.hero.height * NEARER);
  return { x: Math.round(l.hero.feet.x + l.hero.height * 0.5), y: Math.round(ground) - h, w, h };
}

const FRAMES = `@keyframes skate-chugs { 0%, 100% { transform: none } 50% { transform: translateY(1px) rotate(.5deg) } }
@keyframes skate-chews { 0% { transform: none } 8% { transform: scale(1.1, .86) } 20% { transform: scale(.94, 1.1) rotate(-3deg) } 32% { transform: scale(1.08, .92) rotate(3deg) } 44% { transform: scale(.95, 1.08) rotate(-3deg) } 58% { transform: scale(1.12, .9) } 72% { transform: scale(.92, 1.12) } 100% { transform: none } }
@keyframes skate-eaten { 0% { transform: translateY(-6%) } 8% { transform: none } 14% { transform: translateY(24%) rotate(-5deg) } 30% { transform: translateY(26%) rotate(4deg) } 38% { transform: translateY(50%) rotate(6deg) } 54% { transform: translateY(52%) rotate(-4deg) } 62% { transform: translateY(76%) rotate(-7deg) } 78% { transform: translateY(78%) rotate(3deg) } 90%, 100% { transform: translateY(112%) } }
@keyframes skate-bit { 0% { opacity: 0; transform: none } 12% { opacity: 1 } 70% { opacity: 1 } 100% { opacity: 0; transform: translate(var(--dx), var(--dy)) rotate(var(--turn)) } }`;

/** What flies out of the chute as it chews: each bit its colour, and how far it goes across and down, as shares of the machine. */
const BITS = Array.from({ length: 14 }, (_, i) => ({ ink: Object.values(KIND_INK)[i % 4]!, dx: -(0.2 + ((i * 37) % 60) / 100), dy: -0.45 + ((i * 53) % 110) / 100, turn: 180 + ((i * 97) % 540), wait: (i % 7) * 60 }));

function Bits(props: { readonly w: number; readonly h: number }): ReactNode {
  const { w, h } = props;
  const size = Math.max(4, Math.round(w * 0.05));
  return BITS.map((b, i) => (
    <span key={i} style={{ position: "absolute", left: w * PICTURE.mouth.x, top: h * PICTURE.mouth.y, width: size * 1.6, height: size, background: b.ink, opacity: 0, animation: `skate-bit 620ms ${b.wait}ms ease-out`, "--dx": `${Math.round(b.dx * w)}px`, "--dy": `${Math.round(b.dy * h)}px`, "--turn": `${b.turn}deg` } as CSSProperties} />
  ));
}

/** The card it was fed, going down behind the hopper's lip in four bites. */
function Eaten(props: { readonly face: CardFace; readonly w: number; readonly h: number }): ReactNode {
  const k = (props.w * MOUTH.card) / MEAL.w;
  return (
    <div aria-hidden="true" style={{ position: "absolute", left: props.w * MOUTH.x - (MEAL.w * k) / 2, top: props.h * MOUTH.lip - MEAL.h * k, width: MEAL.w * k, height: MEAL.h * k, clipPath: "inset(-100% -60% 0 -60%)" }}>
      <div style={{ width: MEAL.w, height: MEAL.h, transformOrigin: "0 0", transform: `scale(${k})` }}>
        <div style={{ transformOrigin: "50% 100%", transform: "translateY(112%)", animation: "skate-eaten 640ms linear" }}>
          <Card face={props.face} w={MEAL.w} h={MEAL.h} zone="chipper" playable={false} kindWord={false} />
        </div>
      </div>
    </div>
  );
}

/** The words of the machine at rest: the part's own, or that it has had its card. */
const restLine = (fed: boolean): string => (fed ? "It has had its card. It's hungry again next fight." : partWords(PART, lineTuning(game)));

/**
 * The machine. `takes`: the act that feeds it the card held now, by a drag or picked up, or null; `mark`: how it is marked for that; `picked`: the name of a
 * card picked up, whose next click may be on it; `over`: a card is held over it; `meal`: the face of the card held.
 */
export function Chipper(props: { readonly view: ChipperView; readonly layout: Pick<FightLayout, "stage" | "hero" | "foes" | "kerb">; readonly pops: readonly PartPop[]; readonly takes: ActionKey | null; readonly mark: Takes | null; readonly picked: string | null; readonly over: boolean; readonly meal: CardFace | null; readonly touch?: boolean }): ReactNode {
  const { view, takes, picked, over, touch = false } = props;
  const r = placeOf(props.layout);
  // What a card can be let go on: the machine, its open lid, and the air over its mouth.
  const reach = { ...r, y: Math.round(r.y - r.h * LID), h: Math.round(r.h * (1 + LID)) };
  const chew = props.pops.filter((p) => p.relic === PART).at(-1);
  const lit = takes !== null;
  // A card is up that it won't have: it stands over the stage, which waits for that card.
  const refuses = !lit && picked !== null && !view.fed;
  // The last card it could have had: it is in no pile by the time it is chewed.
  const meal = useRef<CardFace | null>(null);
  if (lit && props.meal !== null) meal.current = props.meal;
  const { stage } = props.layout;
  const foot = { x: (r.x + r.w / 2 - stage.x) / stage.w, y: (r.y + r.h - stage.y) / stage.h };
  const high = r.h / stage.h;
  const wide = stage.w / stage.h;
  useEffect(() => {
    machine.stands = { foot, high, wide };
    return () => void (machine.stands = null);
  }, [foot.x, foot.y, high, wide]);
  useEffect(() => void Object.assign(machine, { fed: view.fed, open: !lit ? "no" : over ? "wide" : "yes" }), [view.fed, lit, over]);
  useEffect(() => void (machine.chews = chew === undefined ? null : {}), [chew?.k]);
  const drawn = useSyncExternalStore(onStage.subscribe, onStage.now, () => false);
  const tip = useTip(lit && picked !== null ? { title: `Feed it ${picked}`, line: `${touch ? "Tap" : "Click"} it. ${view.n} come out, each good for one free play, and ${picked} is gone for good.` } : { title: PARTS[PART].name, line: restLine(view.fed) }, { page: `r:${relicId(PART)}` });
  return (
    <>
      <div data-region="chipper" data-fed={view.fed} style={{ ...at(r), pointerEvents: "none", zIndex: lit || chew !== undefined ? "calc(var(--z-live) + 1)" : "var(--z-live)" }}>
        <style>{FRAMES}</style>
        {/* Where a card flies to, and what comes out flies from: its mouth. */}
        <div data-zone={ZONE.chipper} style={{ position: "absolute", left: r.w * (MOUTH.x - MOUTH.card / 2), top: r.h * MOUTH.lip - r.w * MOUTH.card, width: r.w * MOUTH.card, height: r.w * MOUTH.card }} />
        {props.mark !== null && <TakesRing place={DROP.chipper} at={{ x: r.w * 0.5, y: r.h * 0.96 }} wide={r.w * 1.1} takes={props.mark} phone={touch} />}
        {!drawn && (
          <>
            {/* What it stands on is dark under it. */}
            <span aria-hidden="true" style={{ position: "absolute", left: "12%", right: "4%", bottom: -r.h * 0.05, height: r.h * 0.13, borderRadius: "50%", background: "radial-gradient(closest-side, var(--shadow), transparent)" }} />
            <div key={chew?.k ?? "still"} style={{ position: "absolute", inset: 0, transformOrigin: "50% 100%", animation: chew !== undefined ? "skate-chews 900ms ease-in-out" : view.fed ? undefined : "skate-chugs 260ms ease-in-out infinite" }}>
              <div style={{ position: "absolute", left: (r.w * (1 - PICTURE.wide)) / 2, bottom: 0, transformOrigin: "50% 100%", transform: over && lit ? "scale(1.14)" : undefined, transition: "transform 120ms", filter: lit ? "drop-shadow(0 0 7px var(--hot)) drop-shadow(0 0 2px var(--hot))" : undefined }}>
                <Art artKey={view.fed ? PICTURE.shut : PICTURE.open} w={r.w * PICTURE.wide} h={r.w * PICTURE.wide * PICTURE.high} fit="contain" />
              </div>
            </div>
            {chew !== undefined && <Bits key={`bits:${chew.k}`} w={r.w} h={r.h} />}
          </>
        )}
        {chew !== undefined && meal.current !== null && <Eaten key={`meal:${chew.k}`} face={meal.current} w={r.w} h={r.h} />}
        {lit && (
          <span className="display" aria-hidden="true" style={{ position: "absolute", left: "50%", bottom: r.h * (1 + LID), transform: "translateX(-50%) rotate(-4deg)", padding: touch ? "1px 7px" : "2px 12px", background: "var(--ink)", color: "var(--paper)", border: "2px solid var(--hot)", fontSize: touch ? "var(--fs-lg)" : "var(--fs-xl)", lineHeight: 1.1, whiteSpace: "nowrap" }}>
            {`\u00d7${view.n}`}
          </span>
        )}
      </div>
      {!view.fed && <div data-drop={DROP.chipper} aria-hidden="true" style={{ ...at(reach), pointerEvents: "none" }} />}
      {lit && picked !== null ? (
        <ActionButton actionKey={takes} tip={tip} control={CONTROL.feed} style={{ ...at(reach), padding: 0, minWidth: 0, minHeight: 0, background: "transparent", border: "none", borderRadius: 10, cursor: "pointer", zIndex: "calc(var(--z-live) + 1)", outline: `3px ${over ? "solid" : "dashed"} var(--hot)`, outlineOffset: 2 }}>
          {null}
        </ActionButton>
      ) : (
        <span {...tip} {...(refuses ? { [REFUSES]: "" } : {})} role="img" aria-label={`${PARTS[PART].name}. ${restLine(view.fed)}`} style={{ ...at(refuses ? reach : r), cursor: "help", ...(refuses ? { zIndex: "calc(var(--z-live) + 1)" } : {}) }} />
      )}
    </>
  );
}
