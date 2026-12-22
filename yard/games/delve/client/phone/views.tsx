// The run's pages on a phone (the YARD kit, delve stage 2, 2026-12-19), each as phone/pages.tsx lays it out: the run
// bar 48 tall across the top, the page's own parts at the left, and a column at the right holding the forge, what a
// fight gave and the ways on (Skip, Leave). The run page draws the act's map across (phone/map.tsx); the reward and the
// trader draw their cards at the room's read face; the trader's removal is the lane's offer (ADDENDUM-12; LN539), whose
// press opens her deck, each card a tab one more tap takes out (the kit coordinator's choice b: it acts on the first
// tap; a hold reads it), and whose Back shuts it with nothing taken.

import type { CSSProperties, ReactNode } from "react";
import type { FenceView, RelicId } from "../../../../packages/core/src/index.ts";
import { cardsForSale } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Rect, Size, ViewProps } from "../../../../packages/shell/src/game.ts";
import { saysAttrs } from "../../../../packages/shell/src/page.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { ActionButton, UiButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import { whyMore } from "../things.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { PLACE_NAMES } from "../../content/fights.ts";
import { TopBar, kitDoes } from "../bar.tsx";
import { KIT_FLAGS } from "../../content/kit.ts";
import { RunSection, WaysOn, placeOfAct } from "../grid.tsx";
import { OfferedPair } from "../pair.tsx";
import { Peekable } from "../peek.tsx";
import type { DelveObs, Model, NightWork, Shape } from "../shape.tsx";
import { CONTROL, VALUE, keepsakeArt } from "../shape.tsx";
import { RestYard } from "../skin/theatre.tsx";
import { NIGHT_LINE, NightChoice, NightPick, SHUT_NIGHT, sleptWords, SpentFace, spentCard, spentWords } from "../bunk.tsx";
import type { NightCard } from "../bunk.tsx";
import { KIT_RING, RUN } from "../skin.tsx";
import { pageObs, playedGame } from "../table.tsx";
import { HOSTS, choiceLine } from "../views.tsx";
import type { Host } from "../views.tsx";
import { GO_ON } from "../../mechanics/course/events.ts";
import type { EventChoiceView } from "../event.ts";
import { Forge, Gain, NextFight, goneWords, OPENING_RULE, OPENING_STORY, OfferedCard, OPEN_REMOVAL, RUN_LINE, SHUT_REMOVAL, STOCK_INK, SoldMark, TradeCard, WarePrice, dugWords, forgeShort, healedWords, leftOver, paidWords, raisedCard, removalLine, rewardHeading, TAKE_LINE, rewardKind, rewardParts, runParts, stockLine, traderLine, wonGoldWords } from "../views.tsx";
import type { RemovalStock, Stock } from "../views.tsx";
import type { Page as Laid } from "./rect.tsx";
import { GAP } from "./fight.tsx";
import { BAR_H, TAP } from "./rect.tsx";
import type { WareAt } from "./pages.tsx";
import { CHOICE, choiceH, KEEPSAKE_PIC, NIGHT_CHOICE, PAIRS_LINES_PX, phoneEventLayout, phoneNightLayout, phoneRemovalLayout, phoneRestLayout, phoneRewardLayout, phoneRunLayout, phoneTraderLayout, REMOVAL_TAB } from "./pages.tsx";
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
function ForgeColumn(props: { readonly r: Rect | null; readonly m: Model; readonly o: DelveObs; readonly tiles: Parameters<typeof Forge>[0]["tiles"] }) {
  if (props.r === null) return null;
  return (
    <div data-phone-forge="" style={{ ...at(props.r), ...SLAB, padding: 1, overflowY: "auto", overflowX: "hidden", display: "flex", justifyContent: "center" }}>
      <Forge tiles={props.tiles} raised={raisedCard(props.m, props.o)} at={props.m.raised?.at} o={props.o} cols={1} maxH={props.r.h - 60} kept={props.m.raised?.offers ?? 0} short={forgeShort(props.o)} />
    </div>
  );
}

