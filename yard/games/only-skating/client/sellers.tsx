// The run's first parts and the gods' first gifts, on one page under the oldest rail (the home; packet 7): who sells what
// is told by where it stands. Wheels stands over her tray with the parts in it, one of them for the taking; Velvet sits
// over the gods' plate with their gifts in it, each with its price on it; and one way out stands between the two, under
// both, which turns down whatever is left. Every tray is one piece, its things side by side on it, so the page reads as two people and a
// road, not as seven boxes. What a gift's price leaves out here (the next act's, how many of a trick her deck holds, the
// deal in words) is on its explanation and up close (offer.tsx). On a phone the same page lies on its side: each seller
// beside her tray, its things one under another.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useState } from "react";
import type { ActionKey, Legal, Rect } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { story } from "../bible/story.ts";
import { cellStyle, picStyle, useLit } from "./cell.tsx";
import type { CloseUp } from "./closer.tsx";
import { BARE, LookAt, PartPicture, WithCloser } from "./closer.tsx";
import type { Fit } from "../mechanics/line/fit.ts";
import { FitStrip, fitsOf } from "./fit.tsx";
import { PageLife } from "./living-page.tsx";
import { GODS_INK, GiftCell, GodsHead, TRAY_HEAD, TrayHead, blessingCloser, deckTricks, offerParts } from "./offer.tsx";
import type { Shape, SkateObs } from "./shape.tsx";
import { ART, offerOf } from "./shape.tsx";

/**
 * A figure final's canvas, width for height (the look stands each figure at the foot of a canvas a little narrower than
 * tall, the room over its head left empty); each person's `shows` is the share of its canvas's height, from the foot,
 * that holds the figure, read off the look's finals (char.mentor.idle, char.villain.sit; 2026-12-20).
 */
export const PERSON_CANVAS = { aspect: 0.85 } as const;

/**
 * The home's people, each by the look's final in its pose, and who it is when pointed at (T7 r2, first-timer 4: at the
 * first offer nobody on the screen was named, and Velvet read as the one offering, with nothing to say she sells the dark
 * gods' gifts). Velvet's shadow lies on the flags bigger than she is (story 7.5; packet 5, `velvet-shadow`). `body` is
 * how far across her canvas she herself is (Wheels pulls her cart behind her).
 */
export const HOME_PEOPLE = {
  wheels: { id: "mentor", pose: "idle", who: "She runs the cart.", shadow: false, shows: 0.66, body: 0.79 },
  velvet: { id: "villain", pose: "sit", who: "She sells the dark gods' blessings, to anybody.", shadow: true, shows: 0.8, body: 0.55 },
} as const;

/** A person of the stash, standing on its ground: named when pointed at, never a control. */
function HomePerson(props: { readonly id: string; readonly pose: string; readonly who: string; readonly shadow: boolean; readonly shows: number; readonly box: CSSProperties; readonly w: number; readonly h: number }) {
  const name = story.cast.find((c) => c.id === props.id)?.name ?? props.id;
  // Not focusable: a picture, never a control (dress is never drawn as one).
  const tip = useTip({ title: name, line: props.who }, { focusable: false });
  const key = `char/${props.id}/${props.pose}`;
  const canvasH = Math.round(props.h / props.shows);
  const figure = (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, bottom: 0, width: props.w, height: canvasH }}>
        <Art artKey={key} w={props.w} h={canvasH} fit="contain" style={{ objectPosition: "50% 100%" }} />
      </div>
    </div>
  );
  return (
    <div {...tip} data-person={props.id} style={{ position: "absolute", width: props.w, height: props.h, pointerEvents: "auto", ...props.box }}>
      {props.shadow && (
        // Her shadow, thrown up the wall behind her by the low light: her own figure, black, half again her size.
        <div aria-hidden="true" data-shadow-of={props.id} style={{ position: "absolute", inset: 0, transformOrigin: "50% 100%", transform: "translateX(-26%) scale(1.6) skewX(10deg)", filter: "brightness(0) blur(2px)", opacity: 0.75, pointerEvents: "none" }}>
          {figure}
        </div>
      )}
      {figure}
    </div>
  );
}

