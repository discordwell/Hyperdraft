// The station: her train on the far rail (scene.tsx `nearScene`), and along the page's foot the platform it came in at,
// with what every commuter knows on it: a shelter with the railway's name, a bench and a board of trains, and a reader
// for her card on the lamp's post.
// The two things to take here stand at its ends, the water tower and the engine shed, each its own control with its words
// under it on the platform's side. Her card is tapped on the reader as she comes in, and is there while she stays. One
// page for a desk and a phone (near.ts `stationLay`).

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { wordsOf } from "../../../packages/core/src/index.ts";
import type { DesignBox, Rect, ViewProps } from "../../../packages/shell/src/game.ts";
import { sayTouch } from "../../../packages/shell/src/audio/touch.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTextPx } from "../../../packages/shell/src/ui/text-px.ts";
import { game } from "../content/index.ts";
import { fitting } from "../content/keys.ts";
import { TrainSaid } from "./train-said.tsx";
import { LOGO } from "./art.tsx";
import { HERO, TrainBar, bible } from "./chart.tsx";
import { CARD_ASPECT, Clopper, Drawn } from "./clopper.tsx";
import { TAGGED_HEARD, paceOf } from "./going.ts";
import { useKeysGoOn } from "./keys.ts";
import type { StationLay } from "./near.ts";
import { ON_PLATFORM, stationLay } from "./near.ts";
import { WARE, placed } from "./near.tsx";
import type { LtObs, Shape } from "./shape.tsx";
import { FIG, VALUE, atStation, pageObs } from "./shape.tsx";
import { mix } from "./sheet/draw.tsx";
import { INK, PAINT } from "./skin.tsx";
import type { Cut } from "./station-cuts.ts";
import { DROP, READER, SHED, SHELTER, TOWER, WET } from "./station-cuts.ts";
import { moves } from "./staged.tsx";
import { fitPx } from "./text.ts";

type Props = ViewProps<Shape>;

const W = wordsOf(game);
/** What the map calls the stop. */
const STATION = bible("chart/key/water");

/** The fitting that keeps her from healing at a station. */
const NO_REST = fitting("company_time");

/** On what is drawn: the board with the logo and the board of trains on the shelter, the reader on its post, and the spout's mouth on the tower. */
const NAME_AT = { x: 8, y: 8, w: 664, h: 152 } as const;
const LOGO_AT = { x: 94, y: 46, w: 492, h: 100 } as const;
const TRAINS_AT = { x: 352, y: 186, w: 262, h: 182 } as const;
const READER_AT = { x: 16, y: 208, w: 100, h: 118 } as const;
const SPOUT = { x: 22, y: 270 } as const;
/** The drop there and how far under it the platform lies, and the wet place it leaves, all on the tower. */
const DROP_AT = { x: 3, y: 280, w: 38, h: 40 } as const;
const WET_AT = { x: -4, y: 460, w: 52, h: 16 } as const;
const FALLS = { "--falls": `${((WET_AT.y + WET_AT.h / 2 - 314) / DROP_AT.h) * 100}%` } as CSSProperties;

/**
 * Her card on the reader, ms at Normal: it waits till the page is open, comes up, touches it at `touch` of its way, and
 * leans there. Regression (a film, 2026-12-25): it was tapped as she took the first thing here, and the page was gone
 * within a fifth of a second.
 */
const TAPS = { waits: 360, takes: 420, touch: 0.62 } as const;
const LEANS = "5deg";

