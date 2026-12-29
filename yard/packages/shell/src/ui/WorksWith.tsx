// On a card or a thing on offer a small number: how many of the player's cards it works with; and which they are, once it is
// pointed at or held. The owner, 2026-12-28 (BRIEF 5.237), of the first game that had it: "It shows you at a glance how many
// cards in your deck interact with it. [...] keep building the feature, but make sure that you're not relying on the feature."
// So it goes by what stands on the two and by no list of ours, and a piece that speaks of nothing he has shows nothing.
//
// The shell draws it on every card in a zone of offers (ui/card/Card.tsx) and on its own things on offer (ui/Offer.tsx); a page
// that draws a thing itself puts `WorksWith` in it, inside what the thing is pressed by. The explanation of whatever holds
// one says the rest (ui/Tip.tsx). A game whose words are read wrong gives an answer of its own, and one that says it in a way of
// its own turns it off (`GameClient.worksWith`).

import type { CSSProperties } from "react";
import { useLayoutEffect, useRef } from "react";
import { useSnap, useStore } from "../app/context.tsx";
import type { CardFace, GameShape, ObsOf } from "../game.ts";
import type { Beside, CardLook, RunLook } from "../kept/look.ts";
import { cardsIn, lookOf, tierOf } from "../kept/run-look.ts";
import { useTerms } from "../wiki/terms.ts";
import { Art } from "./Art.tsx";
import { OFFER_ZONES } from "./asked.ts";
import { wordsOf } from "./card/faces.ts";
import { titleOf } from "./card/name.ts";
import { lookFace } from "./sort.ts";
import type { Offered, Works } from "./works-with.ts";
import { worksLine, worksWith } from "./works-with.ts";

/** What is read of a state once, for everything it offers. */
type Read = { readonly run: (Omit<RunLook, "relics"> & { readonly relics: readonly Beside[] }) | null; readonly seen: ReadonlyMap<string, CardLook>; readonly found: Map<string, Works | null> };
const reads = new WeakMap<object, Read>();

function useWorks(of: ((seen: ReadonlyMap<string, CardLook>) => Offered) | null): Works | null {
  const { game } = useStore(), { obs } = useSnap(), terms = useTerms(), own = game.worksWith;
  if (of === null || terms === null || own === "own" || typeof obs !== "object" || obs === null) return null;
  let read = reads.get(obs);
  if (read === undefined) {
    const has = lookOf<GameShape>(game, obs as ObsOf<GameShape>), run = has === null || own?.beside === undefined ? has : { ...has, relics: own.beside(obs as ObsOf<GameShape>) };
    read = { run, seen: run === null ? new Map() : cardsIn(obs), found: new Map() };
    reads.set(obs, read);
  }
  const { run, seen, found } = read;
  if (run === null || run.deck.length === 0) return null;
  const piece = of(seen), key = `${piece.card ?? ""}|${piece.name}|${piece.text}`;
  if (!found.has(key)) found.set(key, worksWith(terms, piece, run, (c) => titleOf(lookFace(game, { uid: 0, tierMark: { word: null, plus: tierOf(c) }, ...c }, obs)), own));
  return found.get(key)!;
}

/** What each number on the page stands for, for the explanation of what it is on. */
const said = new WeakMap<Element, Works>();

/** What the piece an explanation is of works with: its anchor's, where that holds one number. */
export function worksOn(anchor: Element): Works | null {
  const on = [...anchor.querySelectorAll("[data-works-with]")];
  return on.length === 1 ? (said.get(on[0]!) ?? null) : null;
}

/**
 * Two links of a chain: these belong together. Regression (cold readers of two games, 2026-12-29): the deck's own sign stood there, a card behind a card, and with
 * a number beside it was read as so many copies. Of three signs drawn for it at this size, each put before a reader who knew nothing, two pieces
 * that fit were taken for a move and two cards with a line between them for a dumbbell; this one for "how many cards in my deck work with this one".
 */
const Links = () => (
  <svg width={17} height={14} viewBox="0 0 17 14" aria-hidden="true" style={{ flex: "none" }}>
    {/* On whole pixels, the ends of the two one pixel apart in the middle, and longer than round: rounder, and closer to the number, it was two noughts.
        Hardly wider than the deck was, so that it lies on no card's name. */}
    <path d="M4 4h3a3 3 0 0 1 0 6H4a3 3 0 0 1 0-6zM10 4h3a3 3 0 0 1 0 6h-3a3 3 0 0 1 0-6z" style={{ fill: "none", stroke: "currentColor", strokeWidth: 2 }} />
  </svg>
);

