// The game's deals on a page (engine.ts `DealTable`; 2026-12-22): those laid out for a run on Hard, a press on one
// starting the run with it; every deal of the game on a wall of marks; and the mark of the one a run plays, in the run
// bar and wherever the run is told. The game draws the things themselves (game.ts `DealDress`); what a deal is, every
// page says by the deal's own name and face.

import type { CSSProperties } from "react";
import { useRef, useState } from "react";
import { useForm } from "../app/box.ts";
import { useStore } from "../app/context.tsx";
import type { Deal, DealDress, DealMark, GameShape, Send } from "../game.ts";
import { PHONE } from "../theme/css.ts";
import type { TipWords } from "./Tip.tsx";
import { useTip } from "./Tip.tsx";

/** A deal's letters, for a mark a few px wide: the first of its first two words that start with one. */
export const dealLetters = (name: string): string =>
  name
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w !== "" && !/^(the|a|an|of|and)$/iu.test(w))
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

/** The shell's plain deals, for a game that gives no dress of its own. */
export const PLAIN_DEALS: DealDress = {
  Card: ({ deal, held, won }) => (
    <span className="col" style={{ gap: 8, height: "100%", boxSizing: "border-box", padding: 14, background: deal === null ? "transparent" : "var(--paper)", color: deal === null ? "inherit" : "var(--on-paper)", border: `var(--stroke) ${deal === null ? "dashed" : "solid"} ${held ? "var(--focus)" : "currentColor"}` }}>
      <span className="display" style={{ fontSize: "var(--fs-lg)" }}>
        {deal === null ? PLAIN_DEALS.words.none.title : deal.name}
        {won > 0 && ` ×${won}`}
      </span>
      <span>{deal === null ? PLAIN_DEALS.words.none.line : deal.face}</span>
    </span>
  ),
  Mark: ({ mark, size }) => (
    <span className="display" style={{ width: size, height: size, boxSizing: "border-box", display: "grid", placeItems: "center", borderRadius: "50%", fontSize: size * 0.4, border: `var(--stroke-hair) ${mark.seen ? "solid" : "dashed"} currentColor`, ...(mark.won > 0 ? { background: "var(--paper)", color: "var(--on-paper)" } : {}) }}>
      {!mark.seen ? "?" : mark.won > 1 ? mark.won : dealLetters(mark.deal.name)}
    </span>
  ),
  words: { wall: "Deals", none: { title: "No deal", line: "The run as it is." } },
};

export const useDress = (): DealDress => useStore().game.views.deals ?? PLAIN_DEALS;
/** What the game calls one of them. */
export const oneDeal = (dress: DealDress): string => dress.words.one ?? "deal";
/** A run with none of them, after "Start a new run on Hard". */
export const withNone = (dress: DealDress): string => dress.words.again?.none ?? ` with no ${oneDeal(dress)}`;

/** One way on, laid on the table: a deal, or none. A press starts the run on Hard at once. */
function Laid<G extends GameShape>(props: { readonly deal: Deal | null; readonly won: number; readonly send: Send<G>; readonly style: CSSProperties }) {
  const store = useStore();
  const dress = useDress();
  const { Card, words, rule, shows } = dress;
  const phone = useForm() === "phone";
  const [over, setOver] = useState(false);
  const [focus, setFocus] = useState(false);
  const { deal } = props;
  const name = deal?.name ?? words.none.title;
  const extra = deal === null ? undefined : shows?.(deal);
  const tip = useTip({ title: name, ...(extra === undefined ? {} : { extra }), line: (deal === null ? undefined : rule?.(deal)) ?? `Start a new run on Hard${deal === null ? withNone(dress) : ` with this ${oneDeal(dress)}`}.` });
  return (
    <button
      type="button"
      {...tip}
      // The way on with none is the page's START.
      data-control={deal === null ? "start" : `deal-${deal.id}`}
      data-deal={deal?.id ?? ""}
      data-words="rules"
      data-move-on="new-run"
      aria-label={[name, deal?.face ?? words.none.line].filter((x) => x !== "").join(": ")}
      onPointerEnter={(e) => (tip.onPointerEnter(e), e.pointerType === "mouse" && setOver(true))}
      onPointerLeave={(e) => (tip.onPointerLeave(e), setOver(false))}
      onFocus={(e) => (tip.onFocus(e), setFocus(e.currentTarget.matches(":focus-visible")))}
      onBlur={(e) => (tip.onBlur(e), setFocus(false))}
      onClick={() => props.send({ kind: "newRun", difficulty: "hard", variant: deal?.tuning ?? store.withoutDeal("hard"), again: true })}
      style={{ all: "unset", cursor: "pointer", display: "block", boxSizing: "border-box", minWidth: 0, textAlign: "left", ...props.style }}
    >
      <Card deal={deal} held={over || focus} won={props.won} phone={phone} />
    </button>
  );
}

