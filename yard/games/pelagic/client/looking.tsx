// A look at the top of her deck (Whisk's, Feather Star's, the Fishing Float's): the cards come out of the draw pile, turn over
// as they come, and stand in the water before her as large as in her hand, under the strikes, so the fight is seen while she
// picks. A press on a card takes it: it goes into its place in the hand, and each card she leaves goes where the look sends it.
// It stands in for the shell's panel for the same question (packages/shell/src/ui/Sort.tsx), which index.tsx turns off.

import type { CSSProperties } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CardView } from "../../../packages/core/src/index.ts";
import type { ActionKey, LetGo, Rect } from "../../../packages/shell/src/game.ts";
import { inputKind } from "../../../packages/shell/src/app/input.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { designRect } from "../../../packages/shell/src/ui/drag.ts";
import { homeFocus } from "../../../packages/shell/src/ui/Sort.tsx";
import { sortKey, sortWords } from "../../../packages/shell/src/ui/sort.ts";
import { focusQuietly } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Board } from "./board/board.ts";
import type { Measure } from "./board/measure.ts";
import { faceOf } from "./cards.tsx";
import { HOVER } from "./hover.ts";
import { useCardTip } from "./meant.ts";
import { readable } from "./letters.ts";
import { Said, apartMs, comesMs, goesMs, landed, nudge, offerPlaces, saidRoom, saidTall, setAway, swim } from "./offered.tsx";
import { paceOf } from "./pace.ts";
import type { Model } from "./shape.tsx";
import { ZONE, mechOf } from "./shape.tsx";
import { HAND_WORDS, encounterOf } from "./table.tsx";

/** Where the cards she leaves go. */
const LET_GO = {
  bottom: { word: "BOTTOM", marked: "AT THE BOTTOM", place: "the bottom of your deck", said: "to the bottom" },
  spent: { word: "SPENT", marked: "IN THE SPENT PILE", place: "your spent pile", said: "to the spent pile" },
} as const satisfies Record<string, LetGo & { readonly said: string }>;

/** A look that waits on her pick. `id`: which one, for one may follow another with the same cards in it. `asks`: false for one that takes a card by itself, while END TURN plays (turned.ts). */
type Look = { readonly id: string; readonly session: number; readonly cards: readonly CardView[]; readonly letGo: keyof typeof LET_GO; readonly asks: boolean };

/** The look she is asked now, as soon as its cards have left the deck on the page: the step that asked may still play. */
function lookOf(m: Pick<Model, "obs" | "view" | "shell">): Look | null {
  const t = m.view?.turned;
  if (t?.up === true && t.took === undefined && m.obs !== null) {
    const { deck } = m.obs.run;
    return { id: `${m.shell.session}:${m.shell.revision}:${t.uids.join()}`, session: m.shell.session, cards: t.uids.flatMap((uid) => deck.filter((c) => (c.uid as number) === uid)), letGo: "bottom", asks: false };
  }
  const p = encounterOf(m.obs)?.pending;
  if (p?.choice !== "scryPlace") return null;
  const cards = [...p.window, ...p.revealed];
  const { busy, replayKind, session, revision } = m.shell;
  const v = m.view?.encounter ?? null;
  // They come out of the deck, where a shuffle may first have put them from the spent pile.
  if (busy && (replayKind === "other" || v === null || cards.some((c) => v.unseen.includes(c.uid) || v.discard.includes(c.uid)))) return null;
  return { id: `${session}:${revision}`, session, cards, letGo: mechOf(m.obs)?.fall.look?.letGo ?? "bottom", asks: true };
}

/** What she is asked, and under the pointer where the others go, in the shell's words. */
const asksOf = (look: Pick<Look, "letGo" | "cards">) => ({ title: "Take one", line: sortWords(LET_GO[look.letGo]).take(look.cards.length) });

type To = "hand" | "draw" | "spent";
/** A card on its way out of the water, from where it stood. */
type Going = { readonly look: string; readonly card: CardView; readonly at: Rect; readonly nth: number; readonly to: To };

