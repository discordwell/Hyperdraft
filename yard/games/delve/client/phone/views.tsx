// The run's pages on a phone (the YARD kit, delve stage 2, 2026-12-19), each as phone/pages.tsx lays it out inside her
// frame: she and the page's own parts at the left, and a column at the right holding the forge, what a
// fight gave and the ways on (Skip, Leave). The run page draws the act's map across (phone/map.tsx); the reward and the
// trader draw their cards at the room's read face; at the trader's, Wren's pack stands in the column, a tab a card, each
// dragged onto one of hers (2026-12-22).

import { shortOf } from "../../../../packages/shell/src/ui/refused.ts";
import { type CSSProperties, type HTMLAttributes, type ReactNode, useRef } from "react";
import type { FenceView } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Rect, Size, ViewProps } from "../../../../packages/shell/src/game.ts";
import { WAY_BACK, saysAttrs } from "../../../../packages/shell/src/page.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { ActionButton, UiButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { DragLayer } from "../../../../packages/shell/src/ui/DragLayer.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { useOpenedByPress } from "../../../../packages/shell/src/ui/click.ts";
import { ScrollMore } from "../../../../packages/shell/src/ui/ScrollMore.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import { Named, heldBy, namedIn, readsFirst, takeWords } from "../named.tsx";
import { whyMore } from "../things.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { PLACE_NAMES } from "../../content/fights.ts";
import { kitDoes } from "../bar.tsx";
import { OFFERS } from "../card.tsx";
import { KIT_FLAGS } from "../../content/kit.ts";
import { WaysOn, placeOfAct } from "../grid.tsx";
import type { Rock } from "../hillmap.tsx";
import { HOUSE_W, HillPicture, phonePlaces, useHillCell } from "../hillmap.tsx";
import { Plank, PlankSign } from "../plank.tsx";
import { OfferedPair } from "../pair.tsx";
import type { KingComes } from "../../content/act3/ways.ts";
import type { DelveObs, Model, Shape } from "../shape.tsx";
import { VALUE, ZONE, keepsakeArt } from "../shape.tsx";
import { Bunkhouse, RoadsideStall } from "../skin/theatre.tsx";
import { UnderCart } from "../stall-life.tsx";
import { GOES, Morning, ON_LEDGE, rises } from "../nightfall.tsx";
import { FireOut, Forged, LIST_SAYS, NightKept, NightPick, NightsOpen, PaneFace, RAISE, RaiseIt, phoneBack, pickWords, pickedOf, roomsOn, sleptWords, SpentFace, spentCard } from "../bunk.tsx";
import type { KeptCard, RaisedCard } from "../bunk.tsx";
import { changes } from "../found.tsx";
import { KIT_RING } from "../skin.tsx";
import { BOARD, stoneOn } from "../blocks.ts";
import type { Stall } from "../stall.tsx";
import { Caption, Crusher, DARK, OPEN_REMOVAL, OWN_UID, PackStrip, StallTakeOut, TradeWare, packKinds, shelvesOf, stallOf, useCame, useLift, useTrading } from "../stall.tsx";
import { dearAttrs } from "../no.ts";
import { HandedOver, Slot, WaresComeUp, comesUp } from "../stall-moves.tsx";
import { faceOf, pageObs } from "../table.tsx";
import { DigOnButton, MapOpens, RoomOpens } from "../digon.tsx";
import { Taken } from "../taken.tsx";
import { WaitsAhead } from "../waits.tsx";
import { useWalk } from "../walk.tsx";
import { NO_SLAB } from "../shelves.ts";
import { HerPlate, ON_PLATE, WayOn, WonPlace, fellOn, phonePlaces as wonPhone, type WonPlaces } from "../slabs.tsx";
import { inParting, oreWon } from "../won.tsx";
import { Leftover, choiceLine } from "../views.tsx";
import { DigPage } from "../dig.tsx";
import { GO_ON } from "../../mechanics/course/events.ts";
import type { EventChoiceView, Gave } from "../event.ts";
import { Given } from "../gave.tsx";
import { EventPlace, keysOn } from "../places.tsx";
import { stopOf } from "../skin/wayside.ts";
import { Forge } from "../forge.tsx";
import { DarkHere, Gain, NextFight, ON_TAG, OPENING_RULE, OPENING_STORY, OfferedCard, RUN_LINE, EmptyPlace, CardForGold, WarePrice, forgeLists, healedWords, leftOver, oreGains, pageLegal, rewardHeading, rewardKind, rewardParts, runParts, skipWords, stockLine, wareInk, wonGoldWords } from "../views.tsx";
import type { ForgeTile, OnPage, Stock } from "../views.tsx";
import type { Page as Laid } from "./rect.tsx";
import { GAP } from "./fight.tsx";
import { NARROW, PAST, overBelt, phoneRoom } from "../frame/room.ts";
import { Frame } from "../frame/frame.tsx";
import { Herself, besideHer, hersIn, narrowIn, onMap } from "../frame/herself.tsx";
import { SIDE, TAP } from "./rect.tsx";
import type { EventNeeds, WareAt } from "./pages.tsx";
import { CHOICE, besideOffer, choiceH, KEEPSAKE_PIC, NIGHT_CHOICE, PAIRS_LINES_PX, phoneEventLayout, phoneBunk, phoneNightLayout, phoneRestLayout, phoneRewardLayout, phoneRunLayout, phoneTraderLayout, STRIP_GAP, COL_W, WON_SILL, wonGround, PACK_GAP } from "./pages.tsx";
import { acrossCentres, PhoneMap } from "./map.tsx";

type Props = ViewProps<Shape>;

/** A part's rect on a laid-out page, by its name. */
const rectOf = (l: Laid, name: string): Rect | null => l.parts.find((p) => p.name === name)?.r ?? null;

/** The slab the words and the forge stand on over the rock (views.tsx `ON_SLAB`). */
const SLAB: CSSProperties = { ...BOARD, boxSizing: "border-box" };

/** She at a phone page's left where she stands in a fight, on a rock of the act's with her plate on its face; `her`: how else she is there. */
function OnHerRock(props: Pick<Props, "model" | "box"> & { readonly her?: NonNullable<OnPage> }) {
  const { model, box, her = {} } = props, hers = narrowIn(box), act = pageObs(model)?.inner.run.act ?? 1;
  return <Herself model={model} hers={hers} place={her.plateOnly === true ? undefined : { act, deep: phoneRoom(box.size).h - hers.feet.y + 6 }} phone {...her} />;
}

