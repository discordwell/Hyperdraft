// A stop between the fights that asks something of her (mechanics/road/stops.ts `stopNow`), as one page: the act's own line with
// the run's train slowing on it, who stands there, what is said, and the choices, each with what it takes and what it gives before
// it is pressed, and the way past at the right, where every page's way on is.
//
// - A Pick-up: the two who wait stand by the line, and each of them is the control, with what she brings under her.
// - An Unknown stop, a Wreck: who speaks there stands by the line, the choices in a row under him.
// - The Devil's offers: the card his bill of sale would go on stands beside him, whole, with the bill on it.
// - A stop that asks which one (`WhichOne`): the deck's own cards, one picked, read large, and only then given.
//
// Its scene in the story is drawn in the art run's own picture once it is painted (`panel/<key>`), whole, with nobody stood in front
// of it: until then the figures are the drawings of folk.tsx. What an answer is met with plays over the next page as every scene of
// the run does (pages.tsx `seamPictures`), in the same place (`answerStaging`). A phone has the same page at its own sizes (`LAY`, `WAY_PX`).

import type { CSSProperties, ReactNode } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, Send, Size } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { Said } from "../../../packages/shell/src/ui/Caption.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { TakeOutAt, TakeOutCard } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { TakeOut } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../packages/shell/src/ui/Words.tsx";
import { game } from "../content/index.ts";
import type { RiderKey } from "../content/riders.ts";
import { RIDERS, isRider } from "../content/riders.ts";
import { STOP_SCENES } from "../content/seams.ts";
import { SIDING_PAYS } from "../mechanics/road/ask.ts";
import type { StopNow, Way } from "../mechanics/road/stops.ts";
import { ROAD_ACT } from "../mechanics/road/stops.ts";
import { art } from "./art.tsx";
import { SHOP_CARD } from "./faces.ts";
import { BILL, RIDER_TALL, drawnTrain, trainNow } from "./road.tsx";
import { castName } from "./said.ts";
import { BAR_H } from "./chart.tsx";
import { roadPage } from "./wiki.tsx";
import { PHONE_FACE } from "./phone/pages.tsx";
import { BAR_H as PHONE_BAR, TAP } from "./phone/rect.tsx";
import { backdropOf } from "./scene.tsx";
import type { LtObs, Model, Shape } from "./shape.tsx";
import { ART, faceOf, pageObs } from "./shape.tsx";
import type { Staging, Stood } from "./staged.tsx";
import { Front, Moving, ON_RAIL, Standing, moves, trainWith } from "./staged.tsx";

// ---- what the stop is ------------------------------------------------------------------------------------------------

/** The stop the page stands at, or null: the presented page's own, so it stays drawn while the step that answers it plays. */
export const stopOf = (m: Model): StopNow | null => {
  const o = pageObs(m);
  return o === null || o.inner.screen.view !== "board" ? null : (o.road?.stop ?? null);
};

/** Who says a line at a stop, by the content's speaker, and the figure he is drawn by. */
const LOOKS: Readonly<Record<string, string>> = {
  devil: "villain", ox: "ox", yokemate: "bright", stoker: "stoker", trader: "trader", organiser: "rail_gang",
  filer: "clerk", penman: "clerk", grocer: "clerk", liar: "steer", pourer: "barman", reaper: "death", parson: "parson",
  runner: "mabel", elder: "old_milkers", hand: "night_shift", retired: "ezra", oiler: "nell", watcher: "lookout", holder: "lamplighter", player: "player",
};
type StopLine = { readonly by: string; readonly text: string };

/** The lines of a stop's scene by its id (content/seams.ts `STOP_SCENES`), each with who says it. */
export function linesAt(id: string): readonly StopLine[] {
  return (STOP_SCENES[id] ?? []).flatMap((slot) => {
    const said = Array.isArray(slot) ? slot.at(-1)! : slot;
    return (said as { readonly says: readonly { readonly who: unknown; readonly says: string }[] }).says.map((l) => ({ by: speaker(l.who), text: l.says }));
  });
}
function speaker(who: unknown): string {
  const w = who as { readonly by: string; readonly person?: string; readonly enemy?: string };
  return w.person ?? w.enemy ?? "player";
}
const saidBy = (l: StopLine): Said => ({ by: castName(l.by === "devil" ? "villain" : l.by), text: l.text });
/** Lines one after another by the same speaker, said as one. */
const inOne = (lines: readonly StopLine[]): readonly StopLine[] =>
  lines.reduce<StopLine[]>((all, l) => (all.at(-1)?.by === l.by ? [...all.slice(0, -1), { by: l.by, text: `${all.at(-1)!.text} ${l.text}` }] : [...all, l]), []);

/** Each Devil's offer has a line of its own, said on its choice; the rest of what is said as she comes there. */
const OFFER = /^deal\/(?!price)/;
export function stopLines(stop: StopNow): readonly Said[] {
  return stop.kind === "pickup" ? [] : stop.scenes.filter((id) => !OFFER.test(id)).reduce<readonly StopLine[]>((all, id) => inOne([...all, ...linesAt(id)]), []).map(saidBy);
}
const choiceOf = (w: Way): string => w.payload.slice(ROAD_ACT.length);

