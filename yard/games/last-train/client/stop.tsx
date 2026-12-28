// A stop between the fights that asks something of her (mechanics/road/stops.ts `stopNow`), as one page: the act's own line with
// the run's train slowing on it, the one line it may have, and the choices, each with what it takes and what it gives before
// it is pressed, and the way past at the right, where every page's way on is. Most stops say nothing, and keep no room for it.
//
// - A Pick-up: the two who wait stand by the line, and each of them is the control, with what she brings under her.
// - An Unknown stop, a Wreck: the choices in a row at the foot of its picture.
// - The Devil's offers: the card his bill of sale would go on stands whole, with the bill on it; what he says of both is under them.
// - A stop that asks which one (`WhichOne`): the deck's own cards, one picked, read large, and only then given.
//
// Its scene in the story is drawn in the art run's own picture (`panel/<key>`), with nobody stood in front of it. A choice goes
// straight on to what it gives, but for the one that is told something, which plays over the next page as every scene of
// the run does (pages.tsx `seamPictures`), in the same picture (`stopPicture`). A phone has the same page at its own sizes (`LAY`, `WAY_PX`).

import type { CSSProperties, ReactNode } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import type { ActionKey, CardFace, DesignBox, Rect, Send, Size } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { Said } from "../../../packages/shell/src/ui/Caption.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { useTextPx } from "../../../packages/shell/src/ui/text-px.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../packages/shell/src/ui/Words.tsx";
import { game } from "../content/index.ts";
import type { RiderKey } from "../content/riders.ts";
import { isRider } from "../content/riders.ts";
import { STOP_SCENES } from "../content/seams.ts";
import { CountOver, round } from "./train-said.tsx";
import type { StopNow, Way, WayWords } from "../mechanics/road/stops.ts";
import { art, aspectOf } from "./art.tsx";
import type { Laid } from "./bench.tsx";
import { Bench, PaysTag, berthOfCard, deckFace, kindsOf } from "./bench.tsx";
import { BILLED_CARD } from "./faces.ts";
import { CutTitle } from "./kit.tsx";
import { SENTENCE, WORDS_HEAVY } from "./letters.ts";
import { leverAt } from "./near.ts";
import { BillOn } from "./marks.tsx";
import { BILL, RIDER_TALL, drawnTrain, trainNow } from "./road.tsx";
import { castName } from "./said.ts";
import { BAR_H, nameOfStop, oneOn } from "./chart.tsx";
import { Milepost, postLay } from "./milepost.tsx";
import { roadPage, standingPage } from "./wiki.tsx";
import { PHONE_FACE } from "./phone/pages.tsx";
import { BAR_H as PHONE_BAR, TAP } from "./phone/rect.tsx";
import { backdropOf } from "./scene.tsx";
import type { LtObs, Model, Shape } from "./shape.tsx";
import { ART, faceOf, pageObs } from "./shape.tsx";
import { choiceOf, stopOf, wayKey, waysOf } from "./stopnow.ts";
import { useWayOn } from "./way.tsx";
import type { Staging, Stood } from "./staged.tsx";
import { Wreck } from "./wreck.tsx";
import { OwnSign, brings, ownSaid } from "./whose.tsx";
import { Front, Moving, ON_RAIL, PAINTED_LOW, PLACE, Standing, moves, painted, shownOf, standsStill, trainWith } from "./staged.tsx";

// ---- what the stop is ------------------------------------------------------------------------------------------------

type StopLine = { readonly by: string; readonly text: string };

