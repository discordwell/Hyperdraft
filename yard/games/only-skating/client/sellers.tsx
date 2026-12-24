// The run's first parts, on a page of their own under the oldest rail (the home; packet 7): Wheels stands over her tray with
// the parts in it, one of them for the taking, and the way on turns them all down. The tray is one piece, its things side by
// side on it, so the page reads as a person and a road, not as four boxes. On a phone the same page lies on its side: she
// stands beside her tray, its things one under another. The gods come later (mechanics/debt/hub.ts `placeOf`).

import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import type { ActionKey, Legal } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { story } from "../bible/story.ts";
import { cellStyle, picStyle, useLit } from "./cell.tsx";
import type { CloseUp } from "./closer.tsx";
import { BARE, LookAt, PartPicture, WithCloser } from "./closer.tsx";
import type { Raised } from "./raise.tsx";
import { Raise } from "./raise.tsx";
import type { Fit } from "../mechanics/line/fit.ts";
import { FitStrip, fitsOf } from "./fit.tsx";
import { PageLife } from "./living-page.tsx";
import { Tail } from "./kerb.tsx";
import type { Shape, SkateObs } from "./shape.tsx";
import { ART } from "./shape.tsx";
import { WHEELS_BROAD, WheelsStands, useWheelsMood } from "./wheels-stands.tsx";

/**
 * A figure final's canvas, width for height (the look stands each figure at the foot of a canvas a little narrower than
 * tall, the room over its head left empty); each person's `shows` is the share of its canvas's height, from the foot,
 * that holds the figure, read off the look's finals (char.villain.sit; 2026-12-20).
 */
export const PERSON_CANVAS = { aspect: 0.85 } as const;

/**
 * The home's people, each by the look's final in its pose, and who it is when pointed at (T7 r2, first-timer 4: at the
 * first offer nobody on the screen was named, and Velvet read as the one offering, with nothing to say she sells the dark
 * gods' gifts). Velvet's shadow lies on the flags bigger than she is (story 7.5; packet 5, `velvet-shadow`). `body` is
 * how far across her canvas she herself is.
 */