/** A page on a phone, its parts each at its own rect in the room her frame leaves (../frame/room.ts `phoneRoom`): she at its left, and her frame round it. `her`: null where the page draws her itself. */
function PhonePage(props: Props & { readonly region: string; readonly king?: KingComes | undefined; readonly her?: OnPage; readonly children: ReactNode }) {
  const { model, her = {} } = props, { size } = props.box;
  return (
    <>
      <div data-region={props.region} {...stoneOn(model)} data-form-page="phone" style={{ position: "absolute", left: 0, top: 0, width: size.w, height: overBelt(size, "phone").h }}>
        {props.children}
        {her !== null && <OnHerRock model={model} box={props.box} her={her} />}
      </div>
      <Frame model={model} send={props.send} size={size} king={props.king} />
    </>
  );
}

/** Each leftover action at its rect, named as the engine names it. */
function Ways(props: { readonly l: Laid; readonly keys: readonly (readonly [string, ActionKey | null, ReactNode?])[] }) {
  const store = useStore();
  return (
    <>
      {props.keys.map(([name, key, label]) => {
        const r = rectOf(props.l, name);
        return r === null || key === null ? null : (
          <ActionButton key={name} actionKey={key} style={{ ...at(r), minHeight: TAP, padding: "0 8px" }}>
            {label ?? store.nameOf(key)}
          </ActionButton>
        );
      })}
    </>
  );
}

/** A list of cards in the room `r`, each seen whole or not at all; while more lie below, an arrow under them, or at `more`, goes to the next. `across`: a row of them, its arrow at its right. `attrs`: the room's; `list`: the list's own. */
function ListIn(props: { readonly r: Rect; readonly name: string; readonly more?: Rect; readonly across?: boolean; readonly attrs?: object; readonly style?: CSSProperties; readonly list?: HTMLAttributes<HTMLDivElement>; readonly children: ReactNode }) {
  const list = useRef<HTMLDivElement>(null), { more, across = false } = props;
  const arrow = <ScrollMore list={list} name={props.name} bare pieces="[data-strip]" across={across} />;
  return (
    <>
      <div {...props.attrs} data-list={props.name} className={across ? "row" : "col"} style={{ ...at(props.r), boxSizing: "border-box", flexWrap: "nowrap", gap: 0, alignItems: "stretch", ...props.style }}>
        <div {...props.list} ref={list} style={{ flex: "0 1 auto", minHeight: 0, minWidth: 0, ...(across ? { overflowX: "auto", overflowY: "hidden" } : { overflowY: "auto", overflowX: "hidden" }), ...props.list?.style }}>
          {props.children}
        </div>
        {more === undefined && arrow}
      </div>
      {more !== undefined && <div className="col" style={{ ...at(more), justifyContent: "center" }}>{arrow}</div>}
    </>
  );
}

/** The forge in the column's room `r`: a card under a card, the rest scrolling. */
const ForgeColumn = (props: { readonly r: Rect | null; readonly m: Model; readonly o: DelveObs; readonly tiles: readonly ForgeTile[] }) =>
  props.r === null ? null : (
    <ListIn r={props.r} name="forge" attrs={{ "data-phone-forge": "" }} style={{ ...NO_SLAB, padding: 1 }} list={{ style: UNDER_EACH_OTHER }}>
      <Forge tiles={props.tiles} raised={props.m.raised} o={props.o} lay={IN_COLUMN} />
    </ListIn>
  );

/** The least room a list and its arrow stand in: a card of three lines, and the arrow under it. */
const LIST_LEAST = 160;
const UNDER_EACH_OTHER: CSSProperties = { display: "flex", justifyContent: "center" };

const IN_COLUMN = { cols: 1, w: COL_W - 8, narrow: true } as const;

/** Her pack's cards in a won fight's room: a row on its ledge, or one over the other where a short phone has them beside it. */
function LedgeTiles(props: { readonly r: Rect; readonly m: Model; readonly o: DelveObs; readonly tiles: readonly ForgeTile[] }) {
  const across = props.r.w > COL_W, attrs = { "data-phone-forge": "" };
  const tiles = <Forge tiles={props.tiles} raised={props.m.raised} bare o={props.o} lay={across ? { row: props.r.h - 4 } : IN_COLUMN} />;
  // On the shortest phones not one card stands whole there over an arrow (84 px of room at 712 by 300): it is cut at the room's foot, and scrolls.
  if (!across && props.r.h < LIST_LEAST) return <div {...attrs} style={{ ...at(props.r), ...UNDER_EACH_OTHER, boxSizing: "border-box", overflowX: "hidden", overflowY: "auto" }}>{tiles}</div>;
  return <ListIn r={props.r} name="forge" attrs={attrs} across={across} list={{ style: across ? { display: "flex" } : UNDER_EACH_OTHER }}>{tiles}</ListIn>;
}
const SLAB_STONE: CSSProperties = { borderRadius: "var(--radius-card)", boxShadow: "3px 3px 0 var(--game-ink-slate-light)" };

/** How high the plank with the place's name is: a finger has all of its row. */
const PLANK_H = 32;
/** The place's name on its plank over the map; what the digging is for, its words. */
function PlaceHead(props: { readonly o: DelveObs; readonly r: Rect; readonly rock: Rock }) {
  const { r, rock } = props, place = PLACE_NAMES[placeOfAct(rock.act)], cell = useHillCell(rock.room.h, "phone");
  const tip = useTip({ title: place, line: RUN_LINE }, { acts: false, focusable: false });
  return (
    <div {...tip} data-run-line={RUN_LINE} className="display" style={{ ...at(r), display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, lineHeight: 1.2 }}>
      <Plank act={rock.act} high={PLANK_H} top={r.y + (r.h - PLANK_H) / 2} ground={rock.places.top} cell={cell} style={{ gap: 8, padding: "0 18px" }}>
        {place}
        <DarkHere o={props.o.inner} px={20} />
      </Plank>
    </div>
  );
}

/** A laid-out page `dx` further right. */
const movedBy = <L extends Laid & { readonly map?: Rect }>(l: L, dx: number): L => (dx === 0 ? l : { ...l, ...(l.map === undefined ? {} : { map: { ...l.map, x: l.map.x + dx } }), parts: l.parts.map((p) => ({ ...p, r: { ...p.r, x: p.r.x + dx } })) });

/** The run page's layout on a phone, `m`'s map across it past her plate, and where its rooms stand; null without a map. */
function runLaid(m: Model, box: Pick<Props["box"], "size" | "form">) {
  const { layer: { map }, stops, tiles, rest } = runParts(m);
  if (map === undefined) return null;
  const shape = acrossCentres(map, { x: 0, y: 0, w: 100, h: 100 });
  const rows = new Set([...shape.at.values()].map((p) => p.x)).size;
  const widest = Math.max(1, ...[...new Set([...shape.at.values()].map((p) => p.x))].map((x) => [...shape.at.values()].filter((p) => p.x === x).length));
  // She stands at the left and the map past her plate.
  const { hers, past } = onMap(box);
  const l = movedBy(phoneRunLayout(phoneRoom(box.size, past), { tiles: forgeLists(tiles, m.raised) ? tiles.length : 0, leftover: rest.length, rows, widest }), past);
  const head = rectOf(l, "place")!, clear = head.x + head.w + 16;
  return { map, stops, tiles, rest, l, head, hers, places: phonePlaces(map, l.map, acrossCentres(map, l.map), clear + HOUSE_W > l.map.x + l.map.w ? null : clear) };
}