/** Where a card of the look lies now that she has picked: her hand may have been full. */
function wentTo(m: Model, look: Look, uid: number): To {
  // The turn that plays goes on past it: what has become of the others by its end is not where they go now.
  if (!look.asks) return m.view?.turned?.took === uid ? "hand" : "draw";
  const sc = encounterOf(m.obs);
  return sc?.hand.some((c) => (c.uid as number) === uid) === true ? "hand" : sc?.discard.some((c) => (c.uid as number) === uid) === true ? "spent" : "draw";
}

const MARK: Readonly<Record<Exclude<To, "hand">, string>> = { draw: `[data-zone="${ZONE.draw}"] [data-pile-mark]`, spent: `[data-zone="${ZONE.discard}"] [data-pile-mark]` };
const inHand = (uid: number): string => `[data-hand-card="${uid}"]`;
const find = (sel: string): Element | null => (typeof document === "undefined" ? null : document.querySelector(sel));

/** How large its cards stand and where, `card` a card's size in her hand. `whole`: the words of one had no room, and they stand as wide as they can. */
export function lookPlaces(stage: Rect, b: Pick<Board, "kin" | "hunter">, u: Measure, card: { readonly w: number; readonly h: number }, n: number, whole = false): readonly Rect[] {
  const h = Math.min(u.phone ? 206 : card.h, stage.h - saidTall(u.phone) - 10);
  return offerPlaces(stage, b, u, { w: u.phone ? Math.round(h * 0.71) : card.w, h, whole }, n, u.phone ? 6 : 12);
}

export function Looking(props: { readonly m: Model; readonly stage: Rect; readonly board: Board; readonly u: Measure; readonly card: { readonly w: number; readonly h: number }; readonly phone: boolean }) {
  const { m, stage, board, u, phone } = props;
  const now = lookOf(m);
  const pace = paceOf(m.shell.settings);
  /** The look one of whose cards had no room for its words (a player on a phone, 2026-12-28: It Grows Back+ ended at "it stands, and"). */
  const [cut, setCut] = useState<string | null>(null);
  const placesFor = (look: Look): readonly Rect[] => lookPlaces(stage, board, u, props.card, look.cards.length, look.id === cut);
  const [seen, setSeen] = useState<{ readonly look: Look | null; readonly going: readonly Going[] }>({ look: now, going: [] });
  if (seen.look?.id !== now?.id) {
    const { look } = seen;
    // Of another run, or with nothing moving, they are gone.
    const went = look === null || pace === 0 || look.session !== m.shell.session || encounterOf(m.obs) === null ? [] : look.cards.map((card, nth): Going => ({ look: look.id, card, at: placesFor(look)[nth]!, nth, to: wentTo(m, look, card.uid as number) }));
    setSeen({ look: now, going: [...seen.going, ...went] });
  }
  const { look, going } = seen;
  const over = (g: Going): void => setSeen((s) => ({ ...s, going: s.going.filter((x) => x.look !== g.look || x.card.uid !== g.card.uid) }));
  useLayoutEffect(() => setAway(going.filter((g) => g.to === "draw").length, going.filter((g) => g.to === "spent").length + (look?.asks === false ? look.cards.length : 0)));
  useEffect(() => () => setAway(0, 0), []);
  // The page itself hands a keyboard the first card as they come, and the hand once she has picked.
  const root = useRef<HTMLDivElement>(null);
  const asked = useRef(false);
  const id = look?.asks === true ? look.id : null;
  useEffect(() => {
    if (id !== null) {
      asked.current = true;
      if (inputKind() === "keys") focusQuietly(root.current?.querySelector<HTMLElement>("button:not([disabled])") ?? null);
    } else if (asked.current && !m.shell.busy) {
      asked.current = false;
      const on = document.activeElement;
      if (on === null || on === document.body || root.current?.contains(on) === true) focusQuietly(homeFocus(document));
    }
  }, [id, m.shell.busy]);
  if (look === null && going.length === 0) return null;
  const places = look === null ? [] : placesFor(look);
  const asks = look?.asks === true ? asksOf(look) : null;
  return (
    <div ref={root} data-region="look" style={{ display: "contents" }}>
      <style>{`${CSS}${going.filter((g) => g.to === "hand").map((g) => `${inHand(g.card.uid as number)}{opacity:0}`).join("")}`}</style>
      {look !== null && asks !== null && (
        <Said key={look.id} x={(places[0]!.x + places.at(-1)!.x + places.at(-1)!.w) / 2} y={places[0]!.y - saidTall(phone)} room={saidRoom(stage, board, u, places[0]!.y - saidTall(phone))} phone={phone} pace={pace} tip={asks}>
          {asks.title}
          {look.cards.length > 1 && <small>{look.cards.length === 2 ? "the other goes" : "the others go"} {LET_GO[look.letGo].said}</small>}
        </Said>
      )}
      {[...going, ...(look === null ? [] : look.cards.map((card, nth) => ({ look: look.id, card, at: places[nth]!, nth, to: null })))].map((x) => (
        <Shown key={`${x.look}:${x.card.uid}:${x.look === cut}`} onCut={phone && x.to === null && x.look !== cut ? () => setCut(x.look) : undefined} asks={look?.asks === true} card={x.card} at={x.at} nth={x.nth} to={x.to} pace={pace} phone={phone} onOver={() => x.to !== null && over(x)} />
      ))}
    </div>
  );
}