/** Those that lie on the table: `first`, by its id, whether its turn had come or not, before the others that are offered; as many as are. None for a player who is offered none. */
export function dealsLaid(deals: { readonly offered: readonly Deal[]; readonly wall: readonly DealMark[] } | null, first: string | null = null): readonly DealMark[] {
  if (deals === null || deals.offered.length === 0) return [];
  const mark = (id: string): readonly DealMark[] => deals.wall.filter((m) => m.deal.id === id).map((m) => (m.seen ? m : { ...m, seen: true }));
  return [...(first === null ? [] : mark(first)), ...deals.offered.filter((d) => d.id !== first).flatMap((d) => mark(d.id))].slice(0, deals.offered.length);
}

/**
 * The deals laid out for a run on Hard, side by side, and the way on with none beside them; nothing for a player who is
 * offered none. `none` false where the page has its own way on with no deal (an ending's main control); `first`: the one
 * the page speaks of, by id, laid before the others, whether its turn had come or not.
 */
export function DealOffer<G extends GameShape>(props: { readonly send: Send<G>; readonly none?: boolean; readonly first?: string | null; readonly style?: CSSProperties }) {
  const deals = useStore().dealsNow();
  const { widest } = useDress();
  const phone = useForm() === "phone";
  const laid = dealsLaid(deals, props.first);
  if (laid.length === 0) return null;
  // A game that says how wide its own are draws the way on with none as one of them, in as much room.
  const each: CSSProperties = { flex: "1 1 0", maxWidth: widest ?? 300 };
  return (
    <div data-region="deals" style={{ display: "flex", alignItems: "stretch", justifyContent: "center", gap: phone ? 8 : 20, ...props.style }}>
      {laid.map(({ deal, won }) => (
        <Laid key={deal.id} deal={deal} won={won} send={props.send} style={each} />
      ))}
      {props.none !== false && <Laid deal={null} won={0} send={props.send} style={widest !== undefined ? each : { flex: phone ? "0 0 104px" : "0 1 190px" }} />}
    </div>
  );
}

/** The deal the run just lost laid out for the next one, for its ending to lay by its ways on (`OneDeal`); null for none, and where the ending lays out all of them (ui/Again.tsx `useEndingOffer`). */
export const useFreshDeal = (): Deal | null => useStore().dealsNow()?.fresh ?? null;

/** One deal laid by itself, filling the box `style` gives it: a press on it starts the next run on Hard with it. */
export function OneDeal<G extends GameShape>(props: { readonly deal: Deal; readonly send: Send<G>; readonly style: CSSProperties }) {
  const won = useStore().dealsNow()?.wall.find((m) => m.deal.id === props.deal.id)?.won ?? 0;
  return (
    <div data-region="deals" style={props.style}>
      <Laid deal={props.deal} won={won} send={props.send} style={{ width: "100%", height: "100%" }} />
    </div>
  );
}

const times = (n: number): string => (n === 1 ? "once" : n === 2 ? "twice" : `${n} times`);

/** What a mark on the wall says when pointed at: the deal by its own words and how the player has done with it. */
function wallTip(m: DealMark, open: boolean, dress: DealDress): TipWords {
  const one = oneDeal(dress);
  if (!m.seen) return { title: "Not met yet", line: open ? "It will be laid out for a later run on Hard." : `Win a run on Hard, and ${one}s are laid out for the next one.` };
  return { title: m.deal.name, line: m.deal.face, math: m.won > 0 ? (dress.told?.(m) ?? `You have won with it ${times(m.won)}.`) : m.tried ? "You have not won with it yet." : "You have not tried it yet." };
}

/**
 * One mark of the wall. Its words stand by the wall as a whole (`wall`), so they lie over no other mark of it. On a phone
 * it takes a finger on the air round it too, a tap's size in all, and looks and lies as it did (as asked, 2026-12-23).
 */
function WallMark(props: { readonly mark: DealMark; readonly open: boolean; readonly size: number; readonly wall: () => HTMLElement | null }) {
  const dress = useDress();
  const { Mark } = dress;
  const m = props.mark;
  const words = wallTip(m, props.open, dress);
  const tip = useTip(words, { anchor: props.wall });
  const air = useForm() === "phone" ? Math.max(0, (PHONE.tap - props.size) / 2) : 0;
  return (
    <span {...tip} role="img" aria-label={`${words.title}. ${words.math ?? words.line}`} data-deal-mark={m.seen ? m.deal.id : ""} data-won={m.won} style={{ display: "inline-flex", boxSizing: "content-box", width: props.size, height: props.size, ...(air === 0 ? {} : { padding: air, margin: -air }) }}>
      <Mark mark={m} size={props.size} />
    </span>
  );
}