/** One of them, `h` tall, her feet at `feet` and herself `x` across. */
export function Person(props: { readonly who: Omit<(typeof HOME_PEOPLE)[keyof typeof HOME_PEOPLE], "shadow"> & { readonly shadow: boolean }; readonly x: number; readonly feet: number; readonly h: number }) {
  const p = props.who, w = Math.round((props.h / p.shows) * PERSON_CANVAS.aspect);
  return <HomePerson id={p.id} pose={p.pose} who={p.who} shadow={p.shadow} shows={p.shows} w={w} h={props.h} box={{ top: props.feet - props.h, left: Math.round(props.x - w * p.body) }} />;
}

/** What a page of the two sellers measures, in its own room under the bar: the way out's band, a tray's height on a desk, the page's edge and the room between the trays; and on a phone, the strip each seller stands in. */
const DESK = { way: 92, tray: 356 + TRAY_HEAD.desk, edge: 28, between: 52, wide: 300 } as const;
const HAND = { way: 56, edge: 8, between: 8, seller: 92 } as const;

/** The first parts and the first gifts, each on its seller's side, and the one way past both. */
export function Sellers(props: { readonly o: SkateObs; readonly parts: readonly { readonly relic: string; readonly name: string; readonly text: string }[]; readonly legal: readonly Legal<Shape>[]; readonly room: { readonly w: number; readonly h: number }; /** The run bar's height, over it. */ readonly top: number }) {
  const { o, parts, legal, top } = props;
  const phone = useForm() === "phone";
  const w = props.room.w, h = props.room.h - top;
  const listed = offerOf(o);
  const { blessings: gifts, walk } = offerParts(listed);
  const keep = (relic: string): ActionKey | null => legal.find((l) => l.action.t === "takeRelic" && l.action.relic === relic)?.key ?? null;
  const leave = legal.find((l) => l.action.t === "leaveRelic")?.key ?? null;
  const fit = fitsOf(o);
  const at = phone ? HAND : DESK;
  const inner = w - 2 * at.edge - at.between - (phone ? 2 * HAND.seller : 0);
  // Three parts want more of the page than two gifts, whose words stand beside their pictures.
  const partsW = Math.round(inner * (gifts.length === 0 ? 1 : phone ? 0.5 : 0.52)), giftsW = inner - partsW;
  const trayH = phone ? h - at.way - at.edge : Math.min(DESK.tray, h - at.way - 180), trayY = h - at.way - trayH;
  const left = at.edge + (phone ? HAND.seller : 0), right = left + partsW + at.between;
  const rect: Rect = { x: right, y: trayY, w: giftsW, h: trayH };
  const offer = { offer: listed, gods: o.gods, act: o.run.act, deck: deckTricks(o), rect };
  const tall = phone ? Math.round(h * 0.86) : trayY - 10;
  const tray = (x: number, wide: number, look: CSSProperties, name: string, head: ReactNode, things: ReactNode) => (
    <div data-region={name} style={{ position: "absolute", left: x, top: trayY, width: wide, height: trayH, display: "flex", flexDirection: "column", borderRadius: "var(--radius)", boxSizing: "border-box", overflow: "hidden", ...look }}>
      {head}
      <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: phone ? "column" : "row" }}>{things}</div>
    </div>
  );
  const partClose = (key: string): CloseUp | null => {
    const p = parts.find((x) => keep(x.relic) === key);
    return p === undefined ? null : { key, show: { picture: <PartPicture art={ART.part(p.relic)} />, name: p.name, text: p.text, under: <FitStrip fit={fit(p.relic)} left /> }, take: "Take it" };
  };
  return (
    <WithCloser
      room={props.room}
      zone="offer"
      find={(key) => blessingCloser(offer, key) ?? partClose(key)}
      page={(look) => (
        <div data-region="reward" style={{ position: "absolute", left: 0, top, width: w, height: h, overflow: "hidden" }}>
          <div data-region="home" aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <Art artKey={ART.home} w={w} h={h} fit="cover" />
            <PageLife on="reward" />
            <Person who={HOME_PEOPLE.wheels} x={phone ? HAND.seller * 0.52 : left + partsW * 0.56} feet={phone ? h - 14 : trayY + 6} h={tall} />
            <Person who={HOME_PEOPLE.velvet} x={phone ? w - HAND.seller * 0.52 : right + giftsW * 0.5} feet={phone ? h - 14 : trayY + 6} h={tall} />
          </div>
          {tray(left, partsW, WHEELS_TRAY, "options", <TrayHead phone={phone} ink="var(--game-iron-edge)">{ONE_FREE}</TrayHead>, <Parts parts={parts} keep={keep} fit={fit} wide={partsW / parts.length} phone={phone} onLook={look} />)}
          {gifts.length > 0 &&
            tray(
              right,
              giftsW,
              GODS_TRAY,
              "offer",
              <GodsHead gods={o.gods} act={o.run.act} gifts={gifts.length} phone={phone} />,
              gifts.map((g, i) => <GiftCell key={g.id} id={g.id} view={g.view} gods={o.gods} act={o.run.act} deck={offer.deck} wide={giftsW / gifts.length} phone={phone} first={i === 0} onLook={look} />),
            )}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: at.way, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
            <WayOut leave={leave} walk={walk} phone={phone} />
          </div>
        </div>
      )}
    />
  );
}