/** What is called out as the train comes to a rider, by the scenes the stop says. Her own words stand beside her with no name on them: her ticket has it. */
export const hailOf = (stop: StopNow, key: RiderKey): readonly Said[] => stop.scenes.filter((id) => id.startsWith(`ride/${key}`)).flatMap(linesAt).map((l) => (LOOKS[l.by] === key ? { by: null, text: l.text } : saidBy(l)));

/** The stop's choices and its way past, which is always the last. */
export const waysOf = (stop: StopNow): { readonly choices: readonly Way[]; readonly past: Way } => ({ choices: stop.ways.slice(0, -1), past: stop.ways.at(-1)! });

/** The key a choice is taken by. */
export const wayKey = (w: Way): ActionKey => `mech:train:${w.payload}` as ActionKey;

/** The art run's own picture of a stop's scene (`panel/a1_desk`), or null until it is painted. */
function paintedStop(act: number, key: string | null): string | null {
  if (key === null) return null;
  const picture = `panel/${(key === "deal" ? `a${act}-deal` : key).replace(/-/g, "_")}`;
  return art.picture(picture) === null ? null : picture;
}

/** Who stands there: whoever speaks first as the train comes, drawn at a share of the ground's height. */
export function whoStands(stop: StopNow, act: number): { readonly art: string; readonly tall: number } | null {
  if (stop.kind === "pickup" || paintedStop(act, stop.key) !== null) return null;
  const by = stop.scenes.flatMap(linesAt)[0]?.by;
  const figure = by === undefined ? undefined : LOOKS[by];
  return figure === undefined ? null : { art: figure, tall: TALL[figure] ?? 0.8 };
}
/** How tall those who speak stand, of the ground they have: an imp is no taller than his counter's shelf, Bright as big as Buck with his horns higher, Death as tall as there is room for. */
const TALL: Readonly<Record<string, number>> = { stoker: 0.72, clerk: 0.8, barman: 0.92, ox: 0.86, bright: 0.9, steer: 0.9, death: 1.1, villain: 1.12, parson: 1.02, trader: 0.8, rail_gang: 0.95 };

// ---- the place ---------------------------------------------------------------------------------------------------------

/** What lies by the line at a stop besides who speaks, each a figure the fights draw: a wreck off its wheels, the yard's dead engines. */
function lyingBy(stop: Pick<StopNow, "kind" | "key">, span: { readonly from: number; readonly w: number }): readonly Stood[] {
  const x = (share: number): number => span.from + share * span.w;
  if (stop.kind === "wreck")
    return [
      { art: "car_empty", x: x(0.66), feet: 0.6, h: 0.075, tilt: 14 },
      { art: "car_caboose", x: x(0.77), feet: 0.64, h: 0.16, tilt: 172 },
      { art: "car_empty", x: x(0.9), feet: 0.62, h: 0.075, tilt: -21 },
    ];
  if (stop.key === "a1-yard") return [{ art: "engine_gothic", x: x(0.72), feet: 0.62, h: 0.2, tilt: 5, dusk: 0.35 }, { art: "car_empty", x: x(0.92), feet: 0.63, h: 0.07, tilt: -9, dusk: 0.2 }];
  if (stop.key === "a3-wreck") return [{ art: "engine_gothic", x: x(0.76), feet: 0.64, h: 0.23, tilt: 13, dusk: 0.15 }];
  return [];
}

/** The part of a place's picture a box shows, as a share of the picture's width and height, when it is cut as `Front` cuts it. */
export function shownOf(box: Size, low: number): { readonly from: number; readonly w: number; readonly top: number; readonly h: number } {
  const ratio = 1672 / 941;
  const pw = Math.max(box.w, box.h * ratio);
  const ph = pw / ratio;
  return { from: (1 - box.w / pw) / 2, w: box.w / pw, top: low * (1 - box.h / ph), h: box.h / ph };
}

/** Where a stop's page cuts its place: the sky goes first, and the ground keeps room for who stands on it. */
export const STOP_LOW = { desk: 0.42, phone: 0.62 } as const;

/** Where a painted scene is cut when whoever speaks in it stands near its top or its foot, so that he is seen, head and all: 0 keeps its top, 1 its foot. */
const PAINTED_LOW: Readonly<Record<string, number>> = {
  "panel/a1_deal": 0,
  "panel/a2_deal": 0,
  "panel/a1_points": 0,
  "panel/a1_desk": 1,
  "panel/a2_union": 0.3,
  "panel/a3_auction": 0,
};

/**
 * The stop's place in `box`: the run's own train on the line, every carriage of it in the window, and what lies beside it. A painted
 * scene stands alone. `rail`: the rail's row, in px from the box's top.
 */
export function stopStaging(o: LtObs, stop: Pick<StopNow, "kind" | "key">, box: Size, usual: number): { readonly staging: Staging; readonly rail: number } {
  const { act } = o.inner.run;
  const picture = paintedStop(act, stop.key);
  const low = (picture === null ? undefined : PAINTED_LOW[picture]) ?? usual;
  const s = shownOf(box, low);
  const rail = ((ON_RAIL - s.top) / s.h) * box.h;
  if (picture !== null) return { staging: { picture, low, stood: [] }, rail };
  const train = trainWith(trainNow(o), { x: s.from + 0.02 * s.w, w: 0.96 * s.w, feet: ON_RAIL, h: Math.min(0.17, (ON_RAIL - s.top) * 0.8) });
  return { staging: { picture: backdropOf(act), low, focus: 0.5, stood: [...lyingBy(stop, s), ...train.map((f): Stood => ({ ...f, goes: "in" }))] }, rail };
}