/** The place's name on its slab over the map; what the digging is for, its words. */
function PlaceHead(props: { readonly act: number; readonly r: Rect }) {
  const place = PLACE_NAMES[placeOfAct(props.act)];
  const tip = useTip({ title: place, line: RUN_LINE }, { acts: false, focusable: false });
  return (
    <div {...tip} data-run-line={RUN_LINE} className="display" style={{ ...at(props.r), ...SLAB, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, padding: "0 10px", whiteSpace: "nowrap", overflow: "hidden" }}>
      {place}
    </div>
  );
}

/** The run page on a phone: the place's name, the act's map across, its key, the forge in the column. */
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
  return (
    <PhonePage {...props} region="run">
      <div style={{ position: "absolute", left: 0, top: BAR_H, width: size.w, height: size.h - BAR_H }}>
        <RunSection act={o.inner.run.act} room={{ w: size.w, h: size.h - BAR_H }} clear={size.w - l.map.x - l.map.w} />
      </div>
      <PlaceHead act={o.inner.run.act} r={rectOf(l, "place")!} />
      <PhoneMap map={map} open={stops} box={l.map} keyBox={rectOf(l, "key")!} hero={o.inner.words?.hero ?? "Wren"} />
      <ForgeColumn r={rectOf(l, "forge")} m={m} o={o} tiles={tiles} />
      <Ways l={l} keys={rest.map((x, i) => [`leftover ${i + 1}`, x.key] as const)} />
    </PhonePage>
  );
}

/** A night's list's line on a phone, where no pointer passes over a card: Keld's cards are drawn as she would make them, and a hold reads both. */
const PHONE_LIST_LINE = { sit: "Each card as Keld would make it. Tap the one she raises.", burn: "Tap the card you burn." } as const;

/** A night's cards on a phone (bunk.tsx `NightList`), in one row over the page: a tap spends the night on a card, Back shuts it unspent. */
function PhoneNightList(props: { readonly work: NightWork; readonly picks: readonly NightCard[]; readonly o: DelveObs; readonly size: Size; readonly send: Props["send"] }) {
  const l = phoneNightLayout(props.size, { cards: props.picks.length });
  const backTip = useTip({ title: "Back", line: "The night is still yours to spend." });
  return (
    <div data-region="night-list" style={{ ...at(rectOf(l, "night list")!), zIndex: 2, background: "var(--paper)", color: "var(--on-paper)" }}>
      <h2 className="display" style={{ ...at(shift(rectOf(l, "heading")!, rectOf(l, "night list")!)), margin: 0, fontSize: 14, lineHeight: 1.2, display: "flex", alignItems: "center" }}>
        {PHONE_LIST_LINE[props.work]}
      </h2>
      <UiButton control={CONTROL.nightBack} tip={backTip} onClick={() => props.send({ kind: "local", msg: SHUT_NIGHT })} style={{ ...at(shift(rectOf(l, "back")!, rectOf(l, "night list")!)), minHeight: TAP }}>
        Back
      </UiButton>
      <div data-zone={props.work} style={{ ...at(shift(rectOf(l, "row")!, rectOf(l, "night list")!)), display: "flex", gap: 12, alignItems: "flex-start", justifyContent: l.scrolls ? "flex-start" : "center", padding: "6px 0", boxSizing: "border-box", overflowX: "auto", overflowY: "hidden" }}>
        {props.picks.map((p) => (
          <NightPick key={p.key} pick={p} work={props.work} o={props.o} size={l.face} raised={props.work === "sit"} />
        ))}
      </div>
    </div>
  );
}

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
      <RestYard left={0.1} right={0.3} />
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
        {work !== null && picks.length > 0 && <PhoneNightList work={work} picks={picks} o={o} size={size} send={props.send} />}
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
          <WaysOn map={layer.map} open={stops} />
        </div>
      )}
      {beside}
    </PhonePage>
  );
}