const TRAY = (edge: string, ground: string): CSSProperties => ({ background: `linear-gradient(color-mix(in srgb, ${ground} 92%, transparent), color-mix(in srgb, var(--ink) 94%, transparent))`, border: `var(--stroke-hair) solid color-mix(in srgb, ${edge} 45%, transparent)`, borderTop: `4px solid ${edge}`, boxShadow: "0 10px 30px color-mix(in srgb, var(--ink) 80%, transparent)" });
const WHEELS_TRAY = TRAY("var(--game-iron-edge)", "var(--game-slate)");
const GODS_TRAY = TRAY(GODS_INK, "var(--game-gods-ground)");

/** On the head of Wheels's tray: one of what is in it is hers, for nothing. */
const ONE_FREE = "Take one. It's free.";
/** On the head of a prize of several parts. */
const ONE = "Take one.";

const TILL_THE_END = "It works for the rest of the run.";

type Part = { readonly relic: string; readonly name: string; readonly text: string };
type PartsProps = { readonly fit: (relic: string) => Fit | null; readonly keep: (relic: string) => ActionKey | null; readonly wide: number; readonly phone: boolean; /** On the wall and not in a tray. */ readonly hung?: boolean; /** A press brings it up close first; absent, a press takes it. */ readonly onLook?: (key: string) => void };

/** Parts in a tray, one of them for the taking: while one is lit the others go back into the dark, since to take it is to leave them. */
function Parts(props: PartsProps & { readonly parts: readonly Part[] }) {
  const [lit, setLit] = useState<string | null>(null);
  return props.parts.map((p, i) => <PartCell key={p.relic} {...props} part={p} nth={i} back={lit !== null && lit !== p.relic} onLit={(on) => setLit(on ? p.relic : null)} />);
}

