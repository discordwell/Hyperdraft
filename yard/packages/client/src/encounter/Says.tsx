// A fight's odd rule in words (fights.md section 2, rule 2): its line stands large over the hand through the first turn,
// in which nobody swings, and its short form stays by END TURN for the whole fight. Both are the case's own data
// (mechanics case/rooms/rule.ts `Says`), so the numbers in them are the rule's.

import type { PayingView, Sym } from "@yard/core";
import type { CaseView } from "@yard/mechanics";
import type { EncounterModel } from "./model.ts";
import { StruckSymbol } from "../shared/ui/Glyph.tsx";
import { Sym as Mark } from "../shared/ui/Sym.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { Fact, PayCoin } from "../run/parts.tsx";

const saysOf = (m: EncounterModel) => (m.enc.mech?.["case"] as CaseView | undefined)?.says ?? null;

/** Where the line may stand: its foot, and the part of the picture's width it is set in; null when none stands. */
function bandOf(m: EncounterModel): { readonly line: string; readonly x: number; readonly w: number; readonly foot: number } | null {
  const says = saysOf(m);
  if (says === null || m.enc.turn > 1) return null;
  const l = m.layout;
  // Cards they hold of yours stand over their plates (Holds.tsx), on a phone each on a row of its own: the line goes above them.
  const most = Math.max(0, ...m.enc.enemies.map((e) => e.holds?.length ?? 0));
  const held = most === 0 ? 0 : l.phone === true ? 6 + 22 * most : 32 * l.u;
  // The phone's hand is narrow, so the line runs on to the picture's right edge; it starts where the hand does, clear of the piles.
  const across = l.phone === true ? { x: l.hand.x, w: l.backdrop.x + l.backdrop.w - l.hand.x } : l.hand;
  return { line: says.line, x: across.x, w: across.w, foot: l.playerPlate.y - 6 * l.u - held };
}

/** The line's letters, and about how wide one is and how tall a row of them, in parts of their size (styles.ts .enc-says). */
const LETTERS = { size: 25, wide: 0.52, tall: 1.15, round: 0.46 };

/** The top of the line for a word `half` wide to each side of `x`, for what else is written there (Standers.tsx: a name at the feet); null where the line does not reach it. */
export function lineOver(m: EncounterModel, x: number, half: number): number | null {
  const band = bandOf(m);
  if (band === null) return null;
  const size = LETTERS.size * m.layout.u;
  const long = band.line.length * LETTERS.wide * size;
  const rows = Math.ceil(long / (band.w - 1.4 * size));
  // A line that wraps takes the whole width it is given.
  const reach = (rows > 1 ? band.w : long + 1.4 * size) / 2;
  return Math.abs(x - (band.x + band.w / 2)) > reach + half ? null : band.foot - (rows * LETTERS.tall + LETTERS.round) * size - 4;
}

/** The line, a caption at the foot of the picture as a comic page sets one: over the shoes, clear of the health and the tags under it. It takes no press. */
export function SaysLine(props: { readonly m: EncounterModel }) {
  const { m } = props;
  const band = bandOf(m);
  if (band === null) return null;
  return (
    <div data-region="says" style={{ position: "absolute", left: band.x, width: band.w, bottom: m.layout.backdrop.h - band.foot, display: "flex", justifyContent: "center", pointerEvents: "none", zIndex: 1 }}>
      <span role="note" className="enc-says" style={{ fontSize: LETTERS.size * m.layout.u }}>
        {band.line}
      </span>
    </div>
  );
}

/** A hand of cards against a dealer's number (a room rule's `pot`): what each card left in your hand is worth to it. */
type Pot = { readonly number: number; readonly wins: number; readonly costs: number; readonly cards: readonly (readonly [uid: number, worth: number])[] };

/** What you hold against his number if the turn ends with this pitch, and what comes of it. */
function PotNow(props: { readonly m: EncounterModel; readonly pot: Pot }) {
  const { m, pot } = props;
  const yours = pot.cards.reduce((n, [uid, worth]) => n + (m.hand.some((h) => h.uid === uid && !h.staged) ? worth : 0), 0);
  const won = yours >= pot.number;
  return (
    <span data-pot={yours} data-won={won ? "true" : "false"}>
      He has {pot.number}, you hold {yours}: {won ? `+${pot.wins}` : `\u2212${pot.costs}`} <Mark name="coin" size={Math.max(14, 17 * m.layout.u)} />
    </span>
  );
}

