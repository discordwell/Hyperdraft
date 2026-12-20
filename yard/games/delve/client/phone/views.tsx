// The run's pages on a phone (the YARD kit, delve stage 2, 2026-12-19), each as phone/pages.tsx lays it out: the run
// bar 48 tall across the top, the page's own parts at the left, and a column at the right holding the forge, what a
// fight gave and the ways on (Skip, Leave). The run page draws the act's map across (phone/map.tsx); the reward and the
// trader draw their cards at the room's read face; the trader's removal is a list a tap opens, each card a tab one more
// tap takes out (the kit coordinator's choice b: it acts on the first tap; a hold reads it).

import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import type { ActionKey, Rect, ViewProps } from "../../../../packages/shell/src/game.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { PLACE_NAMES } from "../../content/fights.ts";
import { TopBar, kitDoes } from "../bar.tsx";
import { KIT_FLAGS } from "../../content/kit.ts";
import { RunSection, WaysOn, placeOfAct } from "../grid.tsx";
import { Peekable } from "../peek.tsx";
import type { DelveObs, Model, Shape } from "../shape.tsx";
import { HOUSE_ART, keepsakeArt } from "../shape.tsx";
import { KIT_RING, RUN } from "../skin.tsx";
import { pageObs } from "../table.tsx";
import { HOSTS, choiceLine } from "../views.tsx";
import type { Host } from "../views.tsx";
import { GO_ON } from "../../mechanics/course/events.ts";
import type { EventChoiceView } from "../event.ts";
import { Backdrop, Forge, Gain, NextFight, goneWords, OPENING_RULE, OPENING_STORY, OfferedCard, RUN_LINE, TradeCard, dugWords, forgeShort, healedWords, leftOver, paidWords, raisedCard, rewardHeading, TAKE_LINE, rewardKind, rewardParts, runParts, sleptWords, stockLine, traderLine, wonGoldWords } from "../views.tsx";
import type { Stock } from "../views.tsx";
import type { Page as Laid } from "./rect.tsx";
import { BAR_H, TAP } from "./rect.tsx";
import { CHOICE, choiceH, phoneEventLayout, phoneRestLayout, phoneRewardLayout, phoneRunLayout, phoneTraderLayout } from "./pages.tsx";
import { acrossCentres, PhoneMap } from "./map.tsx";
import { SHEET_CLOSE } from "./sheet.tsx";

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