/** What the run page's rock is drawn from on a phone (hillmap.tsx), its box `size`; null without a map. */
export function phoneRock(m: Model, size: Size): Rock | null {
  const o = pageObs(m), laid = runLaid(m, { size, form: "phone" });
  return o === null || laid === null ? null : { map: laid.map, open: laid.stops, act: o.inner.run.act, dug: o.dug ?? [], heads: o.heads, places: laid.places, room: overBelt(size, "phone"), form: "phone" };
}

/** The run page on a phone: the act's rock cut open under it all (hillmap.tsx), the place's name, the act's map across, the forge in the column. */
export function PhoneRun(props: Props) {
  const m = props.model;
  const o = pageObs(m), laid = runLaid(m, props.box), rock = phoneRock(m, props.box.size), walk = useWalk(m.walk);
  if (o === null || laid === null || rock === null) return <PhonePage {...props} region="run">{null}</PhonePage>;
  const { map, stops, tiles, rest, l, head, hers, places } = laid;
  return (
    <PhonePage {...props} region="run" king={o.king} her={{ hers, place: { act: o.inner.run.act, top: 50 } }}>
      <HillPicture {...rock} walk={walk} />
      <PlaceHead o={o} r={head} rock={rock} />
      <PhoneMap map={map} open={stops} places={places} hero={o.inner.words?.hero ?? "Wren"} atBoss={o.atBoss} atNext={o.atNext} heads={o.heads} walk={m.walk ?? null} high={rock.room.h} form="phone" />
      <ForgeColumn r={rectOf(l, "forge")} m={m} o={o} tiles={tiles} />
      <Ways l={l} keys={rest.map((x, i) => [`leftover ${i + 1}`, x.key] as const)} />
      <MapOpens />
    </PhonePage>
  );
}

/**
 * The cards to raise on a phone (bunk.tsx `NightList`), each a strip with all it says, in columns over the page: a tap picks a
 * card, which stands large over the list as it is and as the forge would make it, and a tap on the raise spends the night.
 * Back goes to the list, which stands where it was, then shuts it unspent.
 */
function PhoneNightList(props: { readonly picks: readonly RaisedCard[]; readonly kept: readonly KeptCard[]; readonly picked: number | null; readonly o: DelveObs; readonly size: Size; readonly send: Props["send"] }) {
  const { o } = props;
  const held = pickedOf(props.picks, props.picked);
  const l = phoneNightLayout(props.size, { cards: props.picks.length + props.kept.length, ...(held === null ? {} : { picked: RAISE }) });
  const list = rectOf(l, "night list")!;
  const placed = (name: string): CSSProperties => at(shift(rectOf(l, name)!, list));
  const backTip = useTip({ title: "Back", line: "The night is still yours to spend." });
  useOpenedByPress();
  return (
    <div data-region="night-list" style={{ ...at({ ...list, x: list.x + PAST }), zIndex: 2, background: "var(--board)", color: "var(--paper)" }}>
      <div style={{ ...placed("heading"), display: "flex", alignItems: "center" }}>
        <PlankSign name="forge" says={LIST_SAYS} />
      </div>
      <UiButton control={WAY_BACK} tip={backTip} onClick={() => props.send({ kind: "local", msg: phoneBack(held !== null) })} style={{ ...placed("back"), minHeight: TAP }}>
        Back
      </UiButton>
      <ListIn r={shift(rectOf(l, "cards")!, list)} name="night-list" {...(held === null ? {} : { style: { visibility: "hidden" } })} list={{ ...{ "data-zone": "sit" }, inert: held !== null, style: { display: "grid", gridTemplateColumns: `repeat(${l.cols}, minmax(0, 1fr))`, gridAutoRows: "max-content", gap: STRIP_GAP } }}>
        {props.picks.map((p) => (
          <NightPick key={p.key} pick={p} picked={p === held} o={o} strip={l.strip} send={props.send} />
        ))}
        {props.kept.map((k) => (
          <NightKept key={`kept-${k.card.uid}`} kept={k} o={o} strip={l.strip} />
        ))}
      </ListIn>
      {held !== null && (
        <div data-night-pane={String(held.card.uid)}>
          <span style={placed("now")}>
            <PaneFace faced={faceOf(held.card, held.card.uid as unknown as number, o.inner)} tier={held.card.tier} size={l.face} />
          </span>
          <Forged style={at(shift(between(rectOf(l, "now")!, rectOf(l, "raise")!), list))} />
          <span style={placed("raise")}>
            <RaiseIt pick={held} live o={o} size={l.face} />
          </span>
        </div>
      )}
    </div>
  );
}

/** The room between two rects that stand side by side, as tall as the first. */
const between = (a: Rect, b: Rect): Rect => ({ x: a.x + a.w, y: a.y, w: b.x - a.x - a.w, h: a.h });

/** The card a night was spent on, on its slab: as the forge made it, or crossed out for the fire (bunk.tsx `NightDone`). */
function PhoneNightDone(props: { readonly spent: NonNullable<ReturnType<typeof spentCard>>; readonly o: DelveObs; readonly l: Laid; readonly style: CSSProperties }) {
  const { spent, o } = props;
  const done = rectOf(props.l, "done")!;
  const card = shift(rectOf(props.l, "done card")!, done);
  return (
    <div data-night-done={spent.on} style={{ ...at(done), ...SLAB, border: "none", boxShadow: "inset 0 0 0 var(--stroke) var(--ink)", ...props.style }}>
      <div style={at(card)}>
        <SpentFace spent={spent} o={o} size={card} />
      </div>
    </div>
  );
}