export const HOME_PEOPLE = {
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

/** How high the strip along the tray's top edge is. */
const TRAY_HEAD = { desk: 40, phone: 22 } as const;
/** What the page measures, in its own room over the kerb: what stays bare under the tray, the tray's height on a desk and the most of the page it takes, and the page's edge; and on a phone, the strip Wheels stands in. */
const DESK = { way: 34, tray: 412 + TRAY_HEAD.desk, edge: 28, most: 1240 } as const;
const HAND = { way: 6, edge: 8, seller: 92 } as const;
/** How much is seen of the tray's top, which she stands on. */
const LEDGE = 22;

/** The first parts in Wheels's tray, one of them hers, and the way past them. */
export function FirstParts(props: { readonly o: SkateObs; readonly parts: readonly Part[]; readonly legal: readonly Legal<Shape>[]; readonly room: { readonly w: number; readonly h: number }; /** The kerb's height, under it. */ readonly foot: number }) {
  const { o, parts, legal } = props;
  const phone = useForm() === "phone";
  const w = props.room.w, h = props.room.h - props.foot;
  const keep = (relic: string): ActionKey | null => legal.find((l) => l.action.t === "takeRelic" && l.action.relic === relic)?.key ?? null;
  const leave = legal.find((l) => l.action.t === "leaveRelic")?.key ?? null;
  const fit = fitsOf(o);
  const [mood, says] = useWheelsMood();
  const at = phone ? HAND : DESK;
  const wide = phone ? w - 2 * at.edge - HAND.seller : Math.min(DESK.most, w - 2 * at.edge);
  const left = phone ? at.edge + HAND.seller : Math.round((w - wide) / 2);
  const high = phone ? h - at.way - at.edge : Math.min(DESK.tray, h - at.way - 180), top = h - at.way - high;
  const her = Math.round((phone ? h * 0.86 : top - 10) * 0.895), soles = phone ? h - 40 : Math.round(top - her * 0.03);
  const partClose = (key: string): CloseUp | null => {
    const p = parts.find((x) => keep(x.relic) === key);
    return p === undefined ? null : { key, show: { picture: <PartPicture art={ART.part(p.relic)} />, name: p.name, text: p.text, under: <FitStrip fit={fit(p.relic)} left /> }, take: "Take it", free: true };
  };
  return (
    <WithCloser
      room={props.room}
      zone="offer"
      find={partClose}
      page={(look) => (
        <>
          <div data-region="reward" onClickCapture={(e) => e.target instanceof Element && e.target.closest('[data-action-key^="takeRelic:"]') !== null && says("glad")} style={{ position: "absolute", left: 0, top: 0, width: w, height: h, overflow: "hidden" }}>
            <div data-region="home" aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
              <Art artKey={ART.home} w={w} h={h} fit="cover" />
              <PageLife on="reward" />
              {!phone && <div style={{ position: "absolute", left, top: top - LEDGE, width: wide, height: LEDGE + 4, clipPath: `polygon(${LEDGE}px 0, calc(100% - ${LEDGE}px) 0, 100% 100%, 0 100%)`, background: "linear-gradient(color-mix(in srgb, var(--game-iron-edge) 26%, var(--ink)), color-mix(in srgb, var(--game-iron-edge) 58%, var(--ink)))" }} />}
              {/* On a phone she stands at the page's left edge and gives to the right, her cart behind her out of sight. */}
              <WheelsStands page="home" tall={her} mood={mood} turned={phone} style={{ position: "absolute", top: soles - her, left: Math.round(phone ? HAND.seller * 0.5 - her * (WHEELS_BROAD.all - WHEELS_BROAD.left) : left + (wide - her * WHEELS_BROAD.all) / 2) }} />
            </div>
            <div data-region="options" style={{ position: "absolute", left, top, width: wide, height: high, display: "flex", flexDirection: "column", borderRadius: "var(--radius)", boxSizing: "border-box", overflow: "hidden", ...TRAY }}>
              <TrayHead phone={phone} ink="var(--game-iron-edge)"><Free phone={phone} /></TrayHead>
              <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: phone ? "column" : "row" }}>
                <Parts parts={parts} keep={keep} fit={fit} wide={wide / parts.length} phone={phone} onLook={look} />
              </div>
            </div>
          </div>
          <WayOut leave={leave} />
        </>
      )}
    />
  );
}

/** The strip along a tray's top edge: what one of its things costs her. It stands in the tray, never over whoever is behind it. */
function TrayHead(props: { readonly phone: boolean; readonly ink: string; readonly children: ReactNode }) {
  const { phone } = props;
  return (
    <div data-region="tray-head" data-tip-clear="others" className="display" style={{ flex: "none", boxSizing: "border-box", height: phone ? TRAY_HEAD.phone : TRAY_HEAD.desk, display: "flex", alignItems: "center", justifyContent: "center", gap: phone ? 8 : 16, whiteSpace: "nowrap", textTransform: "none", color: "var(--game-bone)", fontSize: phone ? "var(--fs-sm)" : "var(--fs-lg)", lineHeight: 1, background: `color-mix(in srgb, ${props.ink} 16%, transparent)`, borderBottom: `var(--stroke-hair) solid color-mix(in srgb, ${props.ink} 40%, transparent)` }}>
      {props.children}
    </div>
  );
}

/** What one of them costs where they are given away. */
function Free(props: { readonly phone: boolean }) {
  const tip = useTip({ title: "0 coin", line: "Take one of them. It costs you nothing." });
  return (
    <span {...tip} role="img" aria-label="0 coin" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
      <Glyph name="gold" size={props.phone ? 16 : 26} /> 0
    </span>
  );
}

