// The Wood Chipper (mechanics/line/chipper.ts) on the page: a machine that stands in front of her in every fight, its
// hopper open until it has had this fight's card. A card of the hand is fed to it as one is played: dragged onto it, or
// picked up by a click and then the machine clicked, so no click alone ever spends one. While a card it takes is held, it
// is ringed and shows how many come out. It chews, the card gone into its hopper, and what comes out flies from its chute
// to her hand (beats.tsx); then its lid stays shut for the fight.

import type { CSSProperties, ReactNode } from "react";
import type { ActionKey, Legal, Rect } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { relicId } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { PARTS } from "../content/parts.ts";
import { partWords } from "../mechanics/line/parts.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import type { ChipperView } from "../mechanics/types.ts";
import type { FightLayout, Shape } from "./shape.tsx";
import { CONTROL, DROP, ZONE } from "./shape.tsx";
import type { PartPop } from "./pops.tsx";
import { KIND_INK } from "./skin.tsx";

const PART = "wood_chipper";
/** The pictures (client/skin/chippershots.ts), both in one frame: its height as a share of its width, and where the chute's mouth is in it. */
const PICTURE = { open: "thing/chipper", shut: "thing/chipper_fed", high: 286 / 320, mouth: { x: 0.03, y: 0.45 } } as const;
/** How wide it stands, as a share of her height. */
const WIDE = 0.86;
/** At rest it stands in the fight's own dark, as the people round it do: its picture is lit for a page. */
const NIGHT = "saturate(.55) brightness(.62) contrast(1.1)";

/** The act that feeds it this card now, or null: the card is not one it takes, or it has had its card. */
export function feedOf(legal: readonly Legal<Shape>[], uid: number): ActionKey | null {
  return legal.find((l) => l.action.t === "mech" && (l.key as string) === `mech:line:feed:${uid}`)?.key ?? null;
}

/** Where it stands: on the ground in front of her, as low as the lowest foe's soles, over her plate. */
function placeOf(l: Pick<FightLayout, "hero" | "foes">): Rect {
  const w = Math.round(l.hero.height * WIDE), h = Math.round(w * PICTURE.high);
  const ground = Math.min(l.hero.plate.y - 4, Math.max(...l.foes.map((f) => f.feet.y)) + 2);
  return { x: Math.round(l.hero.feet.x + l.hero.height * 0.5), y: Math.round(ground) - h, w, h };
}

const FRAMES = `@keyframes skate-chugs { 0%, 100% { transform: none } 50% { transform: translateY(1px) rotate(.5deg) } }
@keyframes skate-chews { 0% { transform: none } 8% { transform: scale(1.1, .86) } 20% { transform: scale(.94, 1.1) rotate(-3deg) } 32% { transform: scale(1.08, .92) rotate(3deg) } 44% { transform: scale(.95, 1.08) rotate(-3deg) } 58% { transform: scale(1.12, .9) } 72% { transform: scale(.92, 1.12) } 100% { transform: none } }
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

/** The words of the machine at rest: the part's own, or that it has had its card. */
const restLine = (fed: boolean): string => (fed ? "It has had its card. It's hungry again next fight." : partWords(PART, lineTuning(game)));

/**
 * The machine. `takes`: the act that feeds it the card held now, by a drag or picked up, or null; `picked`: the name of a
 * card picked up, whose next click may be on it; `over`: a card is held over it.
 */
export function Chipper(props: { readonly view: ChipperView; readonly layout: Pick<FightLayout, "hero" | "foes">; readonly pops: readonly PartPop[]; readonly takes: ActionKey | null; readonly picked: string | null; readonly over: boolean; readonly touch?: boolean }): ReactNode {
  const { view, takes, picked, over, touch = false } = props;
  const r = placeOf(props.layout);
  const chew = props.pops.filter((p) => p.relic === PART).at(-1);
  const lit = takes !== null;
  const tip = useTip(lit && picked !== null ? { title: `Feed it ${picked}`, line: `${touch ? "Tap" : "Click"} it. ${view.n} come out, each good for one free play, and ${picked} is gone for good.` } : { title: PARTS[PART].name, line: restLine(view.fed) }, { page: `r:${relicId(PART)}` });
  return (
    <>
      <div data-region="chipper" data-fed={view.fed} data-zone={ZONE.chipper} style={{ ...at(r), pointerEvents: "none", zIndex: lit || chew !== undefined ? "calc(var(--z-live) + 1)" : "var(--z-live)" }}>
        <style>{FRAMES}</style>
        {/* What it stands on is dark under it. */}
        <span aria-hidden="true" style={{ position: "absolute", left: "12%", right: "4%", bottom: -r.h * 0.05, height: r.h * 0.13, borderRadius: "50%", background: "radial-gradient(closest-side, var(--shadow), transparent)" }} />
        <div key={chew?.k ?? "still"} style={{ transformOrigin: "50% 100%", animation: chew !== undefined ? "skate-chews 900ms ease-in-out" : view.fed ? undefined : "skate-chugs 260ms ease-in-out infinite" }}>
          <div style={{ transformOrigin: "50% 100%", transform: over && lit ? "scale(1.14)" : undefined, transition: "transform 120ms", filter: lit ? "drop-shadow(0 0 7px var(--hot)) drop-shadow(0 0 2px var(--hot))" : `${NIGHT} drop-shadow(0 3px 4px var(--shadow))` }}>
            <Art artKey={view.fed ? PICTURE.shut : PICTURE.open} w={r.w} h={r.h} fit="contain" />
          </div>
        </div>
        {chew !== undefined && <Bits key={`bits:${chew.k}`} w={r.w} h={r.h} />}
        {lit && (
          <span className="display" aria-hidden="true" style={{ position: "absolute", left: "50%", bottom: "100%", transform: "translateX(-50%) rotate(-4deg)", padding: touch ? "1px 7px" : "2px 12px", background: "var(--ink)", color: "var(--paper)", border: "2px solid var(--hot)", fontSize: touch ? "var(--fs-lg)" : "var(--fs-xl)", lineHeight: 1.1, whiteSpace: "nowrap" }}>
            {`\u00d7${view.n}`}
          </span>
        )}
      </div>
      {!view.fed && <div data-drop={DROP.chipper} aria-hidden="true" style={{ ...at(r), pointerEvents: "none" }} />}
      {lit && picked !== null ? (
        <ActionButton actionKey={takes} tip={tip} control={CONTROL.feed} style={{ ...at(r), padding: 0, minWidth: 0, minHeight: 0, background: "transparent", border: "none", borderRadius: 10, cursor: "pointer", zIndex: "calc(var(--z-live) + 1)", outline: "3px solid var(--hot)", outlineOffset: 2 }}>
          {null}
        </ActionButton>
      ) : (
        <span {...tip} role="img" aria-label={`${PARTS[PART].name}. ${restLine(view.fed)}`} style={{ ...at(r), cursor: "help" }} />
      )}
    </>
  );
}
