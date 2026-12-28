// A thing's marks on a phone (the YARD kit, beast stage 2, mender round 1, 2026-12-19): every chip the desk's line draws
// under a thing (cage.tsx `ThingLine`: its Block, the cage it stands in, its push, Cornered, its marks, its statuses, the
// card held's forecast), as data, so the phone's line draws them over its top edge and its column lists their words.
// Regression (the beast-phone verifier, r1): the phone's line drew only Fright and, where wide, the push, so Jumpy,
// Starstruck and a narrow line's push were nowhere on the page and in no column's list.
// And a card's marks on its tab: what it does, as the desk's narrow face writes it.

import type { CSSProperties } from "react";
import type { EnemyView } from "../../../../packages/core/src/index.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { BLOCK_TIP } from "../../../../packages/shell/src/ui/plate/Plate.tsx";
import { game } from "../../content/index.ts";
import { CORNERED } from "../../content/keys.ts";
import { countedWhy } from "../../mechanics/cage/moves.ts";
import type { SignChip } from "../cage.tsx";
import { givesBack } from "../../mechanics/cage/foes/lizard.ts";
import { IN_CAGE_TIP, STATUS_GLYPH, belly, breakPreview, corneredTip, familyWords, harderBy, idleNow, markN, pickWords, pushOfLine, statusWords } from "../cage.tsx";
import type { CageThing, CardPick, PlayPreview, SignMark } from "../shape.tsx";
import { FAMILY_GLYPH, MARK_GLYPH, VALUE, plateMarks, thingFigure } from "../shape.tsx";
import type { CardNumber } from "../table.tsx";
import { chipNumber } from "../table.tsx";
import { Struck } from "../skin.tsx";
import { tipOf } from "../who.ts";
import { signThing } from "../wiki.tsx";
import type { Listed } from "./parts.tsx";
import { textW } from "./rect.tsx";

/** One chip of a thing's line: its glyph, its number (null: none), its words, and the page's attributes the desk's carries. */
export type LineChip = SignChip;

/** The words a game's Block is said in (game.ts `GameWords.block`). */
type BlockWords = Parameters<typeof BLOCK_TIP>[1];

/**
 * A thing's chips in the desk's order (cage.tsx `ThingLine`): its Block, "in your cage", its push by its class's mark,
 * Cornered with the times it got out, its marks (Jumpy, a prize, Hiding), its statuses (Starstruck, the Counting Man's
 * count), and while a card is held the card's pick and, last and so nearest the thing, what the card would make of it
 * (cage.tsx `breakPreview`): an exact break, the panic it adds, the panic a calm leaves, or the push it leaves. The Fright alone
 * is the line's own dashed number.
 */
export function lineChips(x: CageThing, e: (Pick<EnemyView, "block" | "statuses"> & Partial<Pick<EnemyView, "enemy">>) | null, block: BlockWords, pick: CardPick | null, preview: PlayPreview["things"][string] | null, calming = false, signs: readonly SignMark[] = []): readonly LineChip[] {
  const fig = thingFigure(x.uid);
  const out: LineChip[] = [];
  if (e !== null && e.block > 0) out.push({ key: "block", glyph: "block", n: e.block, tip: BLOCK_TIP(e.block, block), attrs: {} });
  if (x.inCage) out.push({ key: "in-cage", glyph: "cage", n: null, tip: IN_CAGE_TIP, attrs: { "data-line-in-cage": fig }, tone: "his" });
  out.push({ key: "push", glyph: "push", n: x.push, ...(idleNow(x, preview) ? { struck: true } : {}), tip: { title: `Push: ${x.push}`, line: pushOfLine(x) }, attrs: {}, field: VALUE.thingPush(fig) });
  if (x.foe !== undefined && givesBack(x.foe) > 0) out.push(belly(fig, x.foe));
  if (harderBy(x) > 0) out.push({ key: `status-${CORNERED}`, glyph: "cornered", n: harderBy(x), tip: corneredTip(x), attrs: { "data-status-of": fig, "data-status": CORNERED, ...signThing(CORNERED) }, field: VALUE.out(fig) });
  const changed = (id: string, n: number): boolean => preview?.marks !== undefined && (preview.marks[id] ?? 0) !== n;
  for (const m of plateMarks(x, preview)) out.push({ key: `mark-${m.id}`, changed: m.id === "spooked" && changed(m.id, m.n ?? 1), glyph: MARK_GLYPH[m.id], n: markN(m), tip: { title: m.name, line: m.tip }, attrs: { "data-mark": m.id, "data-mark-of": fig }, ...(m.id === "leftOver" ? { tone: "warn" as const } : {}) });
  for (const m of x.family) out.push({ key: `mark-${m.id}`, now: m.lands !== undefined, changed: changed(m.id, m.n), glyph: FAMILY_GLYPH[m.id], n: m.id === "guest" ? null : m.n, tip: familyWords(m), attrs: { "data-mark": m.id, "data-mark-of": fig, ...signThing(m.id) } });
  for (const [id, n] of Object.entries((e?.statuses ?? {}) as Readonly<Record<string, number>>)) {
    const glyph = STATUS_GLYPH[id];
    if (n === 0 || id === CORNERED || glyph === undefined) continue;
    const counts = game.words?.statusCounts?.[id];
    out.push({ key: `status-${id}`, glyph, n: counts === "none" ? null : counts === "adds" ? `+${n}` : n, tip: statusWords(id, n, countedWhy(game, e?.enemy)), attrs: { "data-status-of": fig, "data-status": glyph, ...signThing(id) } });
  }
  for (const m of signs) out.push({ key: m.key, now: true, glyph: m.glyph, n: m.n, tip: m.tip, attrs: { "data-sign": m.glyph, "data-sign-on": fig, "data-preview": "" }, tone: "warn" });
  if (pick !== null) out.push({ key: "pick", glyph: "pick", n: null, tip: pickWords(pick), attrs: { "data-pick": pick, "data-pick-of": fig }, tone: "his" });
  const told = breakPreview(x, preview, calming);
  if (preview !== null && told !== null && told.mark !== "fright") {
    const tip = { title: told.title, line: told.line };
    const attrs = { "data-preview": "", ...(preview.inCage && !x.inCage ? { "data-runs-in": fig } : {}) };
    // An exact break is told by the gate at the end of its Fright (phone/play.tsx), and what the card puts on its push or
    // takes off it by the push's own sign (as asked, 2026-12-23: one sign for one thing).
    if (told.mark === "runs") out.push({ key: "forecast", glyph: "runs", n: null, tip, attrs });
    else if (told.mark !== "exact" && preview.push !== x.push) out.push({ key: "forecast", glyph: "push", n: `→${preview.push}`, tip, attrs, ...(told.mark === "panic" ? { tone: "warn" as const } : {}) });
  }
  return out.map((c) => (c.key === "block" ? c : { ...c, tip: tipOf(x.name, c.tip) }));
}

