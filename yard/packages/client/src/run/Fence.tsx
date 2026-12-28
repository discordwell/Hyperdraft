// The Fence (SPEC §7.4), read by eye (screen R4, 2026-12-05): Rosa and her
// line at the left with your gold and LEAVE; six cards and three relics, each
// with its price as a coin and a number on its foot; a press picks one up large
// and a second one buys it (PickedUp.tsx: a purchase cannot be taken back)
// (the list price struck beside a cut price); what you cannot afford drawn dim
// with its price in the hot red, what it needs in its tooltip; a sold slot an
// empty outline with a tick; the removal a tile of its symbol and price that
// opens a dialog of the deck, where REMOVE commits the card picked. The old
// screen said BUY, NEED 36 MORE, CARDS, RELICS and "Leave. This ends the day."
// in words: about 90 (screen look 3).
// The shop as a place (office-and-city.md §5.2): Act 1's Fence is Sorkin's front counter, Acts 2 and 3's the Gilded
// Bell's bar; the room's picture stands behind the wares, the host and the host's line at the left, and the removal is
// named in the world, PAWN IT at Sorkin's and WIPE THE SLATE at Rosa's.

import type { ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import type { ActNo, CardFaceView, CardView, FlagId, LogEntry, Observation, RelicId } from "@yard/core";
import { noirStory } from "@yard/content-noir";
import { sound } from "../audio/door.ts";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { usePace } from "../shared/app/pace.ts";
import { keyOf, legalOf } from "../shared/app/legal.ts";
import { Beside } from "../shared/ui/Beside.tsx";
import { ActionButton } from "../shared/ui/Button.tsx";
import { Art } from "../shared/ui/Art.tsx";
import { ScaledCard } from "../shared/ui/card/Card.tsx";
import { cardLine, cardName, cardWords } from "../shared/ui/card/words.ts";
import { useFrameNow } from "../shared/layout/phone.ts";
import type { Frame } from "../shared/layout/screens.ts";
import { WIDE } from "../shared/layout/screens.ts";
import { hisPlaces } from "../shared/layout/his.ts";
import { phoneFenceShelf, phoneTextFloor } from "../shared/layout/run-phone.ts";
import { skin } from "../shared/theme/skin.ts";
import type { TipWords } from "../shared/ui/Tip.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { ScrollMore } from "../shared/ui/ScrollMore.tsx";
import { undoPlace } from "../shared/ui/Undo.tsx";
import { Words } from "../shared/ui/Words.tsx";
import { Sym } from "../shared/ui/Sym.tsx";
import { CardRoom, Many, listFace, once } from "./CardRoom.tsx";
import { InHand, PickTile, PickedUp, useDayPrice } from "./PickedUp.tsx";
import type { Good } from "./goods.ts";
import { drawn, useGoods } from "./goods.ts";
import { InDeck } from "./InDeck.tsx";
import { useKeptScroll, visitOf } from "./kept-scroll.ts";
import { Fact, Price, RunScreen } from "./parts.tsx";
import { DayMark, LookBack } from "./hub/dayoff.tsx";
import { useHold } from "./hub/parts.tsx";

/** Who keeps the shop in an act, and the room it stands in (§5.2). */
function hostOf(act: number): { readonly bust: string; readonly name: string; readonly room: string; readonly remove: string } {
  const sorkin = act === 1;
  return {
    bust: sorkin ? "bust/sorkin" : "bust/rosa",
    name: sorkin ? "Abe Sorkin" : "Rosa Quill",
    room: sorkin ? "shop/pawnshop" : "shop/gilded_bell",
    remove: sorkin ? "REMOVE A CARD" : "REMOVE A CARD",
  };
}

/** The host's line (§11.5): the day off's line for the act, the first variant whose flags hold. */
function hostLine(act: ActNo, flags: readonly FlagId[]): string {
  const d = noirStory.daysOff.find((x) => x.act === act && x.kind === "fence");
  if (d === undefined) return "";
  const on = new Set(flags);
  const v = d.lineWhen?.find((w) => w.when.every((c) => on.has(c.flag) === c.set))?.then ?? d.line;
  return v.join(" ");
}

/** The host's column on a wide desk: narrow beside his leaf's, so the cards keep their size (style.ts `.fence-grid`). */
const ROSA = 176;

/**
 * The six card faces' scale: 1.15 at 1440 and the hand's size from 1279 down, but never wider than the row.
 * Regression (2026-12-03, VERIFY-client defect 5): at 1280 by 720 the 1440 rules applied (the box is 1280 wide),
 * six faces at 1.15 made the row 1389 px, and the sixth card, its price and BUY were cut off. Past 1440 the faces grow
 * with the page until the row is full.
 */
function fenceFaceScale(boxWidth: number): number {
  const wide = boxWidth >= 1280;
  const beside = hisPlaces({ w: boxWidth, h: 900 }).column;
  const room = boxWidth - beside - (wide ? 8 + 16 + ROSA + 18 + 5 * 10 : 2 * 12 + 5 * 8);
  return Math.min(wide ? 1.15 + Math.max(0, boxWidth - WIDE.w) / 600 : 1, room / (6 * skin.card.wide.w));
}

/**
 * A press on what he can't pay for is refused (ui/No.tsx), and its price says what he is short (`Price` `asked`). It opens no page, as a press
 * on a dead thing does, for he meant to buy; its page is a right click away. It is shut and not disabled, so the pointer
 * and the keys still reach its words, and the press is heard (audio/hand.ts `shut`).
 */
function TooDear(props: { readonly tip: TipWords; readonly className: string; readonly data?: Record<string, string>; readonly children: (asked: number) => ReactNode }) {
  const [asked, ask] = useState(0);
  const tip = useTip(props.tip, { acts: true });
  return (
    <button type="button" {...tip} {...props.data} className={props.className} data-cannot="true" aria-disabled="true" aria-label={`${props.tip.title}. ${props.tip.line}`} onClick={() => ask(asked + 1)}>
      {props.children(asked)}
    </button>
  );
}

/** One thing for sale: a press picks it up, its price on its foot. One you cannot have carries its words on the slot around it. */
function Ware(props: { readonly actionKey: string | null; readonly tip: TipWords; readonly price: number; readonly list?: number | null; readonly short: number; readonly kind: "card" | "relic"; readonly children: ReactNode; readonly id: string }) {
  const tip = useTip(props.tip);
  const className = `ware ware-${props.kind}`;
  const body = (asked: number) => (
    <>
      {props.children}
      <Price price={props.price} list={props.list ?? null} short={props.short} asked={asked} />
    </>
  );
  if (props.actionKey !== null)
    return (
      <PickTile actionKey={props.actionKey} className={className} tip={tip}>
        {body(0)}
      </PickTile>
    );
  if (props.short > 0)
    return (
      <TooDear tip={props.tip} className={className} data={{ "data-ware": props.id }}>
        {body}
      </TooDear>
    );
  return (
    <span {...tip} data-ware={props.id} className={className} data-cannot="true" role="img" aria-label={`${props.tip.title}. ${props.tip.line}`}>
      {body(0)}
    </span>
  );
}

/** A relic on the counter with its paper tag, not in a box over the glass (hub look, defect 12). */
function RelicWare(props: { readonly relic: { readonly relic: string; readonly name: string; readonly text: string }; readonly act: number }) {
  const { relic: r } = props;
  return (
    <span className="relic-face relic-ware" data-relic-face="true">
      <span className="emblem" data-flies={`relic:${r.relic}`}>
        <Art assetKey={`relic/${r.relic}`} act={props.act} fit="contain" />
      </span>
      <span className="relic-tag on-paper">
        <span className="nm">{r.name}</span>
        <span className="tx" data-words="rules">
          <Words text={r.text} />
        </span>
        <InDeck piece={{ relic: r.relic as RelicId }} />
      </span>
    </span>
  );
}

/** A sold slot: an empty outline with SOLD stamped across it, what it was in its tooltip; `now`, the stamp falls as he looks. */
function Sold(props: { readonly name: string; readonly kind: "card" | "relic"; readonly now: boolean }) {
  const tip = useTip({ title: `Sold: ${props.name}`, line: "", page: "t:fence" });
  const pace = usePace();
  const [falls] = useState(props.now);
  useHold(falls ? SOLD_LANDS * pace : null, () => sound("stamp"));
  return (
    <span {...tip} className={`sold sold-${props.kind}`} role="img" aria-label={`Sold: ${props.name}`}>
      <span className="stamp-big" data-falls={falls ? "true" : undefined}>
        SOLD
      </span>
    </span>
  );
}

/** How long the stamp takes down onto the slot, in ms at Normal (style.ts `.sold .stamp-big`). */
const SOLD_LANDS = 110;

/** The cards and relics that an event, or the events in a block, made his. */
const boughtIn = (x: LogEntry): readonly string[] => ("block" in x ? x.children.flatMap(boughtIn) : x.e === "cardGained" ? [x.def] : x.e === "relic" ? [x.relic] : []);

/** The host behind the counter: their picture (their name its tooltip), their line and LEAVE (BACK in a look). */
function Rosa(props: { readonly frame: Frame; readonly act: number; readonly leave: string | null; readonly line: string; readonly look: boolean }) {
  const host = hostOf(props.act);
  const bust = useTip({ title: host.name, line: "", page: "t:fence" });
  const leave = useTip({ page: "t:fence", title: "Leave", line: "This ends the day." });
  const undo = undoPlace(props.frame);
  const wayOn = props.frame.size.w - undo.x - undo.w - 8;
  return (
    <aside className="col fence-rosa" data-host={host.bust} style={{ gap: 10, ["--undo" as string]: `${undo.w + 16}px`, ["--way-on" as string]: `${wayOn}px` }}>
      <div {...bust} className="rosa-bust" role="img" aria-label={host.name} style={{ width: "100%", aspectRatio: "1", border: "var(--stroke) solid var(--paper)" }}>
        <Art assetKey={host.bust} act={props.act} />
      </div>
      {/* A day off's line can be cut (the words table: the shop's keeper says nothing in Act 1), and then the host says
          nothing: the words build's lookers (2026-12-09) found an empty pair of quote marks under Sorkin's face. */}
      {props.line !== "" && (
        <p className="host-line rosa-line" data-words="story" style={{ margin: 0, fontSize: "var(--fs-md)", lineHeight: 1.4 }}>
          “{props.line}”
        </p>
      )}
      <DayMark off="fence" taken={!props.look} />
      <span style={{ marginTop: "auto" }} />
      {props.look ? (
        <LookBack />
      ) : (
        <ActionButton actionKey={props.leave} className="btn-big btn-wide" tip={leave} moveOn="leave">
          LEAVE
        </ActionButton>
      )}
    </aside>
  );
}

/** How the wares are laid out: the cards from the right, the things and the removal up from under the counter, in ms at Normal. */
const LAYS = { cards: 120, apart: 35, things: 200, thing: 40, ms: 160 } as const;

/** The wares on their way to where they stand on `list`; a slot that is sold stands empty. */
function waresOf(list: HTMLElement): readonly Good[] {
  const page = (list.closest(".run-screen") ?? list).getBoundingClientRect();
  const k = page.width / ((list.closest<HTMLElement>(".run-screen") ?? list).offsetWidth || 1) || 1;
  const come = (all: Iterable<Element>, at: (nth: number) => number, from: (r: DOMRect) => string): Good[] =>
    [...all].flatMap((w, nth) => [...w.children].flatMap(drawn).map((el) => ({ el, from: from(w.getBoundingClientRect()), at: at(nth), ms: LAYS.ms })));
  return [
    ...come(list.querySelectorAll(".fence-cards .ware"), (nth) => LAYS.cards + LAYS.apart * Math.min(nth, 5), (r) => `translate(${(page.right - r.left) / k + 20}px, 0) rotate(4deg)`),
    ...come(list.querySelectorAll(".fence-relics .ware"), (nth) => LAYS.things + LAYS.thing * Math.min(nth, 3), (r) => `translate(0, ${(page.bottom - r.top) / k + 20}px)`),
  ];
}

/**
 * `look`: the Fence as entering would show it, the day off not yet taken (the owner, 2026-12-06): BACK for LEAVE, and
 * the first purchase or removal takes the day off and makes it (run/hub/dayoff.tsx's DayOffLook routes the press).
 */
export function Fence(props: { readonly frame: Frame; readonly look?: Observation }) {
  const store = useStore();
  const snap = useSnap();
  const obs = props.look ?? snap.shown;
  const shelves = useKeptScroll("fence", obs, props.look !== undefined);
  useGoods(shelves.ref, props.look === undefined ? null : `${snap.session}|${visitOf("fence", obs)}`, waresOf);
  if (obs === null || obs.screen.view !== "fence") return null;
  const f = obs.screen;
  const act = obs.run.act;
  const gold = obs.run.gold;
  const content = store.game.content;
  const seen = new Set<string>();
  const canRemove = legalOf(obs, "removeCard").length > 0;
  // On a phone the shelf takes as many columns as it holds at scale 1 or more and scrolls (run-phone.ts).
  const phone = props.frame.form === "phone";
  const shelf = phone ? phoneFenceShelf(props.frame.size) : { cols: 6, k: fenceFaceScale(props.frame.size.w) };
  const k = shelf.k;
  const floor = phone ? phoneTextFloor(k) : undefined;
  const removeShort = Math.max(0, f.removalPrice - gold);
  const listOf = (c: CardFaceView) => {
    const rarity = c.rarity;
    return rarity === "common" || rarity === "uncommon" || rarity === "rare" ? content.economy.cardPrice[rarity] : null;
  };
  /** What he is paying for now: it has left the shelf, and its price stands there until it is paid. */
  const bought = snap.busy ? snap.acting : null;
  const just = new Set<string>(snap.lastEvents.flatMap(boughtIn));
  const held = snap.pickedUp;
  const heldCard = held === null ? undefined : f.cards.find((c) => !c.sold && keyOf(obs, "buyCard", (a) => a.card === c.card.card) === held);
  /** The boss relic he keeps back (content `FenceDef.counter`): the one thing in the shop nobody else sells. */
  const keptBack = (relic: RelicId): boolean => store.game.content.relics[relic]?.rarity === "boss";
  const heldRelic = held === null ? undefined : f.relics.find((r) => !r.sold && keyOf(obs, "buyRelic", (a) => a.relic === r.relic) === held);
  const buy = (price: number) => (
    <>
      BUY <Price price={price} short={0} />
    </>
  );
  return (
    <RunScreen
      region="fence"
      behind={
        <div className="room-pic" data-room={hostOf(act).room}>
          <Art assetKey={hostOf(act).room} act={act} fit="cover" />
        </div>
      }
    >
      <div className="fence-grid" data-glide="">
        <Rosa frame={props.frame} act={act} leave={keyOf(obs, "leaveFence")} line={hostLine(act as ActNo, obs.run.flags)} look={props.look !== undefined} />
        <section className="col fence-shelves" style={{ minWidth: 0 }}>
          <div {...shelves} className="fence-list">
            <div data-region="fence-cards" data-card-list="" className="fence-cards" style={{ gridTemplateColumns: `repeat(${shelf.cols}, ${skin.card.wide.w * k}px)`, ["--face-k" as string]: k }}>
              {f.cards.map((c, i) => {
                const key = c.sold || seen.has(c.card.card) ? null : keyOf(obs, "buyCard", (a) => a.card === c.card.card);
                seen.add(c.card.card);
                const short = Math.max(0, c.price - gold);
                const list = listOf(c.card);
                return (
                  <div key={i} className="offer" data-offer={c.card.card} data-sold={c.sold ? "true" : undefined} data-bought={bought?.t === "buyCard" && bought.card === c.card.card ? "true" : undefined}>
                    {c.sold ? (
                      <Sold name={cardName(c.card)} kind="card" now={just.has(c.card.card)} />
                    ) : (
                      <Ware
                        actionKey={key}
                        kind="card"
                        price={c.price}
                        list={list}
                        short={short}
                        id={c.card.card}
                        tip={short > 0 ? { ...cardWords(c.card), line: `$${c.price}. You need $${short} more.` } : { ...cardWords(c.card), title: `Buy ${cardName(c.card)}`, line: `$${c.price}${list !== null && list > c.price ? `, down from $${list}` : ""}. ${cardLine(c.card)}` }}
                      >
                        <ScaledCard face={c.card} act={act} tip={false} textFloor={floor} foot={<InDeck piece={c.card} />} />
                      </Ware>
                    )}
                  </div>
                );
              })}
            </div>
            <div data-region="fence-relics" className="fence-relics">
              {f.relics.map((r) => {
                const key = r.sold ? null : keyOf(obs, "buyRelic", (a) => a.relic === r.relic);
                const short = Math.max(0, r.price - gold);
                const under = keptBack(r.relic);
                const line = `$${r.price}. ${short > 0 ? `You need $${short} more. ` : ""}${under ? "He keeps one of these under the counter. Otherwise only a boss's case pays one." : short > 0 ? "" : "A relic works for the rest of the run."}`.trim();
                return (
                  <div key={r.relic} className="relic-offer" data-relic-id={r.relic} data-sold={r.sold ? "true" : undefined} data-bought={bought?.t === "buyRelic" && bought.relic === r.relic ? "true" : undefined}>
                    {r.sold ? (
                      <Sold name={r.name} kind="relic" now={just.has(r.relic)} />
                    ) : (
                      <Ware actionKey={key} kind="relic" price={r.price} short={short} id={r.relic} tip={{ page: `r:${r.relic}`, title: short > 0 ? r.name : `Buy ${r.name}`, line }}>
                        <RelicWare relic={r} act={act} />
                      </Ware>
                    )}
                  </div>
                );
              })}
              <RemoveTile act={act} label={hostOf(act).remove} price={f.removalPrice} used={f.removalUsed} can={canRemove} short={removeShort} onOpen={() => store.setRemoval({ pick: null })} />
            </div>
          </div>
          {!phone && <ScrollMore list={shelves.ref} name="fence" />}
        </section>
      </div>
      {heldCard !== undefined && <PickedUp actionKey={held!} label={`Buy ${cardName(heldCard.card)}`} press={buy(heldCard.price)} foot={<InDeck piece={heldCard.card} />} now={heldCard.card} act={act} frame={props.frame} />}
      {heldRelic !== undefined && (
        <InHand actionKey={held!} label={`Buy ${heldRelic.name}`} press={buy(heldRelic.price)}>
          <span className="relic-in-hand">
            <RelicWare relic={heldRelic} act={act} />
          </span>
        </InHand>
      )}
      {snap.removal !== null && <RemoveDialog obs={props.look ?? snap.obs!} price={f.removalPrice} />}
    </RunScreen>
  );
}

/** REMOVE A CARD (SPEC §7.4): papers burning, as the super sells it at the door, its symbol and price; it opens the dialog of the deck. */
function RemoveTile(props: { readonly act: number; readonly label: string; readonly price: number; readonly used: boolean; readonly can: boolean; readonly short: number; readonly onOpen: () => void }) {
  const words: TipWords = props.used
    ? { page: "t:removal", title: "Removed", line: "One card a visit." }
    : props.can
      ? { page: "t:removal", title: "Remove a card", line: `Take one card out of your deck for good, for $${props.price}.` }
      : props.short > 0
        ? { page: "t:removal", title: `$${props.price}`, line: `You need $${props.short} more to remove a card.` }
        : { page: "t:removal", title: "Remove a card", line: "No card in your deck can go." };
  const tip = useTip(words);
  const body = (asked: number) => (
    <>
      <span className="remove-face">
        <span className="remove-pic">
          <Art assetKey="card/up_in_smoke" act={props.act} fit="cover" />
        </span>
        <span className="remove-said">
          <Fact sym="remove" tone="ink" size={30} focusable={false} tip={words} />
          {props.label}
        </span>
      </span>
      {props.used ? <Fact sym="tick" tone="ink" size={26} focusable={false} tip={words} /> : <Price price={props.price} short={props.short} asked={asked} />}
    </>
  );
  if (props.can && !props.used)
    return (
      <button type="button" {...tip} className="ware ware-remove" data-open="remove" onClick={props.onOpen}>
        {body(0)}
      </button>
    );
  if (!props.used && props.short > 0)
    return (
      <TooDear tip={words} className="ware ware-remove">
        {body}
      </TooDear>
    );
  return (
    <span {...tip} className="ware ware-remove" data-cannot="true" role="img" aria-label={`${words.title}. ${words.line}`}>
      {body(0)}
    </span>
  );
}

/** Why the shop won't take a card, said at the dialog's foot when it is pressed. Such a card is not `aria-disabled`: a press on a dead thing holds its own words instead (shared/ui/Tip.tsx). */
const staysLine = (c: CardView): string => (c.type === "attack" ? "The shop won't take your last Attack." : `${cardName(c)} can't be taken out of your deck.`);

function RemoveDialog(props: { readonly obs: Observation; readonly price: number }) {
  const store = useStore();
  const snap = useSnap();
  const obs = props.obs;
  const deck: readonly CardView[] = obs.run.deck;
  const act = obs.run.act;
  const pick = snap.removal?.pick ?? null;
  const picked = deck.find((c) => c.uid === pick) ?? null;
  const frame = useFrameNow();
  const phone = frame?.form === "phone";
  const face = listFace(phone);
  const day = useDayPrice();
  /** What UNDO and all right of it take of the row's end on a desk. */
  const foot = useRef<HTMLDivElement>(null), [clear, setClear] = useState(0);
  useLayoutEffect(() => {
    const el = foot.current, page = el?.closest("[data-region=app]");
    if (el === null || page == null || frame === null || phone) return setClear(0);
    const r = el.getBoundingClientRect();
    const beside = ((page.getBoundingClientRect().right - r.right) * el.offsetWidth) / r.width;
    setClear(Math.max(0, frame.size.w - undoPlace(frame).x - beside + 12));
  }, [frame, phone]);
  const can = (c: CardView) => keyOf(obs, "removeCard", (a) => a.card === c.uid) !== null;
  const cards = once(deck, (c) => c, can).map((all) => ({ id: String(all[0].uid), now: all[0], n: all.length }));
  return (
    <>
      <Beside shut={() => store.setRemoval(null)} />
      <div role="dialog" aria-label="Remove a card" data-region="remove-dialog" className="dialog remove-dialog" style={{ left: "50%", top: "50%", width: phone ? 820 : 1430, maxWidth: "calc(100% - 16px)", height: phone ? 720 : 860, maxHeight: "calc(100% - 16px)", transform: "translate(-50%, -50%)" }}>
        <div className="row remove-head" style={{ justifyContent: "space-between", alignItems: "center" }}>
          <Fact sym="remove" tone="paper" size={30} tip={{ page: "t:removal", title: "Remove a card", line: "Pick a card to take out of your deck for good." }} />
          <Price price={props.price} short={0} />
        </div>
        <CardRoom cards={cards} act={act} held={picked === null ? null : cards.find((c) => c.now.uid === picked.uid)?.id}>
          <div className="remove-grid" data-glide="" style={{ ["--face-k" as string]: face.k }}>
            {cards.map(({ id, now: c, n }) => (
              <div key={id} data-listed={id} style={{ position: "relative" }}>
                <button type="button" className="pick" data-pick="" data-card-uid={c.uid} data-selected={pick === c.uid ? "true" : undefined} data-stays={can(c) ? undefined : "true"} aria-label={`${cardName(c)}${can(c) ? "" : `. ${staysLine(c)}`}`} onClick={() => store.setRemoval({ pick: c.uid })}>
                  <ScaledCard face={c} act={act} tips={false} textFloor={face.floor} />
                </button>
                <Many n={n} />
              </div>
            ))}
          </div>
        </CardRoom>
        {/* On a desk UNDO stands in this row, and the presses end before it. Regression (a new player, 2026-12-28): it lay over half of BACK. */}
        <div className="row remove-foot" ref={foot} style={{ alignItems: "center", flexWrap: "nowrap", paddingRight: clear }}>
          <span className="serif" style={{ flex: 1 }}>
            {picked === null ? "" : !can(picked) ? staysLine(picked) : `${cardName(picked)} leaves your deck.`}
          </span>
          <button type="button" onClick={() => store.setRemoval(null)}>
            BACK
          </button>
          <ActionButton actionKey={pick === null ? null : keyOf(obs, "removeCard", (a) => a.card === pick)} className="btn-big" tip={day.tip}>
            REMOVE {day.sign}
          </ActionButton>
        </div>
      </div>
    </>
  );
}