/** The bunk's page on a phone (bunk.tsx `Rest`): its night's choices, or what the night did and the ways on; the forge in the column. */
export function PhoneRest(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const { layer, stops, tiles, rest, nights } = runParts(m);
  if (o === null) return <PhonePage {...props} region="rest">{null}</PhonePage>;
  const narrow = phoneRoom(props.box.size, PAST);
  const spent = spentCard(m, o);
  const listed = forgeLists(tiles, m.raised) ? tiles.length : 0;
  const l = movedBy(phoneRestLayout(narrow, { choosing: nights !== null, spent: spent !== null, ways: Object.keys(stops).length, tiles: listed, leftover: rest.length }), PAST);
  const under = overBelt(props.box.size, "phone"), first = phoneBunk(props.box.size);
  const passes = m.passes ?? null;
  const place = placeOfAct(o.inner.run.act);
  const comes = (k: number): CSSProperties => (passes === null ? {} : nights !== null ? GOES : rises(k));
  const done = rectOf(movedBy(phoneRestLayout(narrow, { spent: true, ways: 1, tiles: listed, leftover: rest.length }), PAST), "done card")!;
  const hers = narrowIn(props.box), her = { figure: ON_LEDGE };
  const bunk = (
    <div style={{ position: "absolute", left: 0, top: 0, width: under.w, height: under.h, overflow: "hidden", isolation: "isolate" }}>
      {nights === null ? (
        <>
          <Bunkhouse place={place} rooms={roomsOn(under, first)} day />
          <Morning on={passes} place={place} page={under} rooms={roomsOn(under, first)} hers={hers} />
        </>
      ) : (
        <NightsOpen nights={nights} model={m} o={o} page={under} rooms={first} hers={hers} lands={{ x: done.x, y: done.y, w: done.w }} px={`${NIGHT_CHOICE.title}px`} send={props.send} />
      )}
    </div>
  );
  const beside = (
    // No box of its own: its parts lie on the page.
    <div style={{ ...comes(1), translate: undefined }}>
      <ForgeColumn r={rectOf(l, "forge")} m={m} o={o} tiles={tiles} />
      <Ways l={l} keys={rest.map((x, i) => [`leftover ${i + 1}`, x.key] as const)} />
    </div>
  );
  if (nights !== null) {
    const work = m.night ?? null;
    const picks = work === null ? [] : nights.cards[work];
    return (
      <PhonePage {...props} region="rest" her={her}>
        <div inert={picks.length > 0} aria-hidden={picks.length > 0 ? true : undefined} style={{ position: "absolute", inset: 0 }}>
          {bunk}
          {beside}
        </div>
        {work === "sit" && picks.length > 0 && <PhoneNightList picks={nights.cards.sit} kept={nights.kept} picked={m.nightPick ?? null} o={o} size={narrow} send={props.send} />}
        {work === "burn" && picks.length > 0 && <FireOut picks={picks} o={o} send={props.send} />}
      </PhonePage>
    );
  }
  const slept = rectOf(l, "slept");
  const on = rectOf(l, "ways on")!;
  return (
    <PhonePage {...props} region="rest" her={her}>
      {bunk}
      {spent !== null && <PhoneNightDone spent={spent} o={o} l={l} style={passes === "sit" ? {} : comes(0)} />}
      {m.rested > 0 && slept !== null && (
        <div style={{ ...at(slept), ...SLAB, display: "flex", alignItems: "center", justifyContent: "center", ...comes(0) }}>
          <Gain glyph="health" n={m.rested} size={24} font="20px" says={{ title: "The bunk", line: sleptWords(m.rested) }} attrs={{ "data-slept": String(m.rested) }} />
        </div>
      )}
      {layer.map !== undefined && (
        <div style={{ position: "absolute", left: on.x + on.w / 2, top: on.y + on.h, transform: "translate(-50%, -100%)", ...SLAB, padding: "6px 10px", ...comes(1) }}>
          <WaysOn map={layer.map} place={placeOfAct(o.inner.run.act)} open={stops} heads={o.heads} />
        </div>
      )}
      {beside}
    </PhonePage>
  );
}

/** A keepsake offered on a phone: its picture, its name and words, and the control that takes it. */
function RelicRow(props: { readonly relic: string; readonly name: string; readonly text: string; readonly k: ActionKey | null; readonly pic: Rect; readonly words: Rect; readonly take: Rect }) {
  const tip = useTip(takeWords(props));
  return (
    <>
      <span data-offered={keepsakeArt(props.relic)} style={{ ...at(props.pic), borderRadius: 6, overflow: "hidden" }}>
        <Art artKey={keepsakeArt(props.relic)} w={props.pic.w} h={props.pic.h} fit="contain" />
      </span>
      <span data-relic-words={props.relic} data-offered="" style={{ ...at(props.words), fontSize: 12, lineHeight: 1.32, overflow: "hidden", display: "flex", alignItems: "center" }}>
        <span>
          <b>{props.name}</b> — <Named text={props.text} />
        </span>
      </span>
      {props.k !== null && (
        <ActionButton actionKey={props.k} tip={tip} moveOn="relic" attrs={{ "data-offered": "" }} style={{ ...at(props.take), minHeight: TAP, padding: "0 8px", fontSize: 14 }}>
          Take
        </ActionButton>
      )}
    </>
  );
}

/**
 * One of the King's keepers' things, on the reward of the fight that gave it (views.tsx `KitTaken`), as the column's
 * marks of what the fight gave stand on a phone: its picture in the kit's gold ring, a finger's size, and a tap says it
 * was taken and what it does in his fight (delve-merge, 2026-12-20: the lane drew it as a row of words over the cards,
 * where a phone's cards have no height to give).
 */
export function PhoneKitTaken(props: { readonly flag: string; readonly o: DelveObs }) {
  const name = KIT_FLAGS.find((f) => f.id === props.flag)?.name ?? props.flag;
  const words = { title: `You took ${name.replace(/^The /, "the ")}.`, line: kitDoes(props.flag, props.o) };
  const tip = useTip(words, { acts: false });
  return (
    <span {...tip} data-kit-taken={props.flag} role="img" aria-label={`${words.title} ${words.line}`} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
      <span style={{ display: "inline-flex", width: 32, height: 32, borderRadius: 4, overflow: "hidden", ...KIT_RING }}>
        <Art artKey={keepsakeArt(props.flag)} w={32} h={32} fit="contain" />
      </span>
    </span>
  );
}

/** Where a reward's parts stand on a phone, `gains` marks of what the fight gave among them, and whether she stands beside what is offered. */
export function phoneRewardAt(m: Model, o: DelveObs, box: Size, gains: number) {
  const { cards, relics, skip, leave, tiles, rest } = rewardParts(m), kind = rewardKind(o.inner), pairs = cards.some((c) => c.partner !== null);
  // She stands at the left of what the opening offers; a row of four, of pairs, or of three on a short phone has only room for her plate over it.
  const beside = kind === "opening" && !pairs && besideOffer(box, cards.length, relics.length), past = beside ? PAST : 0;
  const relicChars = relics.reduce((a, r) => Math.max(a, `${r.name} — ${r.text}`.length), 0);
  const need = { kind, cards: cards.length, relics: relics.length, gains, waits: kind === "fight" && o.face === undefined && o.atBoss !== undefined, digOn: o.face !== undefined, corner: !beside, next: (o.next ?? null) !== null, skip: (skip ?? leave) !== null, tiles: forgeLists(tiles, m.raised) ? tiles.length : 0, leftover: rest.length, relicChars, openingChars: OPENING_STORY.length + 1 + OPENING_RULE.length, pairs };
  return { l: movedBy(phoneRewardLayout(phoneRoom(box, past), need), past), beside };
}