export function Station(props: Props) {
  const m = props.model;
  const lt = pageObs(m);
  const page = useRef<HTMLDivElement>(null);
  useKeysGoOn(page);
  const says = useTip({ title: STATION, line: "Heal here, or upgrade a card." }, { page: "t:water" });
  const fromShed = m.before?.inner.screen.view === "study";
  const pace = paceOf(m.shell);
  const card = useRef<HTMLSpanElement>(null);
  // Back from the shed, or by an undo, her card is there still: a station is paid once.
  const [tagged, tag] = useState(fromShed || m.back === true || pace === 0);
  useLayoutEffect(() => {
    if (tagged || card.current === null) return;
    const goes = [{ translate: "46% 78%", rotate: "22deg", opacity: 0 }, { opacity: 1, offset: 0.25 }, { translate: "-9% -5%", rotate: "-3deg", offset: TAPS.touch, easing: "ease-out" }, { translate: "0 0", rotate: LEANS }];
    card.current.animate(goes, { delay: TAPS.waits * pace, duration: TAPS.takes * pace, easing: "cubic-bezier(.3, .7, .4, 1)", fill: "backwards" });
    const touches = setTimeout(() => (tag(true), sayTouch("back", { kind: "control", id: TAGGED_HEARD })), (TAPS.waits + TAPS.takes * TAPS.touch) * pace);
    return () => clearTimeout(touches);
  }, []);
  if (lt === null || !atStation(lt)) return <TrainBar model={m} />;
  const o = lt.inner;
  const L = stationLay(props.box);
  // Her card is a little wider than the reader, and leaves its sign and its lamp in sight.
  const r = L.at.reader;
  const k = r.w / ON_PLATFORM.reader.w;
  const w = READER_AT.w * k * 1.16;
  return (
    <>
      <div ref={page} data-region="station" style={{ position: "absolute", inset: 0 }}>
        <div data-rolls="" style={{ position: "absolute", inset: 0 }}>
          <TrainSaid o={lt} />
          <Platform lay={L} box={props.box} />
          {moves(m) && <span data-burns="" aria-hidden="true" style={{ ...placed(lampLight(L)), background: `radial-gradient(closest-side, color-mix(in srgb, ${INK.lemon} 32%, transparent), transparent)`, pointerEvents: "none" }} />}
          <div data-aside="" style={placed(L.at.shelter)}>
            <Drawn cut={SHELTER} />
            <div {...says} role="img" aria-label={STATION} style={within(NAME_AT, ON_PLATFORM.shelter)} />
            <span style={{ ...within(LOGO_AT, ON_PLATFORM.shelter), pointerEvents: "none" }}>
              <Art artKey={LOGO.railway} w={Math.round((L.at.shelter.w * LOGO_AT.w) / ON_PLATFORM.shelter.w)} h={Math.round((L.at.shelter.h * LOGO_AT.h) / ON_PLATFORM.shelter.h)} fit="contain" alt="" />
            </span>
            <div role="img" aria-label="Trains: 6:15 late, 7:61 on time, 8:05 late" style={within(TRAINS_AT, ON_PLATFORM.shelter)} />
          </div>
          <span data-reader={tagged ? "lit" : ""} aria-hidden="true" style={placed(r)}>
            <Drawn cut={READER} />
          </span>
          <Choice lt={lt} props={props} lay={L} />
          <span ref={card} data-taps="" aria-hidden="true" style={{ ...placed({ x: r.x + (READER_AT.x + READER_AT.w * 0.66) * k, y: r.y + (READER_AT.y + READER_AT.h * 0.34) * k, w, h: w / CARD_ASPECT }), rotate: LEANS, transformOrigin: "0 0", zIndex: 3, pointerEvents: "none" }}>
            <Clopper w={w} balance={o.run.gold} />
          </span>
        </div>
      </div>
      <TrainBar model={m} />
    </>
  );
}

/** A part of a drawing, in shares of it. */
const within = (r: Rect, of: { readonly w: number; readonly h: number }) => ({ position: "absolute", left: `${(r.x / of.w) * 100}%`, top: `${(r.y / of.h) * 100}%`, width: `${(r.w / of.w) * 100}%`, height: `${(r.h / of.h) * 100}%` }) as const;

/** What the reader's lamp lights of the platform. */
const lampLight = ({ deck, deep, at }: StationLay): Rect => {
  const u = deep / 46;
  return { x: at.reader.x + at.reader.w / 2 - 330 * u, y: deck - 0.9 * deep, w: 660 * u, h: deep };
};

/** The platform's stone, on top and at its side. */
const STONE = { top: mix(INK.steel, INK.boneDim, 0.35), joint: mix(INK.steel, INK.slate, 0.55), side: mix(INK.slate, INK.steel, 0.2), deep: mix(INK.slate, INK.plumDeep, 0.45), rose: mix(INK.raspberry, PAINT.pink, 0.85), stud: mix(INK.lemon, INK.boneDim, 0.5) } as const;