/** The one mark in the wall's place before he has met any: what opens them stands in its tooltip, no sentence beside it (as asked, 2026-12-23). */
function ClosedMark(props: { readonly mark: DealMark; readonly line: string; readonly shown: boolean; readonly size: number }) {
  const { Mark, words } = useDress(), { size } = props;
  const tip = useTip({ title: words.wall, line: props.line });
  return (
    <span {...(props.shown ? { ...tip, role: "img", "aria-label": `${words.wall}. ${props.line}`, "data-region": "deals-closed" } : { "aria-hidden": true })} style={{ display: "inline-flex", width: size, height: size, ...(props.shown ? {} : { visibility: "hidden" }) }}>
      <Mark mark={props.mark} size={size} />
    </span>
  );
}

/**
 * Every deal of the game as a small mark: won with and how often, tried, met, or not yet met. Nothing for a game with none.
 * `shown` false keeps its room and draws nothing in it, for a page that shows it by a press (app/NewRun.tsx); `met`: one
 * the page lays out before its turn (`DealOffer` `first`), which is met by that.
 * Before he has met any, a game may have one mark there in its place, which says what opens them (`DealDress.words.closed`). Regression (a fresh
 * player, 2026-12-22): six unknown marks in a panel, the widest thing on the page, told him nothing he could use. It
 * comes once a run has ended in this browser: on the first run it named a thing told nowhere (2026-12-23).
 */
export function DealWall(props: { readonly shown?: boolean; readonly met?: string | null }) {
  const store = useStore();
  const deals = store.dealsNow();
  const { words } = useDress();
  const phone = useForm() === "phone";
  const wall = useRef<HTMLDivElement>(null);
  if (deals === null) return null;
  if (words.closed !== undefined && deals.offered.length === 0 && !deals.wall.some((m) => m.seen)) {
    if (store.past.last.length === 0) return null;
    return <ClosedMark mark={{ ...deals.wall[0]!, won: 0, tried: false, seen: false }} line={words.closed} shown={props.shown !== false} size={phone ? 34 : 44} />;
  }
  const size = phone ? 34 : 44;
  return (
    <div ref={wall} {...(props.shown === false ? { "aria-hidden": true, inert: true } : { "data-region": "deal-wall" })} className="row" style={{ ...(props.shown === false ? { visibility: "hidden" } : {}), gap: phone ? 5 : 10, alignItems: "center", justifyContent: "center", flexWrap: "wrap", padding: phone ? "2px 8px" : "6px 14px", borderRadius: "var(--radius)", background: "var(--ground)", color: "var(--paper)" }}>
      <span className="display" style={{ marginRight: phone ? 2 : 6 }}>
        {words.wall}
      </span>
      {deals.wall.map((m) => (
        <WallMark key={m.deal.id} mark={m.deal.id === props.met ? { ...m, seen: true } : m} open={deals.offered.length > 0} size={size} wall={() => wall.current} />
      ))}
    </div>
  );
}

/** A run's deal by its mark and its name, its face a hover away; a tap's size on a phone. */
export function DealTag(props: { readonly deal: Deal; readonly size: number; readonly named: boolean }) {
  const { Mark } = useDress();
  const phone = useForm() === "phone";
  const { deal } = props;
  const tip = useTip({ title: deal.name, line: deal.face });
  return (
    <span {...tip} role="img" aria-label={`${deal.name}: ${deal.face}`} data-run-deal={deal.id} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 8, flex: "none", whiteSpace: "nowrap", ...(phone ? { minHeight: PHONE.tap, minWidth: PHONE.tap } : {}), ...(props.named ? {} : { justifyContent: "center" }) }}>
      <Mark mark={{ deal, won: 0, tried: true, seen: true }} size={props.size} />
      {props.named && <span>{deal.name}</span>}
    </span>
  );
}

/** The run's deal in the run bar: its mark and its name, on a phone or in a bar with no room for it (`named` false) the mark alone. */
export function DealInBar(props: { readonly deal: Deal; readonly named?: boolean }) {
  const phone = useForm() === "phone";
  return <DealTag deal={props.deal} size={phone ? 26 : 24} named={!phone && props.named !== false} />;
}

/** How tall `RunDeal` stands, in design px. */
export const RUN_DEAL_H = 48;

/** The run's deal on a page that tells the run (its deck, its counts, its end); nothing for a run with none. */
export function RunDeal() {
  const deal = useStore().deal();
  return deal === null ? null : (
    <div data-region="run-deal" style={{ display: "flex", alignItems: "center", height: RUN_DEAL_H, flex: "none" }}>
      <DealTag deal={deal} size={36} named />
    </div>
  );
}