/** How many marks of what the fight gave stand on a phone's reward. */
const gainsOn = (m: Model, o: DelveObs): number => (rewardKind(o.inner) !== "fight" ? 0 : ((m.healed ?? 0) > 0 ? 1 : 0) + ((m.gained?.gold ?? 0) > 0 ? 1 : 0) + oreWon(m.gained ?? null, o.paid ?? null).length) + (o.kit === undefined ? 0 : 1);
/** What a reward offers on a phone, each where it stands. */
function offeredAt({ cards, relics }: Pick<ReturnType<typeof rewardParts>, "cards" | "relics">, l: ReturnType<typeof phoneRewardAt>["l"]): readonly Rect[] {
  const offer = rectOf(l, "offer");
  return cards.length > 0 ? cards.map((_, i) => rectOf(l, `card ${i + 1}`) ?? { x: offer!.x + i * (l.face.w + 8), y: offer!.y, w: l.face.w, h: l.face.h })
    : relics.flatMap((_, i) => { const w = rectOf(l, `relic ${i + 1} words`); return w === null || offer === null ? [] : [{ x: offer.x, y: w.y, w: offer.w, h: w.h }]; });
}
/** Where the parts of a won fight's end stand on a phone (slabs.tsx `phonePlaces`). */
export function phonePlacesWon(m: Model, o: DelveObs, box: Size, l = phoneRewardAt(m, o, box, gainsOn(m, o)).l): WonPlaces {
  return wonPhone(box, fellOn(m), { plate: rectOf(l, "health")!, offers: offeredAt(rewardParts(m), l), way: rectOf(l, "skip"), pit: rectOf(l, "dig on"), forge: rectOf(l, "forge"), ground: wonGround(phoneRoom(box)), sill: WON_SILL });
}

/** The reward on a phone: the heading and the next fight's line, the cards (or keepsakes), and the column. */
export function PhoneReward(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const { cards, relics, skip, leave, dig, tiles, rest } = rewardParts(m);
  const skips = skipWords(o, relics.length);
  const skipTip = useTip(skips.card);
  const leaveTip = useTip(skips.relics);
  if (o === null) return <PhonePage {...props} region="reward">{null}</PhonePage>;
  const size = phoneRoom(props.box.size), page = overBelt(props.box.size, "phone");
  const next = o.next ?? null;
  const kind = rewardKind(o.inner);
  const healed = kind === "fight" ? (m.healed ?? 0) : 0;
  const gained = kind === "fight" ? (m.gained ?? null) : null;
  const gains: ReactNode[] = [
    ...(healed > 0 ? [<Gain key="healed" glyph="health" n={healed} size={20} font="16px" says={{ title: "Health", line: healedWords(healed, o.inner.run.maxHp, o.heals) }} attrs={{ "data-healed": String(healed) }} />] : []),
    ...(gained !== null && gained.gold > 0 ? [<Gain key="gold" glyph="gold" n={gained.gold} size={20} font="16px" says={{ title: "Gold", line: wonGoldWords(gained.gold) }} attrs={{ "data-won-gold": String(gained.gold) }} />] : []),
    ...oreGains(oreWon(gained, kind === "fight" ? (o.paid ?? null) : null), "16px"),
    // The keeper's thing the fight gave (A4 r3, LN470, LN481), with the column's other marks of what it gave.
    ...(o.kit !== undefined ? [<PhoneKitTaken key="kit" flag={o.kit} o={o} />] : []),
  ];
  // Who waits with the act's boss (2026-12-22), where dig on does not show him.
  const waits = kind === "fight" && o.face === undefined ? o.atBoss : undefined;
  const ways = skip ?? leave;
  const pairs = cards.some((c) => c.partner !== null);
  const forged = forgeLists(tiles, m.raised);
  const { l, beside } = phoneRewardAt(m, o, props.box.size, gains.length);
  // The first morning's row (pages.tsx `morningLayout`): the heading, the next fight and the two lines share its height.
  const morning = pairs && rectOf(l, "skip")?.y === rectOf(l, "heading")?.y;
  const heading = kind === "opening" ? rewardHeading(o.inner) : null;
  const offer = rectOf(l, "offer");
  // A won fight's end is a place (slabs.tsx).
  const won = kind === "fight", offers = offeredAt({ cards, relics }, l);
  return (
    <PhonePage {...props} region="reward" her={won ? null : beside ? {} : { hers: { ...narrowIn(props.box), plate: rectOf(l, "health")! }, plateOnly: true }}>
      {won && (
        <div data-behind="" style={{ position: "absolute", left: 0, top: 0, width: page.w, height: page.h, isolation: "isolate", pointerEvents: "none" }}>
          <WonPlace model={m} size={page} face={o.face} strikes={null} offers={cards.length > 0 ? "cards" : relics.length > 0 ? "relics" : ""} places={phonePlacesWon(m, o, props.box.size, l)} />
        </div>
      )}
      {won && <HerPlate r={rectOf(l, "health")!} hp={o.inner.run.hp} most={o.inner.run.maxHp} healed={healed} gives={inParting(m)} phone />}
      {won && <RoomOpens stays />}
      <Taken model={props.model} />
      {heading !== null && (
        <h2 data-reward-of="opening" className="display" style={{ ...at(rectOf(l, "heading")!), margin: 0, fontSize: pairs || next !== null ? 15 : 18, display: "flex", alignItems: "center", lineHeight: 1.15 }}>
          {heading}
        </h2>
      )}
      {next !== null && rectOf(l, "next") !== null && (
        <div style={{ ...at(rectOf(l, "next")!), display: "flex", alignItems: "center", fontSize: 13, overflow: "hidden", ...(won ? { ...ON_PLATE, padding: "0 6px", justifyContent: "center" } : {}) }}>
          <NextFight next={next} {...(morning || won ? { px: 13 } : {})} />
        </div>
      )}
      {kind === "opening" && (
        <div data-opening-lines={morning ? "morning" : ""} style={{ ...at(rectOf(l, "opening lines")!), fontSize: morning ? PAIRS_LINES_PX : 13, lineHeight: morning ? 1.2 : 1.3, overflowY: morning ? "hidden" : "auto" }}>
          <span data-words="story">{OPENING_STORY}</span>{" "}
          <span data-words="rules">
            <Words text={OPENING_RULE} />
          </span>
        </div>
      )}
      {gains.map((g, i) => {
        const r = rectOf(l, `gain ${i + 1}`);
        return r === null ? null : (
          <div key={i} style={{ ...at(r), display: "flex", alignItems: "center", justifyContent: "center", ...ON_PLATE, padding: 0 }}>
            {g}
          </div>
        );
      })}
      {waits !== undefined && <div style={{ ...at(rectOf(l, "waits")!), display: "flex", alignItems: "center", justifyContent: "center", ...ON_PLATE, padding: 0 }}><WaitsAhead at={waits} h={30} /></div>}
      {o.face !== undefined && <DigOnButton face={o.face} k={dig} form="phone" r={rectOf(l, "dig on")!} />}
      {cards.length > 0 && offer !== null && (
        // Cut only where the row scrolls: a card dealt onto it, or taken off it to the deck, lost its top (2026-12-23).
        <div data-zone="reward" data-glide="" {...OFFERS} style={{ ...at(offer), ...(l.cardsScroll ? { overflowX: "auto", overflowY: "hidden" } : {}) }}>
          {cards.map(({ partner, ...c }, i) => {
            if (l.pair !== null && partner !== null) {
              const { w, h } = l.pair.size;
              const first = rectOf(l, "pair 1")!;
              return (
                <div key={c.uid} style={{ position: "absolute", left: first.x - offer.x + i * (w + GAP), top: first.y - offer.y, width: w, height: h }}>
                  <OfferedPair pair={{ ...c, partner }} o={o.inner} box={l.pair} />
                </div>
              );
            }
            const r = offers[i]!;
            return (
              <div key={c.uid} {...(won ? { "data-slab": "" } : {})} style={{ ...(won ? SLAB_STONE : {}), position: "absolute", left: r.x - offer.x, top: r.y - offer.y, width: l.face.w, height: l.face.h }}>
                <OfferedCard face={c.face} uid={c.uid} k={c.key} o={o.inner} size={l.face} />
              </div>
            );
          })}
        </div>
      )}
      {relics.map((r, i) => {
        const pic = rectOf(l, `relic ${i + 1}`);
        const words = rectOf(l, `relic ${i + 1} words`);
        const take = rectOf(l, `take ${i + 1}`);
        const box = won ? (offers[i] ?? null) : null;
        if (pic === null || words === null || take === null) return null;
        if (box === null) return <RelicRow key={r.relic} relic={r.relic} name={r.name} text={r.text} k={r.key} pic={pic} words={words} take={take} />;
        return (
          <div key={r.relic} data-slab="" style={{ ...at(box), ...ON_PLATE, ...SLAB_STONE, borderRadius: 6, padding: 0 }}>
            <RelicRow relic={r.relic} name={r.name} text={r.text} k={r.key} pic={shift(pic, box)} words={shift(words, box)} take={shift(take, box)} />
          </div>
        );
      })}
      {forged && !won && <ForgeColumn r={rectOf(l, "forge")} m={m} o={o} tiles={tiles} />}
      {won && rectOf(l, "forge") !== null && <LedgeTiles r={rectOf(l, "forge")!} m={m} o={o} tiles={tiles} />}
      {won && ways !== null && rectOf(l, "skip") !== null && <WayOn r={rectOf(l, "skip")!} k={ways} tip={skip !== null ? skipTip : leaveTip} px={18} />}
      {!won && ways !== null && rectOf(l, "skip") !== null && (
        <ActionButton actionKey={ways} moveOn="skip" tip={skip !== null ? skipTip : leaveTip} style={{ ...at(rectOf(l, "skip")!), minHeight: TAP }}>
          Skip
        </ActionButton>
      )}
      <Ways l={l} keys={rest.map((x, i) => [`leftover ${i + 1}`, x.key] as const)} />
    </PhonePage>
  );
}