/** The rest's page on a phone: the house, what the bunk gave back, the ways on, the forge in the column. */
export function PhoneRest(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const { layer, stops, tiles, rest } = runParts(m);
  if (o === null) return <PhonePage {...props} region="rest">{null}</PhonePage>;
  const size = props.box.size;
  const l = phoneRestLayout(size, { ways: Object.keys(stops).length, tiles: tiles.length, leftover: rest.length });
  const slept = rectOf(l, "slept")!;
  const on = rectOf(l, "ways on")!;
  return (
    <PhonePage {...props} region="rest">
      <div style={{ position: "absolute", left: 0, top: BAR_H, width: size.w, height: size.h - BAR_H, overflow: "hidden" }}>
        <Backdrop artKey={HOUSE_ART} box={props.box} />
      </div>
      {m.rested > 0 && (
        <div style={{ ...at(slept), ...SLAB, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Gain glyph="house" n={m.rested} size={24} font="20px" says={{ title: "The bunk", line: sleptWords(m.rested) }} attrs={{ "data-slept": String(m.rested) }} />
        </div>
      )}
      {layer.map !== undefined && (
        <div style={{ position: "absolute", left: on.x + on.w / 2, top: on.y + on.h, transform: "translate(-50%, -100%)", ...SLAB, padding: "6px 10px" }}>
          <WaysOn map={layer.map} open={stops} />
        </div>
      )}
      <ForgeColumn r={rectOf(l, "forge")} m={m} o={o} tiles={tiles} />
      <Ways l={l} keys={rest.map((x, i) => [`leftover ${i + 1}`, x.key] as const)} />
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
        <b>{props.name}</b> — {props.text}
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
  const { cards, relics, skip, leave, tiles, rest } = rewardParts(m);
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
  const l = phoneRewardLayout(size, { kind, cards: cards.length, relics: relics.length, gains: gains.length, next: next !== null, skip: ways !== null, tiles: tiles.length, leftover: rest.length, relicChars: relicText, openingChars: OPENING_STORY.length + 1 + OPENING_RULE.length });
  const heading = rewardHeading(kind, o.inner);
  const head = rectOf(l, "heading")!;
  const offer = rectOf(l, "offer");
  return (
    <PhonePage {...props} region="reward">
      {heading !== null && (
        <h2 {...{ [kind === "fight" ? "data-won" : "data-reward-of"]: kind === "fight" ? "" : kind }} className="display" style={{ ...at(head), margin: 0, fontSize: 18, display: "flex", alignItems: "center", lineHeight: 1.15 }}>
          {heading}
          {kind === "fight" && cards.length > 0 ? ` ${TAKE_LINE}` : null}
        </h2>
      )}
      {next !== null && (
        <div style={{ ...at(rectOf(l, "next")!), display: "flex", alignItems: "center", fontSize: 13, overflow: "hidden" }}>
          <NextFight next={next} />
        </div>
      )}
      {kind === "opening" && (
        <div data-opening-lines="" style={{ ...at(rectOf(l, "opening lines")!), fontSize: 13, lineHeight: 1.3, overflowY: "auto" }}>
          <span data-words="story">{OPENING_STORY}</span> <span data-words="rules">{OPENING_RULE}</span>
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
          {cards.map((c, i) => {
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
      {(kind !== "opening" || tiles.length > 0) && <ForgeColumn r={rectOf(l, "forge")} m={m} o={o} tiles={tiles} />}
      {ways !== null && rectOf(l, "skip") !== null && (
        <ActionButton actionKey={ways} moveOn="skip" tip={skip !== null ? skipTip : leaveTip} style={{ ...at(rectOf(l, "skip")!), minHeight: TAP }}>
          Skip
        </ActionButton>
      )}
      <Ways l={l} keys={rest.map((x, i) => [`leftover ${i + 1}`, x.key] as const)} />
    </PhonePage>
  );
}

/** The trader's removal list on a phone: the deck's cards each a tab; a tap takes the card out, a hold reads it. */
function RemovalList(props: { readonly o: DelveObs; readonly cards: readonly { readonly card: DelveObs["inner"]["run"]["deck"][number]; readonly key: ActionKey }[]; readonly price: number; readonly size: { readonly w: number; readonly h: number }; readonly close: () => void }) {
  const closeTip = useTip(SHEET_CLOSE);
  const cols = Math.max(1, Math.floor((props.size.w - 24 + 6) / (150 + 6)));
  return (
    <div data-region="removal" role="dialog" aria-label="Take a card out" style={{ position: "absolute", inset: 0, zIndex: "var(--z-dialog)", background: "color-mix(in srgb, var(--ground) 94%, transparent)", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, height: TAP + 4, padding: "0 12px", flex: "none" }}>
        <Glyph name="out" size={20} />
        <span className="display" style={{ fontSize: 16, flex: 1 }}>{`Take a card out for ${props.price} gold.`}</span>
        <button type="button" {...closeTip} data-control="removal-close" aria-label={SHEET_CLOSE.title} onClick={props.close} style={{ width: TAP, height: TAP, minWidth: TAP, padding: 0, fontSize: 22 }}>
          ×
        </button>
      </div>
      <div data-zone="remove" style={{ flex: 1, overflowY: "auto", padding: "4px 12px 12px", display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 6, alignContent: "start" }}>
        {props.cards.map(({ card: c, key }) => (
          <RemovalTab key={c.uid} card={c} k={key} o={props.o} price={props.price} />
        ))}
      </div>
    </div>
  );
}

function RemovalTab(props: { readonly card: DelveObs["inner"]["run"]["deck"][number]; readonly k: ActionKey; readonly o: DelveObs; readonly price: number }) {
  const uid = props.card.uid as unknown as number;
  const tip = useTip({ title: props.card.name, line: `Take it out of your deck for ${props.price} gold.` });
  return (
    <Peekable card={props.card} uid={uid} o={props.o.inner} w={150} h={TAP + 8} frame={false}>
      <ActionButton actionKey={props.k} tip={tip} attrs={{ "data-remove-tab": String(uid) }} style={{ width: 150, height: TAP + 8, minHeight: TAP, padding: "0 8px", textTransform: "none", justifyContent: "flex-start", textAlign: "left", fontSize: 13, border: "2px solid var(--card-frame)" }}>
        {props.card.name}
      </ActionButton>
    </Peekable>
  );
}

/** The trader on a phone: her cards with their prices, and in the column her line, the removal and Leave. */
export function PhoneTrader(props: Props) {
  const o = pageObs(props.model);
  const legal = props.model.legal;
  const leaveTip = useTip({ title: "Leave", line: "Go back to the map." });
  const outTip = useTip({ title: "Take a card out", line: "Tansy takes a card of yours out of your deck, for gold. Once a visit." });
  const [listing, setListing] = useState(false);
  if (o === null || o.inner.screen.view !== "fence") return <PhonePage {...props} region="fence">{null}</PhonePage>;
  const fence = o.inner.screen;
  const inner = legal.flatMap((x) => (x.action.t === "inner" ? [{ key: x.key, a: x.action.action }] : []));
  const buy = (card: string) => inner.find((x) => x.a.t === "buyCard" && x.a.card === card)?.key ?? null;
  const removals = inner.flatMap((x) => (x.a.t === "removeCard" ? [{ key: x.key, uid: x.a.card as unknown as number }] : []));
  const removable = o.inner.run.deck.flatMap((c) => {
    const r = removals.find((x) => x.uid === (c.uid as unknown as number));
    return r === undefined ? [] : [{ card: c, key: r.key }];
  });
  const leave = inner.find((x) => x.a.t === "leaveFence")?.key ?? null;
  const drawn = [...fence.cards.map((c) => buy(c.card.card)), ...removable.map((r) => r.key), leave];
  const line = traderLine(fence, removable.length, fence.cards.filter((c) => !c.sold && buy(c.card.card) !== null).length);
  const gone = removable.length === 0 ? (props.model.removed ?? null) : null;
  const rest = leftOver(legal, drawn);
  const l = phoneTraderLayout(props.box.size, { cards: fence.cards.length, removal: removable.length > 0, gone: gone !== null, leftover: rest.length });
  const out = rectOf(l, "take out");
  const goneAt = rectOf(l, "gone");
  return (
    <PhonePage {...props} region="fence">
      <h2 className="display" style={{ ...at(rectOf(l, "line")!), margin: 0, fontSize: 12, lineHeight: 1.32, fontWeight: 400, overflow: "hidden" }}>
        {line}
      </h2>
      {fence.cards.map((c, i) => {
        const r = rectOf(l, `card ${i + 1}`)!;
        const k = c.sold ? null : buy(c.card.card);
        const stock: Stock = c.sold ? "sold" : k === null ? "short" : "open";
        return (
          <div key={c.card.card} data-zone="shop" style={{ position: "absolute", left: r.x, top: r.y }}>
            <TradeCard face={c.card} uid={3000 + i} k={k} o={o.inner} price={c.price} zone="shop" line={stockLine(stock, c.price, o.inner.run.gold)} stock={stock} size={l.face} />
          </div>
        );
      })}
      {out !== null && (
        <button type="button" {...outTip} data-control="take-out" onClick={() => setListing(true)} style={{ ...at(out), minHeight: TAP, fontSize: 13, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
          <Glyph name="out" size={18} />
          {`Take one out · ${fence.removalPrice}`}
          <Glyph name="gold" size={16} />
        </button>
      )}
      {gone !== null && goneAt !== null && <PhoneGone r={goneAt} uid={gone.uid as unknown as number} name={gone.name} />}
      {leave !== null && (
        <ActionButton actionKey={leave} moveOn="leave" tip={leaveTip} style={{ ...at(rectOf(l, "leave")!), minHeight: TAP }}>
          Leave
        </ActionButton>
      )}
      <Ways l={l} keys={rest.map((x, i) => [`leftover ${i + 1}`, x.key] as const)} />
      {listing && removable.length > 0 && <RemovalList o={o} cards={removable} price={fence.removalPrice} size={props.box.size} close={() => setListing(false)} />}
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
            {line}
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
