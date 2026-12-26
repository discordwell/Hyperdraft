// What lifts in the Work as laid is seen lifting before the press (2026-12-23, as asked of a stranger's "A Pick says 8 in
// my hand and 156 on the block. I never understood why 156": "the thing that lifts stands on its block and says itself
// what it gives now, and what it lifts on the row is seen raised by it, in the same colour, with the number it comes to.
// No signs in a row to add up, no box, no sentence"). The colour is `INK.moss`, hers wherever a sign is to her gain: the
// lifter wears its "+2" where the ledge begins, what it lifts stands up on that ledge, and the number a raised card comes
// to is on the same colour on its face (`CardFace.was`), or, on a phone, whose blocks hold no words, on its picture.

import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { at as place } from "../../../packages/shell/src/ui/place.ts";
import type { CourseTurn, GlyphName } from "./shape.tsx";
import type { Bearer } from "./signs.tsx";
import { INK } from "./skin.tsx";
import type { CourseBox } from "./table.tsx";
import { READ, cellAt } from "./table.tsx";

/** What lifts in the Work as laid, by uid, with the most tiers it gives one card; and what is lifted, or does more by a card in the hand (Elbow Grease). */
export type Lifting = { readonly by: ReadonlyMap<number, number>; readonly to: ReadonlySet<number> };
export function liftingOf(turn: Pick<CourseTurn, "lifts"> & Partial<Pick<CourseTurn, "left">> | null): Lifting {
  const by = new Map<number, number>();
  for (const l of turn?.lifts ?? []) by.set(l.by, Math.max(by.get(l.by) ?? 0, l.n));
  return { by, to: new Set([...(turn?.lifts ?? []), ...(turn?.left?.works ?? [])].map((l) => l.to)) };
}

/** How far a laid card that is lifted stands up. */
export const RAISED = { desk: 7, phone: 3 } as const;

const EDGE = `1.5px solid ${INK.key}`;

/** A number to her gain, on the ledge's own colour. `goes`: the mark before it of what becomes of the card held, or of the thing it is laid on (2026-12-24). `attrs`: what the page knows it by. */
export const MossTag = (props: { readonly says: string; readonly goes?: GlyphName; readonly phone: boolean; readonly attrs: Readonly<Record<`data-${string}`, number>> }) => (
  <span {...props.attrs} aria-hidden="true" className="display" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: props.phone ? 2 : 5, height: props.phone ? 16 : 25, padding: props.phone ? "0 3px" : "0 6px", borderRadius: props.phone ? 4 : 6, border: EDGE, background: INK.moss, color: INK.key, fontSize: props.phone ? 13 : READ + 4, lineHeight: 1, whiteSpace: "nowrap" }}>
    {props.goes !== undefined && <Glyph name={props.goes} size={props.phone ? 12 : 19} />}
    {props.says}
  </span>
);
/** The tiers a lifter gives now. */
export const GivesTag = (props: { readonly uid: number; readonly n: number; readonly phone: boolean }) => <MossTag says={`+${props.n}`} phone={props.phone} attrs={{ "data-gives": props.uid }} />;

/** What a lifter's own number says: which card it raises, or how many, and by how much (as asked, 2026-12-23: each mark has its words). */
export function givesWords(uid: number, lifts: CourseTurn["lifts"], nameOf: (uid: number) => string): { readonly title: string; readonly line: string } {
  const mine = lifts.filter((l) => l.by === uid), levels = [...new Set(mine.map((l) => l.n))].sort((a, b) => b - a);
  const said = levels.map((n) => {
    const to = mine.filter((l) => l.n === n);
    return `${to.length === 1 ? nameOf(to[0]!.to) : `${to.length} cards`} by ${n} level${n === 1 ? "" : "s"}`;
  });
  return { title: nameOf(uid), line: `It raises ${said.join(" and ")} this Work.` };
}
/** That number at the joint, with its words; without them while a card is held. */
function Gives(props: Parameters<typeof GivesTag>[0] & { readonly says: ReturnType<typeof givesWords>; readonly quiet: boolean }) {
  const { says, quiet, ...tag } = props, tip = useTip(says, { focusable: false });
  return <span {...(quiet ? {} : tip)} style={{ display: "inline-flex", pointerEvents: quiet ? "none" : "auto" }}><GivesTag {...tag} /></span>;
}