/** `r` from the page's corner to `room`'s. */
const shift = (r: Rect, room: Rect): Rect => ({ x: r.x - room.x, y: r.y - room.y, w: r.w, h: r.h });

/**
 * A keepsake for sale, on a phone (the lane's `KeepsakeWare`): the whole of it the button that buys it, its picture,
 * and its name and what it does at 12 px in it at rest (a finger has no hover to read a tooltip by); its price under it.
 * A tap on a marked word of it reads and buys nothing (named.tsx `readsFirst`).
 * Out of the gold's reach, dimmed, its price in the removal's rose; bought, its place stands empty.
 */
function PhoneKeepsake(props: { readonly relic: FenceView["relics"][number]; readonly k: ActionKey | null; readonly gold: number; readonly r: Rect; readonly price: Rect }) {
  const r = props.relic;
  const stock: Stock = r.sold ? "sold" : props.k === null ? "short" : "open";
  const words = { title: r.name, line: `${stockLine(stock, r.price, props.gold, "keepsake")} ${r.text}`, ...namedIn(r.text), ...whyMore(stock === "short", stockLine(stock, r.price, props.gold, "keepsake"), `Buy ${r.name}`) }, tip = useTip(words);
  const costs = props.k === null ? {} : saysAttrs({ what: "costs", of: VALUE.gold, n: r.price, on: [props.k as string] });
  const ink = wareInk(stock === "short" ? "short" : "open");
  return (
    <>
      <ActionButton actionKey={props.k} short={stock === "short" ? shortOf(r.price, props.gold) : null} tip={tip} label={r.sold ? r.name : undefined} attrs={{ "data-keepsake-ware": r.relic, ...(stock === "open" ? {} : { "data-stock": stock }) }} style={{ ...at(props.r), padding: 0, textTransform: "none", letterSpacing: "normal", background: "transparent", border: "none", ...ink.button }}>
        {r.sold ? (
          <EmptyPlace w={props.r.w} h={props.r.h} />
        ) : (
          <span {...comesUp()} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, width: props.r.w, height: props.r.h, boxSizing: "border-box", padding: 6, borderRadius: "var(--radius-card)", ...ink.paper("solid", "var(--ink)") }}>
            <span aria-hidden="true" style={{ width: KEEPSAKE_PIC, height: KEEPSAKE_PIC, flex: "none", borderRadius: "var(--radius)", overflow: "hidden", ...ink.picture }}>
              <Art artKey={keepsakeArt(r.relic)} w={KEEPSAKE_PIC} h={KEEPSAKE_PIC} fit="contain" />
            </span>
            <span style={{ fontSize: 12, lineHeight: 1.32, textAlign: "left", width: "100%" }}>
              <span className="display" style={{ fontWeight: 700 }}>{r.name}</span> <span data-words="rules" {...readsFirst(words)}>
                <Named text={r.text} />
              </span>
            </span>
          </span>
        )}
      </ActionButton>
      <span style={{ ...at(props.price), display: "flex", justifyContent: "center", alignItems: "flex-end" }}>
        <WarePrice price={r.price} stock={stock} claims={costs} says={{ title: r.name, line: stockLine(stock, r.price, props.gold, "keepsake") }} />
      </span>
    </>
  );
}

/** The card lifted off a strip of the pack at the stall, drawn over the finger. */
const LIFTED = { w: 88, h: 123 } as const;