/** The lines of a stop's scene by its id (content/seams.ts `STOP_SCENES`), each with who says it. */
function linesAt(id: string): readonly StopLine[] {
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
/** What is said at a stop, but by those who wait at a Pick-up, each beside herself (`hailOf`). */
export const stopLines = (stop: StopNow): readonly Said[] => (stop.kind === "pickup" ? [] : stop.scenes.flatMap(linesAt).map(saidBy));

/** What is called out as the train comes to a rider. Her own words stand beside her with no name on them, for her ticket has it; Clinker's have his. */
export const hailOf = (stop: StopNow, key: RiderKey): readonly Said[] => stop.scenes.filter((id) => id === `ride/${key}`).flatMap(linesAt).map((l) => (l.by === "stoker" ? saidBy(l) : { by: null, text: l.text }));

/** The art run's own picture of a stop's scene (`panel/a1_desk`), or null until it is painted. */
function paintedStop(act: number, key: string | null): string | null {
  if (key === null) return null;
  const picture = `panel/${(key === "deal" ? `a${act}-deal` : key).replace(/-/g, "_")}`;
  return art.picture(picture) === null ? null : picture;
}

// ---- the place ---------------------------------------------------------------------------------------------------------

/** Where a stop's page cuts its place: the sky goes first, and the ground keeps room for who stands on it. */
export const STOP_LOW = { desk: 0.42, phone: 0.62 } as const;
/** Where the Devil sits in the middle of the page: on a phone what his bill takes stands to the left of him, in short lines, clear of his face. */
const IN_THE_MIDDLE: readonly string[] = ["panel/a2_deal"];

/**
 * The stop's place in `box`: the run's own train on the line, every carriage of it in the window. A painted scene stands
 * alone. `rail`: the rail's row, in px from the box's top; `cars`: where the carriages and the caboose stand, null for no train. `clear`: how far from its left she stops, in px, for what stands there.
 */
export function stopStaging(o: LtObs, stop: Pick<StopNow, "kind" | "key">, box: Size, usual: number, clear = 0): { readonly staging: Staging; readonly rail: number; readonly cars: Rect | null } {
  const { act } = o.inner.run;
  const picture = paintedStop(act, stop.key);
  const low = (picture === null ? undefined : PAINTED_LOW[picture]) ?? usual;
  const s = shownOf(box, low);
  const rail = ((ON_RAIL - s.top) / s.h) * box.h;
  if (picture !== null) return { staging: { picture, low, stood: [] }, rail, cars: null };
  const from = Math.max(0.02, clear / box.w);
  const run = trainNow(o);
  const train = trainWith(run, { x: s.from + from * s.w, w: (0.98 - from) * s.w, feet: ON_RAIL, h: Math.min(0.17, (ON_RAIL - s.top) * 0.8) });
  const [w, h] = [box.w / s.w, box.h / s.h];
  const cars = round(
    train.flatMap((f) => {
      const long = (f.h * aspectOf(f.art)) / PLACE;
      return f.art === ART.caboose || run.cars.includes(f.art) ? [{ x: (f.x - long / 2 - s.from) * w, y: (f.feet - f.h - s.top) * h, w: long * w, h: f.h * h }] : [];
    }),
  );
  return { staging: { picture: backdropOf(act), low, focus: 0.5, stood: train.map((f): Stood => ({ ...f, goes: "in" })) }, rail, cars };
}

/** Her train as it is now on an act's land, as wide as a window: what a scene with no picture of its own yet is told over. */
export function trainOnLand(o: LtObs, act: number): Staging {
  const at = { x: 0.06, w: 0.88, feet: ON_RAIL, h: 0.17 };
  return { picture: backdropOf(act), low: STOP_LOW.desk, focus: 0.5, stood: trainWith(trainNow(o), at).map((f): Stood => ({ ...f, goes: "in" })) };
}

/** The stop's own picture for what one of its choices is told, by its scene's id (`<the stop>/<the choice>`); null for a scene that is no stop's. */
export function stopPicture(o: LtObs, id: string): Staging | null {
  const picture = STOP_SCENES[id] === undefined ? null : paintedStop(o.inner.run.act, id.split("/")[0]!);
  return picture === null ? null : painted(picture);
}

/** The Devil takes what is his (Act 3's opening): the carriages with his bills on let go by themselves and roll away behind the train, and he rides past, far off and dark against the sky, in the long black coat he wears from here on. */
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
  // Of a train of the let-go carriages alone, the carriages: no engine and nobody on it, no caboose.
  const loose = trainWith({ cars: all.cars.filter((_, i) => gone.has(i + 1)), bills: [...gone].map((_, i) => i + 1), seated: [] }, at).filter((f) => ![ART.engine, ART.hero, ART.stoker, ART.caboose].some((art) => art === f.art));
  const from = Math.min(...loose.map((f) => f.x));
  return {
    picture: backdropOf(3), low: 0.2, focus: 0.5,
    stood: [
      { art: "enemy/devil", x: 0.66, feet: 0.33, h: 0.08, dusk: 0.85 },
      ...train.map((f) => ({ ...f, x: f.x + back })),
      ...loose.map((f, i): Stood => ({ ...f, x: 0.72 + (f.x - from) * 1.2, tilt: (f.tilt ?? 0) + (i % 2 === 0 ? 2 : -2), goes: "loose" })),
    ],
  };
}

// ---- a choice's words ----------------------------------------------------------------------------------------------------

/** What a choice takes or gives that has a sign of the game's own: its glyph, the number, and what comes after it. */
export type Mark = { readonly glyph: string; readonly text: string };