const TRAY: CSSProperties = { background: "linear-gradient(color-mix(in srgb, var(--game-slate) 92%, transparent), color-mix(in srgb, var(--ink) 94%, transparent))", border: "var(--stroke-hair) solid color-mix(in srgb, var(--game-iron-edge) 45%, transparent)", borderTop: "4px solid var(--game-iron-edge)", boxShadow: "0 10px 30px color-mix(in srgb, var(--ink) 80%, transparent)" };

const TILL_THE_END = "It works for the rest of the run.";

type Part = { readonly relic: string; readonly name: string; readonly text: string };
type PartsProps = { readonly fit: (relic: string) => Fit | null; readonly keep: (relic: string) => ActionKey | null; readonly wide: number; readonly phone: boolean; /** On the wall and not in a tray. */ readonly hung?: boolean; /** A press brings it up close first; absent, a press takes it. */ readonly onLook?: (key: string) => void; /** On a phone's wall: a first tap raises it (raise.tsx). */ readonly raised?: Raised };

/** Parts in a tray, one of them for the taking: while one is lit the others go back into the dark, since to take it is to leave them. */
function Parts(props: PartsProps & { readonly parts: readonly Part[] }) {
  const [lit, setLit] = useState<string | null>(null);
  return props.parts.map((p, i) => <PartCell key={p.relic} {...props} part={p} nth={i} back={lit !== null && lit !== p.relic} onLit={(on) => setLit(on ? p.relic : null)} />);
}

/** The parts a fight pays, `wide` across: each hangs from a bolt in the wall (views.tsx `Wall`), its words on tape under it. A press takes one. */
export function PrizeTray(props: Omit<PartsProps, "wide" | "onLook"> & { readonly parts: readonly Part[]; readonly wide: number }) {
  const { wide, ...rest } = props, n = props.parts.length, { gap } = HUNG[props.phone ? "phone" : "desk"];
  return (
    <div data-region="options" className="col" style={{ width: wide, flexShrink: 0, alignItems: "center", gap: props.phone ? 6 : 10 }}>
      <div style={{ display: "flex", width: "100%", gap }}>
        <Parts {...rest} hung wide={(wide - gap * (n - 1)) / n} />
      </div>
    </div>
  );
}

/** On the wall: a part's picture, the bolt it hangs from, how far that reaches into it, the room between two of them, and its words. */
const HUNG = {
  desk: { px: 200, rim: 5, bolt: 56, over: 26, gap: 40, tape: 14, name: "var(--fs-xl)", words: 18, pad: "10px 18px 12px" },
  phone: { px: 86, rim: 3, bolt: 28, over: 13, gap: 14, tape: 6, name: "var(--fs-md)", words: 14, pad: "5px 10px 7px" },
} as const;
/** How each of them hangs askew, in degrees. */
const HANGS = [-2, 1.4, -1.2, 2] as const;
/** A strip of tape with a part's words on it. */
const TAPED = { "--paper": "var(--game-tape-ink)", boxSizing: "border-box", width: "100%", background: "var(--game-tape)", color: "var(--game-tape-ink)", boxShadow: "0 3px 6px var(--shadow)", clipPath: "polygon(0 6%, 1.2% 0, 100% 0, 99% 30%, 100% 62%, 98.800% 100%, 0.6% 100%, 0 70%, 1% 38%)" } as CSSProperties;