/**
 * The trader on a phone (stall.tsx has what is traded and why; ADDENDUM-12, LN538, LN541): the cart's shelf across the
 * room, its wares scrolling where they are wider, those traded for first; Wren's pack in the column, each kind of card with
 * all it says, dragged across onto a ware or onto the crusher at the far left; and Leave under it.
 */
export function PhoneTrader(props: Props) {
  const o = pageObs(props.model);
  const s = o === null ? null : stallOf(o, o.legal);
  if (o === null || s === null) return <PhonePage {...props} region="fence">{null}</PhonePage>;
  return <PhoneStall {...props} o={o} s={s} />;
}

function PhoneStall(props: Props & { readonly o: DelveObs; readonly s: Stall }) {
  const { o, s } = props;
  const t = useTrading(props, s, o.inner);
  const held = t.inHand;
  const came = useCame(s);
  // The card lifted is drawn over the finger, so the ware is seen under it.
  const lift = useLift(props, s, o.inner, (at) => ({ x: at.x - LIFTED.w / 2, y: at.y - LIFTED.h - 30, ...LIFTED }));
  const leaveTip = useTip({ title: "Leave", line: "Go back to the map." });
  const size = phoneRoom(props.box.size), page = overBelt(props.box.size, "phone");
  const l = phoneTraderLayout(size, { ...shelvesOf(s), line: t.line ?? "", leftover: s.rest.length });
  const shop = rectOf(l, "shop")!;
  const pack = rectOf(l, "pack")!;
  const line = rectOf(l, "line");
  const wares = { first: l.wares.filter((w) => w.group === "first"), own: l.wares.filter((w) => w.group === "own"), keepsake: l.wares.filter((w) => w.group === "keepsake") };
  const placed = (ware: WareAt): CSSProperties => ({ position: "absolute", left: ware.r.x - shop.x, top: ware.r.y - shop.y });
  // No card of the pack pays for the two for gold or a keepsake: out of the light while one is held.
  const unlit = held === null ? {} : DARK;
  const opened = props.model.removing === true && s.removal === "open";
  const under = opened || t.open;
  return (
    <PhonePage {...props} region="fence" her={null}>
      <WaresComeUp />
      <div style={{ position: "absolute", left: 0, top: 0, width: page.w, height: size.h, overflow: "hidden", isolation: "isolate" }}>
        <RoadsideStall place={placeOfAct(o.inner.run.act)} cart={l.cart} />
        <Slot cart={l.cart} h={size.h} />
      </div>
      <HandedOver paid={props.model.paid ?? null} o={o} />
      <OnHerRock model={props.model} box={props.box} />
      <div inert={under} aria-hidden={under ? true : undefined} style={{ position: "absolute", inset: 0 }}>
        <UnderCart cart={l.cart} h={size.h} />
        <div data-shelves="" {...OFFERS} style={{ ...at(shop), overflowX: l.shelfScrolls ? "auto" : "visible", overflowY: "hidden" }}>
          <div aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: l.span, height: 1 }} />
          {l.caption !== null && (
            <Caption of="own" high={l.caption.h} style={{ position: "absolute", left: l.caption.x - shop.x, top: l.caption.y - shop.y }} />
          )}
          {s.first.map((c, i) => (
            <div key={c.slot.card.card} data-zone="shop" style={placed(wares.first[i]!)}>
              <TradeWare c={c} s={s} o={o.inner} held={t.lights} size={l.face} layout={l.face} ask={t.ask} {...t.hers(c.slot.card.card)} />
            </div>
          ))}
          {s.own.map((c, i) => {
            const k = c.slot.sold ? null : s.buy(c.slot.card.card);
            const stock: Stock = c.slot.sold ? "sold" : k === null ? "short" : "open";
            return (
              <div key={c.slot.card.card} data-zone="own" style={{ ...placed(wares.own[i]!), ...unlit }}>
                <CardForGold face={c.slot.card} uid={OWN_UID + c.index} k={k} o={o.inner} price={c.slot.price} zone="shop" line={stockLine(stock, c.slot.price, s.gold)} stock={stock} size={l.face} />
              </div>
            );
          })}
          {s.fence.relics.length > 0 && (
            <div data-zone="keepsakes" style={{ position: "absolute", inset: 0, pointerEvents: "none", ...unlit }}>
              {s.fence.relics.map((r, i) => (
                <span key={r.relic} style={{ pointerEvents: "auto" }}>
                  <PhoneKeepsake relic={r} k={r.sold ? null : s.keep(r.relic)} gold={s.gold} r={shift(wares.keepsake[i]!.r, shop)} price={shift(wares.keepsake[i]!.price, shop)} />
                </span>
              ))}
            </div>
          )}
        </div>
        {/* Over the shelf and not on it: slid along with the wares, "Pick a card to give for it." lost its first words (2026-12-23). */}
        {line !== null && (
          <h2 className="display" style={{ ...at(line), width: "max-content", zIndex: 1, margin: 0, ...ON_TAG, padding: "0 6px", fontSize: 12, lineHeight: `${line.h}px`, fontWeight: 400, whiteSpace: "nowrap" }}>
            {t.line}
          </h2>
        )}
        <ListIn r={pack} name="pack" more={l.more} list={{ ...{ "data-zone": ZONE.hand }, style: { display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gridAutoRows: "max-content", gap: PACK_GAP } }}>
          {packKinds(s, o.inner).map((k) => (
            <PackStrip key={k.c.uid} narrow of={k} o={o.inner} came={k.uids.some((uid) => came.has(uid))} held={held?.uid === k.c.uid} lift={lift(k.c.uid)} {...t.mine(k.c.uid)} />
          ))}
        </ListIn>
        {/* It stands before the rock she is on. Regression (a phone's pages looked through by finger, 2026-12-24): she had come
            onto a layer of her own, and the rock hid the crusher and its price from everybody who played on a phone. The box
            has no size, so a finger still finds her plate beside it. */}
        <div data-before-rock="" style={{ position: "absolute", left: 0, top: 0, zIndex: 1 }}>
          <Crusher s={s} held={held} gone={props.model.removed ?? null} o={o.inner} r={rectOf(l, "take out")!} open={() => props.send({ kind: "local", msg: OPEN_REMOVAL })} />
        </div>
        {s.leave !== null && (
          <ActionButton actionKey={s.leave} moveOn="leave" tip={leaveTip} style={{ ...at(rectOf(l, "leave")!), minHeight: TAP, padding: 0 }}>
            Leave
          </ActionButton>
        )}
        <Ways l={l} keys={s.rest.map((x, i) => [`leftover ${i + 1}`, x.key] as const)} />
      </div>
      {opened && <StallTakeOut s={s} o={o} first={props.model.removes ?? null} send={props.send} />}
      {t.pair}
      <DragLayer faceOf={(uid) => ((c) => (c === undefined ? null : faceOf(c.card, uid, o.inner).face))(s.pack.find((x) => x.uid === uid))} />
    </PhonePage>
  );
}