/**
 * What it asks, as signs: "5 health", "6 money", "12 health for good", "all your money, 40"; null for one said in words.
 * Regression (a player's run, 2026-12-23): the auction's bid said "−65" of all her money, and stood shut over "You have 65":
 * no word said that it takes all of it, or that it takes 120 at the least.
 */
function askedMark(asks: string): Mark | null {
  const all = /^all your money, (?:(\d+)|(\d+ at the least))$/.exec(asks);
  if (all !== null) return { glyph: "gold", text: all[1] === undefined ? `All, ${all[2]}` : `All: −${all[1]}` };
  const m = /^(\d+) (health|money)( for good)?$/.exec(asks);
  return m === null ? null : { glyph: m[2] === "money" ? "gold" : "health", text: `−${m[1]}${m[3] ?? ""}` };
}

/** Whether a stop takes health for something: what stands one stop on is on its page then (milepost.tsx). */
export const takesHealth = (stop: StopNow): boolean => stop.ways.some((w) => askedMark(w.asks)?.glyph === "health");

/** What a price in health leaves her, said after it (2026-12-23): ", 9 left"; "" for any other price. */
function leftAfter(asks: string, hp: number): string {
  const m = /^(\d+) health$/.exec(asks);
  return m === null || hp <= Number(m[1]) ? "" : `, ${hp - Number(m[1])} left`;
}

/**
 * What it gives, its plain gains as signs and every other sentence as it is said, without those the page says elsewhere
 * (`said`). `signed`: the sentences the signs stand for, which the choice says when it is pointed at.
 */
export function givenMarks(gives: string, said: readonly string[] = []): { readonly marks: readonly Mark[]; readonly text: string; readonly signed: string } {
  const marks: Mark[] = [];
  const signed: string[] = [];
  const rest = said.reduce((t, x) => t.replace(x, ""), gives).trim().match(/[^.]+\.(?=\s|$)|[^.]+$/g) ?? [];
  const text = rest.map((x) => x.trim()).filter((s) => {
    const money = /^Get (\d+) money\.$/.exec(s);
    const heal = /^Heal (\d+)\.$/.exec(s);
    const more = /^(\d+) more health for good\.$/.exec(s);
    const cars = /^(One|\d+) more carriages?\.$/.exec(s);
    // A full train says that it is, and what comes for a carriage: "Your train is full, 8 of 8: you get 3 money instead."
    const full = /^Your train is full, (\d+) of (\d+).*: you get (\d+) money instead\.$/.exec(s);
    const over = /^Then your train is full, and you get (\d+) money\.$/.exec(s);
    if (money !== null) marks.push({ glyph: "gold", text: `+${money[1]}` });
    else if (heal !== null) marks.push({ glyph: "health", text: `+${heal[1]}` });
    else if (more !== null) marks.push({ glyph: "health", text: `+${more[1]} for good` });
    else if (cars !== null) marks.push({ glyph: "flatcar", text: `+${cars[1] === "One" ? 1 : cars[1]}` });
    else if (full !== null) marks.push({ glyph: "flatcar", text: `${full[1]}/${full[2]}` }, { glyph: "gold", text: `+${full[3]}` });
    else if (over !== null) marks.push({ glyph: "gold", text: `+${over[1]}` });
    else return true;
    signed.push(s);
    return false;
  });
  return { marks, text: text.join(" "), signed: signed.join(" ") };
}

/** A sign and its number. `px`: how large as drawn; it stands as large as the player has the words. */
export function MarkSaid(props: { readonly mark: Mark; readonly px: number }) {
  const px = useTextPx()(props.px);
  return (
    <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4, whiteSpace: "nowrap", fontSize: px, lineHeight: 1.15 }}>
      <Glyph name={props.mark.glyph} size={Math.round(px * 1.1)} />
      {props.mark.text}
    </span>
  );
}

/** What a choice asks, on its own ground at the choice's right: a sign and a number, his bill and the card it is for, or a few words. */
function Asked(props: { readonly asks: string; readonly px: number; readonly hp: number | null }) {
  if (props.asks === "") return null;
  const mark = askedMark(props.asks);
  const left = props.hp === null ? "" : leftAfter(props.asks, props.hp);
  const bill = /\bbills? of sale\b/.test(props.asks);
  // Regression (a player's run, 2026-12-23): "A rare card or a fitting" stood there alone and was read as what Death gives.
  const text = `Takes ${props.asks}${left}`;
  return (
    <span data-way-asks={props.asks} role="img" aria-label={text} style={{ flex: "none", display: "inline-flex", alignItems: "center", gap: 5, maxWidth: "62%", padding: "2px 9px", borderRadius: 999, background: "var(--game-ink-plum)", color: "var(--game-ink-bone)" }}>
      {bill && <Standing art={BILL} h={Math.round(props.px * 1.25)} style={{ flex: "none" }} />}
      {mark !== null ? <MarkSaid mark={{ ...mark, text: mark.text + left }} px={props.px} /> : <span style={{ fontSize: asText(props.px - 2), lineHeight: 1.15 }}>{text}</span>}
    </span>
  );
}