/** The platform across the whole window: its stones, the row of studs along its edge, and its side, with the shade of what stands on it and the lamp's light. */
function Platform(props: { readonly lay: StationLay; readonly box: DesignBox }) {
  const { deck, deep, at, phone } = props.lay;
  const { left, right } = props.box.bleed ?? { left: 0, right: 0 };
  const { w, h } = props.box.size;
  const wide = w + left + right;
  const u = deep / 46;
  const tall = deep + h - deck;
  const lip = deep + 20 * u;
  const joints = Array.from({ length: Math.ceil(wide / (290 * u)) }, (_, i) => 120 * u + i * 290 * u);
  const line = phone ? 3 : 5 * u;
  const lit = lampLight(props.lay);
  const feet = deep - 9 * u;
  return (
    <svg aria-hidden="true" data-platform="" viewBox={`0 0 ${wide} ${tall}`} style={{ position: "absolute", left: -left, top: deck - deep, width: wide, height: tall, overflow: "visible", pointerEvents: "none" }}>
      <defs>
        <linearGradient id="platform-top" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={STONE.rose} stopOpacity={0.6} />
          <stop offset="0.5" stopColor={STONE.rose} stopOpacity={0} />
        </linearGradient>
        <linearGradient id="platform-side" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={INK.plumDeep} stopOpacity={0.62} />
          <stop offset="0.3" stopColor={INK.plumDeep} stopOpacity={0} />
          <stop offset="1" stopColor={INK.plumDeep} stopOpacity={0.45} />
        </linearGradient>
        <radialGradient id="platform-shade">
          <stop offset="0.45" stopColor={INK.plumDeep} stopOpacity={0.62} />
          <stop offset="1" stopColor={INK.plumDeep} stopOpacity={0} />
        </radialGradient>
        <radialGradient id="platform-lamp">
          <stop offset="0" stopColor={INK.lemon} stopOpacity={0.6} />
          <stop offset="1" stopColor={INK.lemon} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={wide} height={deep} fill={STONE.top} />
      <rect width={wide} height={deep} fill="url(#platform-top)" />
      {joints.map((x) => (
        <path key={x} d={`M${x + 40 * u} 0L${x} ${deep}`} stroke={STONE.joint} strokeWidth={2.5 * u} />
      ))}
      {[deep - 25 * u, deep - 13 * u].map((y) => (
        <path key={y} d={`M${4 * u} ${y}H${wide}`} stroke={STONE.stud} strokeWidth={6.5 * u} strokeLinecap="round" strokeDasharray={`0 ${14 * u}`} />
      ))}
      <ellipse cx={left + lit.x + lit.w / 2} cy={lit.y + lit.h / 2 - (deck - deep)} rx={lit.w / 2} ry={lit.h / 2} fill="url(#platform-lamp)" />
      {(["tower", "shelter", "reader", "shed"] as const).map((n) => (
        // The light is behind them and to the left: their shade lies before them and to the right.
        <ellipse key={n} cx={left + at[n].x + at[n].w * 0.53} cy={feet} rx={at[n].w * 0.58} ry={12 * u} fill="url(#platform-shade)" />
      ))}
      <rect y={lip} width={wide} height={tall - lip} fill={STONE.side} />
      {joints.map((x) => (
        <path key={x} d={`M${x} ${lip}V${tall}M${x + 145 * u} ${lip + 62 * u}V${tall}M${x - 290 * u} ${lip + 62 * u}H${x}`} fill="none" stroke={STONE.deep} strokeWidth={3 * u} />
      ))}
      <rect y={lip} width={wide} height={tall - lip} fill="url(#platform-side)" />
      <rect y={deep} width={wide} height={20 * u} fill="var(--game-ink-bone-dim)" />
      <rect y={deep} width={wide} height={6 * u} fill={STONE.rose} />
      <path d={`M0 ${line / 2}H${wide}M0 ${deep}H${wide}M0 ${lip}H${wide}`} stroke="var(--game-ink-plum-deep)" strokeWidth={line} />
    </svg>
  );
}