/** The parts a fight pays, `wide` across; a press takes one. On a desk each hangs from a bolt in the wall (views.tsx `Wall`), its words on tape under it; on a phone they lie in a tray, one under another. */
export function PrizeTray(props: Omit<PartsProps, "wide" | "onLook"> & { readonly parts: readonly Part[]; readonly wide: number }) {
  const { wide, ...rest } = props;
  if (!props.phone)
    return (
      <div data-region="options" className="col" style={{ width: wide, flexShrink: 0, alignItems: "center", gap: 10 }}>
        {props.parts.length > 1 && <span className="display" style={{ fontSize: "var(--fs-xl)", lineHeight: 1, textShadow: "0 2px 0 var(--game-ink)" }}>{ONE}</span>}
        <div style={{ display: "flex", width: "100%", gap: HUNG.gap }}>
          <Parts {...rest} hung wide={(wide - HUNG.gap * (props.parts.length - 1)) / props.parts.length} />
        </div>
      </div>
    );
  return (
    <div data-region="options" style={{ width: wide, flexShrink: 0, boxSizing: "border-box", borderRadius: "var(--radius)", overflow: "hidden", ...WHEELS_TRAY }}>
      {props.parts.length > 1 && (
        <TrayHead phone={props.phone} ink="var(--game-iron-edge)">
          {ONE}
        </TrayHead>
      )}
      <div style={{ display: "flex", flexDirection: props.phone ? "column" : "row" }}>
        <Parts {...rest} wide={props.phone ? wide : wide / props.parts.length} />
      </div>
    </div>
  );
}

/** On the wall: a part's picture, the bolt it hangs from, how far that reaches into it, the room between two of them. */
const HUNG = { px: 200, bolt: 56, over: 26, gap: 40 } as const;
/** How each of them hangs askew, in degrees. */
const HANGS = [-2, 1.4, -1.2, 2] as const;
/** A strip of tape with a part's words on it. */
const TAPED: CSSProperties = { boxSizing: "border-box", width: "100%", padding: "10px 18px 12px", background: "var(--game-tape)", color: "var(--game-tape-ink)", boxShadow: "0 3px 6px var(--shadow)", clipPath: "polygon(0 6%, 1.2% 0, 100% 0, 99% 30%, 100% 62%, 98.800% 100%, 0.6% 100%, 0 70%, 1% 38%)" };