/**
 * What an answer is met with, by its scene's id: a rider aboard and the train on its way, the one it passed left standing by the line
 * behind it; the rest where the stop was, with who speaks now. Null for a scene that is no stop's.
 */
export function answerStaging(o: LtObs, id: string): Staging | null {
  if (STOP_SCENES[id] === undefined) return null;
  const { act } = o.inner.run;
  const train = trainNow(o);
  if (id.startsWith("ride/")) return ridingOn(o);
  const [key = ""] = id.split("/");
  const picture = paintedStop(act, key);
  if (picture !== null) return { picture, low: PAINTED_LOW[picture] ?? 0.5, stood: [] };
  const by = linesAt(id)[0]?.by;
  const figure = by === undefined ? undefined : LOOKS[by];
  const stood: readonly Stood[] = figure === undefined ? [] : [{ art: figure, x: 0.3, feet: 0.86, h: 0.36 * (TALL[figure] ?? 0.8) }];
  return { picture: backdropOf(act), low: 0.3, focus: 0.05, stood: [...lyingBy({ kind: key === "" ? "wreck" : "unknown", key }, { from: 0, w: 1 }), ...trainWith(train, { x: 0.03, w: 0.94, feet: ON_RAIL, h: 0.16 }), ...stood] };
}

/** The train on its way with who it took aboard it, and who it passed left standing by the line behind it. */
export function ridingOn(o: LtObs): Staging {
  const passed = (o.road?.passed ?? []).map((key, i): Stood => ({ art: key, x: 0.7 - 0.2 * i, feet: 0.76, h: 0.12 + 0.36 * RIDER_TALL[key], dusk: 0.2, goes: "left" }));
  // A narrow window keeps the engine, where some of them sit.
  return { picture: backdropOf(o.inner.run.act), low: 0.3, focus: 0, stood: [...trainWith(trainNow(o), { x: 0.03, w: 0.94, feet: ON_RAIL, h: 0.22 }), ...passed] };
}

/** The Devil takes what is his (Act 3's opening): the carriages with his bills on let go by themselves and roll away behind the train, and he rides past, far off and dark against the sky: he wears his long black coat from here on, and no figure of him on his horse has it on. */
export function collecting(o: LtObs): Staging | null {
  const was = o.road?.collected;
  if (was === undefined) return null;
  const all = drawnTrain(was);
  const gone = new Set(all.bills);
  const kept = { ...all, bills: [], cars: all.cars.filter((_, i) => !gone.has(i + 1)), seated: all.seated.map((s) => (typeof s.seat === "number" ? { ...s, seat: Math.min(s.seat, Math.max(1, all.cars.length - gone.size)) } : s)) };
  // Its tail and what it lost are what is seen, so a long train's engine may be out of the picture on the left.
  const at = { x: 0, w: 4, feet: ON_RAIL, h: 0.17 };
  const train = trainWith(kept, at);
  const back = 0.55 - Math.max(...train.map((f) => f.x));
  // Of a train of the let-go carriages alone, the carriages: no engine, no Daisy, no caboose.
  const loose = trainWith({ cars: all.cars.filter((_, i) => gone.has(i + 1)), bills: [...gone].map((_, i) => i + 1), seated: [] }, at).filter((f) => f.art !== ART.engine && f.art !== "player" && f.art !== ART.caboose);
  const from = Math.min(...loose.map((f) => f.x));
  return {
    picture: backdropOf(3), low: 0.2, focus: 0.5,
    stood: [
      { art: "enemy/devil_rider", x: 0.66, feet: 0.33, h: 0.08, dusk: 0.85 },
      ...train.map((f) => ({ ...f, x: f.x + back })),
      ...loose.map((f, i): Stood => ({ ...f, x: 0.72 + (f.x - from) * 1.2, tilt: (f.tilt ?? 0) + (i % 2 === 0 ? 2 : -2), goes: "loose" })),
    ],
  };
}

// ---- a choice's words ----------------------------------------------------------------------------------------------------

/** What a choice takes or gives that has a sign of the game's own: its glyph, the number, and what comes after it. */
type Mark = { readonly glyph: string; readonly text: string };

/**
 * What it asks, as signs: "5 health", "30 money", "12 health for good", "all your money, 200"; null for one said in words.
 * Regression (a player's run, 2026-12-23): the auction's bid said "−65" of all her money, and stood shut over "You have 65":
 * no word said that it takes all of it, or that it takes 120 at the least.
 */
export function askedMark(asks: string): Mark | null {
  const all = /^all your money, (?:(\d+)|(\d+ at the least))$/.exec(asks);
  if (all !== null) return { glyph: "gold", text: all[1] === undefined ? `All, ${all[2]}` : `All: −${all[1]}` };
  const m = /^(\d+) (health|money)( for good)?$/.exec(asks);
  return m === null ? null : { glyph: m[2] === "money" ? "gold" : "health", text: `−${m[1]}${m[3] ?? ""}` };
}