/** The sizes a choice's words are set at, by form. */
export const WAY_PX = { desk: { name: 21, words: 16, sign: 18, picture: 52 }, phone: { name: 15, words: 12, sign: 14, picture: 34 } } as const;

/** A fitting named in what a choice gives ("Big Stack: ..."), for its picture; null for none. */
export function fittingIn(gives: string): string | null {
  const relic = Object.values(game.content.relics).find((r) => gives.includes(`${r.name}: `));
  return relic === undefined ? null : (relic.id as string);
}

/** What a choice asks and gives in its own words, in signs and numbers where it has them: on its ticket here, and in the map's list of what stands at a stop ahead (told.tsx). `bill`: what his bill takes, where that is said elsewhere. `hp`: her health, which a price in it is said against. `rider`: who comes aboard by it with a carriage of her own: its sign and its sentence stand first, and what else is said of her is smaller. */
export function WayTold(props: { readonly rider?: RiderKey; readonly way: WayWords; readonly bill: string | null; readonly px: { readonly name: number; readonly words: number; readonly sign: number; readonly picture: number }; readonly near: boolean; readonly hp: number | null }) {
  const { way: w, px, near } = props;
  const own = props.rider === undefined ? null : brings(props.rider);
  const { marks, text } = givenMarks(w.gives, [...(props.bill === null ? [] : [props.bill]), `Give him ${w.asks}.`, ...(own === null ? [] : [ownSaid(own.whose)])]);
  const fitting = fittingIn(w.gives);
  return (
    <>
      <span style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", columnGap: 10, rowGap: 2 }}>
        <span className="display" style={{ fontSize: asText(px.name), lineHeight: 1.12 }}>{w.name}</span>
        <Asked asks={props.bill === null ? w.asks : w.asks.replace(/^a bill of sale on .*/, "a bill of sale")} px={px.sign} hp={props.hp} />
      </span>
      {w.short !== undefined && (
        <span data-way-short="" style={{ ...SENTENCE, fontWeight: WORDS_HEAVY.own, fontSize: asText(px.words), lineHeight: 1.2 }}>
          <Words text={w.short} />
        </span>
      )}
      <span data-way-gives={w.gives} style={{ display: "flex", alignItems: "center", gap: near ? 6 : 10 }}>
        {fitting !== null && (
          <span style={{ flex: "none", width: px.picture, height: px.picture }}>
            <Art artKey={`relic/${fitting}`} w={px.picture} h={px.picture} fit="contain" alt="" />
          </span>
        )}
        {own !== null && (
          <span data-whose-sign={own.whose.rider} style={{ flex: "none" }}>
            <OwnSign whose={own.whose} h={px.picture} />
          </span>
        )}
        <span style={{ display: "flex", flexDirection: "column", gap: near ? 1 : 2, minWidth: 0 }}>
          {marks.length > 0 && (
            <span style={{ display: "flex", flexWrap: "wrap", columnGap: 16 }}>
              {marks.map((m) => (
                <MarkSaid key={m.glyph + m.text} mark={m} px={px.sign + 1} />
              ))}
            </span>
          )}
          {own !== null && (
            <span data-own-carriage="" style={{ ...SENTENCE, fontWeight: WORDS_HEAVY.own, fontSize: asText(px.words + 2), lineHeight: 1.25 }}>
              <Words text={ownSaid(own.whose)} />
            </span>
          )}
          {text !== "" && (
            <span style={{ ...SENTENCE, fontSize: asText(px.words), lineHeight: 1.28 }}>
              <Words text={text} />
            </span>
          )}
        </span>
      </span>
    </>
  );
}