/** A part in a tray, the whole of its cell the control that brings it up close, where it is taken, or that takes it. */
function PartCell(props: PartsProps & { readonly part: Part; readonly nth: number; readonly back: boolean; readonly onLit: (on: boolean) => void }) {
  const { part: p, phone, back, onLit, onLook } = props;
  const [on, lit] = useLit(onLit);
  const k = props.keep(p.relic);
  const small = phone || props.wide < 220;
  const px = phone ? 60 : small ? 104 : 160;
  const style: CSSProperties = { ...BARE, flex: 1, minWidth: 0, color: "inherit", display: "flex", flexDirection: phone ? "row" : "column", alignItems: "center", justifyContent: "flex-start", gap: phone ? 10 : 8, padding: phone ? "2px 8px" : "16px 14px 10px", textTransform: "none", whiteSpace: "normal", textAlign: phone ? "left" : "center", transition: "filter 120ms", ...(back ? { filter: "brightness(0.5)" } : {}) };
  const said = useTip({ title: `Take ${p.name}`, line: TILL_THE_END }, { page: `r:${p.relic}` });
  if (props.hung === true)
    return (
      <div {...lit} data-offer={ART.part(p.relic)} style={{ flex: "1 1 0", minWidth: 0, display: "flex" }}>
        <ActionButton actionKey={k} tip={said} moveOn="relic" style={{ ...style, gap: 0, padding: 0 }}>
          <span aria-hidden="true" style={{ display: "flex", flexDirection: "column", alignItems: "center", rotate: `${on ? 0 : HANGS[props.nth % HANGS.length]}deg`, transformOrigin: `50% ${HUNG.bolt / 2}px`, transition: "rotate 120ms ease-out" }}>
            <span style={{ position: "relative", zIndex: 1, width: HUNG.bolt, height: HUNG.bolt, marginBottom: -HUNG.over }}>
              <Art artKey="thing/bolt" w={HUNG.bolt} h={HUNG.bolt} fit="contain" />
            </span>
            <span style={{ ...picStyle(on, HUNG.px), borderRadius: 14, border: "5px solid var(--game-ink)", boxSizing: "border-box", boxShadow: "0 8px 14px var(--shadow)" }}>
              <Art artKey={ART.part(p.relic)} w={HUNG.px - 10} h={HUNG.px - 10} fit="contain" />
            </span>
          </span>
          <span style={{ ...TAPED, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, marginTop: 14, rotate: `${-HANGS[props.nth % HANGS.length]! / 2}deg` }}>
            <span className="display" style={{ fontSize: "var(--fs-xl)", lineHeight: 1.05 }}>{p.name}</span>{" "}
            <span data-words="rules" style={{ fontSize: 18, lineHeight: 1.3 }}>
              <RulesText text={p.text} size={18} tips />
            </span>
            <FitStrip fit={props.fit(p.relic)} />
          </span>
        </ActionButton>
      </div>
    );
  const inner = (
    <>
      <span aria-hidden="true" style={picStyle(on, px)}>
        <Art artKey={ART.part(p.relic)} w={px} h={px} fit="contain" />
      </span>
      <span style={{ display: "flex", flexDirection: "column", alignItems: phone ? "flex-start" : "center", gap: phone ? 1 : 6, minWidth: 0 }}>
        <span className="display" style={{ fontSize: small ? "var(--fs-md)" : "var(--fs-lg)", lineHeight: 1.1, color: on ? "var(--hot)" : "inherit" }}>
          {p.name}
        </span>{" "}
        <span data-words="rules" style={{ fontSize: small ? "var(--fs-sm)" : "var(--fs-md)", lineHeight: phone ? 1.2 : 1.3 }}>
          <RulesText text={p.text} size={small ? 13 : 16} tips />
        </span>
        <FitStrip fit={props.fit(p.relic)} phone={phone} left={phone} />
      </span>
    </>
  );
  return (
    <div {...lit} data-offer={ART.part(p.relic)} style={{ ...cellStyle(on, props.nth === 0, phone), /* One under another, each part gets the room its words need. */ ...(phone ? { flexBasis: "auto" } : {}) }}>
      {k === null || onLook === undefined ? (
        <ActionButton actionKey={k} tip={said} moveOn="relic" style={style}>
          {inner}
        </ActionButton>
      ) : (
        <LookAt at={k} label={`${p.name}. ${p.text}`} tip={{ title: p.name, line: TILL_THE_END }} page={`r:${p.relic}`} onLook={onLook} style={style}>
          {inner}
        </LookAt>
      )}
    </div>
  );
}

/**
 * The one way out: past the parts and past the gifts with one press. The gods' offer is an action of its own, so it is
 * turned down first, and the parts as soon as the page takes an action again; without that the gifts would come after
 * her on to the map. A press that only skipped what was playing turns nothing down, and leaves nothing.
 */
function WayOut(props: { readonly leave: ActionKey | null; readonly walk: ActionKey | null; readonly phone: boolean }) {
  const store = useStore();
  const { shell } = useSnap();
  const { leave, walk } = props;
  const [going, setGoing] = useState(false);
  const quiet = !shell.busy && !shell.inert;
  useEffect(() => {
    if (!going || !quiet) return;
    setGoing(false);
    if (walk === null && leave !== null) store.send({ kind: "act", key: leave });
  }, [going, quiet, walk, leave, store]);
  const tip = useTip({ title: "Walk on", line: "Take none of them." });
  return (
    <ActionButton actionKey={walk ?? leave} tip={tip} control="walk-on" moveOn="leave" onPressed={() => setGoing(walk !== null)} style={{ pointerEvents: "auto", minWidth: props.phone ? 150 : 220, minHeight: props.phone ? PHONE.tap : 54, textTransform: "none", ...(props.phone ? {} : { fontSize: "var(--fs-xl)" }) }}>
      Walk on
    </ActionButton>
  );
}