/** The number of a card that the row raises, and the word its sentence begins with ("Hit 15"). `glyph`: its sign, where the row makes another thing of the card (2026-12-24: Guard in place of a hit). */
export type Raised = { readonly word: string | null; readonly n: string; readonly glyph?: "guard" | "hit" };

/** A raised card's number as it comes to, on its tile `w` wide on a phone; its word too where both have the room. */
export function RaisedNumber(props: { readonly raised: Raised; readonly w: number }) {
  const { word, n, glyph } = props.raised;
  return (
    <span data-raised-to="" className="display" style={{ position: "absolute", left: 0, top: 0, display: "inline-flex", alignItems: "baseline", gap: 3, height: 18, padding: "0 3px", borderRadius: "0 0 5px 0", border: EDGE, borderWidth: "0 1.5px 1.5px 0", background: INK.moss, color: INK.key, fontSize: 16, lineHeight: "17px" }}>
      {word !== null && 10 + (word.length * PHONE.text + n.length * 16) * 0.62 <= props.w && <span style={{ fontSize: PHONE.text }}>{word}</span>}
      {glyph !== undefined && <span style={{ alignSelf: "center", lineHeight: 0 }}><Glyph name={glyph} size={12} /></span>}
      {n}
    </span>
  );
}

/** The ledges what is lifted stands on, each reaching back over the gap to what lies before it, and each lifter's own number where its ledge begins. */
export function Ledges(props: { readonly lifting: Lifting; readonly lifts: CourseTurn["lifts"]; readonly nameOf: (uid: number) => string; /** A card is held: no mark takes its press. */ readonly quiet: boolean; readonly bearers: readonly Bearer[]; readonly course: CourseBox & { readonly gap: number }; readonly phone: boolean; /** The blocks a foe's blow runs along, a line at their foot. */ readonly runs?: readonly (readonly [number, number])[] }) {
  const { course, phone, runs = [] } = props;
  const up = RAISED[phone ? "phone" : "desk"];
  const on = (b: Bearer) => cellAt(course, b.at, b.width);
  return (
    <>
      {props.bearers.filter((b) => props.lifting.to.has(b.uid)).map((b) => {
        const r = on(b);
        return <span key={`ledge-${b.uid}`} data-lifted={b.uid} aria-hidden="true" style={{ ...place({ x: r.x - course.gap, y: r.y + r.h - up, w: r.w + course.gap, h: up + (phone ? 1 : 3) }), boxSizing: "border-box", background: INK.moss, borderBottom: EDGE, zIndex: 2, pointerEvents: "none", transition: "left var(--t-fast)" }} />;
      })}
      {props.bearers.flatMap((b) => {
        const n = props.lifting.by.get(b.uid), r = on(b), last = b.at + b.width - 1;
        // Regression (2026-12-24, seen at 844x390 and 667x331): the line of a Lake Eel's blow ran through the "+1". There it stands above that line and its number.
        const lies = phone && runs.some(([from, to]) => from <= last && last < to) ? 19 : up / 2;
        return n === undefined ? [] : [
          // On a phone it stands on the joint, half over the two blocks: hung under it, as on a desk, it lay under the hand's cards (2026-12-23).
          <span key={`gives-${b.uid}`} style={{ ...place({ x: r.x + r.w + course.gap / 2, y: r.y + r.h - lies, w: 0, h: 0 }), display: "grid", placeItems: "center", ...(phone ? { placeContent: "center" } : {}), overflow: "visible", zIndex: 4, pointerEvents: "none" }}>
            <Gives uid={b.uid} n={n} phone={phone} says={givesWords(b.uid, props.lifts, props.nameOf)} quiet={props.quiet} />
          </span>,
        ];
      })}
    </>
  );
}