/** What the station gives, one or both: a drink and her cards worked on. */
function Choice({ lt, props, lay }: { readonly lt: LtObs; readonly props: Props; readonly lay: StationLay }) {
  const o = lt.inner;
  const key = (what: string) => props.model.legal.find((l) => l.action.t === "inner" && l.action.action.t === "offDuty" && l.action.action.what === what)?.key ?? null;
  const gives = (what: string): boolean => o.legal.some((l) => l.action.t === "offDuty" && l.action.what === what);
  const heal = o.screen.view === "board" ? o.screen.restHeals : 0;
  const [rest, study] = [gives("rest"), gives("study")];
  const one = rest && study;
  const drunk = props.model.rest?.heal ?? null;
  const dry = o.run.relics.find((x) => x.relic === NO_REST)?.name;
  return (
    <div data-region="stop-choice" style={{ display: "contents" }}>
      <Way
        way={lay.ways.rest}
        picture={lay.at.tower}
        phone={lay.phone}
        cut={TOWER}
        what="rest"
        moves={moves(props.model)}
        actionKey={rest ? key("rest") : undefined}
        tip={{ title: W.dayOffName.rest, line: `Heals ${HERO}.${one ? ONE : ""}` }}
      >
        {rest ? (
          // What the drink does, said on its control: Daisy's health rises by the board's own heal (B5.29-page-says).
          <span {...saysAttrs({ what: "gains", of: valueField.hp(FIG.hero), n: heal, on: key("rest") === null ? [] : [key("rest")!] })} style={ROW}>
            <Glyph name="health" size={lay.ways.rest.px * 0.8} />
            <span>
              +<span data-value-of={VALUE.restHeal}>{heal}</span>
              {heal === 0 && ", health full"}
            </span>
          </span>
        ) : drunk !== null ? (
          <span data-region="rest-note" style={ROW}>
            <Glyph name="health" size={lay.ways.rest.px * 0.8} />
            <span>Healed {drunk}</span>
          </span>
        ) : (
          // Regression (a player's run, 2026-12-23): the last station before the boss offered no rest, and nothing said why.
          <span data-no-rest="">{dry === undefined ? "No healing." : `${dry}: no healing.`}</span>
        )}
      </Way>
      <Way
        way={lay.ways.study}
        picture={lay.at.shed}
        phone={lay.phone}
        cut={SHED}
        what="study"
        moves={moves(props.model)}
        actionKey={study ? key("study") : undefined}
        tip={{ title: W.dayOffName.study, line: `You pick the card.${one ? ONE : ""}` }}
      >
        {/* Regression (a player's run, 2026-12-22): it said its name alone, and what it does was behind a hover. */}
        <span>{study ? `${W.dayOffAction.study[0]!.toUpperCase()}${W.dayOffAction.study.slice(1)}` : "No card to upgrade."}</span>
      </Way>
    </div>
  );
}
const ONE = " You take one of these here.";
/** How long what one of the two says is where it is not to be had: "Company Time: no healing." */
const LONGEST_SHUT = 25;
const ROW = { display: "inline-flex", alignItems: "center", gap: 5 } as const;

/** One of the two: what stands there, and its words under it on the platform's side. `actionKey`: undefined, it is not to be had here; null, a step is still playing. */
function Way(props: { readonly way: StationLay["ways"]["rest"]; readonly picture: Rect; readonly phone: boolean; readonly cut: Cut; readonly what: "rest" | "study"; readonly moves: boolean; readonly actionKey: string | null | undefined; readonly tip: { readonly title: string; readonly line: string }; readonly children: ReactNode }) {
  const { way, picture, what } = props;
  const tip = useTip(props.tip);
  const can = props.actionKey !== undefined;
  const tx = useTextPx();
  const under = Math.max(props.phone ? 12 : 16, way.px * 0.7);
  const inside = (
    <>
      <span data-forward="" style={{ ...placed({ x: picture.x - way.r.x, y: 0, w: picture.w, h: picture.h }) }}>
        <Drawn cut={props.cut} />
        {what === "rest" && (
          <>
            {/* The drop goes down to the platform by itself, or hangs there where the player's motion is off. */}
            {props.moves && (
              <span data-wet="moves" style={{ ...within(WET_AT, ON_PLATFORM.tower), opacity: 0 }}>
                <Drawn cut={WET} />
              </span>
            )}
            <span data-drip={props.moves ? "moves" : "hangs"} style={{ ...within(DROP_AT, ON_PLATFORM.tower), transformOrigin: "50% -25%", ...FALLS }}>
              <Drawn cut={DROP} />
            </span>
            <span data-spout="" style={{ position: "absolute", left: `${(SPOUT.x / ON_PLATFORM.tower.w) * 100}%`, top: `${(SPOUT.y / ON_PLATFORM.tower.h) * 100}%`, bottom: 0, width: 0 }} />
          </>
        )}
      </span>
      <span data-way-plate={can ? "can" : "not"} style={{ ...placed(way.plate), fontSize: asText(way.px), borderWidth: props.phone ? 2 : 3 }}>
        <span className="display">{props.tip.title}</span>
        <span style={{ fontSize: can ? asText(under) : fitPx(LONGEST_SHUT, under, way.plate.w - 20, tx) }}>{props.children}</span>
      </span>
    </>
  );
  if (!can) return <span style={{ ...WARE, ...placed(way.r) }}>{inside}</span>;
  return (
    <ActionButton actionKey={props.actionKey ?? null} tip={tip} moveOn={what} attrs={{ "data-choice": what, "data-tip-clear": "", "data-ware": "way" }} style={{ ...WARE, ...placed(way.r) }}>
      {inside}
    </ActionButton>
  );
}