/** The ground of a ticket that can't be taken now: grey, and as solid as the others, for its words are read too. */
const SHUT = "color-mix(in srgb, var(--game-ink-bone) 58%, var(--game-ink-steel))";
/** A choice's ticket: its name and what it asks, and what it gives. `bill`: what his bill takes, where the page says that at the card. `hp`: her health, which a price in it is said against. */
export function Ticket(props: { readonly way: Way; readonly bill: string | null; readonly phone: boolean; readonly hp: number | null; /** Who comes aboard by it with a carriage of her own. */ readonly rider?: RiderKey }) {
  const { way: w, phone } = props;
  return (
    <span data-ticket="" data-region="stop-way" style={{ display: "flex", flexDirection: "column", alignItems: "stretch", gap: phone ? 2 : 5, padding: phone ? "5px 8px" : "11px 15px", minHeight: phone ? TAP : 0, boxSizing: "border-box", borderRadius: "var(--radius)", background: w.can ? "var(--game-ink-bone)" : SHUT, color: "var(--game-ink-plum)", border: "2px solid var(--game-ink-plum)", textAlign: "left", textTransform: "none", letterSpacing: 0 }}>
      <WayTold way={w} bill={props.bill} px={WAY_PX[phone ? "phone" : "desk"]} near={phone} hp={props.hp} {...(props.rider === undefined ? {} : { rider: props.rider })} />
    </span>
  );
}

const BARE: CSSProperties = { padding: 0, border: "none", background: "transparent", boxShadow: "none", minWidth: 0, minHeight: 0, textTransform: "none", textAlign: "left", letterSpacing: 0 };

/** A choice: the control that takes it, or, where it can't be taken now, the same drawn grey with why on it. */
export function Choice(props: { readonly way: Way; readonly page: string; readonly style?: CSSProperties; readonly children: ReactNode }) {
  const { way: w } = props;
  const tip = useTip({ title: w.name, line: [w.asks === "" ? "" : `Takes ${w.asks}.`, givenMarks(w.gives).signed].filter((x) => x !== "").join(" ") }, { focusable: false, page: props.page });
  if (!w.can)
    return (
      <span data-way-shut={w.payload} role="img" aria-label={[`${w.name}${w.asks === "" ? "" : `: takes ${w.asks}`}.`, w.short ?? ""].join(" ").trim()} style={props.style}>
        {props.children}
      </span>
    );
  return (
    <ActionButton actionKey={wayKey(w)} tip={tip} attrs={{ "data-way": "road" }} style={{ ...BARE, ...props.style }}>
      {props.children}
    </ActionButton>
  );
}

/**
 * A ticket lit under the pointer or the keyboard, and who stands over it with it; all of them dim while the way past them
 * is pointed at, and as the page goes by it: the copy of the page that goes has nothing on it a reader finds a thing by
 * (going.ts `NAMES`), so that rule reads none of those.
 */
const LIT = `
[data-region="stop"] button[data-way="road"]:hover [data-ticket], [data-region="stop"] button[data-way="road"]:focus-visible [data-ticket] { background: var(--game-lamp); }
[data-region="stop"] button[data-way="road"]:hover [data-stood], [data-region="stop"] button[data-way="road"]:focus-visible [data-stood] { filter: brightness(1.1); }
[data-ways][data-leaves] > :is(button, [data-way-shut]) { filter: brightness(.55) saturate(.75); }
[data-ways] > :is(button, [data-way-shut]) { transition: filter 160ms ease-out; }
`;
// ---- his bill on a card -----------------------------------------------------------------------------------------------------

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
export function billsOf(stop: { readonly ways: readonly WayWords[] }): { readonly cards: readonly number[]; readonly words: string | null } {
  const all = stop.ways.flatMap((w) => (w.bill === undefined ? [] : [w.bill]));
  const same = new Set(all.map((b) => b.words)).size === 1;
  return { cards: [...new Set(all.flatMap((b) => b.cards))], words: same ? all[0]!.words : null };
}

// ---- the page ----------------------------------------------------------------------------------------------------------------

/** The page's sizes by form: its sides, the room between its parts, how tall a figure of height 1 stands at most, a billed card, a line's words. */
const LAY = {
  desk: { pad: 20, gap: 16, tall: 560, card: BILLED_CARD, line: null },
  phone: { pad: 8, gap: 8, tall: 200, card: PHONE_FACE, line: { "--fs-lg": asText(13), "--fs-sm": asText(11.5) } as CSSProperties },
} as const;

