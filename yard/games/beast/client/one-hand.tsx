// A room one hand long on the page (2026-12-22; mechanics/cage/one-hand.ts). What it pays hangs where it is won: how many
// he dares, on the open cage's tag, one sign for each head; which he dares, under the thing asleep on it. A sign is lit
// once it is his as the cage stands, and ringed while the card he holds would make it so. No line of text: each sign's
// words are its hover's.
//
// One more is always on offer (the coordinator, 2026-12-22, from the players' count: 7 of 19 ended the turn at once, and
// nobody got to three). At the feet of each thing left out stands what it would add and what its door would then cost
// him (`Mores`), and over END TURN what he leaves behind by ending now (`Leaving`), shorter with each one he shuts in.

import { Fragment, useLayoutEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { Intent, Rect } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { arrivedStyle, useAlong } from "../../../packages/shell/src/ui/presence.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { numberWord, oneMoreCosts, rungPays } from "../mechanics/cage/words.ts";
import { SPARE, widthOf } from "./letters.ts";
import { RowName } from "./plus.tsx";
import { nameIn } from "./reads.ts";
import type { CageTurn, CageView, PlayPreview, ThingAfter } from "./shape.tsx";
import { VALUE, thingFigure } from "./shape.tsx";
import { PALETTE } from "./skin.tsx";

type Room = NonNullable<CageView["oneHand"]>;
type Rung = Room["rungs"][number];

const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
const ASLEEP_LINE = "It hits nobody unless a card of yours frightens it. Noise doesn't wake it.";
const BEHIND_LINE = "It's awake, but of those left outside only the one that hits hardest gets to you.";
const ASLEEP: Intent = { chips: [{ glyph: "asleep", n: null, times: 1, tip: ASLEEP_LINE }], unread: false };
const BEHIND: Intent = { chips: [{ glyph: "lost", n: null, times: 1, tip: BEHIND_LINE }], unread: false };
const NOTHING: Intent = { chips: [], unread: false };
/** The room as the page draws it now; `going`: who has woken this moment and is on the way into the cage (table.tsx `roomNow`). */
export type RoomNow = Room & { readonly going?: readonly number[] };
export const sleeps = (room: RoomNow | undefined, uid: number): boolean => room?.asleep.includes(uid) === true;
/**
 * Over a thing here in place of its next move, for as long as it will not make it; null for one whose own sign says it, as
 * in any fight. With a card held, `then` is the room once it is played and `move` its move then, where that changes it: so
 * a card says whom it wakes before he lets it go.
 */
export function idleSign(room: RoomNow | undefined, uid: number, then: Room | undefined, move: ThingAfter["move"]): Intent | null {
  if (move?.intent?.parts.some((p) => p.part === "hit" && p.perHit * p.hits > 0) === true) return null;
  const signIn = (r: Room | undefined): Intent | null => (r?.asleep.includes(uid) === true ? ASLEEP : r?.behind.includes(uid) === true ? BEHIND : null);
  return signIn(then) ?? signIn(room) ?? (room?.going?.includes(uid) === true ? NOTHING : null);
}

/** A sign's words: what to do for it and what it pays, and each trophy's own. */
export function rungTip(r: Rung, name: string | null): TipWords {
  const pays = rungPays(r);
  const of = r.trophies ?? [];
  // Regression (a player, 2026-12-22): two trophies stood one after the other, and nothing said he gets one of them.
  const told = `${of.length === 2 ? "One of these two: " : of.length > 2 ? `One of these ${numberWord(of.length)}: ` : ""}${of.map((t) => `${t.name}: ${t.text}`).join(" ")}`;
  const line = r.pays === "trophy" ? told : r.pays === "copy" && r.card != null ? `A second ${r.card.name}: ${r.card.text}` : `${pays.charAt(0).toUpperCase()}${pays.slice(1)}.`;
  return { title: r.push !== undefined ? `Shut the door on a push of ${r.push}` : `Shut in ${r.heads !== undefined ? (r.heads === 1 ? "one" : numberWord(r.heads)) : (name ?? "it")}`, line };
}

type More = Room["more"][number];
/** One more thing's door as it would shut: after the cards it takes to get it in, `cards`, where each one makes it cost more. Null: his whole hand does not. */
type Then = More["doors"][number] & { readonly cards?: number | null };

/** The card a play's key plays: the key is `play:<card>` and then what it is aimed at (core's actions.ts). */
const cardOf = (key: string): number => Number(/^play:(\d+)/.exec(key)?.[1]);

/** What each card of his hand puts on each thing by itself: of its plays, the one that puts the most on it. */
type Gives = ReadonlyMap<number, ReadonlyMap<number, number>>;
function givesOf(turn: CageTurn | null): Gives {
  const gives = new Map<number, Map<number, number>>();
  for (const [key, { things }] of Object.entries(turn?.previews ?? {})) {
    const card = cardOf(key);
    const of = gives.get(card) ?? new Map<number, number>();
    for (const x of turn!.cage.things) of.set(x.uid, Math.max(of.get(x.uid) ?? 0, (things[String(x.uid)]?.fright ?? x.fright) - x.fright));
    gives.set(card, of);
  }
  return gives;
}

/** The fewest of these numbers that come to `need`, none where it is nothing; null where all of them do not. */
export function fewest(need: number, gives: readonly number[]): number | null {
  let left = need;
  const taken = [...gives].sort((a, b) => b - a).findIndex((n) => (left -= n) <= 0);
  return need <= 0 ? 0 : taken < 0 ? null : taken + 1;
}

/**
 * How one more thing's door would shut as his hand stands: once the fewest cards of it that can frighten the thing in are
 * played, each by what it does alone. With a card held over a thing, `held` is its play, and the fewest are of the rest.
 */
type DoorOf = (more: More, held: PlayPreview | null) => Then;
function doorsFor(turn: CageTurn | null): DoorOf {
  const gives = givesOf(turn);
  return ({ uid, doors }, held) => {
    const x = turn?.cage.things.find((t) => t.uid === uid);
    if (doors.length === 1 || x === undefined) return doors[0]!;
    const need = x.nerve - (held?.things[String(uid)]?.fright ?? x.fright);
    const up = Object.entries(turn!.previews).find(([, play]) => play === held)?.[0];
    const rest = [...gives].flatMap(([card, of]) => (up !== undefined && card === cardOf(up) ? [] : [of.get(uid) ?? 0]));
    const cards = fewest(need, rest);
    return { ...(doors[cards ?? rest.length] ?? doors.at(-1)!), cards };
  };
}

const costOf = (then: Then | null): number | null => (then === null ? 0 : then.costs);

/** What a thing's door would cost him, said: with what it pushes by then, where each card he plays makes that more. */
const doorSaid = ({ push, costs, cards }: Then): string =>
  `${cards === undefined ? "" : cards === null ? `Your whole hand can't frighten it in, and once that's played it pushes ${push}. ` : cards === 0 ? "" : `It takes at least ${numberWord(cards)} of your cards, and by then it pushes ${push}. `}${oneMoreCosts(costs)}`;

/** What shutting in one thing adds, and how its door would then shut; `then` null once it is in. */
const addsTip = (rungs: readonly Rung[], name: string, then: Then | null): TipWords => ({ title: `Shut in ${name}`, line: [...rungs.map((r) => rungTip(r, name).line), ...(then === null ? [] : [doorSaid(then)])].join(" ") });

/** The plays of the card he holds: the one it is held over, or every one it has while it is over nothing. */
type Plays = readonly (PlayPreview | null)[];
/** Whether the nth sign is his as the cage stands, or would be by the card he holds, wherever he lets it go. */
const stateOf = (r: Rung, i: number, plays: Plays): "lit" | "held" | "off" => (r.now !== undefined ? "lit" : plays.length > 0 && plays.every((p) => p?.oneHand?.rungs[i]?.now !== undefined) ? "held" : "off");

/** The card a copy would be of once the card he holds is played, wherever he lets it go: that card, but for one no deck has. */
function copiedThen(r: Rung, i: number, plays: Plays): Pick<Rung, "card"> {
  if (r.pays !== "copy") return {};
  const cards = plays.map((p) => p?.oneHand?.rungs[i]?.card);
  return cards.length > 0 && cards.every((c) => c != null && c.uid === cards[0]?.uid) ? { card: cards[0]! } : {};
}

/** The signs as rows of what a tap on a phone's cage lists, and on a thing: whether it sleeps, and on what. */
export const rungRows = (cage: CageView | null): readonly TipWords[] => (cage?.oneHand?.rungs ?? []).filter((r) => r.on === undefined).map((r) => rungTip(r, null));
export function sleepRows(room: RoomNow | undefined, turn: CageTurn | null, uid: number, name: string): readonly TipWords[] {
  const own = room?.rungs.find((x) => x.on === uid), more = room?.more.find((x) => x.uid === uid);
  const adds = own !== undefined ? [own] : (more?.wins ?? []).map((i) => room!.rungs[i]!);
  return [...(sleeps(room, uid) ? [{ title: "Asleep", line: ASLEEP_LINE }] : room?.behind.includes(uid) === true ? [{ title: "Awake", line: BEHIND_LINE }] : []), ...(adds.length === 0 ? [] : [addsTip(adds, name, own?.now !== undefined || more === undefined ? null : doorsFor(turn)(more, null))])];
}

/**
 * What a sign pays, drawn: its prize money, a card made better, a card taken out, or a trophy, under the trophy's own mark,
 * two with a stroke between them for one of the two. Regression (a player, 2026-12-22, in the Service Lift): a trophy's
 * picture stood there alone, a little figure nobody could tell for what it was.
 */
function Pays(props: { readonly r: Rung; readonly size: number; /** The number is a sign's own already, and this one repeats it. */ readonly plain?: boolean }) {
  const { r, size } = props;
  if (r.pays === "trophy")
    return (
      <>
        <Glyph name="trophy" size={Math.round(size * 0.8)} />
        {(r.trophies ?? []).map((t, i) => (
          <Fragment key={t.relic}>
            {i > 0 && <span aria-hidden="true">/</span>}
            <span style={{ display: "inline-flex", width: size, height: size, flex: "none" }}><Art artKey={`relic/${t.relic}`} w={size} h={size} fit="contain" /></span>
          </Fragment>
        ))}
      </>
    );
  if (r.pays !== "money") return <Glyph name={r.pays === "page" ? "raised" : r.pays === "copy" ? "deck" : "gone"} size={size} />;
  return (
    <>
      <Glyph name="prize" size={Math.round(size * 0.8)} />
      <span data-value-of={props.plain === true ? undefined : VALUE.rungPays}>{r.n}</span>
    </>
  );
}

const PAPER: CSSProperties = { display: "inline-flex", alignItems: "center", background: PALETTE.paper, color: PALETTE.ink, border: `2.5px solid ${PALETTE.pink}`, borderRadius: 3, whiteSpace: "nowrap", lineHeight: 1 };
/** A sign of what would be and is not yet. */
const WOULD: CSSProperties = { border: `2px dashed ${PALETTE.pink}` };
const inkOf = (now: "lit" | "held" | "off"): CSSProperties => ({ borderRadius: 4, border: now === "held" ? `1.5px dashed ${PALETTE.ink}` : "1.5px solid transparent", ...(now === "lit" ? { background: PALETTE.pink } : {}) });

/** One head as the tag counts it: a small figure. As asked, 2026-12-23: a row of dots under a prize was not read as anybody. */
const Head = (props: { readonly h: number }) => (
  <svg data-head="" aria-hidden="true" width={props.h * 0.8} height={props.h} viewBox="0 0 8 10" style={{ display: "block", flex: "none" }}>
    <circle cx="4" cy="2.4" r="2.3" fill={PALETTE.ink} />
    <path d="M0.3 10V9a3.7 3.7 0 0 1 7.4 0v1Z" fill={PALETTE.ink} />
  </svg>
);

/** One sign of the cage's tag: what it pays over a small figure for each head it asks, or over the push it asks. */
function TagRung(props: { readonly r: Rung; readonly now: "lit" | "held" | "off"; readonly phone: boolean }) {
  const { r, now, phone } = props;
  const tip = useTip(rungTip(r, null), { focusable: false });
  return (
    <span {...tip} role="img" aria-label={`${rungTip(r, null).title}: ${rungPays(r)}`} data-rung={r.push ?? r.heads} {...(now === "off" ? {} : { [now === "lit" ? "data-lit" : "data-preview"]: "" })} style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", gap: phone ? 1 : 3, padding: phone ? "1px 2px" : "3px 6px", ...inkOf(now) }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 2 }}><Pays r={r} size={phone ? 16 : 30} /></span>
      <span aria-hidden="true" style={{ display: "inline-flex", gap: phone ? 1 : 3 }}>
        {r.push !== undefined && <><Glyph name="push" size={phone ? 9 : 16} /><span style={{ fontSize: phone ? 10 : 17 }}>{r.push}</span></>}
        {Array.from({ length: r.heads ?? 0 }, (_, i) => <Head key={i} h={phone ? 7 : 12} />)}
      </span>
    </span>
  );
}

/** The open cage's tag in a room that asks how many, or how much push, in the place a fight's tag hangs (pay.tsx `CagePay`). */
export function RungTag(props: { readonly room: Room; readonly plays: Plays; readonly rect: Rect }) {
  const phone = useForm() === "phone";
  const rungs = props.room.rungs.filter((r) => r.on === undefined);
  if (rungs.length === 0) return null;
  const { rect: r } = props;
  return (
    <div data-one-hand={rungs[0]!.push === undefined ? "heads" : "push"} className="display" style={{ ...PAPER, position: "absolute", left: r.x + r.w * 0.5, top: r.y + Math.max(5, r.h * 0.07) + r.h * (phone ? 0.03 : 0.1), transform: "translateX(-50%)", padding: phone ? "1px 2px" : "3px 5px", gap: phone ? 1 : 3, fontSize: phone ? 12 : 20, zIndex: 2 }}>
      {rungs.map((x) => <TagRung key={x.push ?? x.heads} r={x} now={stateOf(x, props.room.rungs.indexOf(x), props.plays)} phone={phone} />)}
    </div>
  );
}

/** The floor before a thing's home, where its sign stands, and past the thing itself, where a whole card does (table.tsx `FightLayout.signs`). */
export interface Feet { readonly x: number; readonly y: number; readonly beside: number }

/** The card a copy would be of, drawn whole on the desk with a second one looking out from behind it (twice.tsx), in px. */
export const WHOLE = { w: 104, h: 148, out: 9 } as const;
/** What a thing's home keeps clear beside it for the card it sleeps on, in its paper: none but the Wrong Copy's. */
export const besideWide = (room: Room | undefined, uid: number): number => (room?.rungs.some((r) => r.on === uid && r.pays === "copy") === true ? WHOLE.w + WHOLE.out + 14 : 0);

/**
 * How big a thing's sign is drawn, and what it takes across with what it costs beside it, a few px over what the page
 * draws it at: its paper, each prize, and the cost at two figures.
 */
const addSize = (phone: boolean, bed: boolean): number => (phone ? 13 : bed ? 46 : 30);
const signFont = (phone: boolean, bed: boolean): number => (phone ? 11 : bed ? 24 : 20);
const signGap = (phone: boolean): number => (phone ? 2 : 3);
/** The most a copied card's name takes in its sign on a phone, where the desk has the card itself. */
const NAME_MOST = 78;
function addWide(rungs: readonly Rung[], costs: number | null, phone: boolean, bed: boolean): number {
  const size = addSize(phone, bed);
  const font = signFont(phone, bed);
  const paper = phone ? (bed ? 12 : 11) : bed ? 22 : 68;
  const pays = rungs.map((r) => signGap(phone) + (r.pays === "money" ? size + font : size * (r.trophies === undefined ? 1 : 0.8 + 1.15 * r.trophies.length)) + (r.card == null || !phone ? 0 : Math.min(NAME_MOST, widthOf(r.card.name, font, "loud") * SPARE)));
  const cost = costs === 0 ? 0 : costs === null ? (phone ? 16 : 36) : phone ? 36 : bed ? 98 : 93;
  return paper + pays.reduce((a, b) => a + b, 0) + cost;
}

/** How high a sign stands with its paper, and how much further up each row of them stands than the one before it. */
const signTall = (phone: boolean, bed: boolean): number => addSize(phone, bed) + (phone ? 10 : 16);
const rowUp = (phone: boolean, bed: boolean): number => addSize(phone, bed) * 1.6;

/**
 * Where the signs of a one-hand room stand along the floor's front (`homes`: each thing and the middle of its home; the
 * last one's no further than `right`, or what it costs went past the picture), and how far back the things stand from it (`deep`): behind every sign the room may put there, so none hides who it belongs to, however small
 * it lies. By the widest each sign gets, so the things keep their places while the hand is played. Regression (a fresh
 * player, 2026-12-23): in the Post Room the Lab Rat lay almost whole behind its own.
 */
export function signsLaid(room: Room | undefined, homes: readonly { readonly uid: number; readonly x: number }[], right: number, phone: boolean): { readonly deep: number; readonly x: ReadonlyMap<number, number> } {
  if (room === undefined) return { deep: 0, x: new Map() };
  const bed = room.rungs.some((r) => r.on !== undefined);
  const wide = (rungs: readonly Rung[]): number => Math.max(...rungs.map((r) => addWide([{ ...r, card: null }], 1, phone, bed) + (phone && r.pays === "copy" ? NAME_MOST : 0)));
  const signs = homes.flatMap(({ uid, x }) => {
    // What asks for every one of them is the last one's alone, with room on both its sides.
    const of = bed ? room.rungs.filter((r) => r.on === uid) : room.rungs.filter((r) => (r.heads ?? 0) < homes.length);
    return of.length === 0 ? [] : [{ uid, x: Math.min(x, right - wide(of) / 2) - wide(of) / 2, wide: wide(of) }];
  });
  return { deep: signs.length === 0 ? 0 : Math.max(...signRows(signs)) * rowUp(phone, bed) + signTall(phone, bed), x: new Map(signs.map((s) => [s.uid, s.x + s.wide / 2])) };
}

/**
 * The row each of these signs stands in, 0 the front one: one that would lie over the next stands a row higher,
 * and so hides neither that sign nor the thing it belongs to. Regression (2026-12-22, a phone in Room for One More): five in a row put the last two so near together that the
 * second's sign hid what the first would cost.
 */
export function signRows(signs: readonly { readonly x: number; readonly wide: number }[]): readonly number[] {
  const starts: number[] = [];
  const rows = signs.map(() => 0);
  for (const i of signs.map((_, k) => k).sort((a, b) => signs[b]!.x - signs[a]!.x)) {
    const { x, wide } = signs[i]!;
    const free = starts.findIndex((start) => x + wide <= start);
    const row = free < 0 ? starts.length : free;
    starts[row] = x;
    rows[i] = row;
  }
  return rows;
}

/** Draws the card a copy would be of, by its uid in his deck (twice.tsx). */
type DrawCopy = (uid: number) => ReactNode;
/** The sign a copy sleeps on: once he has played a card, on the desk that card itself, and on a phone its name beside the picture word. */
function CopySign(props: { readonly r: Rung; readonly size: number; readonly drawn: DrawCopy | undefined }) {
  const card = props.r.card ?? null;
  if (card !== null && props.drawn !== undefined) return <>{props.drawn(card.uid)}</>;
  return <><Pays r={props.r} size={props.size} />{card !== null && <span><RowName set={nameIn(card.name, NAME_MOST, signFont(true, true))} /></span>}</>;
}

/**
 * What one thing would add, before it: its own bed in a room that asks which, the cage's next sign in one that asks how
 * many. After it what the door would then cost him, once the bars would not hold: its health, by the hand on the door, or a
 * burst he could not hold. A bed's sign is the prize itself; the other's is only what would be, so it is dashed as a card's
 * foretold numbers are, and says it from the cage on. Regression (a player, 2026-12-22): "a card out, 6 health", solid
 * under the Night Guard, looked like a price on a button. On a phone it is dashed and no more, so that a row of four fits
 * side by side before things who are hardly taller than it.
 *
 * It comes in with its thing, as the thing's line does, and from then on stays: one that is his stands there after its
 * thing went into the cage. Regression (filmed, 2026-12-23): the prices stood on an empty floor for a second before anybody came.
 */
function Adds(props: { readonly uid: number; readonly rungs: readonly Rung[]; readonly bed: boolean; readonly now: "lit" | "held" | "off"; /** Null once it is in. */ readonly then: Then | null; readonly name: string; readonly at: Feet; readonly phone: boolean; readonly drawn?: DrawCopy | undefined }) {
  const { rungs, now, phone, then, name } = props;
  const costs = costOf(then);
  const words = addsTip(rungs, name, now === "lit" ? null : then);
  const tip = useTip(words, { focusable: false });
  const size = addSize(phone, props.bed);
  const arrived = useAlong(thingFigure(props.uid)), stood = useRef(false);
  useLayoutEffect(() => { if (arrived) stood.current = true; }, [arrived]);
  // A whole card stands past its thing, in the room its home keeps for it, for it is as tall as the thing; what it costs
  // stands under it: beside it the last thing's went past the edge of the picture.
  const whole = props.drawn !== undefined && rungs.some((r) => r.card != null);
  const stands: CSSProperties = { position: "absolute", left: whole ? props.at.beside : props.at.x, top: props.at.y, transform: whole ? "translateY(-100%)" : "translate(-50%, -100%)", zIndex: 2 };
  return (
    <div {...tip} role="img" aria-label={`${words.title}: ${words.line}`} {...(props.bed ? { "data-sleeps-on": props.uid } : { "data-one-more": props.uid })} {...(now === "off" ? {} : { [now === "lit" ? "data-lit" : "data-preview"]: "" })} className="display" style={{ ...PAPER, ...(props.bed ? {} : WOULD), ...stands, ...arrivedStyle(arrived || stood.current), padding: phone ? 1 : 2, fontSize: signFont(phone, props.bed) }}>
      <span style={{ display: "inline-flex", ...(whole ? { flexDirection: "column" } : {}), alignItems: "center", gap: signGap(phone), padding: whole ? 0 : phone ? 1 : "2px 6px", ...inkOf(now) }}>
        {!props.bed && !phone && <span aria-hidden="true" style={{ display: "inline-flex", alignItems: "center", gap: 1 }}><Glyph name="cage" size={20} />→</span>}
        {rungs.map((r, i) => (r.pays === "copy" ? <CopySign key={i} r={r} size={size} drawn={props.drawn} /> : <Pays key={i} r={r} size={size} />))}
        {now !== "lit" && costs !== 0 && (
          <span data-one-more-costs={costs ?? "burst"} style={{ display: "inline-flex", alignItems: "center", gap: 1, marginLeft: whole ? 0 : phone ? 1 : 4, padding: phone ? "0 1px" : "1px 4px", borderRadius: 4, background: "var(--hot)", color: "var(--on-hot)" }}>
            {/* No cross by the minus, as under END TURN (as asked, 2026-12-23: it read as a plus): the held door says whose price it is. */}
            <Glyph name={costs === null ? "burst" : "hold"} size={phone ? 11 : 20} />
            {costs !== null && `−${costs}`}
          </span>
        )}
      </span>
    </div>
  );
}

/**
 * What each thing left out would add, and what the ones in a room that asks which sleep on. With one card held over one
 * thing, as they stand once it is played. A sign that is his already stays before its thing's home, as its nerve's line
 * does: in the cage it would cover it. `feetOf`: the floor before a thing's home, null where it has none.
 */
export function Mores(props: { readonly cage: CageView; readonly turn: CageTurn | null; readonly plays: Plays; readonly feetOf: (uid: number) => Feet | null; readonly drawn?: DrawCopy }) {
  const phone = useForm() === "phone";
  const room = props.cage.oneHand;
  if (room === undefined) return null;
  const play = props.plays.length === 1 ? (props.plays[0] ?? null) : null;
  const after = play?.oneHand;
  const doorOf = doorsFor(props.turn);
  const signs = props.cage.things.flatMap(({ uid, name }) => {
    const at = props.feetOf(uid);
    const own = room.rungs.findIndex((r) => r.on === uid);
    const more = after?.more.find((x) => x.uid === uid) ?? room.more.find((x) => x.uid === uid);
    const rungs = own >= 0 ? [own] : (more?.wins ?? []);
    if (at === null || rungs.length === 0) return [];
    const goesIn = after !== undefined && !after.more.some((x) => x.uid === uid);
    const now = own >= 0 ? stateOf(room.rungs[own]!, own, props.plays) : goesIn ? "held" : "off";
    return [{ uid, rungs: rungs.map((i) => ({ ...room.rungs[i]!, ...copiedThen(room.rungs[i]!, i, props.plays) })), bed: own >= 0, now, then: now !== "off" || more === undefined ? null : doorOf(more, play), name, at } as const];
  });
  // A whole card stands in no row.
  const inRow = signs.filter((x) => props.drawn === undefined || !x.rungs.some((r) => r.card != null));
  const rows = signRows(inRow.map((x) => { const wide = addWide(x.rungs, costOf(x.then), phone, x.bed); return { x: x.at.x - wide / 2, wide }; }));
  const up = (x: (typeof signs)[number]): number => rows[inRow.indexOf(x)] ?? 0;
  return <>{signs.map((x) => <Adds key={x.uid} {...x} at={{ ...x.at, y: x.at.y - up(x) * rowUp(phone, x.bed) }} phone={phone} drawn={props.drawn} />)}</>;
}

/**
 * What he leaves behind by ending the turn now, by END TURN: every sign that is not his as the cage stands. Nothing once
 * all are. `inControl`: small, inside a phone's END TURN, whose own hold is read there. Its words stand in two short
 * lines beside the signs. Regression (2026-12-23): in one line, over four signs, it was wider than the ends' room, and
 * the hand's last card cut it off.
 */
export function Leaving(props: { readonly room: Room | undefined; readonly inControl?: true }) {
  const left = (props.room?.rungs ?? []).filter((r) => r.now === undefined);
  const small = props.inControl === true;
  const tip = useTip({ title: "You leave behind", line: left.length === 0 ? "" : `${cap(left.map((r) => rungPays(r)).join("; "))}.` }, { focusable: false });
  if (left.length === 0) return null;
  return (
    <span {...(small ? {} : tip)} data-leaving={left.length} role="img" aria-label={`You leave behind: ${left.map((r) => rungPays(r)).join("; ")}`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: small ? 11 : 16, lineHeight: 1, whiteSpace: "nowrap", flex: "none" }}>
      {!small && <span style={{ width: "min-content", whiteSpace: "normal", textAlign: "right", fontSize: 17 }}>YOU LEAVE</span>}
      <span style={{ ...PAPER, borderWidth: 0, gap: small ? 3 : 6, padding: small ? "1px 3px" : "2px 6px" }}>
        {left.map((r, i) => <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 1 }}><Pays r={r} size={small ? 13 : 22} plain /></span>)}
      </span>
    </span>
  );
}