/** The short form, one line in the spend clip, over END TURN; the whole line is under the pointer. */
export function SaysShort(props: { readonly m: EncounterModel; readonly reduced: boolean }) {
  const says = saysOf(props.m);
  // How many of something are left this turn (a room rule's `left`), as pips.
  const now = (props.m.enc.mech?.["case"] as CaseView | undefined)?.now as { readonly left?: { readonly n: number; readonly of: number }; readonly dead?: readonly Sym[]; readonly pot?: Pot } | null | undefined;
  const left = now?.left;
  const tip = useTip({ page: "t:odd-rule", title: "The odd rule here", line: says?.line ?? "" }, { reduced: props.reduced });
  if (says === null) return null;
  // A long one is set smaller and keeps to its line: on two it pushed what the spend does under END TURN.
  const { u, clip, phone } = props.m.layout;
  const size = Math.max(12, Math.min(Math.max(13, 17 * u), phone === true ? Infinity : (clip.w - 16) / (0.5 * says.short.length)));
  return (
    <span {...tip} data-region="says-short" role="note" className="enc-says-short" style={{ fontSize: size, ...(props.m.layout.phone === true ? { flexBasis: "auto" } : {}) }}>
      {now?.pot === undefined ? says.short : <PotNow m={props.m} pot={now.pot} />}
      {left !== undefined && (
        <span className="enc-says-left" data-left={left.n} aria-label={`${left.n} of ${left.of}`}>
          {Array.from({ length: left.of }, (_, i) => (
            <i key={i} data-spent={i >= left.n ? "true" : undefined} />
          ))}
        </span>
      )}
      {/* The symbols that count for nothing this turn (a room rule's `dead`). */}
      {now?.dead !== undefined && now.dead.length > 0 && (
        <span data-says-dead={now.dead.join(" ")} style={{ display: "inline-flex", gap: 4, marginLeft: 6, verticalAlign: "middle" }}>
          {now.dead.map((x) => (
            <StruckSymbol key={x} name={x} size={Math.max(16, 20 * props.m.layout.u)} />
          ))}
        </span>
      )}
    </span>
  );
}

/** What one way of ending the case pays, as symbols. */
function Pay(props: { readonly pay: PayingView; readonly size: number }) {
  const { pay, size } = props;
  return (
    <>
      <PayCoin pay={pay} size={size} focusable={false} />
      {pay.owes !== undefined && <span className="pay-owes">{pay.goldRange === undefined && pay.gold === 0 ? "" : "and "}a favor</span>}
      {pay.relic && <Fact sym="relic" size={size} focusable={false} tip={{ title: "A relic", line: "Yours as the case closes." }} />}
      {pay.card && <Fact sym="gift" size={size} {...(pay.picks === undefined ? {} : { n: pay.picks })} focusable={false} tip={{ title: pay.picks === undefined ? "A card" : `${pay.picks} cards`, line: `Pick ${pay.picks ?? "a card"}${pay.picks === undefined ? " for your deck" : " of the cards offered"} when the case closes.` }} />}
      {pay.goldRange === undefined && pay.gold === 0 && !pay.card && !pay.relic && pay.owes === undefined && <span className="pay-owes">nothing</span>}
    </>
  );
}

/** Whether every way the case can pay stands in a list under it: where there is more than one, and the picture has the room. */
const listed = (m: EncounterModel): boolean => m.layout.phone !== true && (m.enc.paying?.ways.length ?? 0) > 1 && thingsOf(m) === null;

/** The things a case pays with while they are still in the room (a room rule's `things`, mechanics case/rooms). */
type Thing = { readonly name: string; readonly says: string; readonly inside: boolean };
const thingsOf = (m: EncounterModel): readonly Thing[] | null => ((m.enc.mech?.["case"] as CaseView | undefined)?.now as { readonly things?: readonly Thing[] } | null | undefined)?.things ?? null;