/** A part in a tray, the whole of its cell the control that brings it up close, where it is taken, or that takes it. */
function PartCell(props: PartsProps & { readonly part: Part; readonly nth: number; readonly back: boolean; readonly onLit: (on: boolean) => void }) {
  const { part: p, phone, back, onLit, onLook } = props;
  const [on, lit] = useLit(onLit);
  const k = props.keep(p.relic);
  const small = phone || props.wide < 220;
  const px = phone ? 76 : small ? 104 : 210;
  const style: CSSProperties = { ...BARE, flex: 1, minWidth: 0, color: "inherit", display: "flex", flexDirection: phone ? "row" : "column", alignItems: "center", justifyContent: "flex-start", gap: phone ? 10 : 8, padding: phone ? "2px 8px" : "16px 14px 10px", textTransform: "none", whiteSpace: "normal", textAlign: phone ? "left" : "center", transition: "filter 120ms", ...(back ? { filter: "brightness(0.5)" } : {}) };
  const said = useTip({ title: `Take ${p.name}`, line: TILL_THE_END }, { page: `r:${p.relic}` });
  if (props.hung === true) {
    const at = HUNG[phone ? "phone" : "desk"], askew = HANGS[props.nth % HANGS.length]!;
    const look: CSSProperties = { ...style, flexDirection: "column", textAlign: "center", gap: 0, padding: 0 };
    const hangs = (
        <>
          <span aria-hidden="true" style={{ display: "flex", flexDirection: "column", alignItems: "center", rotate: `${on ? 0 : askew}deg`, transformOrigin: `50% ${at.bolt / 2}px`, transition: "rotate 120ms ease-out" }}>
            <span style={{ position: "relative", zIndex: 1, width: at.bolt, height: at.bolt, marginBottom: -at.over }}>
              <Art artKey="thing/bolt" w={at.bolt} h={at.bolt} fit="contain" />
            </span>
            <span style={{ ...picStyle(on, at.px), borderRadius: at.rim * 3 - 1, border: `${at.rim}px solid var(--game-ink)`, boxSizing: "border-box", boxShadow: "0 8px 14px var(--shadow)" }}>
              <Art artKey={ART.part(p.relic)} w={at.px - 2 * at.rim} h={at.px - 2 * at.rim} fit="contain" />
            </span>
          </span>
          <span style={{ ...TAPED, padding: at.pad, display: "flex", flexDirection: "column", alignItems: "center", gap: phone ? 1 : 4, marginTop: at.tape, rotate: `${-askew / 2}deg` }}>
            <span className="display" style={{ fontSize: at.name, lineHeight: 1.05 }}>{p.name}</span>{" "}
            <span data-words="rules" style={{ fontSize: at.words, lineHeight: phone ? 1.2 : 1.3 }}>
              <RulesText text={p.text} size={at.words} tips />
            </span>
            <FitStrip fit={props.fit(p.relic)} phone={phone} />
          </span>
        </>
    );
    return (
      <div {...lit} data-offer={ART.part(p.relic)} style={{ flex: "1 1 0", minWidth: 0, display: "flex" }}>
        {props.raised !== undefined ? (
          <Raise k={k} raised={props.raised} name={p.name} line={TILL_THE_END} page={`r:${p.relic}`} grows={1.08} about="50% 0%" moveOn="relic" style={look}>
            {hangs}
          </Raise>
        ) : (
          <ActionButton actionKey={k} tip={said} moveOn="relic" style={look}>
            {hangs}
          </ActionButton>
        )}
      </div>
    );
  }
  const inner = (
    <>
      <span aria-hidden="true" style={picStyle(on, px)}>
        <Art artKey={ART.part(p.relic)} w={px} h={px} fit="contain" />
      </span>
      <span style={{ display: "flex", flexDirection: "column", alignItems: phone ? "flex-start" : "center", gap: phone ? 1 : 6, minWidth: 0 }}>
        <span className="display" style={{ fontSize: small ? "var(--fs-md)" : "var(--fs-xl)", lineHeight: 1.1, color: on ? "var(--hot)" : "inherit" }}>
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

/** The way on past the parts, taking none. */
function WayOut(props: { readonly leave: ActionKey | null }) {
  const tip = useTip({ title: "Walk on", line: "Take none of them." });
  return (
    <Tail>
      <ActionButton actionKey={props.leave} tip={tip} control="walk-on" moveOn="leave">
        Walk on
      </ActionButton>
    </Tail>
  );
}
