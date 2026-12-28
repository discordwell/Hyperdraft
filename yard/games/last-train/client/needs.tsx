// The sign on a card that is offered, for what it works with that a deck can have none of (mechanics/train/needs.ts): lit
// where her deck has the other side of it, dark where it has not and the card does little without. It stands in the painting's
// lower right corner, on offers alone: after a fight, in the shop, among Buck's cards. Pointed at, or held by a finger, it
// names the cards.

import type { ReactNode } from "react";
import { createContext, useContext } from "react";
import type { CardFaceView } from "../../../packages/core/src/index.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Need, NeedSign } from "../mechanics/train/needs.ts";
import { holdsOf, signsOf } from "../mechanics/train/needs.ts";
import type { GlyphName, Model } from "./shape.tsx";
import { pageObs } from "./shape.tsx";

/** A thing a card works with: its sign, its name, and what is said of the cards that make it, use it and spend it. */
type Saying = { readonly glyph: GlyphName; readonly name: string; readonly makes: Verb; readonly uses: Verb; readonly spends: Verb };
/** "Coal Shovel generates it", "Coal Shovel and Hot Box generate it", and of nothing: "generates any". */
type Verb = readonly [one: string, more: string, it: string, any: string];
const SAYS: Readonly<Record<Need, Saying>> = {
  heat: { glyph: "heat", name: "Heat", makes: ["generates", "generate", "it", "any"], uses: ["uses", "use", "it", "any"], spends: ["spends", "spend", "it", "any"] },
  cows: { glyph: "cows", name: "Cows", makes: ["brings", "bring", "them", "any"], uses: ["uses", "use", "them", "any"], spends: ["uses", "use", "them", "any"] },
  draws: { glyph: "draw", name: "Extra cards", makes: ["draws", "draw", "them", "any"], uses: ["uses", "use", "them", "any"], spends: ["uses", "use", "them", "any"] },
  flags: { glyph: "exposed", name: "Flagged", makes: ["Flags", "Flag", "a foe", "a foe"], uses: ["uses", "use", "it", "it"], spends: ["uses", "use", "it", "it"] },
};

/** The names, `most` of them and how many more there are. */
function named(names: readonly string[], most: number): string {
  const said = names.length > most + 1 ? [...names.slice(0, most), `${names.length - most} more`] : names;
  return said.length === 1 ? said[0]! : `${said.slice(0, -1).join(", ")} and ${said.at(-1)!}`;
}
const does = (names: readonly string[], [one, more, it]: Verb, most: number): string => `${named(names, most)} ${names.length === 1 ? one : more} ${it}.`;

/** What a sign says, pointed at: whose cards are the other side, or that nothing in her deck is. */
function needWords(s: NeedSign): TipWords {
  const says = SAYS[s.need];
  if (!s.lit) return { title: says.name, line: `Nothing in your deck ${says[s.lacks][0]} ${says[s.lacks][3]}.` };
  const { makes, uses } = s;
  // The same cards do both.
  if (makes.length > 0 && makes.join() === uses.join()) return { title: says.name, line: does(makes, [`${says.makes[0]} and ${says.uses[0]}`, `${says.makes[1]} and ${says.uses[1]}`, says.uses[2], ""], 3) };
  const most = makes.length > 0 && uses.length > 0 ? 2 : 3;
  return { title: says.name, line: [makes.length > 0 ? does(makes, says.makes, most) : "", uses.length > 0 ? does(uses, says.uses, most) : ""].filter((x) => x !== "").join(" ") };
}

/** The signs of a card offered on this page to a run that holds what hers does. */
export function needsOf(m: Model): (face: Pick<CardFaceView, "card" | "tier">) => readonly NeedSign[] {
  const o = pageObs(m);
  const run = o?.inner.run;
  if (run === undefined) return () => [];
  const has = holdsOf(run.deck, run.relics.map((r) => String(r.relic)), (o?.aboard ?? []).map((a) => a.key), o?.ownCars === true, o?.bucks?.rider);
  return (face) => signsOf({ card: String(face.card), tier: face.tier }, has);
}

const Worn = createContext<readonly NeedSign[]>([]);
/** A card drawn inside is offered: these signs stand on it. */
export const Offered = (props: { readonly signs: readonly NeedSign[]; readonly children: ReactNode }) => <Worn.Provider value={props.signs}>{props.children}</Worn.Provider>;

/**
 * How large a sign is, the room between two, how far they stand from the painting's right edge and from its foot, and the
 * width of a sign's line, px.
 */
const AT = { desk: { size: 32, apart: 5, right: 9, over: 7, line: 2 }, phone: { size: 22, apart: 3, right: 6, over: 4, line: 1.5 } } as const;
/** The dashes round an empty one, and the part of each that is drawn. */
const DASHES = { n: 11, drawn: 0.58 } as const;

/** The signs of the card this face is drawn for, over a painting that ends at `foot`; nothing on a card that is not offered. */
export function Needs(props: { readonly foot: number; readonly phone: boolean }) {
  const { phone } = props;
  const signs = useContext(Worn);
  if (signs.length === 0) return null;
  const at = AT[phone ? "phone" : "desk"];
  return (
    <span data-needs="" style={{ position: "absolute", right: at.right, top: props.foot - at.over - at.size, display: "flex", gap: at.apart }}>
      {signs.map((s, i) => (
        <Mark key={s.need} sign={s} at={at}>
          {/* A finger's room, over the painting: none of the words' and none of the next sign's. */}
          {phone && <span style={{ position: "absolute", top: -18, bottom: -at.over, left: i === 0 ? -14 : -at.apart / 2, right: i === signs.length - 1 ? -at.right : -at.apart / 2 }} />}
        </Mark>
      ))}
    </span>
  );
}

/**
 * One sign: where her deck has the other side, a full token of the tickets' paper with the thing solid on it; where it has
 * not, the empty place for one, in the dashes that stand in the hand round what waits for something (ticket.tsx `ringOf`),
 * and the thing's bare outline (near-css.ts).
 */
function Mark(props: { readonly sign: NeedSign; readonly at: (typeof AT)[keyof typeof AT]; readonly children: ReactNode }) {
  const { sign, at } = props;
  const { size, line } = at;
  const says = needWords(sign);
  // It lies on a card: a tap is the card's, as on a word of it, and a hold reads the sign.
  const tip = useTip(says, { focusable: false, acts: true });
  const r = size / 2;
  const dash = (2 * Math.PI * (r - line)) / DASHES.n;
  return (
    <span {...tip} data-need={sign.need} data-lit={sign.lit ? "yes" : "no"} role="img" aria-label={`${says.title}: ${says.line}`} style={{ position: "relative", display: "grid", placeItems: "center", width: size, height: size }}>
      <svg width={size} height={size} aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
        <circle cx={r} cy={r} r={r} style={{ fill: "var(--game-ink-plum-deep)", opacity: sign.lit ? 1 : 0.82 }} />
        {sign.lit ? <circle cx={r} cy={r} r={r - line} style={{ fill: "var(--game-ink-bone)" }} /> : <circle cx={r} cy={r} r={r - line} style={{ fill: "none", stroke: "currentColor", strokeWidth: line, strokeDasharray: `${dash * DASHES.drawn} ${dash * (1 - DASHES.drawn)}` }} />}
      </svg>
      <Glyph name={SAYS[sign.need].glyph} size={size * 0.72} style={{ position: "relative" }} />
      {props.children}
    </span>
  );
}
