// Cards of yours that somebody holds (core engine/taken.ts), face up by his plate, and the mark a room's rule hangs on
// the cards in your hand, the picture on the rule's own sign (RuleSign.tsx): whose hand is on one as things stand (mechanics case/rooms/act1/light-fingers.ts: the first in
// his order that is not on its way to the pitch), which it has marked (act3/on-the-air.ts), and what playing one brings down on
// you (rooms/strikes.ts).

import type { CardFaceView, CardUid } from "@yard/core";
import type { CaseView, Strikes } from "@yard/mechanics";
import { useTextPx } from "../shared/theme/text.ts";
import { Drawing, Sym, chipColours } from "../shared/ui/Sym.tsx";
import type { TipWords } from "../shared/ui/Tip.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { cardName, costOn, pictureWords } from "../shared/ui/card/words.ts";
import { BAR } from "../shared/ui/card/Card.tsx";
import type { EncounterModel } from "./model.ts";
import { pageOfCase } from "../shared/wiki/pages.ts";
import { ruleDrawing } from "./rule-things.ts";
import { NameLines } from "../shared/ui/card/Name.tsx";

/** The rule's own words for it: who, your hand in the order he would take it, and what is said of the card where he does something else than take it. */
export type Wants = { readonly by: number; readonly cards: readonly CardUid[]; readonly says?: string; /** What every other card you keep hits you for as the turn ends (the Reading Room's fire). */ readonly hits?: number };
/** Cards of your hand the rule has marked, and what it says of them; `line`: what such a card gives (Captain Royce's paper and its relic), in place of the rule. */
type Marked = { readonly cards: readonly CardUid[]; readonly says: string; readonly line?: string };

/** A mark on a card of your hand: whose doing it is, where it is somebody's; the rule's picture, or a number; and what it says, under the pointer. */
export type HandTag = { readonly by: number | null; readonly pic: string | null; readonly n?: string; /** The number is health it takes. */ readonly harm?: true; /** The health that playing it now costs you, past your Block: 0 where your Block takes the whole blow. */ readonly price?: number; readonly words: TipWords };

/** What the room's rule hangs on the cards of your hand as things stand: on the one somebody takes if the turn ends with this pitch, on those it has marked, and on those it hits you for. */
export function handTags(m: EncounterModel): ReadonlyMap<CardUid, HandTag> {
  const out = new Map<CardUid, HandTag>();
  const view = m.live ? (m.enc.mech?.["case"] as CaseView | null | undefined) : undefined;
  const now = view?.now as { readonly wants?: Wants | null; readonly marked?: Marked | null; readonly strikes?: Strikes } | null | undefined;
  const pic = view?.says?.sign.pic ?? null;
  const said = (title: string): TipWords => ({ page: pageOfCase(m.enc.case.id), title, line: view?.says?.line ?? "" });
  const wanted = now?.wants?.cards.find((uid) => m.hand.some((h) => h.uid === uid && !h.staged));
  if (now?.wants != null && wanted !== undefined) out.set(wanted, { by: now.wants.by, pic, words: said(now.wants.says ?? `${m.enemyName(now.wants.by)} takes this`) });
  const hits = now?.wants?.hits ?? 0;
  if (hits > 0) for (const h of m.hand.filter((x) => !x.staged && x.uid !== wanted).slice(wanted === undefined ? 1 : 0)) out.set(h.uid, { by: null, pic: null, n: `\u2212${hits}`, harm: true, words: said(`Hits you for ${hits} if you keep it`) });
  // An attack a deal has land twice says so on its face, so what a miss beside it costs is seen before either is played; and so do the cards one of which happens twice, played next, but for one the room has its own mark on.
  if (m.live) for (const c of m.enc.hand) if (c.twice === "deal" || (c.twice === "next" && !out.has(c.uid))) out.set(c.uid, { by: null, pic: null, n: "\u00d72", words: c.twice === "deal" ? { page: "t:deals", title: "Lands twice", line: "This attack hits a second time, by the deal you play under." } : { page: null, title: "Happens twice", line: "The next card you play this turn happens twice." } });
  for (const uid of now?.marked?.cards ?? []) out.set(uid, { by: null, pic, words: { ...said(now!.marked!.says), ...(now!.marked!.line === undefined ? {} : { line: now!.marked!.line }) } });
  for (const { card, hits, lost } of now?.strikes ?? []) {
    if (m.hand.some((h) => h.uid === card && h.staged)) continue;
    const has = out.get(card), title = `Hits you for ${hits} when you play it`, block = lost === hits ? "" : `Your Block takes ${lost === 0 ? "all" : hits - lost} of it.`;
    const words = has === undefined ? said(title) : { ...has.words, line: `${has.words.line} ${title}.` };
    out.set(card, { ...(has ?? { by: null, pic: null }), price: lost, words: { ...words, line: [has === undefined ? block : "", words.line, has === undefined ? "" : block].filter((x) => x !== "").join(" ") } });
  }
  return out;
}

