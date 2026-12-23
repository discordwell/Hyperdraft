// The run's pages on a phone (the YARD kit, delve stage 2, 2026-12-19), each as phone/pages.tsx lays it out: the run
// bar 48 tall across the top, the page's own parts at the left, and a column at the right holding the forge, what a
// fight gave and the ways on (Skip, Leave). The run page draws the act's map across (phone/map.tsx); the reward and the
// trader draw their cards at the room's read face; at the trader's, Wren's pack stands in the column, a tab a card, each
// dragged onto one of hers (2026-12-22).

import type { CSSProperties, PointerEvent, ReactNode } from "react";
import type { FenceView } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Rect, Size, ViewProps } from "../../../../packages/shell/src/game.ts";
import { WAY_BACK, saysAttrs } from "../../../../packages/shell/src/page.ts";
import { useSnap, useStore } from "../../../../packages/shell/src/app/context.tsx";
import { ActionButton, UiButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { DragLayer } from "../../../../packages/shell/src/ui/DragLayer.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { RarityCorner } from "../../../../packages/shell/src/ui/card/rarity.tsx";
import { useOpenedByPress } from "../../../../packages/shell/src/ui/click.ts";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import { Named, namedIn, takeWords } from "../named.tsx";
import { whyMore } from "../things.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { PLACE_NAMES } from "../../content/fights.ts";
import { TopBar, kitDoes } from "../bar.tsx";
import { OFFERS } from "../card.tsx";
import { KIT_FLAGS } from "../../content/kit.ts";
import { WaysOn, placeOfAct } from "../grid.tsx";
import { HOUSE_W, HillPicture, phonePlaces } from "../hillmap.tsx";
import { OfferedPair } from "../pair.tsx";
import { Peekable } from "../peek.tsx";
import type { DelveObs, Model, Shape } from "../shape.tsx";
import { CONTROL, DROP, VALUE, ZONE, keepsakeArt } from "../shape.tsx";
import { RestYard } from "../skin/theatre.tsx";
import { FireOut, LIST_LINE, NIGHT_LINE, NightChoice, NightKept, NightPick, PaneFace, RAISE, RaiseIt, phoneBack, pickWords, pickedOf, sleptWords, SpentFace, spentCard, spentWords } from "../bunk.tsx";
import type { KeptCard, RaisedCard } from "../bunk.tsx";
import type { Change } from "../event.ts";
import { changes } from "../found.tsx";
import { KIT_RING, RUN, cardFrame } from "../skin.tsx";
import type { PackCard, Stall } from "../stall.tsx";
import { AddsGold, DARK, OPEN_REMOVAL, StallTakeOut, TakeOutPress, TradeWare, lightOf, removalLine, stallOf, takeOutCosts, useCame, useLift, useOver, useTrading } from "../stall.tsx";
import { SHAKE_CSS, shake } from "../refused.tsx";
import { TRADE } from "../trade.tsx";
import { faceFor, faceOf, pageObs } from "../table.tsx";
import { DigOnButton, MapOpens, RoomOpens } from "../digon.tsx";
import { WaitsAhead } from "../waits.tsx";
import { HOSTS, choiceLine, openingLine } from "../views.tsx";
import { DigPage } from "../dig.tsx";
import type { Host } from "../views.tsx";
import { GO_ON } from "../../mechanics/course/events.ts";
import type { EventChoiceView, Gave } from "../event.ts";
import { Given } from "../gave.tsx";
import { DarkHere, Forge, Gain, NextFight, goneWords, OPENING_RULE, OPENING_STORY, OfferedCard, RUN_LINE, SoldMark, CARD_BUTTON, CardForGold, WarePrice, dugWords, forgeGrid, forgeShort, healedWords, leftOver, paidWords, PHONE_TILE, rewardHeading, TAKE_LINE, rewardKind, rewardParts, runParts, stockLine, wareInk, wonGoldWords } from "../views.tsx";
import type { Stock } from "../views.tsx";
import type { Page as Laid } from "./rect.tsx";
import { GAP } from "./fight.tsx";
import { TAB_GHOST } from "./hand.tsx";
import { BAR_H, TAP } from "./rect.tsx";
import { useSaid } from "./words.tsx";
import type { EventNeeds, WareAt } from "./pages.tsx";
import { CHOICE, choiceH, KEEPSAKE_PIC, NIGHT_CHOICE, PAIRS_LINES_PX, phoneEventLayout, phoneNightLayout, phoneRestLayout, phoneRewardLayout, phoneRunLayout, phoneTraderLayout, COL_W, PACK_TAB_GAP, PACK_TAB_H } from "./pages.tsx";
import { acrossCentres, PhoneMap } from "./map.tsx";

type Props = ViewProps<Shape>;

/** A part's rect on a laid-out page, by its name. */
const rectOf = (l: Laid, name: string): Rect | null => l.parts.find((p) => p.name === name)?.r ?? null;

/** The slab the words and the forge stand on over the section (views.tsx `ON_SLAB`). */
const SLAB: CSSProperties = { background: RUN.shut[1], color: "var(--paper)", border: "var(--stroke) solid var(--ink)", borderRadius: 8, boxSizing: "border-box" };

/** A page on a phone: the run bar over the page's parts, each drawn at its own rect. */
function PhonePage(props: Props & { readonly region: string; readonly children: ReactNode }) {
  return (
    <>
      <div data-region={props.region} data-form-page="phone" style={{ position: "absolute", inset: 0 }}>
        {props.children}
      </div>
      <TopBar model={props.model} send={props.send} rect={{ x: 0, y: 0, w: props.box.size.w, h: BAR_H }} />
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

/** The forge in the column's room `r`: one tile a row, the rest scrolling under them. */
function ForgeColumn(props: { readonly r: Rect | null; readonly m: Model; readonly o: DelveObs; readonly tiles: Parameters<typeof forgeGrid>[1] }) {
  if (props.r === null) return null;
  return (
    <div data-phone-forge="" style={{ ...at(props.r), ...SLAB, padding: 1, overflowY: "auto", overflowX: "hidden", display: "flex", justifyContent: "center" }}>
      <Forge grid={forgeGrid(props.o, props.tiles, props.m.raised, 1, props.r.h - 60, 0, PHONE_TILE)} o={props.o} short={forgeShort(props.o)} />
    </div>
  );
}

/** The place's name on its slab over the map; what the digging is for, its words. */
function PlaceHead(props: { readonly o: DelveObs; readonly r: Rect }) {
  const place = PLACE_NAMES[placeOfAct(props.o.inner.run.act)];
  const tip = useTip({ title: place, line: RUN_LINE }, { acts: false, focusable: false });
  return (
    <div {...tip} data-run-line={RUN_LINE} className="display" style={{ ...at(props.r), ...SLAB, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontSize: 16, lineHeight: 1.2, padding: "0 10px", whiteSpace: "nowrap", overflow: "hidden" }}>
      {place}
      <DarkHere o={props.o.inner} px={13} />
    </div>
  );
}

/** The run page on a phone: the act's rock cut open under it all (hillmap.tsx), the place's name, the act's map across, the forge in the column. */
export function PhoneRun(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const { layer, stops, tiles, rest } = runParts(m);
  if (o === null || layer.map === undefined) return <PhonePage {...props} region="run">{null}</PhonePage>;
  const size = props.box.size;
  const map = layer.map;
  const shape = acrossCentres(map, { x: 0, y: 0, w: 100, h: 100 });
  const rows = new Set([...shape.at.values()].map((p) => p.x)).size;
  const widest = Math.max(1, ...[...new Set([...shape.at.values()].map((p) => p.x))].map((x) => [...shape.at.values()].filter((p) => p.x === x).length));
  const l = phoneRunLayout(size, { tiles: tiles.length, leftover: rest.length, rows, widest });
  // The rooms in page coordinates, for the signs, and under the bar, for the rock.
  const head = rectOf(l, "place")!, clear = head.x + head.w + 16;
  const placesFrom = (top: number) => {
    const box = { ...l.map, y: l.map.y - top };
    return phonePlaces(map, box, acrossCentres(map, box), clear + HOUSE_W > box.x + box.w ? null : clear);
  };
  return (
    <PhonePage {...props} region="run">
      <div style={{ position: "absolute", left: 0, top: BAR_H, width: size.w, height: size.h - BAR_H }}>
        <HillPicture map={map} open={stops} act={o.inner.run.act} dug={o.dug ?? []} heads={o.heads} places={placesFrom(BAR_H)} room={{ w: size.w, h: size.h - BAR_H }} form="phone" />
      </div>
      <PlaceHead o={o} r={head} />
      <PhoneMap map={map} open={stops} places={placesFrom(0)} hero={o.inner.words?.hero ?? "Wren"} atBoss={o.atBoss} atNext={o.atNext} heads={o.heads} />
      <ForgeColumn r={rectOf(l, "forge")} m={m} o={o} tiles={tiles} />
      <Ways l={l} keys={rest.map((x, i) => [`leftover ${i + 1}`, x.key] as const)} />
      <MapOpens />
    </PhonePage>
  );
}

/**
 * Keld's cards on a phone (bunk.tsx `NightList`), in one row over the page: a tap picks a card, which takes the row's
 * place with its raise beside it, and a tap on the raise spends the night. Back goes to the row, then shuts it unspent.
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
    <div data-region="night-list" style={{ ...at(list), zIndex: 2, background: "var(--paper)", color: "var(--on-paper)" }}>
      <h2 className="display" style={{ ...placed("heading"), margin: 0, fontSize: 14, lineHeight: 1.2, display: "flex", alignItems: "center" }}>
        {held === null ? LIST_LINE : pickWords(held).title}
      </h2>
      <UiButton control={WAY_BACK} tip={backTip} onClick={() => props.send({ kind: "local", msg: phoneBack(held !== null) })} style={{ ...placed("back"), minHeight: TAP }}>
        Back
      </UiButton>
      {held === null ? (
        <div data-zone="sit" style={{ ...placed("row"), display: "flex", gap: 12, alignItems: "flex-start", justifyContent: l.scrolls ? "flex-start" : "center", padding: "6px 0", boxSizing: "border-box", overflowX: "auto", overflowY: "hidden" }}>
          {props.picks.map((p) => (
            <NightPick key={p.key} pick={p} picked={false} o={o} size={l.face} send={props.send} />
          ))}
          {props.kept.map((k) => (
            <NightKept key={`kept-${k.card.uid}`} kept={k} o={o} size={l.face} />
          ))}
        </div>
      ) : (
        <div data-night-pane={String(held.card.uid)}>
          <span style={placed("now")}>
            <PaneFace faced={faceOf(held.card, held.card.uid as unknown as number, o.inner)} tier={held.card.tier} size={l.face} />
          </span>
          <span aria-hidden="true" className="display" style={{ ...at(shift(between(rectOf(l, "now")!, rectOf(l, "raise")!), list)), display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>
            →
          </span>
          <span style={placed("raise")}>
            <RaiseIt pick={held} live o={o} size={l.face} />
          </span>
          <p data-words="rules" style={{ ...placed("will read"), margin: 0, fontSize: 14, lineHeight: 1.32, display: "flex", alignItems: "center" }}>
            <span>
              <Words text={`It will read: ${held.to.text}`} />
            </span>
          </p>
        </div>
      )}
    </div>
  );
}

/** The room between two rects that stand side by side, as tall as the first. */
const between = (a: Rect, b: Rect): Rect => ({ x: a.x + a.w, y: a.y, w: b.x - a.x - a.w, h: a.h });

/** The card a night was spent on, on its slab: as Keld made it, or crossed out for the fire, and what became of it beside it (bunk.tsx `NightDone`). */
function PhoneNightDone(props: { readonly spent: NonNullable<ReturnType<typeof spentCard>>; readonly o: DelveObs; readonly l: Laid }) {
  const { spent, o } = props;
  const done = rectOf(props.l, "done")!;
  const card = shift(rectOf(props.l, "done card")!, done);
  const uid = spent.card.uid as unknown as number;
  return (
    <div data-night-done={spent.on} style={{ ...at(done), ...SLAB, border: "none", boxShadow: "inset 0 0 0 var(--stroke) var(--ink)" }}>
      <div style={at(card)}>
        <SpentFace spent={spent} o={o} size={card} />
      </div>
      <p className="display" style={{ ...at(shift(rectOf(props.l, "did")!, done)), margin: 0, fontSize: 16, lineHeight: 1.25, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
        {spentWords(spent.on, spent.card)}
      </p>
    </div>
  );
}

/** The bunk's page on a phone (bunk.tsx `Rest`): its night's choices, or what the night did and the ways on; the forge in the column. */
export function PhoneRest(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const { layer, stops, tiles, rest, nights } = runParts(m);
  if (o === null) return <PhonePage {...props} region="rest">{null}</PhonePage>;
  const size = props.box.size;
  const spent = spentCard(m, o);
  const l = phoneRestLayout(size, { choosing: nights !== null, spent: spent !== null, ways: Object.keys(stops).length, tiles: tiles.length, leftover: rest.length });
  const yard = (
    <div style={{ position: "absolute", left: 0, top: BAR_H, width: size.w, height: size.h - BAR_H, overflow: "hidden", isolation: "isolate" }}>
      <RestYard place={placeOfAct(o.inner.run.act)} left={0.1} right={0.3} />
    </div>
  );
  const beside = (
    <>
      <ForgeColumn r={rectOf(l, "forge")} m={m} o={o} tiles={tiles} />
      <Ways l={l} keys={rest.map((x, i) => [`leftover ${i + 1}`, x.key] as const)} />
    </>
  );
  if (nights !== null) {
    const work = m.night ?? null;
    const picks = work === null ? [] : nights.cards[work];
    return (
      <PhonePage {...props} region="rest">
        <div inert={picks.length > 0} aria-hidden={picks.length > 0 ? true : undefined} style={{ position: "absolute", inset: 0 }}>
          {yard}
          <h2 className="display" style={{ ...at(rectOf(l, "line")!), ...SLAB, margin: 0, fontSize: 16, lineHeight: 1.2, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {NIGHT_LINE}
          </h2>
          {(["sleep", "sit", "burn"] as const).map((on) => {
            const r = rectOf(l, on)!;
            return (
              <div key={on} style={at(r)}>
                <NightChoice on={on} nights={nights} o={o} size={r} pic={Math.min(NIGHT_CHOICE.pic, Math.round(r.h * 0.4))} px={{ title: `${NIGHT_CHOICE.title}px`, line: `${NIGHT_CHOICE.line}px` }} style={{ borderRadius: 8 }} send={props.send} />
              </div>
            );
          })}
          {beside}
        </div>
        {work === "sit" && picks.length > 0 && <PhoneNightList picks={nights.cards.sit} kept={nights.kept} picked={m.nightPick ?? null} o={o} size={size} send={props.send} />}
        {work === "burn" && picks.length > 0 && <FireOut picks={picks} o={o} top={BAR_H} send={props.send} />}
      </PhonePage>
    );
  }
  const slept = rectOf(l, "slept");
  const on = rectOf(l, "ways on")!;
  return (
    <PhonePage {...props} region="rest">
      {yard}
      {spent !== null && <PhoneNightDone spent={spent} o={o} l={l} />}
      {m.rested > 0 && slept !== null && (
        <div style={{ ...at(slept), ...SLAB, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Gain glyph="house" n={m.rested} size={24} font="20px" says={{ title: "The bunk", line: sleptWords(m.rested) }} attrs={{ "data-slept": String(m.rested) }} />
        </div>
      )}
      {layer.map !== undefined && (
        <div style={{ position: "absolute", left: on.x + on.w / 2, top: on.y + on.h, transform: "translate(-50%, -100%)", ...SLAB, padding: "6px 10px" }}>
          <WaysOn map={layer.map} open={stops} heads={o.heads} />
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
      <span style={{ ...at(props.pic), borderRadius: 6, overflow: "hidden" }}>
        <Art artKey={keepsakeArt(props.relic)} w={props.pic.w} h={props.pic.h} fit="contain" />
      </span>
      <span data-relic-words={props.relic} style={{ ...at(props.words), fontSize: 12, lineHeight: 1.32, overflow: "hidden" }}>
        <b>{props.name}</b> — <Named text={props.text} />
      </span>
      {props.k !== null && (
        <ActionButton actionKey={props.k} tip={tip} moveOn="relic" style={{ ...at(props.take), minHeight: TAP }}>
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
export function PhoneKitTaken(props: { readonly flag: string }) {
  const name = KIT_FLAGS.find((f) => f.id === props.flag)?.name ?? props.flag;
  const words = { title: `You took ${name.replace(/^The /, "the ")}.`, line: kitDoes(props.flag) };
  const tip = useTip(words, { acts: false });
  return (
    <span {...tip} data-kit-taken={props.flag} role="img" aria-label={`${words.title} ${words.line}`} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
      <span style={{ display: "inline-flex", width: 32, height: 32, borderRadius: 4, overflow: "hidden", ...KIT_RING }}>
        <Art artKey={keepsakeArt(props.flag)} w={32} h={32} fit="contain" />
      </span>
    </span>
  );
}

/** The reward on a phone: the heading and the next fight's line, the cards (or keepsakes), and the column. */
export function PhoneReward(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const { cards, relics, skip, leave, forge, dig, tiles, rest } = rewardParts(m);
  const skipTip = useTip({ title: "Skip", line: "Take no card. Your deck stays as it is." });
  const leaveTip = useTip({ title: "Skip", line: relics.length === 1 ? "Leave it where it is." : "Take none of them." });
  if (o === null) return <PhonePage {...props} region="reward">{null}</PhonePage>;
  const size = props.box.size;
  const next = o.next ?? null;
  const kind = rewardKind(o.inner);
  const healed = kind === "fight" ? (m.healed ?? 0) : 0;
  const paid = kind === "fight" ? (o.paid ?? null) : null;
  const gained = kind === "fight" ? (m.gained ?? null) : null;
  const dug = (gained?.ore ?? []).flatMap((x) => {
    const n = x.n - (paid !== null && paid.metal === x.metal ? paid.n : 0);
    return n > 0 ? [{ metal: x.metal, n }] : [];
  });
  const gains: ReactNode[] = [
    ...(healed > 0 ? [<Gain key="healed" glyph="health" n={healed} size={20} font="16px" says={{ title: "Health", line: healedWords(healed, o.inner.run.maxHp, o.heals) }} attrs={{ "data-healed": String(healed) }} />] : []),
    ...(gained !== null && gained.gold > 0 ? [<Gain key="gold" glyph="gold" n={gained.gold} size={20} font="16px" says={{ title: "Gold", line: wonGoldWords(gained.gold) }} attrs={{ "data-won-gold": String(gained.gold) }} />] : []),
    ...dug.map((x) => <Gain key={`dug-${x.metal}`} glyph="ore" n={x.n} size={20} font="16px" metal={x.metal} says={{ title: "Ore", line: dugWords(x.n, x.metal) }} attrs={{ "data-dug": String(x.n), "data-dug-metal": String(x.metal) }} />),
    ...(paid !== null ? [<Gain key="paid" glyph="ore" n={paid.n} size={20} font="16px" metal={paid.metal} says={{ title: "Ore", line: paidWords(paid.says) }} attrs={{ "data-paid": "", "data-pay": String(paid.n) }} />] : []),
    // Who waits with the act's boss (2026-12-22), where dig on does not show him.
    ...(kind === "fight" && o.atBoss !== undefined && o.face === undefined ? [<WaitsAhead key="waits" at={o.atBoss} h={26} />] : []),
    // The keeper's thing the fight gave (A4 r3, LN470, LN481), with the column's other marks of what it gave.
    ...(o.kit !== undefined ? [<PhoneKitTaken key="kit" flag={o.kit} />] : []),
  ];
  const ways = skip ?? leave;
  const relicText = relics.reduce((a, r) => Math.max(a, `${r.name} — ${r.text}`.length), 0);
  const pairs = cards.some((c) => c.partner !== null);
  // The first morning's pairs take the forge's room while no raise is open to her, as the desk's opening does.
  const forged = pairs ? forge.length > 0 : kind !== "opening" || tiles.length > 0;
  const l = phoneRewardLayout(size, { kind, cards: cards.length, relics: relics.length, gains: gains.length, digOn: o.face !== undefined, next: next !== null, skip: ways !== null, tiles: forged ? tiles.length : 0, leftover: rest.length, relicChars: relicText, openingChars: OPENING_STORY.length + 1 + OPENING_RULE.length, pairs });
  // The first morning's row (pages.tsx `morningLayout`): the heading, the next fight and the two lines share its height.
  const morning = pairs && rectOf(l, "skip")?.y === rectOf(l, "heading")?.y;
  const heading = rewardHeading(kind, o.inner);
  const head = rectOf(l, "heading")!;
  const offer = rectOf(l, "offer");
  return (
    <PhonePage {...props} region="reward">
      {kind === "fight" && <RoomOpens />}
      {heading !== null && (
        <h2 {...{ [kind === "fight" ? "data-won" : "data-reward-of"]: kind === "fight" ? "" : kind }} className="display" style={{ ...at(head), margin: 0, fontSize: pairs ? 15 : 18, display: "flex", alignItems: "center", lineHeight: 1.15 }}>
          {heading}
          {kind === "fight" && cards.length > 0 ? ` ${TAKE_LINE}` : null}
        </h2>
      )}
      {next !== null && (
        <div style={{ ...at(rectOf(l, "next")!), display: "flex", alignItems: "center", fontSize: 13, overflow: "hidden" }}>
          <NextFight next={next} {...(morning ? { px: 13 } : {})} />
        </div>
      )}
      {kind === "opening" && (
        <div data-opening-lines="" style={{ ...at(rectOf(l, "opening lines")!), fontSize: morning ? PAIRS_LINES_PX : 13, lineHeight: morning ? 1.2 : 1.3, overflowY: "auto" }}>
          <span data-words="story">{OPENING_STORY}</span>{" "}
          <span data-words="rules">
            <Words text={OPENING_RULE} />
          </span>
        </div>
      )}
      {gains.map((g, i) => {
        const r = rectOf(l, `gain ${i + 1}`);
        return r === null ? null : (
          <div key={i} style={{ ...at(r), display: "flex", alignItems: "center", justifyContent: "center" }}>
            {g}
          </div>
        );
      })}
      {o.face !== undefined && <DigOnButton face={o.face} k={dig} h={rectOf(l, "dig on")!.h} tight style={at(rectOf(l, "dig on")!)} />}
      {cards.length > 0 && offer !== null && (
        <div data-zone="reward" data-glide="" {...OFFERS} style={{ ...at(offer), overflowX: l.cardsScroll ? "auto" : "visible", overflowY: "hidden" }}>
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
            const r = rectOf(l, `card ${i + 1}`) ?? { x: offer.x + i * (l.face.w + 8), y: offer.y, w: l.face.w, h: l.face.h };
            return (
              <div key={c.uid} style={{ position: "absolute", left: r.x - offer.x, top: r.y - offer.y, width: l.face.w, height: l.face.h }}>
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
        return pic === null || words === null || take === null ? null : <RelicRow key={r.relic} relic={r.relic} name={r.name} text={r.text} k={r.key} pic={pic} words={words} take={take} />;
      })}
      {forged && <ForgeColumn r={rectOf(l, "forge")} m={m} o={o} tiles={tiles} />}
      {ways !== null && rectOf(l, "skip") !== null && (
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
 * A keepsake she sells, on a phone (the lane's `KeepsakeWare`): the whole of it the button that buys it, its picture,
 * and its name and what it does at 12 px in it at rest (a finger has no hover to read a tooltip by); its price under it.
 * Out of the gold's reach, dimmed, its price in the removal's rose; bought, faded under the keepsake's glyph.
 */
function PhoneKeepsake(props: { readonly relic: FenceView["relics"][number]; readonly k: ActionKey | null; readonly gold: number; readonly r: Rect; readonly price: Rect }) {
  const r = props.relic;
  const stock: Stock = r.sold ? "sold" : props.k === null ? "short" : "open";
  const tip = useTip({ title: r.name, line: `${stockLine(stock, r.price, props.gold, "keepsake")} ${r.text}`, ...namedIn(r.text), ...whyMore(stock === "short", stockLine(stock, r.price, props.gold, "keepsake"), `Buy ${r.name}`) });
  const costs = props.k === null ? {} : saysAttrs({ what: "costs", of: VALUE.gold, n: r.price, on: [props.k as string] });
  const ink = wareInk(stock);
  return (
    <>
      <ActionButton actionKey={props.k} tip={tip} attrs={{ "data-keepsake-ware": r.relic, ...(stock === "open" ? {} : { "data-stock": stock }) }} style={{ ...at(props.r), padding: 0, textTransform: "none", letterSpacing: "normal", background: "transparent", border: "none", ...ink.button }}>
        <span style={{ position: "relative", display: "block", width: props.r.w, height: props.r.h }}>
          <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, width: "100%", height: "100%", boxSizing: "border-box", padding: 6, borderRadius: "var(--radius-card)", ...ink.paper("solid", "var(--ink)") }}>
            <span aria-hidden="true" style={{ width: KEEPSAKE_PIC, height: KEEPSAKE_PIC, flex: "none", borderRadius: "var(--radius)", overflow: "hidden", ...ink.picture }}>
              <Art artKey={keepsakeArt(r.relic)} w={KEEPSAKE_PIC} h={KEEPSAKE_PIC} fit="contain" />
            </span>
            <span style={{ fontSize: 12, lineHeight: 1.32, textAlign: "left", width: "100%", ...ink.words }}>
              <span className="display" style={{ fontWeight: 700 }}>{r.name}</span> <span data-words="rules">
                <Named text={r.text} />
              </span>
            </span>
          </span>
          {stock === "sold" && <SoldMark glyph="relic" />}
        </span>
      </ActionButton>
      <span style={{ ...at(props.price), display: "flex", justifyContent: "center", alignItems: "flex-end" }}>
        <WarePrice price={r.price} stock={stock} claims={costs} />
      </span>
    </>
  );
}

/** A card of the pack on a phone: its name, its metal and its rim. A finger drags it across onto one of hers; up and down, the pack scrolls. */
function PackTab(props: { readonly change?: Change | undefined; readonly c: PackCard; readonly o: DelveObs; readonly held: boolean; readonly lit: boolean; readonly picked: boolean; readonly shakes: number; readonly press: () => void; readonly lift: (e: PointerEvent<HTMLElement>) => void }) {
  const { card, uid } = props.c;
  const f = faceOf(card, uid, props.o.inner);
  const tip = useSaid(f.said);
  /** The gold she adds with a starting card, where a rarer one has its corner. */
  const worn = props.c.worth?.gold ?? 0;
  return (
    <Peekable change={props.change} card={card} uid={uid} o={props.o.inner} w={COL_W} h={PACK_TAB_H} frame={false}>
      <UiButton
        control={TRADE.mine(uid)}
        label={f.said.title}
        selected={props.picked}
        onClick={props.press}
        tip={{
          ...tip,
          onPointerDown: (e) => {
            tip.onPointerDown?.(e);
            props.lift(e);
          },
        }}
        attrs={{ "data-pack-card": String(uid), "data-card-uid": String(uid), "data-card-zone": ZONE.hand }}
        style={{ ...CARD_BUTTON, flex: "none", position: "relative", boxSizing: "border-box", width: COL_W, height: PACK_TAB_H, padding: `0 ${worn > 0 ? 5 : 22}px 0 8px`, display: "flex", alignItems: "center", overflow: "hidden", borderRadius: 6, border: "3px solid var(--card-frame)", background: "var(--card)", color: "var(--on-card)", fontSize: 13, lineHeight: 1.15, touchAction: "pan-y", opacity: props.held ? 0.3 : 1, ...shake(props.shakes), ...cardFrame(card.tier), ...(props.lit || props.picked ? { outline: `${props.picked ? 5 : 3}px solid var(--game-lit)`, outlineOffset: props.picked ? -5 : -3 } : {}) }}
      >
        <span className="display" style={{ flex: "1 1 0", minWidth: 0 }}>
          {card.name}
        </span>
        {worn > 0 && <AddsGold n={worn} goes style={{ flex: "none", padding: "0 4px", gap: 2 }} />}
        <RarityCorner rarity={card.rarity} w={96} radius={4} words={false} />
      </UiButton>
    </Peekable>
  );
}

/** Where a card of the pack is dragged to leave the deck, on a phone, and a press opens the deck to pick one: its glyph, its words and its price. */
function PhoneTakeOut(props: { readonly s: Stall; readonly held: PackCard | null; readonly r: Rect; readonly open: () => void }) {
  const { s, held } = props;
  const price = s.fence.removalPrice;
  const over = useOver() === DROP.takeOut;
  const line = removalLine(s.removal, price, s.gold);
  const tip = useTip({ title: "Take a card out", line, ...whyMore(s.removal === "short", line, "Take a card out") }, { focusable: false });
  const as = held === null ? "rest" : s.takeOut(held.uid) === null ? "dark" : "lit";
  const ink = wareInk(s.removal === "used" ? "sold" : s.removal === "short" ? "short" : "open");
  return (
    <span data-removal={s.removal} data-lit={as} style={at(props.r)}>
      <TakeOutPress s={s} tip={tip} open={props.open} style={{ width: "100%", height: "100%", ...OUT_TILE, color: "var(--on-paper)", ...ink.paper("dashed", "var(--hot)"), ...lightOf(as, over) }}>
        <span style={ink.picture}>
          <Glyph name="out" size={30} />
        </span>
        <span style={ink.words}>Take a card out</span>
        {s.removal !== "used" && (
          <span {...takeOutCosts(s)} style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: 16 }}>
            <Glyph name="gold" size={16} />
            <span>{price}</span>
          </span>
        )}
      </TakeOutPress>
    </span>
  );
}

/** The take-out tile's box on a phone, and the card's that went there. */
const OUT_TILE: CSSProperties = { boxSizing: "border-box", padding: 4, display: "flex", flexDirection: "column", gap: 10, alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: 12, lineHeight: 1.25, border: "var(--stroke) dashed var(--hot)" };

/** Her own shelf's caption on a phone, at rest over it: where they come from, in the words the desk's tooltip says. */
export const OWN_CAPTION = "Only at Tansy's: no fight gives these.";

/**
 * The trader on a phone (stall.tsx has what she trades and why; ADDENDUM-12, LN538, LN541): her shelf across the room,
 * scrolling where it is wider, what she trades first; Wren's pack in the column, a tab a card, each dragged across onto
 * one of hers or onto the take-out tile at the far left; and Leave under it.
 */
export function PhoneTrader(props: Props) {
  const o = pageObs(props.model);
  const s = o === null ? null : stallOf(o, props.model.legal);
  if (o === null || s === null) return <PhonePage {...props} region="fence">{null}</PhonePage>;
  return <PhoneStall {...props} o={o} s={s} />;
}

function PhoneStall(props: Props & { readonly o: DelveObs; readonly s: Stall }) {
  const { o, s } = props;
  const t = useTrading(props, s, o.inner, BAR_H);
  const held = t.inHand;
  const came = useCame(s);
  const lift = useLift(props, s, o.inner);
  const names = useSnap().shell.settings.labels;
  const leaveTip = useTip({ title: "Leave", line: "Go back to the map." });
  const gone = s.removal === "used" ? (props.model.removed ?? null) : null;
  const l = phoneTraderLayout(props.box.size, { first: s.first.length, own: s.own.length, keepsakes: s.fence.relics.length, pack: s.pack.length, line: t.line ?? "", leftover: s.rest.length });
  const shop = rectOf(l, "shop")!;
  const pack = rectOf(l, "pack")!;
  const line = rectOf(l, "line");
  const wares = { first: l.wares.filter((w) => w.group === "first"), own: l.wares.filter((w) => w.group === "own"), keepsake: l.wares.filter((w) => w.group === "keepsake") };
  const placed = (ware: WareAt): CSSProperties => ({ position: "absolute", left: ware.r.x - shop.x, top: ware.r.y - shop.y });
  // No card of the pack pays for her own two or a keepsake: out of the light while one is held.
  const unlit = held === null ? {} : DARK;
  const opened = props.model.removing === true && s.removal === "open";
  const under = opened || t.open;
  // The card lifted is drawn over the finger, so hers is seen under it.
  const overTab = (t: Rect): Rect => ({ x: t.x + t.w / 2 - TAB_GHOST.w / 2, y: t.y - TAB_GHOST.h - 8, w: TAB_GHOST.w, h: TAB_GHOST.h });
  return (
    <PhonePage {...props} region="fence">
      <style>{SHAKE_CSS}</style>
      <div inert={under} aria-hidden={under ? true : undefined} style={{ position: "absolute", inset: 0 }}>
        <div data-shelves="" {...OFFERS} style={{ ...at(shop), overflowX: l.shelfScrolls ? "auto" : "visible", overflowY: "hidden" }}>
          <div aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: l.span, height: 1 }} />
          {line !== null && (
            <h2 className="display" style={{ ...at(shift(line, shop)), width: "max-content", zIndex: 1, margin: 0, background: "var(--back)", fontSize: 12, lineHeight: `${line.h}px`, fontWeight: 400, whiteSpace: "nowrap" }}>
              {t.line}
            </h2>
          )}
          {l.caption !== null && (
            <span data-own-caption="" style={{ ...at(shift(l.caption, shop)), fontSize: 12, lineHeight: `${l.caption.h}px`, whiteSpace: "nowrap", textAlign: "center" }}>
              {OWN_CAPTION}
            </span>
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
                <CardForGold face={c.slot.card} uid={3100 + c.index} k={k} o={o.inner} price={c.slot.price} zone="shop" line={stockLine(stock, c.slot.price, s.gold)} stock={stock} size={l.face} />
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
        <div data-zone={ZONE.hand} style={{ ...at(pack), overflowY: l.packScrolls ? "auto" : "visible", overflowX: "hidden", display: "flex", flexDirection: "column", gap: PACK_TAB_GAP }}>
          {s.pack.map((c) => (
            <PackTab key={c.uid} c={c} o={o} held={held?.uid === c.uid} lift={lift(c.uid, overTab)} {...t.mine(c.uid)} lit={came.has(c.uid) || t.mine(c.uid).lit} />
          ))}
        </div>
        {gone === null ? <PhoneTakeOut s={s} held={held} r={rectOf(l, "take out")!} open={() => props.send({ kind: "local", msg: OPEN_REMOVAL })} /> : <PhoneGone r={rectOf(l, "take out")!} uid={gone.uid as unknown as number} name={gone.name} />}
        {s.leave !== null && (
          <ActionButton actionKey={s.leave} moveOn="leave" tip={leaveTip} style={{ ...at(rectOf(l, "leave")!), minHeight: TAP }}>
            Leave
          </ActionButton>
        )}
        <Ways l={l} keys={s.rest.map((x, i) => [`leftover ${i + 1}`, x.key] as const)} />
      </div>
      {opened && <StallTakeOut s={s} o={o} top={BAR_H} send={props.send} />}
      {t.pair}
      <DragLayer faceOf={(uid) => ((c) => (c === undefined ? null : faceFor(faceOf(c.card, uid, o.inner).face, names)))(s.pack.find((x) => x.uid === uid))} />
    </PhonePage>
  );
}

/** The card the trader just took out, on a phone: its name by the removal's glyph, in the take-out tile's place. */
function PhoneGone(props: { readonly r: Rect; readonly uid: number; readonly name: string }) {
  const tip = useTip(goneWords(props.name), { focusable: false });
  return (
    <span {...tip} role="img" aria-label={`${props.name} is out of your deck`} data-removed={String(props.uid)} data-gone-row="" style={{ ...at(props.r), ...OUT_TILE, borderRadius: "var(--radius-card)" }}>
      <Glyph name="out" size={30} />
      <span>{props.name}</span>
    </span>
  );
}

/** A choice's line on a phone: what it costs and gives, and why it cannot be taken now, at rest (no hover reaches it). */
export function phoneChoiceLine(c: EventChoiceView): string | null {
  const line = c.walk ? null : choiceLine(c);
  return c.short === null ? line : line === null ? c.short : `${line} ${c.short}`;
}

/** The event's keeper on a phone: their bust a finger's size, whose tap says who they are (views.tsx `HostBust`). */
function PhoneHost(props: { readonly who: Host; readonly r: Rect }) {
  const h = HOSTS[props.who];
  const tip = useTip({ title: h.name, line: h.line }, { acts: false });
  return (
    <span {...tip} role="img" aria-label={h.name} data-host={props.who} style={{ ...at(props.r), borderRadius: 6, overflow: "hidden", background: RUN.shut[1], border: "var(--stroke) solid var(--ink)", boxSizing: "border-box" }}>
      <Art artKey={`bust/${props.who}`} w={props.r.w} h={props.r.h} fit="contain" />
    </span>
  );
}

/** One choice of an event on a phone: its label, and what it costs and gives under it as rules words; greyed with why. */
function PhoneChoice(props: { readonly c: EventChoiceView; readonly k: ActionKey | null; readonly w: number }) {
  const c = props.c;
  const line = phoneChoiceLine(c);
  const tip = useTip({ title: c.label, line: line ?? choiceLine(c), ...namedIn(line ?? "") });
  return (
    <ActionButton actionKey={props.k} reason={c.short ?? undefined} tip={tip} {...(c.walk ? { moveOn: "leave" } : {})} attrs={{ "data-choice": c.payload, ...changes(c.deck ?? {}) }} style={{ flex: "none", width: "100%", minHeight: choiceH({ label: c.label, line }, props.w), padding: `${CHOICE.padY}px ${CHOICE.padX}px`, boxSizing: "border-box", textTransform: "none", letterSpacing: "normal", textAlign: "left", justifyContent: "flex-start" }}>
      <span className="col" style={{ alignItems: "flex-start", gap: 0, textAlign: "left" }}>
        <span style={{ fontSize: CHOICE.label, lineHeight: 1.32 }}>{c.label}</span>
        {line !== null && (
          <span data-words="rules" style={{ fontSize: CHOICE.line, lineHeight: 1.32 }}>
            <Named text={line} />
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
 * An event on a phone (the lane's A4 r3 page, views.tsx `EventPage`): its keeper and name over its picture, its way in
 * under the picture, its choices at the right; once one is taken, what came of it, what it gave and Go on.
 */
export function PhoneEvent(props: Props) {
  const o = pageObs(props.model);
  const legal = props.model.legal;
  const goTip = useTip({ title: "Go on", line: "Back to the map." });
  const ev = o?.event;
  if (o === null || ev === undefined) return <PhonePage {...props} region="event">{null}</PhonePage>;
  if (ev.dig !== undefined)
    return (
      <PhonePage {...props} region="event">
        <DigPage {...props} ev={ev} v={ev.dig} act={o.inner.run.act} story={openingLine(ev)} />
      </PhonePage>
    );
  const mech = legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "mech" ? [{ key: l.key, payload: l.action.action.payload }] : []));
  const keyOf = (payload: string): ActionKey | null => mech.find((x) => x.payload === payload)?.key ?? null;
  const on = keyOf(GO_ON);
  const drawn = ev.chose === null ? ev.choices.map((c) => keyOf(c.payload)) : [on];
  const rest = leftOver(legal, drawn);
  const text = ev.chose === null ? openingLine(ev) : (ev.said ?? "");
  const healed = props.model.healed ?? 0;
  const l = phoneEventLayout(props.box.size, { host: ev.host !== null, choices: ev.choices.map((c) => ({ label: c.label, line: phoneChoiceLine(c) })), chose: ev.chose !== null, ...gaveNeeds(ev.gave, healed), text, leftover: rest.length });
  const pic = rectOf(l, "picture")!;
  const room = rectOf(l, "choices");
  const go = rectOf(l, "go on");
  const gave = rectOf(l, "gave");
  return (
    <PhonePage {...props} region="event">
      {ev.host !== null && rectOf(l, "host") !== null && <PhoneHost who={ev.host} r={rectOf(l, "host")!} />}
      <h2 className="display" style={{ ...at(rectOf(l, "heading")!), margin: 0, fontSize: 18, lineHeight: 1.15, display: "flex", alignItems: "center" }}>
        {ev.name}
      </h2>
      <span role="img" aria-label={ev.name} data-event-art={ev.id} style={{ ...at(pic), borderRadius: 6, overflow: "hidden", background: RUN.shut[1], border: "var(--stroke) solid var(--ink)", boxSizing: "border-box" }}>
        <Art artKey={`event/${ev.id}`} w={pic.w} h={pic.h} fit="cover" />
      </span>
      <p {...(ev.chose === null ? {} : { "data-event-said": "" })} data-words="story" style={{ ...at(rectOf(l, "text")!), margin: 0, fontSize: 13, lineHeight: 1.32, overflowY: l.textScrolls ? "auto" : "visible" }}>
        <Named text={text} story />
      </p>
      {room !== null && (
        <div data-region="choices" style={{ ...at(room), display: "flex", flexDirection: "column", gap: 6, overflowY: l.choicesScroll ? "auto" : "visible" }}>
          {ev.choices.map((c) => (
            <PhoneChoice key={c.payload} c={c} k={keyOf(c.payload)} w={room.w} />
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