/** How far in from the left the list reaches where it hangs under the steps, in design pixels. */
const LIST_REACH = 290;
/** Whether it hangs beside the steps: a bystander stands at the left, and under them it would lie over his head. */
const beside = (m: EncounterModel): boolean => m.extras.some((e) => e.kind === "person" && e.feet.x < LIST_REACH * m.layout.u);

/** How far down it reaches under the case's panel, in px: what else stands in the left margin (the Habits in play) starts below it. */
export function paysListH(m: EncounterModel): number {
  if (m.layout.phone === true || beside(m)) return 0;
  const rows = (listed(m) ? m.enc.paying!.ways.length : 0) + (m.enc.job?.says === undefined ? 0 : 1) + (thingsOf(m)?.length ?? 0);
  const { u } = m.layout;
  return rows === 0 ? 0 : (34 + 12 + 3 * (rows - 1)) * u + rows * Math.max(18, 22 * u);
}

/**
 * Every way the case can pay, under its steps, the one it would pay as the room stands lit; none is where what closes it
 * decides.
 */
export function PaysList(props: { readonly m: EncounterModel; readonly under: boolean }) {
  const { m } = props;
  const paying = listed(m) ? m.enc.paying : undefined;
  const lesson = m.layout.phone === true ? undefined : m.enc.job?.says;
  const things = m.layout.phone === true ? null : thingsOf(m);
  if (paying === undefined && lesson === undefined && things === null) return null;
  const u = m.layout.u;
  return (
    <div data-region="pays" role="group" aria-label="What it pays" className="enc-pays-list" style={{ ...(beside(m) ? { top: 0, left: `calc(100% + ${8 * u}px)` } : { top: `calc(100% + ${(props.under ? 34 : 8) * u}px)` }), fontSize: Math.max(13, 16 * u) }}>
      {lesson !== undefined && <span className="enc-pays" data-pays="open">{lesson}</span>}
      {things?.map((t) => (
        <span key={t.name} className="enc-pays" data-pays={t.inside ? "now" : "not"} aria-label={`${t.name}: ${t.says}, ${t.inside ? "still inside" : "carried out"}.`} style={t.inside ? undefined : { textDecoration: "line-through" }}>
          <span className="enc-pays-way">{t.name}</span>
          <span className="pay-owes">{t.says}</span>
        </span>
      ))}
      {paying?.ways.map((w) => (
        <span key={w.says} className="enc-pays" data-pays={paying.byDeed === true ? "open" : w === paying.now || w.says === paying.now.says ? "now" : "not"} aria-label={`${w.says}: ${w.text}.`}>
          <span className="enc-pays-way">{w.says}</span>
          <Pay pay={w} size={Math.max(15, 18 * u)} />
        </span>
      ))}
    </div>
  );
}

/** What the case pays if it closes as the room stands, for a case that pays by how it ends; every way is under the pointer. */
export function PaysNow(props: { readonly m: EncounterModel; readonly reduced: boolean }) {
  const { m } = props;
  const paying = listed(m) ? undefined : m.enc.paying;
  const tip = useTip({ page: "t:case", title: "What it pays", line: (paying?.ways ?? []).map((w) => `${w.says}: ${w.text}.`).join(" ") }, { reduced: props.reduced });
  if (paying === undefined) return m.layout.phone === true && m.enc.job !== undefined ? <span data-region="pays-now" role="note" className="enc-pays" style={{ fontSize: Math.max(13, 17 * m.layout.u) }}>{m.enc.job.says}</span> : null;
  const size = Math.max(16, 20 * m.layout.u);
  const nothing = paying.now.goldRange === undefined && paying.now.gold === 0 && !paying.now.card;
  return (
    <span {...tip} data-region="pays-now" role="note" aria-label={`It would pay ${paying.now.text} now.`} className="enc-pays" style={{ fontSize: Math.max(13, 17 * m.layout.u) }}>
      {/* With one way for it to end there is no way to name, only what it pays. */}
      {(nothing || paying.ways.length > 1) && <span>{nothing ? paying.now.says : `${paying.now.says}:`}</span>}
      <Pay pay={paying.now} size={size} />
    </span>
  );
}