/** The stop's page under the run bar: the train slowing on the line, what is said there, and the choices along its foot before the lever, which is the way past them. */
export function StopPage(props: { readonly model: Model; readonly box: DesignBox; readonly send: Send<Shape> }) {
  const tx = useTextPx();
  const lt = pageObs(props.model)!;
  const stop = stopOf(props.model)!;
  const o = lt.inner;
  const phone = props.box.form === "phone";
  const top = phone ? PHONE_BAR : BAR_H;
  const L = LAY[props.box.form === "phone" ? "phone" : "desk"];
  const { left, right } = props.box.bleed ?? { left: 0, right: 0 };
  const { lever, leaves } = useWayOn(props.model, props.box);
  const area: Size = { w: props.box.size.w + left + right, h: props.box.size.h - top };
  const low = STOP_LOW[phone ? "phone" : "desk"];
  const { rail } = stopStaging(lt, stop, area, low);
  // On a painted scene the post stands before the picture, its foot behind the choices.
  const next = takesHealth(stop) && !stop.asking ? oneOn(o, lt.bosses) : [];
  const post = next.length === 0 ? null : postLay(next, stop.kind === "wreck" ? rail + (phone ? 6 : 14) : area.h, phone, tx);
  const { staging, cars } = stopStaging(lt, stop, area, low, post === null ? 0 : left + post.right);
  const place = (
    <div style={{ position: "absolute", left: -left, right: -right, top: 0, bottom: 0 }}>
      <Front s={props.model.back === true ? standsStill(staging) : staging} />
    </div>
  );
  if (stop.asking)
    return (
      <>
        <div style={{ position: "absolute", left: 0, right: 0, top, bottom: 0 }}>{place}</div>
        <WhichOne model={props.model} box={props.box} leaves={leaves} />
        {lever}
      </>
    );
  const { choices } = waysOf(stop);
  const bills = billsOf(stop);
  const aside = phone && IN_THE_MIDDLE.includes(staging.picture);
  const lines = stopLines(stop);
  // What he says of both his offers stands under them.
  const under = stop.kind === "deal" && lines.length > 0;
  // On a phone the card his bill goes on stands down the page's left, beside everything else.
  const beside = phone && bills.cards.length > 0;
  const first = beside ? 2 : 1;
  const columns = [...(beside ? [`${L.card.w * bills.cards.length + 4 * (bills.cards.length - 1)}px`] : []), `repeat(${Math.max(1, choices.length)}, minmax(0, 1fr))`].join(" ");
  const billed = bills.cards.length > 0 && <BilledCards o={o} cards={bills.cards} {...L.card} />;
  return (
    <Moving.Provider value={moves(props.model)}>
      <style>{LIT}</style>
      <div data-region="stop" data-stop={stop.key ?? stop.kind} style={{ position: "absolute", left: 0, right: 0, top, bottom: 0, ...L.line }}>
        {place}
        <CountOver o={lt} rect={cars === null ? null : { ...cars, x: cars.x - left }} />
        {/* Over the picture's top left corner, where no scene is painted with a face; at a Pick-up on a phone under the rail,
            over the lever. Regression (a player by finger, 2026-12-28): there it lay on her engine's chimney. */}
        <span data-region="stop-name" style={{ position: "absolute", ...(phone && stop.kind === "pickup" ? { right: 12, top: rail + 14 } : { left: phone ? 10 : 28, top: phone ? 6 : 16 }) }}>
          <CutTitle px={phone ? 24 : 58}>{nameOfStop(o)}</CutTitle>
        </span>
        {post !== null && <Milepost next={next} act={o.run.act} bosses={lt.bosses} at={post} phone={phone} />}
        {/* Under the rail: what is said, over the choices. */}
        <div data-ways="" data-leaves={leaves ? "" : undefined} style={{ position: "absolute", left: L.pad, right: props.box.size.w - leverAt(props.box).r.x + L.gap, top: beside ? L.pad : rail + (phone ? 0 : 6), bottom: L.pad, display: "grid", gridTemplateColumns: columns, gridTemplateRows: `minmax(0, 1fr) auto${under ? " auto" : ""}`, columnGap: L.gap, rowGap: phone ? 4 : 12, containerType: "size" }}>
          {beside && <span style={{ gridColumn: 1, gridRow: "1 / -1", alignSelf: "end" }}>{billed}</span>}
          {stop.kind === "pickup" ? (
            choices.map((c, i) => <RiderChoice key={c.payload} way={c} stop={stop} column={i + 1} phone={phone} own={lt.ownCars === true} />)
          ) : (
            <>
              {stop.kind === "wreck" && (
                <div style={{ gridColumn: "1 / -1", gridRow: 1, position: "relative", minHeight: 0 }}>
                  <Wreck act={o.run.act} />
                </div>
              )}
              <div style={{ gridColumn: `${first} / -1`, gridRow: 1, minHeight: 0, display: "flex", alignItems: "flex-end", justifyContent: aside ? "flex-start" : "center", gap: 24 }}>
                <span style={{ display: "flex", flexDirection: "column", gap: phone ? 4 : 12, minWidth: 0 }}>
                  {!under && <Calls lines={lines} />}
                  {phone && bills.words !== null && <BillWords words={bills.words} px={12} style={{ padding: "4px 8px", ...(aside ? { maxWidth: 186 } : {}) }} />}
                </span>
                {!phone && bills.cards.length > 0 && (
                  <span style={{ flex: "none", display: "flex", alignItems: "center", gap: 14 }}>
                    {billed}
                    {bills.words !== null && <BillWords words={bills.words} px={17} style={{ maxWidth: 230 }} />}
                  </span>
                )}
              </div>
              {under && (
                <div style={{ gridColumn: `${first} / ${first + choices.length}`, gridRow: 3, display: "flex", justifyContent: "center" }}>
                  <Calls lines={lines} />
                </div>
              )}
              {choices.map((c, i) => (
                <Choice key={c.payload} way={c} page={standingPage(stop.key) ?? roadPage(stop.kind)} style={{ gridColumn: first + i, gridRow: 2, display: "grid" }}>
                  <Ticket way={c} phone={phone} bill={bills.words} hp={o.run.hp} />
                </Choice>
              ))}
            </>
          )}
        </div>
      </div>
      {lever}
    </Moving.Provider>
  );
}