/** What it gives, its plain gains as signs and every other sentence as it is said, without those the page says elsewhere (`said`). */
export function givenMarks(gives: string, said: readonly string[] = []): { readonly marks: readonly Mark[]; readonly text: string } {
  const marks: Mark[] = [];
  const rest = said.reduce((t, x) => t.replace(x, ""), gives).trim().match(/[^.]+\.(?=\s|$)|[^.]+$/g) ?? [];
  const text = rest.map((x) => x.trim()).filter((s) => {
    const money = /^Get (\d+) money\.$/.exec(s);
    const heal = /^Heal (\d+)\.$/.exec(s);
    const more = /^(\d+) more health for good\.$/.exec(s);
    const cars = /^(One more carriage|\d+ more carriages)\.$/.exec(s);
    if (money !== null) marks.push({ glyph: "gold", text: `+${money[1]}` });
    else if (heal !== null) marks.push({ glyph: "health", text: `+${heal[1]}` });
    else if (more !== null) marks.push({ glyph: "health", text: `+${more[1]} for good` });
    else if (cars !== null) marks.push({ glyph: "flatcar", text: cars[1]! });
    else return true;
    return false;
  });
  return { marks, text: text.join(" ") };
}

const MarkSaid = (props: { readonly mark: Mark; readonly px: number }) => (
  <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4, whiteSpace: "nowrap", fontSize: props.px, lineHeight: 1.15 }}>
    <Glyph name={props.mark.glyph} size={Math.round(props.px * 1.1)} />
    {props.mark.text}
  </span>
);

/** What a choice asks, on its own ground at the choice's right: a sign and a number, his bill and the card it is for, or a few words. */
function Asked(props: { readonly asks: string; readonly px: number }) {
  if (props.asks === "") return null;
  const mark = askedMark(props.asks);
  const bill = /\bbills? of sale\b/.test(props.asks);
  const text = props.asks.slice(0, 1).toUpperCase() + props.asks.slice(1);
  return (
    <span data-way-asks={props.asks} role="img" aria-label={`Takes ${props.asks}`} style={{ flex: "none", display: "inline-flex", alignItems: "center", gap: 5, maxWidth: "62%", padding: "2px 9px", borderRadius: 999, background: "var(--game-ink-plum)", color: "var(--game-ink-bone)" }}>
      {bill && <Standing art={BILL} h={Math.round(props.px * 1.25)} style={{ flex: "none" }} />}
      {mark !== null ? <MarkSaid mark={mark} px={props.px} /> : <span style={{ fontSize: props.px - 2, lineHeight: 1.15 }}>{text}</span>}
    </span>
  );
}

/** Why a choice can't be taken now, said on it. */
function short(w: Way, o: Observation): string {
  const mark = askedMark(w.asks);
  if (mark === null) return "Not now.";
  return mark.glyph === "gold" ? `You have ${o.run.gold}.` : `You have ${o.run.hp}.`;
}

/** The sizes a choice's words are set at, by form. */
export const WAY_PX = { desk: { name: 21, words: 16, sign: 18, picture: 52 }, phone: { name: 15, words: 12, sign: 14, picture: 34 } } as const;

/** A fitting named in what a choice gives ("Big Stack: ..."), for its picture; null for none. */
export function fittingIn(gives: string): string | null {
  const relic = Object.values(game.content.relics).find((r) => gives.includes(`${r.name}: `));
  return relic === undefined ? null : (relic.id as string);
}

/** A choice's ticket: its name and what it asks, the Devil's own line for an offer, and what it gives. `bill`: what his bill takes, where the page says that at the card. */
export function Ticket(props: { readonly way: Way; readonly o: Observation; readonly said: readonly StopLine[]; readonly bill: string | null; readonly phone: boolean }) {
  const { way: w, phone } = props;
  const px = WAY_PX[phone ? "phone" : "desk"];
  const { marks, text } = givenMarks(w.gives, [...(props.bill === null ? [] : [props.bill]), ...(props.said.length > 0 ? [SIDING_PAYS] : []), `Give him ${w.asks}.`]);
  const fitting = fittingIn(w.gives);
  return (
    <span data-ticket="" data-region="stop-way" style={{ display: "flex", flexDirection: "column", alignItems: "stretch", gap: phone ? 2 : 5, padding: phone ? "5px 8px" : "11px 15px", minHeight: phone ? TAP : 0, boxSizing: "border-box", borderRadius: "var(--radius)", background: "var(--game-ink-bone)", color: "var(--game-ink-plum)", border: "2px solid var(--game-ink-plum)", textAlign: "left", textTransform: "none", letterSpacing: 0 }}>
      <span style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", columnGap: 10, rowGap: 2 }}>
        <span className="display" style={{ fontSize: px.name, lineHeight: 1.12 }}>{w.name}</span>
        <Asked asks={props.bill === null ? w.asks : w.asks.replace(/^a bill of sale on .*/, "a bill of sale")} px={px.sign} />
      </span>
      {props.said.map((l, i) => (
        <span key={i} data-words="story" style={{ fontSize: px.words, lineHeight: 1.25, fontStyle: "italic" }}>{l.text}</span>
      ))}
      {!w.can && <span className="display" style={{ fontSize: px.words, lineHeight: 1.2 }}>{short(w, props.o)}</span>}
      <span data-way-gives={w.gives} style={{ display: "flex", alignItems: "center", gap: phone ? 6 : 10 }}>
        {fitting !== null && (
          <span style={{ flex: "none", width: px.picture, height: px.picture }}>
            <Art artKey={`relic/${fitting}`} w={px.picture} h={px.picture} fit="contain" alt="" />
          </span>
        )}
        <span style={{ display: "flex", flexDirection: "column", gap: phone ? 1 : 2, minWidth: 0 }}>
          {marks.length > 0 && (
            <span style={{ display: "flex", flexWrap: "wrap", columnGap: 16 }}>
              {marks.map((m) => (
                <MarkSaid key={m.glyph + m.text} mark={m} px={px.sign + 1} />
              ))}
            </span>
          )}
          {text !== "" && (
            <span style={{ fontSize: px.words, lineHeight: 1.28 }}>
              <Words text={text} />
            </span>
          )}
        </span>
      </span>
    </span>
  );
}