const OfHis = ({ of, side }: { readonly of: Beside; readonly side: number }) => (
  <span aria-hidden="true" style={{ display: "inline-block", width: side, height: side, flex: "none" }}>
    <Art artKey={of.art ?? `relic/${of.relic}`} w={side} h={side} fit="contain" />
  </span>
);

/** So many of his things are drawn beside the number; the explanation names them all. */
const THINGS = 3;

const LOOK: CSSProperties = { position: "absolute", top: -9, right: -9, zIndex: 1, display: "inline-flex", alignItems: "center", gap: 4, height: 22, padding: "0 5px 0 4px", borderRadius: 11, background: "var(--paper)", color: "var(--on-paper)", border: "var(--stroke-hair) solid var(--on-paper)", fontSize: 14, fontWeight: 700, lineHeight: "20px", letterSpacing: 0, textTransform: "none", whiteSpace: "nowrap" };

function Sign({ works, style }: { readonly works: Works; readonly style?: CSSProperties | undefined }) {
  const ref = useRef<HTMLSpanElement>(null), called = useStore().game.words.cards, { n, things } = works, none = n === 0 && things.length === 0;
  useLayoutEffect(() => {
    if (ref.current !== null) said.set(ref.current, works);
  }, [works]);
  return (
    <span ref={ref} role="img" aria-label={worksLine(works, called)} data-works-with={n} style={{ ...LOOK, ...(none ? { opacity: 0.65 } : {}), ...style }}>
      {(n > 0 || none) && (
        <>
          <Links />
          {n}
        </>
      )}
      {things.slice(0, THINGS).map((t) => <OfHis key={t.relic} of={t} side={18} />)}
    </span>
  );
}

/** What a card is to the words: as it was seen in this state, or as its face has it. */
const cardPiece = (face: CardFace) => (seen: ReadonlyMap<string, CardLook>): Offered => ((tier) => seen.get(`${face.id}+${tier}`) ?? { name: face.title, text: wordsOf(face), card: face.id ?? face.title, tier, type: face.kind.toLowerCase(), cost: face.cost })(face.tier ?? (face.upgraded ? 1 : 0));

/** The number on a card that lies in `zone`: on one that is offered, and on no other. The shell's cards have it; a game that draws an offered card without them puts it in there, `style` for where. */
export function CardWorksWith({ face, zone, style }: { readonly face: CardFace; readonly zone: string | undefined; readonly style?: CSSProperties }) {
  const works = useWorks(zone !== undefined && OFFER_ZONES.includes(zone) && face.uid >= 0 ? cardPiece(face) : null), at = useStore().skin.card?.works;
  return works === null ? null : <Sign works={works} style={{ ...at, ...style }} />;
}

/** A thing that lies there. `picture`: the key of its picture, `relic/<id>`, by which a game's own answer knows it. */
type Lies = { readonly name: string; readonly text: string; readonly picture?: string };
const thingPiece = ({ name, text, picture }: Lies): Offered => ({ name, text, ...(picture?.startsWith("relic/") === true ? { thing: picture.slice("relic/".length) } : {}) });

/** The number on a thing on offer that a page draws itself: inside what it is pressed by, which has a place (`position`) for it to stand at the corner of; `style` puts it elsewhere. */
export function WorksWith({ thing, style }: { readonly thing: Lies; readonly style?: CSSProperties }) {
  const works = useWorks(() => thingPiece(thing));
  return works === null ? null : <Sign works={works} style={style} />;
}

/** The line for a page that shows a thing or a card on offer large, with its words and with no explanation of its own to point at. */
export function WorksSaid(props: { readonly thing: Lies } | { readonly face: CardFace }) {
  const works = useWorks("face" in props ? cardPiece(props.face) : () => thingPiece(props.thing));
  return works === null ? null : <WorksLine works={works} />;
}

/** The line under an explanation's words: the same sign, and what it stands for. */
export const WorksLine = ({ works }: { readonly works: Works }) => ((called) => (
  <div data-tip-works="" style={{ marginTop: 6, paddingTop: 5, borderTop: "var(--stroke-hair) dashed currentColor", fontSize: "var(--fs-sm)", lineHeight: "var(--lh-body)" }}>
    <span style={{ marginRight: 5, verticalAlign: "-2px" }}>{works.n === 0 && works.things.length > 0 ? <OfHis of={works.things[0]!} side={16} /> : <Links />}</span>
    {worksLine(works, called)}
  </div>
))(useStore().game.words.cards);