/** What is said at a stop, and nothing where nobody speaks. */
const Calls = (props: { readonly lines: readonly Said[]; readonly style?: CSSProperties }) =>
  props.lines.length === 0 ? null : (
    <span data-region="stop-said" style={{ ...SENTENCE, display: "block", minWidth: 0, maxWidth: 620, ...props.style }}>
      <Captions lines={props.lines} words="story" by={{ words: "screen" }} style={{ alignItems: "flex-start" }} />
    </span>
  );

/** What his bill takes, on the Devil's own colour. */
export const BillWords = (props: { readonly words: string; readonly px: number; readonly style?: CSSProperties }) => (
  <span data-bill-words="" style={{ fontSize: asText(props.px), lineHeight: 1.28, fontWeight: 600, padding: "8px 12px", borderRadius: "var(--radius)", background: "var(--game-ink-plum-deep)", color: "var(--game-ink-bone)", borderLeft: "5px solid var(--game-devil)", ...props.style }}>
    {props.words}
  </span>
);

/** A rider by the line, the control that picks her up: she stands over what she brings, and what she calls out stands over her, or beside her on a phone, which has no room over her. */
function RiderChoice(props: { readonly way: Way; readonly stop: StopNow; readonly column: number; readonly phone: boolean; /** The riders have carriages of their own. */ readonly own: boolean }) {
  const { phone } = props;
  const key = choiceOf(props.way);
  if (!isRider(key)) return null;
  const tall = riderTall(key);
  const most = Math.round(LAY[phone ? "phone" : "desk"].tall * tall);
  return (
    <Choice way={props.way} page={roadPage("pickup")} style={{ gridColumn: props.column, gridRow: "1 / 3", display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gridTemplateRows: "subgrid" }}>
      <span data-rider={key} style={{ gridRow: 1, minHeight: 0, minWidth: 0, display: "flex", flexDirection: phone ? "row" : "column-reverse", alignItems: phone ? "stretch" : "flex-start", justifyContent: phone ? "center" : "flex-start", gap: 10 }}>
        <span style={{ flex: phone ? "none" : `0 1 ${most}px`, minHeight: 0, maxWidth: phone ? "44%" : "100%", display: "flex", alignItems: "flex-end" }}>
          <Standing art={key} h={`min(${phone ? Math.round(100 * Math.min(1, tall)) : 100}%, ${most}px)`} />
        </span>
        <Calls lines={hailOf(props.stop, key)} style={{ flex: phone ? "0 1 auto" : "none", alignSelf: phone ? "center" : "flex-start" }} />
      </span>
      <span style={{ gridRow: 2, display: "grid" }}>
        <Ticket way={props.way} phone={phone} bill={null} hp={null} {...(props.own ? { rider: key } : {})} />
      </span>
    </Choice>
  );
}
/** How tall a rider stands by the line, as a share of the ground: the Lookout's neck reaches highest. */
export const riderTall = (key: RiderKey): number => 0.36 + 0.8 * RIDER_TALL[key];

// ---- which one -----------------------------------------------------------------------------------------------------------------