/** The rows a thing's column lists for its chips: each chip's words. */
export const chipRows = (chips: readonly LineChip[]): readonly Listed[] => chips.map((c) => ({ title: c.tip.title, line: c.tip.line }));

// ---- a card's marks on its tab ------------------------------------------------------------------------------------

/** The size of a tab's marks and the gap between two, in px. */
const MARK_PX = 11;
const MARK_GAP = 4;
/** Between a number that stands alone and the Loud, which is at the tab's other end. */
const ALONE_GAP = 1;
const gapOf = (marks: number): number => (marks > 1 ? MARK_GAP : ALONE_GAP);

/** How wide a tab's mark stands: its glyph, what it writes, and what a scaler counts. */
const markW = (x: CardNumber): number => MARK_PX + (x.n === null ? 0 : 1 + textW(chipNumber(x), MARK_PX)) + (x.per === undefined ? 0 : 1 + MARK_PX);

/**
 * What a card does, as its tab shows it in `w` px beside its Loud: its first `most` acts, a scaler's with what it counts
 * (table.tsx `chipNumber`). Where they do not all stand, one with no number goes first, then the last, down to `least`. Regression (the
 * coordinator's look, 2026-12-21): a tab wrote a scaler's number alone, so Mic Drop, a card for every 8 panic, read as
 * "draw 8", and Shake It Off's Fright, once the panic, as 100.
 */
export function tabMarks(numbers: readonly CardNumber[], loud: number | null, w: number, most: number, least = 1): readonly CardNumber[] {
  const kept = numbers.slice(0, most);
  const room = w - (loud === null ? 0 : MARK_PX + 1 + textW(String(loud), MARK_PX));
  while (kept.length > least && kept.reduce((sum, x) => sum + markW(x) + MARK_GAP, -MARK_GAP) > room - (loud === null ? 0 : gapOf(kept.length))) {
    const bare = kept.findLastIndex((x) => x.n === null);
    kept.splice(bare < 0 ? kept.length - 1 : bare, 1);
  }
  return kept;
}

/** A number its count makes now, underlined: the mark that moves among those printed (a desk's chips wear it too). */
const NOW_MARK: CSSProperties = { borderBottom: "1.5px solid currentColor", paddingBottom: 1 };

/** A chip's number: its count's underlined, and one that is not the number printed in the colour of more or of less (the shell's `.card-now`). */
export function ChipNumber(props: { readonly x: CardNumber }) {
  const { x } = props;
  return x.by !== undefined ? <span className="card-now" data-by={x.by}>{chipNumber(x)}</span> : x.now === true ? <span style={NOW_MARK}>{chipNumber(x)}</span> : <>{chipNumber(x)}</>;
}

/** The foot of a card's tab, `w` px wide: its marks and, at the end, its Loud (null: none; `struck`: the card makes no noise now), each on `paper` where a picture is behind them. */
export function TabMarks(props: { readonly numbers: readonly CardNumber[]; readonly loud?: number | null; readonly struck?: boolean; readonly w: number; readonly most: number; readonly least?: number; readonly paper?: CSSProperties | undefined }) {
  const loud = props.loud ?? null, marks = tabMarks(props.numbers, loud, props.w, props.most, props.least);
  return (
    <span aria-hidden="true" style={{ display: "flex", alignItems: "center", gap: gapOf(marks.length), fontSize: MARK_PX, lineHeight: 1, whiteSpace: "nowrap" }}>
      {marks.map((x, i) => (
        <span key={i} data-card-number={x.glyph} data-now={x.now} style={{ display: "inline-flex", alignItems: "center", gap: 1, ...props.paper }}>
          <Glyph name={x.glyph} size={MARK_PX} />
          <ChipNumber x={x} />
          {x.per !== undefined && <Glyph name={x.per} size={MARK_PX} />}
        </span>
      ))}
      {loud !== null && (
        <span data-tab-loud={loud} style={{ display: "inline-flex", alignItems: "center", gap: 1, marginLeft: "auto", ...props.paper }}>
          <span style={{ position: "relative", display: "inline-flex" }}>
            <Glyph name="loud" size={MARK_PX} />
            {props.struck === true && <Struck />}
          </span>
          {loud}
        </span>
      )}
    </span>
  );
}