const BARE: CSSProperties = { padding: 0, border: "none", background: "transparent", boxShadow: "none", minWidth: 0, minHeight: 0, textTransform: "none", textAlign: "left", letterSpacing: 0 };

/** A choice: the control that takes it, or, where it can't be taken now, the same drawn dim with why on it. */
export function Choice(props: { readonly way: Way; readonly page: string; readonly style?: CSSProperties; readonly children: ReactNode }) {
  const { way: w } = props;
  const tip = useTip({ title: w.name, line: w.asks === "" ? "" : `Takes ${w.asks}.` }, { focusable: false, page: props.page });
  if (!w.can)
    return (
      <span data-way-shut={w.payload} role="img" aria-label={`${w.name}: takes ${w.asks}`} style={{ filter: "saturate(0.35) brightness(0.72)", ...props.style }}>
        {props.children}
      </span>
    );
  return (
    <ActionButton actionKey={wayKey(w)} tip={tip} attrs={{ "data-way": "road" }} style={{ ...BARE, ...props.style }}>
      {props.children}
    </ActionButton>
  );
}

/** The way past, where every page's way on stands. */
export function WayPast(props: { readonly way: Way; readonly style?: CSSProperties }) {
  const tip = useTip({ title: props.way.name.replace(/"/g, ""), line: "Leave it all as it is, and roll on." });
  return (
    <ActionButton actionKey={wayKey(props.way)} tip={tip} moveOn="past" attrs={{ "data-way": "road" }} style={{ textTransform: "none", whiteSpace: "nowrap", ...props.style }}>
      {props.way.name}
    </ActionButton>
  );
}

/** A ticket lit under the pointer or the keyboard, and who stands over it with it. */
const LIT = `
[data-region="stop"] button[data-way="road"]:hover [data-ticket], [data-region="stop"] button[data-way="road"]:focus-visible [data-ticket] { background: var(--game-lamp); }
[data-region="stop"] button[data-way="road"]:hover [data-stood], [data-region="stop"] button[data-way="road"]:focus-visible [data-stood] { filter: brightness(1.1); }
`;

// ---- his bill on a card -----------------------------------------------------------------------------------------------------

/** What his bill of sale on a card says. */
export const BILL_WORDS = { title: "The Devil's bill of sale", line: "He takes this card and a carriage as Act 3 starts." } as const;
export const BILL_IS_ON = `${BILL_WORDS.title} is on this card`;
/**
 * One of his bills of sale nailed on a card, over the corner of its picture, clear of its name and words. `h`: the card's
 * height; `low`: a phone's small card, whose name takes the row under its cost. Regression (a player's run, 2026-12-23): it hung below the picture of a card with many words, over the first two
 * lines of them.
 */
export function BillOn(props: { readonly h: number; readonly tips?: false; readonly low?: boolean }) {
  const tip = useTip(BILL_WORDS);
  return (
    <span {...(props.tips === false ? {} : tip)} data-bill="" role="img" aria-label={BILL_IS_ON} style={{ position: "absolute", right: "4%", top: props.low === true ? "42%" : "16%", display: "block", transform: "rotate(7deg)", zIndex: 1 }}>
      <Standing art={BILL} h={Math.round(props.h * 0.2)} />
    </span>
  );
}

/** The cards a bill would go on, whole, each with the bill on it. */
export function BilledCards(props: { readonly o: Observation; readonly cards: readonly number[]; readonly w: number; readonly h: number }) {
  return (
    <span data-region="stop-billed" style={{ display: "flex", gap: 14, flex: "none" }}>
      {props.cards.map((uid) => {
        const c = props.o.run.deck.find((x) => (x.uid as unknown as number) === uid);
        return c === undefined ? null : (
          <span key={uid} style={{ position: "relative", display: "block", width: props.w, height: props.h }}>
            <Card face={faceOf(c)} w={props.w} h={props.h} zone="stop" kindWord={false} tips />
            <BillOn h={props.h} tips={false} />
          </span>
        );
      })}
    </span>
  );
}

/** The cards his offers would nail a bill to, and what that takes: said once at the cards where every offer asks the same, else on each. */
export function billsOf(stop: StopNow): { readonly cards: readonly number[]; readonly words: string | null } {
  const all = stop.ways.flatMap((w) => (w.bill === undefined ? [] : [w.bill]));
  const same = new Set(all.map((b) => b.words)).size === 1;
  return { cards: [...new Set(all.flatMap((b) => b.cards))], words: same ? all[0]!.words : null };
}

// ---- the page ----------------------------------------------------------------------------------------------------------------

/** The page's sizes by form: its sides, the room between its parts, how tall a figure of height 1 stands at most, a billed card, a line's words. */
const LAY = {
  desk: { pad: 20, gap: 16, tall: 560, card: SHOP_CARD, line: null },
  phone: { pad: 8, gap: 8, tall: 200, card: PHONE_FACE, line: { "--fs-lg": "13px", "--fs-sm": "11px" } as CSSProperties },
} as const;

/** The stop's page under the run bar: the train slowing on the line, who stands by it with what is said, and the choices along its foot with the way past at the right. */
export function StopPage(props: { readonly model: Model; readonly box: DesignBox; readonly send: Send<Shape> }) {
  const lt = pageObs(props.model)!;
  const stop = stopOf(props.model)!;
  const o = lt.inner;
  const phone = props.box.form === "phone";
  const top = phone ? PHONE_BAR : BAR_H;
  const L = LAY[props.box.form === "phone" ? "phone" : "desk"];
  const { left, right } = props.box.bleed ?? { left: 0, right: 0 };
  const area: Size = { w: props.box.size.w + left + right, h: props.box.size.h - top };
  const { staging, rail } = stopStaging(lt, stop, area, STOP_LOW[phone ? "phone" : "desk"]);
  const place = (
    <div style={{ position: "absolute", left: -left, right: -right, top: 0, bottom: 0 }}>
      <Front s={staging} />
    </div>
  );
  if (stop.asking)
    return (
      <>
        <div style={{ position: "absolute", left: 0, right: 0, top, bottom: 0 }}>{place}</div>
        <WhichOne model={props.model} box={props.box} top={top} send={props.send} />
      </>
    );
  const { choices, past } = waysOf(stop);
  const bills = billsOf(stop);
  const who = whoStands(stop, o.run.act);
  // Beside what lies by the line, whoever speaks stands at the left.
  const lies = lyingBy(stop, { from: 0, w: 1 }).length > 0;
  // On a phone the card his bill goes on stands down the page's left, beside everything else.
  const beside = phone && bills.cards.length > 0;
  const first = beside ? 2 : 1;
  const columns = [...(beside ? [`${L.card.w * bills.cards.length + 4 * (bills.cards.length - 1)}px`] : []), `repeat(${Math.max(1, choices.length)}, minmax(0, 1fr))`, "auto"].join(" ");
  const billed = bills.cards.length > 0 && <BilledCards o={o} cards={bills.cards} {...L.card} />;
  return (
    <Moving.Provider value={moves(props.model)}>
      <style>{LIT}</style>
      <div data-region="stop" data-stop={stop.key ?? stop.kind} style={{ position: "absolute", left: 0, right: 0, top, bottom: 0, ...L.line }}>
        {place}
        {/* Under the rail: who stands there and what is said, over the choices. */}
        <div style={{ position: "absolute", left: L.pad, right: L.pad, top: beside ? L.pad : rail + (phone ? 0 : 6), bottom: L.pad, display: "grid", gridTemplateColumns: columns, gridTemplateRows: "minmax(0, 1fr) auto", columnGap: L.gap, rowGap: phone ? 4 : 12, containerType: "size" }}>
          {beside && <span style={{ gridColumn: 1, gridRow: "1 / 3", alignSelf: "end" }}>{billed}</span>}
          {stop.kind === "pickup" ? (
            choices.map((c, i) => <RiderChoice key={c.payload} way={c} stop={stop} o={o} column={i + 1} phone={phone} />)
          ) : (
            <>
              <div data-region="stop-said" style={{ gridColumn: `${first} / -1`, gridRow: 1, minHeight: 0, display: "flex", alignItems: "stretch", justifyContent: lies ? "flex-start" : "center", gap: 24, paddingLeft: lies ? "4%" : 0 }}>
                <Speaking art={who?.art ?? null} tall={who?.tall ?? 0} lines={stopLines(stop)} over={lies && !phone} phone={phone} style={{ maxWidth: lies ? (phone ? "54%" : "50%") : "100%" }}>
                  {phone && bills.words !== null && <BillWords words={bills.words} px={12} style={{ padding: "4px 8px" }} />}
                </Speaking>
                {!phone && bills.cards.length > 0 && (
                  <span style={{ flex: "none", display: "flex", alignItems: "center", alignSelf: "flex-end", gap: 14 }}>
                    {billed}
                    {bills.words !== null && <BillWords words={bills.words} px={17} style={{ maxWidth: 230 }} />}
                  </span>
                )}
              </div>
              {choices.map((c, i) => (
                <Choice key={c.payload} way={c} page={roadPage(stop.kind)} style={{ gridColumn: first + i, gridRow: 2, display: "grid" }}>
                  <Ticket way={c} o={o} phone={phone} said={linesAt(`deal/${choiceOf(c)}`)} bill={bills.words} />
                </Choice>
              ))}
            </>
          )}
          <WayPast way={past} style={{ gridColumn: first + choices.length, gridRow: 2, alignSelf: "end", ...(phone ? { minHeight: TAP, padding: "0 10px", fontSize: 15 } : {}) }} />
        </div>
      </div>
    </Moving.Provider>
  );
}

/** Who stands by the line with what is said: the words beside his head, or `over` it where there is no room beside him; at the foot, clear of the faces, where he is in the page's picture (no `art`). His height is his share of the ground there is, and no more than his own on a tall page. */
function Speaking(props: { readonly art: string | null; readonly tall: number; readonly lines: readonly Said[]; readonly over: boolean; readonly phone: boolean; readonly style?: CSSProperties; readonly children?: ReactNode }) {
  const { art, tall, over, phone } = props;
  const most = Math.round(LAY[phone ? "phone" : "desk"].tall * tall);
  return (
    <span style={{ minHeight: 0, minWidth: 0, display: "flex", flexDirection: over ? "column-reverse" : "row", alignItems: over ? "flex-start" : "stretch", justifyContent: over ? "flex-start" : "center", gap: phone ? 10 : over ? 10 : 24, ...props.style }}>
      {art !== null && (
        <span style={{ flex: over ? `0 1 ${most}px` : "none", minHeight: 0, maxWidth: over ? "100%" : "44%", display: "flex", alignItems: "flex-end" }}>
          <Standing art={art} h={`min(${over ? 100 : Math.round(100 * Math.min(1, tall))}%, ${most}px)`} />
        </span>
      )}
      <span style={{ flex: over ? "none" : "0 1 auto", alignSelf: over ? "flex-start" : art === null ? "flex-end" : "center", display: "flex", flexDirection: "column", gap: phone ? 4 : 12, minWidth: 0, maxWidth: 620 }}>
        <Captions lines={props.lines} words="story" by={{ words: "screen" }} style={{ alignItems: "flex-start" }} />
        {props.children}
      </span>
    </span>
  );
}

/** What his bill takes, on the Devil's own colour. */
export const BillWords = (props: { readonly words: string; readonly px: number; readonly style?: CSSProperties }) => (
  <span data-bill-words="" style={{ fontSize: props.px, lineHeight: 1.28, fontWeight: 600, padding: "8px 12px", borderRadius: "var(--radius)", background: "var(--game-ink-plum-deep)", color: "var(--game-ink-bone)", borderLeft: "5px solid var(--game-devil)", ...props.style }}>
    {props.words}
  </span>
);

/** A rider by the line, the control that picks her up: she stands over what she brings, and calls out. */
function RiderChoice(props: { readonly way: Way; readonly stop: StopNow; readonly o: Observation; readonly column: number; readonly phone: boolean }) {
  const key = choiceOf(props.way);
  if (!isRider(key)) return null;
  return (
    <Choice way={props.way} page={roadPage("pickup")} style={{ gridColumn: props.column, gridRow: "1 / 3", display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gridTemplateRows: "subgrid" }}>
      <span data-rider={key} style={{ gridRow: 1, minHeight: 0, minWidth: 0, display: "flex", justifyContent: props.phone ? "center" : "flex-start" }}>
        <Speaking art={key} tall={riderTall(key)} lines={hailOf(props.stop, key)} over={!props.phone} phone={props.phone} />
      </span>
      <span style={{ gridRow: 2, display: "grid" }}>
        <Ticket way={props.way} o={props.o} phone={props.phone} said={[]} bill={null} />
      </span>
    </Choice>
  );
}
/** How tall a rider stands by the line, as a share of the ground: the Lookout's neck reaches highest. */
export const riderTall = (key: RiderKey): number => 0.36 + 0.8 * RIDER_TALL[key];

// ---- which one -----------------------------------------------------------------------------------------------------------------

/** What the page asks for, by what the stop waits to be told, and its button's word while nothing is picked. */
export function whichWords(stop: Pick<StopNow, "ways">): { readonly ask: string; readonly take: string } {
  const verb = /^(Leave|Give up|Sell|Give him) /.exec(stop.ways[0]?.name ?? "")?.[1];
  if (verb === "Leave") return { ask: "Which card do you leave?", take: "Leave it" };
  if (verb === "Give up") return { ask: "Which card do you give up?", take: "Give it up" };
  return verb === "Sell" ? SELL_WORDS : { ask: "What do you give him?", take: "Give it to him" };
}
export const SELL_WORDS = { ask: "What do you sell?", take: "Sell it" } as const;

/** One thing a stop or a shop may be given: a card of the deck by its uid, or a fitting by its id. */
export type Given = { readonly way: Pick<Way, "name" | "asks" | "gives" | "bill">; readonly key: ActionKey; readonly it: string };

/** What the opened deck calls it: a card by its uid, a fitting, which has none, by its place among all there are, so nothing else takes its number once it is gone. */
export const givenUid = (it: string): number => (/^\d+$/.test(it) ? Number(it) : -1 - Object.keys(game.content.relics).indexOf(it));

/** Said of a card with one of his bills on it, as it is about to leave the deck. */
export const HIS_BILL = "The Devil's bill of sale goes on another card.";

/** The deck's own cards and the fittings bolted on, for a page that asks which one: each with what comes of giving it, said under it once it is picked. */
export function givenCards(o: Observation, given: readonly Given[], bills: readonly number[]): readonly TakeOutCard[] {
  // A bill whose card leaves the deck goes on another (mechanics/road/bills.ts `rehang`).
  const goes = (it: string): string => (bills.includes(Number(it)) ? HIS_BILL : "");
  return given.flatMap(({ way, key, it }): TakeOutCard[] => {
    const { marks, text } = givenMarks(way.gives);
    const asked = askedMark(way.asks);
    const says = {
      take: way.name,
      gone: [text, goes(it)].filter((x) => x !== "").join(" "),
      price: [...(asked === null ? [] : [asked]), ...marks].map((m) => <MarkSaid key={m.glyph + m.text} mark={m} px={18} />),
    };
    const uid = givenUid(it);
    if (uid >= 0) {
      const c = o.run.deck.find((x) => (x.uid as unknown as number) === uid);
      return c === undefined ? [] : [{ uid, face: faceOf(c), key, says, ...(bills.includes(uid) ? { copy: "billed" } : {}) }];
    }
    const r = o.run.relics.find((x) => x.relic === it);
    if (r === undefined) return [];
    return [{ uid, key, says, face: { uid, title: r.name, text: r.text, kind: "relic", rarity: "common", art: `relic/${it}`, glyph: "relic", cost: null, upgraded: false } }];
  });
}

/**
 * What a thing of that page has on its foot before it is picked: how many of it she has, where the page shows one for them
 * all, and what giving it pays. Regression (a player's run, 2026-12-23): one Brace stood for five, and no price for anything.
 */
export function footOf(o: Observation, given: readonly Given[], card: TakeOutCard): string {
  const its = given.find((g) => givenUid(g.it) === card.uid);
  const pays = its === undefined ? undefined : givenMarks(its.way.gives).marks.find((m) => m.glyph === "gold")?.text;
  const of = o.run.deck.find((c) => (c.uid as unknown as number) === card.uid);
  const n = of === undefined ? 1 : o.run.deck.filter((c) => c.card === of.card && c.tier === of.tier).length;
  return [...(n > 1 ? [`×${n}`] : []), ...(pays === undefined ? [] : [pays])].join("  ");
}
/** The room it has under a desk's card, whose words it leaves whole; the card's place is as much taller, since a list whose last row hangs out of it scrolls by that. */
const FOOT_UNDER = 24;
const FOOT: CSSProperties = { position: "absolute", left: "50%", bottom: -FOOT_UNDER + 2, transform: "translateX(-50%)", padding: "1px 8px", borderRadius: 9, background: "var(--game-ink-bone)", color: "var(--game-ink-plum)", border: "1px solid var(--game-ink-plum)", fontSize: 14, lineHeight: "18px", whiteSpace: "pre", pointerEvents: "none", zIndex: 1 };

/** A card or a fitting of the page that asks which one: a card as the deck draws it, his bill on it where it has one, a fitting its picture and name, and its `foot`. */
export function GivenThing(props: { readonly card: TakeOutCard; readonly at: TakeOutAt; readonly billed: boolean; readonly phone: boolean; readonly foot: string }) {
  const { card, at } = props;
  const { face } = card;
  const tip = useTip({ title: face.title, line: face.text }, { focusable: false });
  const foot = at.large || props.foot === "" ? null : <span className="display" data-given-foot={props.foot} style={props.phone ? { ...FOOT, bottom: 3 } : FOOT}>{props.foot}</span>;
  const under = foot === null || props.phone ? 0 : FOOT_UNDER;
  if (card.uid < 0) {
    const px = at.large ? { name: props.phone ? 15 : 18, words: props.phone ? 12 : 13, picture: Math.round(at.h * 0.44) } : { name: props.phone ? 12 : 14, words: 0, picture: Math.round(at.w * 0.6) };
    return (
      <span {...(at.large ? {} : tip)} style={{ position: "relative", marginBottom: under, width: at.w, height: at.h, boxSizing: "border-box", padding: 6, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: props.phone ? 3 : 6, borderRadius: 8, background: "var(--game-ink-plum)", border: `2px solid ${at.selected ? "var(--focus)" : "var(--game-ink-steel)"}`, color: "var(--game-ink-bone)", textAlign: "center" }}>
        <span style={{ flex: "none", width: px.picture, height: px.picture }}>
          <Art artKey={face.art!} w={px.picture} h={px.picture} fit="contain" alt="" />
        </span>
        <span className="display" style={{ fontSize: px.name, lineHeight: 1.1 }}>{face.title}</span>
        {at.large && <span style={{ fontSize: px.words, lineHeight: 1.25 }}>{face.text}</span>}
        {foot}
      </span>
    );
  }
  const bare = props.phone && !at.large;
  return (
    <span {...(at.large ? {} : tip)} style={{ position: "relative", display: "block", marginBottom: under }}>
      <Card face={bare ? { ...face, text: "\u200b" } : face} w={at.w} h={at.h} zone={at.zone} selected={at.selected} pick tips kindWord={false} />
      {props.billed && <BillOn h={at.h} tips={false} low={bare} />}
      {foot}
    </span>
  );
}

/** A stop that asks which one: her own cards, one picked, read large with what comes of it, and only then given. */
export function WhichOne(props: { readonly model: Model; readonly box: DesignBox; readonly top: number; readonly send: Send<Shape> }) {
  const lt = pageObs(props.model)!;
  const stop = stopOf(props.model)!;
  const { choices, past } = waysOf(stop);
  const given = choices.map((w) => ({ way: w, key: wayKey(w), it: choiceOf(w).replace(/^it\//, "") }));
  const bills = lt.billed ?? [];
  const phone = props.box.form === "phone";
  return (
    <TakeOut
      top={props.top}
      zone="which"
      wide
      cards={givenCards(lt.inner, given, bills)}
      words={{ ...whichWords(stop), gone: "" }}
      price={null}
      back={{ key: wayKey(past), word: past.name, tip: { title: past.name, line: past.name === "Go back" ? "Back to his other offers." : "And roll on." } }}
      // A press beside the deck, or Escape, goes back only while nothing is given: after that it would end what she is at.
      onBack={() => (past.name === "Go back" ? props.send({ kind: "act", key: wayKey(past) }) : undefined)}
      draw={(card, at) => <GivenThing card={card} at={at} billed={bills.includes(card.uid)} phone={phone} foot={footOf(lt.inner, given, card)} />}
    />
  );
}
