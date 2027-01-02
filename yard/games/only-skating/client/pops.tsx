// A part of hers at work: as one does something in a fight (the line's `fired` naming a relic) it lights in the run bar
// and pops up beside Scuff, its picture with its name and what it did, for about a second. So a player learns what the
// parts do by seeing them do it. What one says is its row's (mechanics/line/parts.ts `did`).

import type { CSSProperties } from "react";
import type { GameEvent, Observation } from "../../../packages/core/src/index.ts";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import type { Delivered } from "../../../packages/shell/src/game.ts";
import type { Rect } from "../../../packages/shell/src/page.ts";
import { ThingHeld } from "../../../packages/shell/src/ui/Offer.tsx";
import { game } from "../content/index.ts";
import { type PartKey, part } from "../content/keys.ts";
import { mostKind } from "../mechanics/line/data.ts";
import { PART_ROWS, partKey } from "../mechanics/line/parts.ts";
import { KIND_WORD, numberWord } from "../mechanics/line/say.ts";
import type { LineView, Towed } from "../mechanics/types.ts";
import { LINE, LINE_EV } from "../mechanics/types.ts";
import { ART, mechOf } from "./shape.tsx";
import { FoeSign } from "./stop-figure.tsx";

/** A part that did something: its relic, how much, when on the replay's clock, which row it stands in, and the cue it is of, so that the same part twice pops twice. */
export type PartPop = { readonly relic: string; readonly n: number; readonly at: number; readonly row: number; readonly k: string };

const POP_MS = 1500;
/** How many stand at once: a new one takes the place of the oldest. */
const POPS = 3;
/** How high one is, how far from the next, and how wide the widest of them comes out: a phone's is a row of its picture and what it did, no name. */
const POP = { desk: { h: 44, gap: 6, w: 176 }, phone: { h: 28, gap: 4, w: 120 } } as const;

/** The pops once a cue is heard: a part that did something joins those still up, over the last of them, and the oldest goes. One still up that does it again says the two together, in its own place. */
export function poppedAt(d: Pick<Delivered<GameEvent>, "cue" | "at" | "seq" | "replay">, pops: readonly PartPop[]): readonly PartPop[] {
  const c = d.cue;
  if (c.t !== "event" || c.event.e !== "mech" || c.event.by !== LINE || c.event.ev !== LINE_EV.fired) return pops;
  const relic = c.event.about?.relic;
  // The wheel in her line has turned on and says it itself, over the line where the trick has gone (brakes.tsx).
  if (relic === undefined || relic === part("no_brakes")) return pops;
  const still = pops.filter((p) => d.at - p.at < POP_MS);
  const same = still.find((p) => p.relic === relic);
  const up = still.filter((p) => p !== same);
  const last = up.at(-1);
  const row = same?.row ?? (last === undefined ? 0 : (last.row + 1) % POPS);
  return [...up, { relic, n: c.event.n + (same?.n ?? 0), at: d.at, row, k: `${d.replay}:${d.seq}` }].slice(-POPS);
}

const FRAMES = `@keyframes skate-pop { 0% { opacity: 0; transform: translateX(-10px) scale(.7) } 12% { opacity: 1; transform: none } 78% { opacity: 1; transform: none } 100% { opacity: 0; transform: translateY(-14px) } }
@keyframes skate-held { 0% { opacity: 0 } 15% { opacity: 1 } 60% { opacity: 1 } 100% { opacity: 0 } }`;

/**
 * Where the lowest of them stands, the others over it: on a desk clear of her face, over her head; on a phone, whose stage
 * has no room there, and where something hangs over her, beside her, where a landing's count has just been. `past`: how far
 * across the page reaches what hangs over her, or 0 (hung.tsx `looseEnd`); on a phone they stand right of all that.
 * Regression (2026-12-24): her parts' names came up over the red 25 of a piece by the very card that brought it loose.
 * `foot`: how far down what is over them reaches, the Styles in play; those that have no room under that stand beside the
 * lowest, and with none for even that one they stand beside her, too. Regression (2026-12-24, somebody's whole evening):
 * three over her head reached up into the Styles in play, and the name of the topmost could not be read.
 */
export function popsAt(hero: { readonly feet: { readonly x: number; readonly y: number }; readonly height: number }, phone = false, past = 0, foot = 0): PopsAt {
  const { h, gap } = POP[phone ? "phone" : "desk"], over = hero.feet.y - hero.height * 1.02 - h;
  const high = (y: number): number => Math.min(POPS, Math.max(1, Math.floor((y - foot) / (h + gap)) + 1));
  if (!phone && past === 0 && over >= foot) return { x: Math.max(8, hero.feet.x - hero.height * 0.42), y: over, high: high(over) };
  const y = hero.feet.y - h + 4;
  return { x: Math.max(phone ? past : 0, hero.feet.x + hero.height * 0.56), y, high: high(y) };
}
/** The lowest's place, and how many stand one over the other from there. */
export type PopsAt = { readonly x: number; readonly y: number; readonly high: number };