/**
 * The mark itself, over the card's head. In the hand the card's own words say what it means (ui/Tip.tsx `mark`): a card
 * rises as it is pointed at and took the mark away from under the mouse, which said nothing. `looked`: on a card that is
 * only looked at, where the mark explains itself.
 */
export function HandTagMark(props: { readonly tag: HandTag; readonly small?: boolean; readonly looked?: boolean }) {
  const { tag, small } = props;
  const tip = useTip(tag.words);
  // Its own words name what it gives (a relic): under the pointer they say what that does, and nothing hangs on it.
  const other = tag.pic !== null || tag.n !== undefined;
  if (!other && tag.price === undefined) return null;
  const size = small === true ? 15 : 24;
  const paid = { ...chipColours(tag.price === 0 ? "self" : "harm"), boxShadow: "none" };
  return (
    <span {...(props.looked === true ? tip : {})} data-hand-tag={tag.by ?? "room"} data-hand-price={tag.price} role="img" aria-label={`${tag.words.title}. ${tag.words.line}`} className="enc-wanted" style={{ fontSize: size, ...(tag.harm === true ? { ...chipColours("harm"), boxShadow: "none" } : other ? {} : paid) }}>
      {tag.pic === null ? tag.n : <Drawing svg={ruleDrawing(tag.pic)} size={size} name={tag.pic} />}
      {tag.price !== undefined && <span className="enc-price" style={other ? { ...paid, marginLeft: "0.3em", padding: "0 0.25em" } : {}}><Price n={tag.price} size={size} /></span>}
    </span>
  );
}

/** What it costs you, as the end of the turn says it of itself (shared/ui/Sym.tsx HeartTag): the health, or the shield where your Block takes all of it. */
function Price(props: { readonly n: number; readonly size: number }) {
  if (props.n > 0) return <>{`\u2212${props.n}`}</>;
  return (
    <>
      <Sym name="shield" size={props.size * 0.75} style={{ color: "var(--glyph)" }} />
      <Sym name="tick" size={props.size * 0.65} />
    </>
  );
}

/** What he holds, in a row over his plate: each card its cost and its name; pointing at one reads it whole. On a phone one stands over another, no wider than his plate, for the next man's are beside them. */
export function Holds(props: { readonly m: EncounterModel; readonly uid: number }) {
  const { m } = props;
  const his = useTextPx();
  const cards = m.enc.enemies.find((e) => e.uid === props.uid)?.holds ?? [];
  if (cards.length === 0) return null;
  const phone = m.layout.phone === true;
  return (
    <span data-holds={cards.length} role="group" aria-label="Cards of yours he holds" className="enc-holds" style={phone ? { gap: 2, flexDirection: "column-reverse", flexWrap: "nowrap", alignItems: "flex-start", maxWidth: "100%" } : { gap: 4 }}>
      {cards.map((c) => (
        <Held key={c.uid} face={c} size={his(phone ? 12 : Math.max(13, 16 * m.layout.u))} />
      ))}
    </span>
  );
}

function Held(props: { readonly face: CardFaceView; readonly size: number }) {
  const { face, size } = props;
  const tip = useTip(pictureWords(face));
  return (
    <span {...tip} data-held={face.card} role="img" aria-label={`${cardName(face)}, cost ${face.cost ?? "none"}. ${face.text}`} className="enc-held display" style={{ fontSize: size, borderTopColor: BAR[face.type].background }}>
      <span className="enc-held-cost" style={{ fontSize: size * 0.85 }}>{costOn(face, size)?.text ?? "\u2013"}</span>
      <span className="enc-held-name"><NameLines face={face} /></span>
    </span>
  );
}