/** A choice's line on a phone: what it costs and gives, and why it cannot be taken now, at rest (no hover reaches it). */
export function phoneChoiceLine(c: EventChoiceView): string | null {
  const line = c.walk ? null : choiceLine(c);
  return c.short === null ? line : line === null ? c.short : `${line} ${c.short}`;
}

/** One choice of an event on a phone: its label, and what it costs and gives under it as rules words; greyed with why. */
function PhoneChoice(props: { readonly c: EventChoiceView; readonly k: ActionKey | null; readonly w: number; readonly held: readonly string[] }) {
  const c = props.c;
  const line = phoneChoiceLine(c);
  const words = { title: c.label, line: line ?? choiceLine(c), ...namedIn(line ?? "", props.held) }, tip = useTip(words);
  return (
    <ActionButton actionKey={props.k} reason={c.short ?? undefined} short={c.lacks} tip={tip} {...(c.walk ? { moveOn: "leave" } : {})} attrs={{ "data-choice": c.payload, ...dearAttrs(c.short), ...changes(c.deck ?? {}) }} style={{ flex: "none", width: "100%", minHeight: choiceH({ label: c.label, line }, props.w), padding: `${CHOICE.padY}px ${CHOICE.padX}px`, boxSizing: "border-box", textTransform: "none", letterSpacing: "normal", textAlign: "left", justifyContent: "flex-start" }}>
      <span className="col" style={{ alignItems: "flex-start", gap: 0, textAlign: "left" }}>
        <span style={{ fontSize: CHOICE.label, lineHeight: 1.32 }}>{c.label}</span>
        {line !== null && (
          <span data-words="rules" data-under-name="" {...readsFirst(words)} style={{ fontSize: CHOICE.line, lineHeight: 1.32 }}>
            <Named text={line} held={props.held} />
          </span>
        )}
      </span>
    </ActionButton>
  );
}

/** What the choice taken gave, as the page's layout measures it. */
function gaveNeeds(gave: readonly Gave[], healed: number): Pick<EventNeeds, "gave"> {
  const has = (k: Gave["k"]) => gave.some((g) => g.k === k);
  return has("card") ? { gave: "card" } : has("keepsake") ? { gave: "keepsake" } : gave.length > 0 || healed > 0 ? { gave: "marks" } : {};
}

/**
 * An event on a phone (the lane's A4 r3 page, views.tsx `EventPage`): its name over its picture, what is
 * there under the picture, its choices at the right; once one is taken, what came of it, what it gave and Go on.
 */
export function PhoneEvent(props: Props) {
  const o = pageObs(props.model);
  const legal = pageLegal(props.model);
  const goTip = useTip({ title: "Go on", line: "Back to the map." });
  const ev = o?.event;
  if (o === null || ev === undefined) return <PhonePage {...props} region="event">{null}</PhonePage>;
  if (ev.dig !== undefined)
    return (
      <PhonePage {...props} region="event" her={{ hers: hersIn(props.box), plateOnly: true }}>
        <DigPage {...props} ev={ev} v={ev.dig} act={o.inner.run.act} />
      </PhonePage>
    );
  const keyOf = keysOn(legal);
  const on = keyOf(GO_ON);
  const drawn = ev.chose === null ? ev.choices.map((c) => keyOf(c.payload)) : [on];
  const rest = leftOver(legal, drawn);
  const text = (ev.chose === null ? ev.opening : ev.said) ?? "";
  const healed = props.model.healed ?? 0;
  const stop = stopOf(ev.id);
  if (stop !== null) {
    const under = overBelt(props.box.size, "phone");
    return (
      <PhonePage {...props} region="event">
        <div style={{ position: "absolute", left: 0, top: 0, width: under.w, height: under.h, overflow: "hidden", isolation: "isolate" }}>
          <EventPlace stop={stop} ev={ev} o={o} healed={healed} dug={props.model.dug ?? null} paid={props.model.paid ?? null} page={under} free={besideHer(props.box)} form="phone" keyOf={keyOf} on={on}>
            {rest.length > 0 && (
              <div style={{ position: "absolute", left: SIDE, top: 6 }}>
                <Leftover legal={rest} />
              </div>
            )}
          </EventPlace>
        </div>
      </PhonePage>
    );
  }
  const l = movedBy(phoneEventLayout(phoneRoom(props.box.size, PAST), { choices: ev.choices.map((c) => ({ label: c.label, line: phoneChoiceLine(c) })), chose: ev.chose !== null, ...gaveNeeds(ev.gave, healed), text, leftover: rest.length }), PAST);
  const pic = rectOf(l, "picture")!;
  const room = rectOf(l, "choices");
  const go = rectOf(l, "go on");
  const gave = rectOf(l, "gave");
  return (
    <PhonePage {...props} region="event">
      <h2 className="display" style={{ ...at(rectOf(l, "heading")!), margin: 0, fontSize: 18, lineHeight: 1.15, display: "flex", alignItems: "center" }}>
        {ev.name}
      </h2>
      <span role="img" aria-label={ev.name} data-event-art={ev.id} style={{ ...at(pic), borderRadius: 6, overflow: "hidden", background: "var(--board)", border: "var(--stroke) solid var(--ink)", boxSizing: "border-box" }}>
        <Art artKey={`event/${ev.id}`} w={pic.w} h={pic.h} fit="cover" />
      </span>
      {text !== "" && (
        <p {...(ev.chose === null ? {} : { "data-event-said": "" })} data-words="story" style={{ ...at(rectOf(l, "text")!), margin: 0, fontSize: 13, lineHeight: 1.32, overflowY: l.textScrolls ? "auto" : "visible" }}>
          <Named text={text} story />
        </p>
      )}
      {room !== null && (
        <div data-region="choices" style={{ ...at(room), display: "flex", flexDirection: "column", gap: 6, overflowY: l.choicesScroll ? "auto" : "visible" }}>
          {ev.choices.map((c) => (
            <PhoneChoice key={c.payload} c={c} k={keyOf(c.payload)} w={room.w} held={heldBy(o)} />
          ))}
        </div>
      )}
      {gave !== null && (
        <div style={at(gave)}>
          <Given gave={ev.gave} healed={healed} o={o} phone={gave} />
        </div>
      )}
      {go !== null && (
        <ActionButton actionKey={on} moveOn="leave" tip={goTip} style={{ ...at(go), minHeight: TAP }}>
          Go on
        </ActionButton>
      )}
      <Ways l={l} keys={rest.map((x, i) => [`leftover ${i + 1}`, x.key] as const)} />
    </PhonePage>
  );
}