/** Where the one in this row stands, and how large it is at most. */
function popAt(at: PopsAt, row: number, phone = false): Rect {
  const { h, gap, w } = POP[phone ? "phone" : "desk"];
  return { x: at.x + Math.floor(row / at.high) * (w + gap), y: at.y - (row % at.high) * (h + gap), w, h };
}

/** The parts at work, `at` the left end and the top of the lowest (`popsAt`). */
export function PartPops(props: { readonly pops: readonly PartPop[]; readonly relics: Observation["run"]["relics"]; readonly at: PopsAt; readonly phone?: true }) {
  const phone = props.phone === true, { h } = POP[phone ? "phone" : "desk"];
  return (
    <>
      <style>{FRAMES}</style>
      {props.pops.map((p) => {
        const key = partKey(p.relic);
        const name = props.relics.find((r) => r.relic === p.relic)?.name;
        if (key === null || name === undefined) return null;
        const { x, y } = popAt(props.at, p.row, phone), row: CSSProperties = { position: "absolute", left: x, top: y, pointerEvents: "none", zIndex: "var(--z-live)", opacity: 0, animation: `skate-pop ${POP_MS}ms ease-out` };
        return (
          <div key={p.k} data-pop={p.relic} style={row}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: phone ? 5 : 8, height: h, padding: phone ? "0 9px 0 2px" : "0 12px 0 3px", borderRadius: h / 2, background: "var(--chip)", border: "2px solid var(--hot)", color: "var(--on-chip)", whiteSpace: "nowrap" }}>
              <ThingHeld thing={{ picture: ART.part(p.relic), name, text: "" }} size={h - 8} />
              <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.1 }}>
                {!phone && <span style={{ fontSize: asText(12) }}>{name}</span>}
                <b style={{ fontSize: phone ? 13 : 15 }}>{PART_ROWS[key].did(p.n)}</b>
              </span>
            </span>
          </div>
        );
      })}
    </>
  );
}

/** A part in the run bar, ringed as it does something. */
export function PartHeld(props: { readonly part: Observation["run"]["relics"][number]; readonly pops: readonly PartPop[]; readonly size?: number; /** Who hangs on it (`towedOn`). */ readonly towed?: Towed | undefined }) {
  const { part, pops, towed } = props;
  const lit = pops.filter((p) => p.relic === part.relic).at(-1);
  return (
    <span style={{ position: "relative", display: "inline-flex" }}>
      <ThingHeld thing={{ picture: ART.part(part.relic), name: part.name, text: withTowed(part.text, towed) }} {...(props.size === undefined ? {} : { size: props.size })} />
      {towed !== undefined && <span data-towed={towed.enemy} style={{ position: "absolute", right: "-12%", bottom: "-10%", display: "inline-flex", pointerEvents: "none" }}><FoeSign foe={towed.enemy} size={Math.round((props.size ?? 44) * 0.56)} /></span>}
      {lit !== undefined && <span key={lit.k} data-lit="" aria-hidden="true" style={{ position: "absolute", inset: -3, borderRadius: "50%", border: "3px solid var(--hot)", boxShadow: "0 0 10px 2px var(--hot)", opacity: 0, animation: `skate-held ${POP_MS}ms ease-out`, pointerEvents: "none" }} />}
    </span>
  );
}

/** Whoever hangs on this part of hers now: on the Tow Rope alone somebody does. */
export const towedOn = (o: Observation, relic: string): Towed | undefined => (relic === ("tow_rope" satisfies PartKey as string) ? (mechOf(o)?.line.towed ?? undefined) : undefined);
/** A part's words, with who hangs on it. */
export const withTowed = (text: string, towed: Towed | undefined): string => (towed === undefined ? text : `${text} That's ${towed.name} now.`);

/**
 * A part of hers that rules the page she is on (a reward taken whole, a fix that takes the copies along), said at its top:
 * its picture and what it does here. Nothing where she does not hold it.
 */