const CSS = `
[data-words="prompt"] small{margin-left:.7em;font-family:var(--font-body);font-size:.8em;letter-spacing:0;text-transform:none}
[data-form="phone"]:has([data-region="look"] [data-words="prompt"]) [data-region="own-rule"][data-words] > .display{opacity:0!important}
@keyframes pg-look-stands{50%{translate:0 -3px}}
[data-looked]{transition:translate .12s ease-out,scale .12s ease-out;transform-origin:50% 100%}
[data-looked]:is(${HOVER},:focus-visible):not(:disabled){translate:0 -3px;scale:var(--read)}
[data-looked]{outline:none!important}
[data-looked]:focus-visible [data-side="face"]{outline:4px solid var(--focus);outline-offset:3px;border-radius:var(--radius-card)}
[data-looked] [data-side]{position:absolute;inset:0;display:block;backface-visibility:hidden;-webkit-backface-visibility:hidden}
`;
/** A card is at least this wide under the pointer, however narrow a full water has it stand. */
const READ_W = 150;
/** How long a card taken waits for the hand to show its place. */
const LOST_MS = 400;
const LAID: CSSProperties = { position: "absolute", inset: 0, display: "block" };

/** One card of the look: its place takes the press from the first moment, and what is drawn in it comes, stands and goes. `to`: where it goes now, or null while she has not picked. */
function Shown(props: { readonly card: CardView; readonly at: Rect; readonly nth: number; readonly to: To | null; readonly asks: boolean; readonly pace: number; readonly phone: boolean; /** Its words have no room; absent, nobody asks. */ readonly onCut: (() => void) | undefined; readonly onOver: () => void }) {
  const { card, at, nth, to, asks, pace, phone } = props;
  const uid = card.uid as number;
  const face = faceOf(card, uid);
  const key = sortKey([uid], new Set()) as ActionKey;
  const tip = useCardTip(card, { focusOpens: false });
  const mover = useRef<HTMLSpanElement>(null);
  const sides = useRef<HTMLSpanElement>(null);
  const moves = useRef<readonly Animation[]>([]);
  const [turned, setTurned] = useState(pace === 0);
  const set = useRef(false);
  /** Where it stood as it was pressed: a little out of its place, under the pointer. */
  const stood = useRef<Rect | null>(null);

  // Out of the deck, turning over as it comes.
  useLayoutEffect(() => {
    const pile = find(MARK.draw);
    if (pace === 0 || to !== null || pile === null || mover.current === null || sides.current === null) return setTurned(true);
    const [ms, after] = [comesMs(pace), nth * apartMs(pace)];
    const comes = swim(mover.current, at, designRect(pile), at, { ms, after, ease: "out", tilt: -14 });
    const turns = sides.current.animate([{ transform: "perspective(900px) rotateY(180deg)" }, { transform: "perspective(900px) rotateY(180deg)", offset: 0.12 }, { transform: "perspective(900px) rotateY(0deg)", offset: 0.82 }, { transform: "none" }], { duration: ms, delay: after, fill: "both" });
    moves.current = [comes, turns];
    if (nth === 0) nudge(pile, pace);
    comes.onfinish = () => {
      landed("shows", nth);
      for (const a of moves.current) a.cancel();
      moves.current = [];
      setTurned(true);
    };
    return () => moves.current.forEach((a) => a.cancel());
  }, []);

  // To its place in the hand once the hand shows it there, or to its pile, face down where nobody is to see it again.
  useLayoutEffect(() => {
    if (to === null || set.current || mover.current === null || sides.current === null) return;
    const goal = find(to === "hand" ? inHand(uid) : MARK[to]);
    if (goal === null) return;
    set.current = true;
    const ms = goesMs(pace);
    const goes = swim(mover.current, at, stood.current ?? designRect(mover.current), designRect(goal), { ms, after: to === "hand" ? 0 : apartMs(pace) * 0.6, ease: "in", ...(to === "hand" ? {} : { tilt: to === "spent" ? 12 : -10, under: true }) });
    const turns = to === "draw" ? [sides.current.animate([{ transform: "none" }, { transform: "perspective(900px) rotateY(180deg)", offset: 0.6 }, { transform: "perspective(900px) rotateY(180deg)" }], { duration: ms, fill: "both" })] : [];
    for (const a of moves.current) a.cancel();
    moves.current = [goes, ...turns];
    goes.onfinish = () => {
      landed(to);
      if (to !== "hand") nudge(goal, pace);
      props.onOver();
    };
  });
  // One whose place the page does not show, or shows no more (she played it at once), is gone.
  useEffect(() => {
    if (to === null) return;
    const t = setTimeout(() => !set.current && props.onOver(), LOST_MS);
    return () => clearTimeout(t);
  }, [to]);

  return (
    <ActionButton
      actionKey={to === null && asks ? key : null}
      tip={tip}
      control="look-take"
      onPressed={() => (stood.current = mover.current === null ? null : designRect(mover.current))}
      attrs={{ "data-looked": String(uid), ...(to === null && asks ? saysAttrs({ what: "leaves", of: `card:${uid}`, n: null, on: [key] }) : { "aria-hidden": "true" }) }}
      style={{ ["--read" as string]: Math.max(1.05, READ_W / at.w), position: "absolute", left: at.x, top: at.y, width: at.w, height: at.h, padding: 0, minWidth: 0, minHeight: 0, border: "none", background: "transparent", color: "inherit", opacity: 1, borderRadius: "var(--radius-card)", zIndex: to === null ? "calc(var(--z-live) + 1)" : "var(--z-flight)", cursor: to === null ? "pointer" : "default", ...(to === null ? {} : { pointerEvents: "none" }) }}
    >
      <span ref={mover} style={LAID}>
        <span style={{ ...LAID, ...(pace > 0 && turned && to === null ? { animation: `pg-look-stands ${3.4 + nth * 0.5}s ease-in-out infinite` } : {}) }}>
          <span ref={sides} style={{ ...LAID, transformStyle: "preserve-3d" }}>
            {/* A finger's hold reads the card; its words open on their own only for a mouse. */}
            <span data-side="face"><Card face={face} w={at.w} h={at.h} zone="look" onCut={props.onCut} tips={!phone && to === null} kindWord={false} {...readable(phone, at.w)} textLeast={HAND_WORDS} wordsFirst /></span>
            {(!turned || to === "draw") && <span data-side="back" style={{ transform: "rotateY(180deg)" }}><Card face={face} w={at.w} h={at.h} faceDown tips={false} /></span>}
          </span>
        </span>
      </span>
    </ActionButton>
  );
}