/** A keepsake offered on a phone: its picture, its name and words, and the control that takes it. */
function RelicRow(props: { readonly relic: string; readonly name: string; readonly text: string; readonly k: ActionKey | null; readonly pic: Rect; readonly words: Rect; readonly take: Rect }) {
  const tip = useTip({ title: `Take ${props.name}`, line: "You keep it for the rest of the run." });
  return (
    <>
      <span style={{ ...at(props.pic), borderRadius: 6, overflow: "hidden" }}>
        <Art artKey={keepsakeArt(props.relic)} w={props.pic.w} h={props.pic.h} fit="contain" />
      </span>
      <span data-relic-words={props.relic} style={{ ...at(props.words), fontSize: 12, lineHeight: 1.32, overflow: "hidden" }}>
        <b>{props.name}</b> — <Words text={props.text} />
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
  const { cards, relics, skip, leave, forge, tiles, rest } = rewardParts(m);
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
    ...(healed > 0 ? [<Gain key="healed" glyph="health" n={healed} size={20} font="16px" says={{ title: "Health", line: healedWords(healed) }} attrs={{ "data-healed": String(healed) }} />] : []),
    ...(gained !== null && gained.gold > 0 ? [<Gain key="gold" glyph="gold" n={gained.gold} size={20} font="16px" says={{ title: "Gold", line: wonGoldWords(gained.gold) }} attrs={{ "data-won-gold": String(gained.gold) }} />] : []),
    ...dug.map((x) => <Gain key={`dug-${x.metal}`} glyph="ore" n={x.n} size={20} font="16px" metal={x.metal} says={{ title: "Ore", line: dugWords(x.n, x.metal) }} attrs={{ "data-dug": String(x.n), "data-dug-metal": String(x.metal) }} />),
    ...(paid !== null ? [<Gain key="paid" glyph="ore" n={paid.n} size={20} font="16px" metal={paid.metal} says={{ title: "A harder fight", line: paidWords(paid.says) }} attrs={{ "data-harder-paid": "", "data-pay": String(paid.n) }} />] : []),
    // The keeper's thing the fight gave (A4 r3, LN470, LN481), with the column's other marks of what it gave.
    ...(o.kit !== undefined ? [<PhoneKitTaken key="kit" flag={o.kit} />] : []),
  ];
  const ways = skip ?? leave;
  const relicText = relics.reduce((a, r) => Math.max(a, `${r.name} — ${r.text}`.length), 0);
  const pairs = cards.some((c) => c.partner !== null);
  // The first morning's pairs take the forge's room while no raise is open to her, as the desk's opening does.
  const forged = pairs ? forge.length > 0 : kind !== "opening" || tiles.length > 0;
  const l = phoneRewardLayout(size, { kind, cards: cards.length, relics: relics.length, gains: gains.length, next: next !== null, skip: ways !== null, tiles: forged ? tiles.length : 0, leftover: rest.length, relicChars: relicText, openingChars: OPENING_STORY.length + 1 + OPENING_RULE.length, pairs });
  // The first morning's row (pages.tsx `morningLayout`): the heading, the next fight and the two lines share its height.
  const morning = pairs && rectOf(l, "skip")?.y === rectOf(l, "heading")?.y;
  const heading = rewardHeading(kind, o.inner);
  const head = rectOf(l, "heading")!;
  const offer = rectOf(l, "offer");
  return (
    <PhonePage {...props} region="reward">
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
      {cards.length > 0 && offer !== null && (
        <div data-zone="reward" data-glide="" style={{ ...at(offer), overflowX: l.cardsScroll ? "auto" : "visible", overflowY: "hidden" }}>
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

/**
 * Her removal's deck opened on a phone (the lane's `RemovalDeck`, ADDENDUM-12; LN539): over her page under the run
 * bar, what to do and Back on its head row, the deck's cards each a tab under it; a tap takes the card out, a hold reads
 * it. Back shuts it with nothing taken out and no gold spent, as the desk's Back and Escape do.
 */
function PhoneRemovalDeck(props: { readonly o: DelveObs; readonly cards: readonly { readonly card: DelveObs["inner"]["run"]["deck"][number]; readonly key: ActionKey }[]; readonly price: number; readonly size: { readonly w: number; readonly h: number }; readonly send: Props["send"] }) {
  const backTip = useTip({ title: "Back", line: "Shut your deck. Nothing is taken out and no gold is spent." });
  const l = phoneRemovalLayout(props.size, { cards: props.cards.length });
  const room = rectOf(l, "removal")!;
  const deck = rectOf(l, "deck")!;
  const back = rectOf(l, "back")!;
  return (
    // Its words in the ink for paper, as the lane's desk deck has them (ADDENDUM-15 item 1). Regression (delve-merge
    // verify-r1): on its paper the heading kept the phone page's paper ink, and read 1 to 1 at every phone size.
    <div data-region="removal" role="dialog" aria-label="Take a card out" style={{ ...at(room), zIndex: "var(--z-dialog)", background: "var(--paper)", color: "var(--on-paper)" }}>
      <h2 className="display" style={{ ...at(shift(rectOf(l, "heading")!, room)), margin: 0, fontSize: 14, lineHeight: 1.25, display: "flex", alignItems: "center" }}>
        {`Pick the card Tansy takes out of your deck, for ${props.price} gold.`}
      </h2>
      <UiButton control={CONTROL.removeBack} tip={backTip} onClick={() => props.send({ kind: "local", msg: SHUT_REMOVAL })} style={{ ...at(shift(back, room)), minHeight: TAP }}>
        Back
      </UiButton>
      <div data-zone="remove" style={{ ...at(shift(deck, room)), overflowY: l.scrolls ? "auto" : "visible", display: "grid", gridTemplateColumns: `repeat(${l.cols}, ${l.tab.w}px)`, gap: 6, alignContent: "start" }}>
        {props.cards.map(({ card: c, key }) => (
          <RemovalTab key={c.uid} card={c} k={key} o={props.o} price={props.price} />
        ))}
      </div>
    </div>
  );
}

/** `r` from the page's corner to `room`'s. */
const shift = (r: Rect, room: Rect): Rect => ({ x: r.x - room.x, y: r.y - room.y, w: r.w, h: r.h });

function RemovalTab(props: { readonly card: DelveObs["inner"]["run"]["deck"][number]; readonly k: ActionKey; readonly o: DelveObs; readonly price: number }) {
  const uid = props.card.uid as unknown as number;
  const tip = useTip({ title: props.card.name, line: `Take it out of your deck for ${props.price} gold.` });
  return (
    <Peekable card={props.card} uid={uid} o={props.o.inner} w={REMOVAL_TAB.w} h={REMOVAL_TAB.h} frame={false}>
      <ActionButton actionKey={props.k} tip={tip} attrs={{ "data-remove-tab": String(uid) }} style={{ width: REMOVAL_TAB.w, height: REMOVAL_TAB.h, minHeight: TAP, padding: "0 8px", textTransform: "none", justifyContent: "flex-start", textAlign: "left", fontSize: 13, border: "2px solid var(--card-frame)" }}>
        {props.card.name}
      </ActionButton>
    </Peekable>
  );
}

/**
 * A keepsake she sells, on a phone (the lane's `KeepsakeWare`): the whole of it the button that buys it, its picture,
 * and its name and what it does at 12 px in it at rest (a finger has no hover to read a tooltip by); its price under it.
 * Out of the gold's reach, dimmed, its price in the removal's rose; bought, faded under the keepsake's glyph.
 */
function PhoneKeepsake(props: { readonly relic: FenceView["relics"][number]; readonly k: ActionKey | null; readonly gold: number; readonly r: Rect; readonly price: Rect }) {
  const r = props.relic;
  const stock: Stock = r.sold ? "sold" : props.k === null ? "short" : "open";
  const tip = useTip({ title: r.name, line: `${stockLine(stock, r.price, props.gold, "keepsake")} ${r.text}`, ...whyMore(stock === "short", stockLine(stock, r.price, props.gold, "keepsake"), `Buy ${r.name}`) });
  const costs = props.k === null ? {} : saysAttrs({ what: "costs", of: VALUE.gold, n: r.price, on: [props.k as string] });
  return (
    <>
      <ActionButton actionKey={props.k} tip={tip} attrs={{ "data-keepsake-ware": r.relic, ...(stock === "open" ? {} : { "data-stock": stock }) }} style={{ ...at(props.r), padding: 0, textTransform: "none", letterSpacing: "normal", background: "transparent", border: "none" }}>
        <span style={{ position: "relative", display: "block", width: props.r.w, height: props.r.h }}>
          <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, width: "100%", height: "100%", boxSizing: "border-box", padding: 6, borderRadius: "var(--radius-card)", border: "var(--stroke) solid var(--ink)", background: "var(--paper)", opacity: STOCK_INK[stock] }}>
            <span aria-hidden="true" style={{ width: KEEPSAKE_PIC, height: KEEPSAKE_PIC, flex: "none", borderRadius: "var(--radius)", overflow: "hidden" }}>
              <Art artKey={keepsakeArt(r.relic)} w={KEEPSAKE_PIC} h={KEEPSAKE_PIC} fit="contain" />
            </span>
            <span style={{ fontSize: 12, lineHeight: 1.32, textAlign: "left", width: "100%" }}>
              <span className="display" style={{ fontWeight: 700 }}>{r.name}</span> <span data-words="rules">
                <Words text={r.text} />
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

/**
 * Her removal's offer on a phone (the lane's `RemovalOffer`, ADDENDUM-12; LN539): a button a finger's size with its
 * glyph, its words and its price; a press opens her deck over her page. While it cannot be opened it is greyed, and why
 * stands under it at rest (`removalLine`).
 */
function PhoneRemovalOffer(props: { readonly stock: RemovalStock; readonly price: number; readonly gold: number; readonly r: Rect; readonly why: Rect | null; readonly send: Props["send"] }) {
  const tip = useTip({ title: "Take a card out", line: removalLine(props.stock, props.price, props.gold), ...whyMore(props.stock === "short", removalLine(props.stock, props.price, props.gold), "Take a card out") });
  return (
    <span data-removal={props.stock} style={{ display: "contents" }}>
      <UiButton control={CONTROL.remove} tip={tip} disabled={props.stock !== "open"} label="Take a card out" onClick={() => props.send({ kind: "local", msg: OPEN_REMOVAL })} style={{ ...at(props.r), minHeight: TAP, padding: "0 6px", fontSize: 13, textTransform: "none", letterSpacing: "normal", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 5, border: "var(--stroke) dashed var(--hot)", color: props.stock === "short" ? "var(--hot)" : undefined }}>
        <Glyph name="out" size={18} />
        <span>Take a card out</span>
        <Glyph name="gold" size={16} />
        <span>{props.price}</span>
      </UiButton>
      {props.why !== null && (
        <span data-words="rules" data-removal-why="" style={{ ...at(props.why), fontSize: 12, lineHeight: 1.32 }}>
          <Words text={removalLine(props.stock, props.price, props.gold)} />
        </span>
      )}
    </span>
  );
}

/** Her own shelf's caption on a phone, at rest over it: where they come from, in the words the desk's tooltip says. */
export const OWN_CAPTION = "Only at Tansy's: no fight gives these.";

/**
 * The trader on a phone (the lane's shelves, ADDENDUM-12; LN538, LN539, LN541): on her shelf, across the room and
 * scrolling where it is wider, her five cards (one at half price, marked), her own two under their caption, and her three
 * keepsakes, each with its price, in reach or not; in the column her line, her removal's offer and Leave. Her deck opens
 * over her page only on a press of the offer (`model.removing`, as the desk's), with Back.
 */
export function PhoneTrader(props: Props) {
  const o = pageObs(props.model);
  const legal = props.model.legal;
  const leaveTip = useTip({ title: "Leave", line: "Go back to the map." });
  if (o === null || o.inner.screen.view !== "fence") return <PhonePage {...props} region="fence">{null}</PhonePage>;
  const fence = o.inner.screen;
  const gold = o.inner.run.gold;
  const inner = legal.flatMap((x) => (x.action.t === "inner" ? [{ key: x.key, a: x.action.action }] : []));
  const buy = (card: string) => inner.find((x) => x.a.t === "buyCard" && x.a.card === card)?.key ?? null;
  const keep = (relic: RelicId) => inner.find((x) => x.a.t === "buyRelic" && x.a.relic === relic)?.key ?? null;
  const removals = inner.flatMap((x) => (x.a.t === "removeCard" ? [{ key: x.key, uid: x.a.card as unknown as number }] : []));
  const removable = o.inner.run.deck.flatMap((c) => {
    const r = removals.find((x) => x.uid === (c.uid as unknown as number));
    return r === undefined ? [] : [{ card: c, key: r.key }];
  });
  const leave = inner.find((x) => x.a.t === "leaveFence")?.key ?? null;
  const forSale = cardsForSale(fence);
  const first = forSale.filter((c) => c.shelf === "first");
  const own = forSale.filter((c) => c.shelf === "second");
  const drawn = [...forSale.map((c) => buy(c.slot.card.card)), ...fence.relics.map((r) => keep(r.relic)), ...removable.map((r) => r.key), leave];
  const reach = forSale.filter((c) => !c.slot.sold && buy(c.slot.card.card) !== null).length;
  const line = traderLine(fence, removable.length, reach, fence.relics.filter((r) => !r.sold && keep(r.relic) !== null).length);
  const removal: RemovalStock = fence.removalUsed ? "used" : removable.length > 0 ? "open" : gold < fence.removalPrice ? "short" : "none";
  const opened = props.model.removing === true && removal === "open";
  const gone = removal === "used" ? (props.model.removed ?? null) : null;
  const rest = leftOver(legal, drawn);
  const l = phoneTraderLayout(props.box.size, { first: first.length, own: own.length, keepsakes: fence.relics.length, line: line ?? "", why: gone === null && removal !== "open" ? removalLine(removal, fence.removalPrice, gold) : null, gone: gone !== null, leftover: rest.length });
  const shop = rectOf(l, "shop")!;
  const prices = playedGame(o.inner).content.economy.cardPrice as Readonly<Record<string, number | undefined>>;
  const wares = { first: l.wares.filter((w) => w.group === "first"), own: l.wares.filter((w) => w.group === "own"), keepsake: l.wares.filter((w) => w.group === "keepsake") };
  const card = (c: (typeof forSale)[number], ware: WareAt, uid: number) => {
    const k = c.slot.sold ? null : buy(c.slot.card.card);
    const stock: Stock = c.slot.sold ? "sold" : k === null ? "short" : "open";
    const listed = prices[c.slot.card.rarity];
    const full = c.shelf === "first" && listed !== undefined && c.slot.price < listed ? listed : undefined;
    const r = shift(ware.r, shop);
    return (
      <div key={`${c.shelf}:${c.slot.card.card}`} data-zone={c.shelf === "first" ? "shop" : "own"} style={{ position: "absolute", left: r.x, top: r.y }}>
        <TradeCard face={c.slot.card} uid={uid} k={k} o={o.inner} price={c.slot.price} zone="shop" line={stockLine(stock, c.slot.price, gold, "card", full)} stock={stock} size={l.face} full={full} />
      </div>
    );
  };
  const remove = rectOf(l, "remove");
  const goneAt = rectOf(l, "gone");
  return (
    <PhonePage {...props} region="fence">
      <div inert={opened} aria-hidden={opened ? true : undefined} style={{ position: "absolute", inset: 0 }}>
        {rectOf(l, "line") !== null && (
          <h2 className="display" style={{ ...at(rectOf(l, "line")!), margin: 0, fontSize: 12, lineHeight: 1.32, fontWeight: 400 }}>
            {line}
          </h2>
        )}
        <div data-shelves="" style={{ ...at(shop), overflowX: l.shelfScrolls ? "auto" : "visible", overflowY: "hidden" }}>
          <div aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: l.span + (l.shelfScrolls ? 0 : 0), height: 1 }} />
          {l.caption !== null && (
            <span data-own-caption="" style={{ ...at(shift(l.caption, shop)), fontSize: 12, lineHeight: `${l.caption.h}px`, whiteSpace: "nowrap", textAlign: "center" }}>
              {OWN_CAPTION}
            </span>
          )}
          {first.map((c, i) => card(c, wares.first[i]!, 3000 + c.index))}
          {own.map((c, i) => card(c, wares.own[i]!, 3100 + c.index))}
          {fence.relics.length > 0 && (
            <div data-zone="keepsakes" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
              {fence.relics.map((r, i) => (
                <span key={r.relic} style={{ pointerEvents: "auto" }}>
                  <PhoneKeepsake relic={r} k={r.sold ? null : keep(r.relic)} gold={gold} r={shift(wares.keepsake[i]!.r, shop)} price={shift(wares.keepsake[i]!.price, shop)} />
                </span>
              ))}
            </div>
          )}
        </div>
        {remove !== null && <PhoneRemovalOffer stock={removal} price={fence.removalPrice} gold={gold} r={remove} why={rectOf(l, "remove why")} send={props.send} />}
        {gone !== null && goneAt !== null && <PhoneGone r={goneAt} uid={gone.uid as unknown as number} name={gone.name} />}
        {leave !== null && (
          <ActionButton actionKey={leave} moveOn="leave" tip={leaveTip} style={{ ...at(rectOf(l, "leave")!), minHeight: TAP }}>
            Leave
          </ActionButton>
        )}
        <Ways l={l} keys={rest.map((x, i) => [`leftover ${i + 1}`, x.key] as const)} />
      </div>
      {opened && <PhoneRemovalDeck o={o} cards={removable} price={fence.removalPrice} size={props.box.size} send={props.send} />}
    </PhonePage>
  );
}

/**
 * The card the trader just took out, on a phone: its name by the removal's glyph, a finger's height, in the removal's
 * place. The desk's faded card, cut to the row, showed a strip of it (verify-r1).
 */
function PhoneGone(props: { readonly r: Rect; readonly uid: number; readonly name: string }) {
  const tip = useTip(goneWords(props.name), { focusable: false });
  return (
    <span {...tip} role="img" aria-label={`${props.name} is out of your deck`} data-removed={String(props.uid)} data-gone-row="" style={{ ...at(props.r), display: "flex", gap: 6, alignItems: "center", justifyContent: "center", fontSize: 12, lineHeight: 1.2, border: "var(--stroke) dashed var(--hot)", borderRadius: 8, overflow: "hidden", whiteSpace: "nowrap" }}>
      <Glyph name="out" size={20} />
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
  const tip = useTip({ title: c.label, line: line ?? choiceLine(c) });
  return (
    <ActionButton actionKey={props.k} reason={c.short ?? undefined} tip={tip} {...(c.walk ? { moveOn: "leave" } : {})} attrs={{ "data-choice": c.payload }} style={{ flex: "none", width: "100%", minHeight: choiceH({ label: c.label, line }, props.w), padding: `${CHOICE.padY}px ${CHOICE.padX}px`, boxSizing: "border-box", textTransform: "none", letterSpacing: "normal", textAlign: "left", justifyContent: "flex-start" }}>
      <span className="col" style={{ alignItems: "flex-start", gap: 0, textAlign: "left" }}>
        <span style={{ fontSize: CHOICE.label, lineHeight: 1.32 }}>{c.label}</span>
        {line !== null && (
          <span data-words="rules" style={{ fontSize: CHOICE.line, lineHeight: 1.32 }}>
            <Words text={line} />
          </span>
        )}
      </span>
    </ActionButton>
  );
}

/**
 * An event on a phone (the lane's A4 r3 page, views.tsx `EventPage`): its keeper and name over its picture, its way in
 * under the picture, its choices at the right; once one is taken, what came of it and Go on.
 */
export function PhoneEvent(props: Props) {
  const o = pageObs(props.model);
  const legal = props.model.legal;
  const goTip = useTip({ title: "Go on", line: "Back to the map." });
  const ev = o?.event;
  if (o === null || ev === undefined) return <PhonePage {...props} region="event">{null}</PhonePage>;
  const mech = legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "mech" ? [{ key: l.key, payload: l.action.action.payload }] : []));
  const keyOf = (payload: string): ActionKey | null => mech.find((x) => x.payload === payload)?.key ?? null;
  const on = keyOf(GO_ON);
  const drawn = ev.chose === null ? ev.choices.map((c) => keyOf(c.payload)) : [on];
  const rest = leftOver(legal, drawn);
  const opening = ev.opening.by === "narrator" ? ev.opening.text : `${ev.host === null ? "" : `${HOSTS[ev.host].name}: `}“${ev.opening.text}”`;
  const text = ev.chose === null ? opening : (ev.said ?? "");
  const l = phoneEventLayout(props.box.size, { host: ev.host !== null, choices: ev.choices.map((c) => ({ label: c.label, line: phoneChoiceLine(c) })), chose: ev.chose !== null, text, leftover: rest.length });
  const pic = rectOf(l, "picture")!;
  const room = rectOf(l, "choices");
  const go = rectOf(l, "go on");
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
        {text}
      </p>
      {room !== null && (
        <div data-region="choices" style={{ ...at(room), display: "flex", flexDirection: "column", gap: 6, overflowY: l.choicesScroll ? "auto" : "visible" }}>
          {ev.choices.map((c) => (
            <PhoneChoice key={c.payload} c={c} k={keyOf(c.payload)} w={room.w} />
          ))}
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