export function PartNote(props: { readonly part: PartKey; readonly relics: Observation["run"]["relics"]; readonly says?: string; readonly phone?: boolean }) {
  const held = props.relics.find((r) => r.relic === (props.part as string));
  if (held === undefined) return null;
  const size = props.phone === true ? 28 : 44;
  return (
    <div data-part-note={props.part} style={{ display: "inline-flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
      <ThingHeld thing={{ picture: ART.part(held.relic), name: held.name, text: held.text }} size={size} />
      <b style={{ fontSize: props.phone === true ? 13 : 18 }}>{props.says ?? held.text}</b>
    </div>
  );
}

/** What her parts change about fixing: the copies come along, and a Rest is good for more than one card. */
export function FixNotes(props: { readonly o: Observation; readonly phone?: boolean }) {
  const { run, screen } = props.o;
  if (screen.view !== "study") return null;
  const note = { relics: run.relics, phone: props.phone === true };
  const atRest = run.map?.stops.find((s) => s.id === run.map?.at)?.kind === "rest";
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "8px 24px" }}>
      <PartNote part="stencil" {...note} />
      {atRest && <PartNote part="all_nighter" says={screen.back === true ? `Fix ${numberWord(screen.left)} cards.` : `Fix ${numberWord(screen.left)} more.`} {...note} />}
    </div>
  );
}

/** How wide that is on a desk with two figures, and what is between it and the row. */
export const OWES_BESIDE = { wide: 76, gap: 4 } as const;
/** With a foe's signs, what it owes her in the Hit List: left of the row it is drawn in, or on that where the row before leaves no room (`above`), on a phone on top of it, so far up as what stands there already is high (`over`), where the next foe's row leaves no room beside; and hung under it (null) where there is none over it either. */
export function OwesMark(props: { readonly line: LineView; readonly foe: number; readonly relics: Observation["run"]["relics"]; readonly above?: boolean; readonly phone?: { readonly over: number | null } }) {
  const { phone } = props;
  const n = props.line.owes.find((x) => x.foe === props.foe)?.n ?? 0;
  const held = props.relics.find((r) => r.relic === ("crossed_ledger" satisfies PartKey as string));
  if (n === 0 || held === undefined) return null;
  return (
    <span data-owes={n} style={{ position: "absolute", ...(phone !== undefined ? { left: 0, ...(phone.over === null ? { top: "100%", marginTop: 2 } : { bottom: "100%", marginBottom: phone.over + 2 }) } : props.above === true ? { left: 0, bottom: "100%", marginBottom: 2 } : { right: "100%", bottom: 0, marginRight: OWES_BESIDE.gap }), zIndex: "var(--z-live)", display: "inline-flex", alignItems: "center", gap: 3, paddingRight: 6, borderRadius: 6, background: "var(--ink)", color: "var(--game-hero)", fontSize: phone !== undefined ? "var(--fs-sm)" : "var(--fs-md)", lineHeight: 1 }}>
      <ThingHeld thing={{ picture: ART.part(held.relic), name: held.name, text: `It has hit you for ${n}. Your next landing on it deals that much more.` }} size={phone !== undefined ? 24 : 34} />
      <span className="display">{n}</span>
    </span>
  );
}

/** A choice of cards as the rules offer it. */
export type CardChoice = Extract<Extract<Observation["screen"], { view: "reward" }>["choice"], { choice: "card" }>;

/** That the cards she is offered are her own, and what comes of it (deals/everything-must-go.ts); null where they are not. */
export const ownSays = ({ own, options }: Pick<CardChoice, "own" | "options">): string | null => (own !== true ? null : options.length === 2 ? "Keep one. The other goes." : `Keep one. The other ${numberWord(options.length - 1)} go.`);

/** How many words stand over the cards she is offered (`OfferNotes`): her parts', and that the cards are her own. */
export const offerNotes = (run: Observation["run"], { all, own }: Pick<CardChoice, "all" | "own">): number =>
  Number(own === true) + run.relics.filter((r) => (all === true && r.relic === ("shopping_cart" satisfies PartKey as string)) || r.relic === ("dumpster_key" satisfies PartKey as string) || r.relic === ("no_skating_sign" satisfies PartKey as string)).length;

/** On a phone, what her parts change about the cards she is offered: all or none of them, one thrown away for a skip, one kind and no other; and, of cards of her own (deals/everything-must-go.ts), that one stays. */
export function OfferNotes(props: { readonly run: Observation["run"]; readonly choice: CardChoice; readonly phone?: boolean }) {
  const { run, choice } = props;
  const all = choice.all === true;
  if (offerNotes(run, choice) === 0) return null;
  const note = { relics: run.relics, phone: props.phone === true };
  const only = mostKind(run.deck.flatMap((c) => game.content.cards[c.card] ?? []));
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "8px 24px" }}>
      {choice.own === true && (
        <span data-own-cards="" className="display" style={{ fontSize: "var(--fs-md)", lineHeight: 1.2, color: "var(--game-brass, var(--hot))" }}>
          {ownSays(choice)}
        </span>
      )}
      {all && <PartNote part="shopping_cart" {...note} />}
      <PartNote part="dumpster_key" {...note} />
      <PartNote part="no_skating_sign" says={`No tricks here but ${KIND_WORD[only].many}.`} {...note} />
    </div>
  );
}