/** What the page asks for, by what the stop waits to be told. */
function whichWords(stop: Pick<StopNow, "ways">): string {
  const verb = /^(Leave|Give up|Sell|Give him) /.exec(stop.ways[0]?.name ?? "")?.[1];
  if (verb === "Leave") return "Which card do you leave?";
  if (verb === "Give up") return "Which card do you give up?";
  return verb === "Sell" ? "What do you sell?" : "What do you give him?";
}

/** One thing a stop or a shop may be given: a card of the deck by its uid, or a fitting by its id. */
export type Given = { readonly way: Pick<Way, "name" | "asks" | "gives" | "bill">; readonly key: ActionKey; readonly it: string };

/** What the opened deck calls it: a card by its uid, a fitting, which has none, by its place among all there are, so nothing else takes its number once it is gone. */
export const givenUid = (it: string): number => (/^\d+$/.test(it) ? Number(it) : -1 - Object.keys(game.content.relics).indexOf(it));

/** Said of a card with one of his bills on it, as it is about to leave the deck. */
export const HIS_BILL = "The Devil's bill of sale goes on another card.";

/** What the page has shown already once the card is picked, and would say as if it were done (mechanics/road/ask.ts `repent`). */
const LEAVES = /^[^.]+ leaves your deck\./;

/** On the button that gives the one picked: what is sold stands over it, and pays what the button says beside. */
const takeWord = (name: string): string => (name.startsWith("Sell ") ? "Sell it" : name);

/** What a stop or the shop may be given, laid out (bench.tsx): each kind once with how many she has of it and what giving it pays on its foot, what comes of it once it is picked. */
export function givenLaid(o: LtObs, given: readonly Given[]): readonly Laid[] {
  const bills = o.billed ?? [];
  const of = (it: string): Given => given.find((g) => g.it === it)!;
  const laid = (g: Given, uid: number, n: number, face: CardFace, berth?: number): Laid => {
    const { marks, text } = givenMarks(g.way.gives);
    const asked = askedMark(g.way.asks);
    const pays = marks.find((m) => m.glyph === "gold")?.text;
    const billed = bills.includes(uid);
    // A bill whose card leaves the deck goes on another (mechanics/road/bills.ts `rehang`).
    const comes = [text, billed ? HIS_BILL : ""].filter((x) => x !== "").join(" ");
    return {
      uid,
      n,
      face,
      key: g.key,
      berth,
      billed,
      ...(pays === undefined ? {} : { foot: <PaysTag text={pays} /> }),
      take: { word: takeWord(g.way.name), gone: comes, also: comes.replace(LEAVES, "").trim(), price: [...(asked === null ? [] : [asked]), ...marks].map((m) => <MarkSaid key={m.glyph + m.text} mark={m} px={18} />) },
    };
  };
  const deck = o.inner.run.deck.map((c) => c.uid as unknown as number);
  const has = kindsOf(o, deck);
  // A stop names one card for all there are like it, the shop each of them: how many she has is the deck's to say.
  const cards = kindsOf(o, given.flatMap((g) => (/^\d+$/.test(g.it) ? [Number(g.it)] : []))).map((k) => laid(of(String(k.at(-1)!)), k.at(-1)!, has.find((x) => x.includes(k[0]!))!.length, deckFace(o, k.at(-1)!)!, berthOfCard(o, k.at(-1)!)));
  const fittings = given.flatMap((g): Laid[] => {
    const r = /^\d+$/.test(g.it) ? undefined : o.inner.run.relics.find((x) => x.relic === g.it);
    const uid = givenUid(g.it);
    return r === undefined ? [] : [laid(g, uid, 1, { uid, title: r.name, text: r.text, kind: "relic", rarity: "common", art: `relic/${g.it}`, glyph: "relic", cost: null, upgraded: false })];
  });
  return [...cards, ...fittings];
}

/** A stop that asks which one: her own cards laid out on a flatcar beside the train, one picked, what comes of it said, and only then given. */
export function WhichOne(props: { readonly model: Model; readonly box: DesignBox; readonly leaves: boolean }) {
  const lt = pageObs(props.model)!;
  const stop = stopOf(props.model)!;
  const { choices, past } = waysOf(stop);
  const given = choices.map((w) => ({ way: w, key: wayKey(w), it: choiceOf(w).replace(/^it\//, "") }));
  // Going back is a step of the run's own, and only its own press does it; once something is given the lever goes on.
  return <Bench model={props.model} box={props.box} what="shop" zone="which" title={whichWords(stop)} things={givenLaid(lt, given)} lever={past.name !== "Go back"} leaves={props.leaves} back={past.name === "Go back" ? { word: past.name, tip: { title: past.name, line: "Back to his other offers." }, key: wayKey(past) } : null} />;
}
