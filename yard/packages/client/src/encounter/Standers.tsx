// Who is in the picture but not in the fight (rule 184; ui-v2 D12, D15; the
// owner, 2026-12-04, BRIEF 5.4: "If someone's mentioned in the background,
// like the maid or the landlady, they should have slight animation ... while
// still being clear that they're not interactable with"). The stage draws
// them; here each one's place is something to point at for its name and
// "Not in the fight.", with no ring, no plate and no action: the cursor stays
// an arrow, a click does nothing, and a card dropped on one goes back
// (drag.ts). The same words come by long-press and by keyboard focus. A
// figure of a wave still to come is an enemy: its tooltip shows its pattern
// and a click opens its panel, with its wiki page. A person's name shows at
// their feet the first time a profile meets them, and not again (BUILD-WORDS
// W9, 2026-12-09: "June Lacey on the bench at the left, a bystander with her
// name on her plate"); a role ("The landlady") never shows, the picture says it.

import type { CSSProperties } from "react";
import type { EnemyId } from "@yard/core";
import { useStore } from "../shared/app/context.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { useTapPad } from "../shared/ui/TapPad.tsx";
import { NameLabel, isProperName, useNamedOnce } from "../shared/ui/NameUnder.tsx";
import { useTextPx } from "../shared/theme/text.ts";
import { stepsOf } from "./beats.ts";
import type { IntentContext } from "./chips.ts";
import type { EncounterModel, Extra } from "./model.ts";
import { patternTip } from "./Pattern.tsx";
import { at } from "./place.ts";
import { roomSign } from "./ways.ts";
import { faceOf } from "../run/hub/note-place.ts";
import type { Rect } from "../shared/layout/screens.ts";
import { overlaps } from "../shared/layout/screens.ts";

/** ui-v2 section 4's words: a bystander, and a waiting figure. */
export function standerWords(e: Pick<Extra, "kind" | "name">): { readonly title: string; readonly line: string } {
  return { title: e.name, line: e.kind === "person" ? "Not in the fight." : "Not in the fight yet." };
}

/**
 * The part of a box a finger meets, with `over` drawn over it: for each part over it, the largest piece of the box
 * left above, below, left or right of that part. On a phone a stander stands partly under the run bar, the left
 * column, a plate or another stander (unit hermark-phone, verify r1: the landlady's middle under the piles, a waiting
 * foe's under the bar), so its press and its tap pad are the piece left in view. On a desk a wide window's figures
 * reach up under the run bar alone.
 */
export function inView(box: Rect, over: readonly Rect[]): Rect {
  let b = box;
  for (const o of over) {
    if (b.w <= 0 || b.h <= 0 || !overlaps(b, o)) continue;
    const pieces = [
      { x: b.x, y: b.y, w: b.w, h: o.y - b.y },
      { x: b.x, y: o.y + o.h, w: b.w, h: b.y + b.h - (o.y + o.h) },
      { x: b.x, y: b.y, w: o.x - b.x, h: b.h },
      { x: o.x + o.w, y: b.y, w: b.x + b.w - (o.x + o.w), h: b.h },
    ];
    b = pieces.reduce((best, q) => (q.w > 0 && q.h > 0 && q.w * q.h > best.w * best.h ? q : best), { x: b.x, y: b.y, w: 0, h: 0 });
  }
  return b;
}

function Stander(props: { readonly m: EncounterModel; readonly e: Extra; readonly box: Rect; readonly reduced: boolean }) {
  const store = useStore();
  const { m, e } = props;
  const words = standerWords(e);
  const waiting = e.kind === "waiting";
  // An enemy still to come shows its pattern as it would come in now, and a click opens its panel with its wiki page
  // (the owner's late notes, 2026-12-06, item 10: "only some enemies have the Wiki and the mouseover showing their
  // attack patterns"; it said "Not in the fight yet." and no more). It stays out of the fight: no ring, no aim.
  const pattern = waiting ? (store.currentSession()?.pattern({ of: "waiting", enemy: e.id as EnemyId, cast: e.cast }) ?? null) : null;
  const ctx: IntentContext = { actor: null, you: m.enc.statuses, meter: m.enc.meter, steps: stepsOf(m.enc.beats) };
  const tip = useTip(waiting ? { ...words, page: `e:${e.id}`, extra: patternTip(pattern, null, Math.min(1, m.layout.u) * 0.8, ctx) } : { ...words, page: "t:bystander" }, { reduced: props.reduced, acts: waiting });
  const named = useNamedOnce(!waiting && hasName(m, e) ? e.id : null);
  const his = useTextPx();
  // A thin figure is tapped as a tap's width on a phone (its box is placed absolutely, so the pad needs no style).
  const pad = useTapPad(true);
  return (
    <>
      {named && <NameLabel who={e.id} name={e.name} page="t:bystander" size={nameSize(m)} style={nameAt(m, e, his(nameSize(m)))} />}
      <div
        {...tip}
        role="img"
        aria-label={`${words.title}. ${words.line}`}
        data-stander={e.kind}
        data-stander-id={e.id}
        data-stander-key={e.key}
        data-due={waiting ? String(e.due) : undefined}
        onClick={waiting ? () => store.inspect({ kind: "waiting", key: e.key }) : undefined}
        style={at(props.box, { cursor: waiting ? "help" : "default", zIndex: 1 })}
      >
        {pad.node}
      </div>
    </>
  );
}

/** Two people nearer than this on a phone, and their names would run into each other at the normal size of the words. */
const CROWDED = 84;

/** How large the names stand at the normal size of the words. */
export const nameSize = (m: EncounterModel): number => (m.layout.phone === true ? 13 : 15.5) * Math.max(1, m.layout.u);

/**
 * Whether their face is in view, with nothing of the table over it: a name with nobody to see beside it is read as the
 * next man's. Regression (2026-12-24, a first player on a phone): Bridget's stood at the detective's feet, she herself
 * was behind his health, and he was taken to be called Bridget.
 */
function faceShows(m: Pick<EncounterModel, "layout">, e: Pick<Extra, "box">): boolean {
  const { layout: l } = m;
  const face = faceOf(e.box);
  return ![l.runBar, l.leftColumn, l.playerPlate, ...(l.health === undefined ? [] : [l.health])].some((r) => overlaps(face, r));
}

const hasName = (m: EncounterModel, e: Extra): boolean => isProperName(e.name) && faceShows(m, e);

/** Where the names of a first meeting stand, `size` large, whether or not he has met them before. */
export const namesAt = (m: EncounterModel, size: number): readonly Rect[] =>
  m.extras.flatMap((e) => {
    if (e.kind !== "person" || !hasName(m, e)) return [];
    const { left, top, transform } = nameAt(m, e, size);
    // About as wide as its letters are drawn.
    const w = e.name.length * size * 0.42 + 12;
    return [{ x: transform === undefined ? left : left - w / 2, y: top, w, h: size * 1.1 + 2 }];
  });

type NameAt = CSSProperties & { readonly left: number; readonly top: number };

/** How near the detective stands for a name at somebody's feet to be read as his, as a share of his height. */
const HIS = 0.45;

/**
 * A first meeting's name under its feet, or over its head where the detective stands beside them; on a phone set right of the left column where it would stand under the piles
 * (verify r1: Bridget's name under the draw pile), and every second one of a crowd stands a line higher, over the shoes:
 * five along a wall are nearer each other there than their names are long. So on a small desk (seen at 1024 by 768,
 * 2026-12-24: in the Midnight Incline three names in a row lay on one another). `size`: how large he has them.
 */
function nameAt(m: EncounterModel, e: Extra, size: number): NameAt {
  const { feet, height } = m.layout.augie;
  const byHim = (x: Extra): boolean => x.kind === "person" && Math.abs(feet.x - x.feet.x) < height * HIS;
  if (byHim(e)) {
    // Two of them there stand on one line over their heads, and each gives way by half of what the names run into each other.
    // Regression (a stranger on a phone, 2026-12-28): he went over to them for the last step, and it read OLD TUESDAY OSA QUILL.
    const wide = (x: Extra): number => x.name.length * size * 0.42 + 12;
    const aside = m.extras.filter((x) => x !== e && byHim(x)).reduce((sum, x) => sum + (Math.sign(e.feet.x - x.feet.x) * Math.max(0, (wide(e) + wide(x)) / 2 + 6 - Math.abs(e.feet.x - x.feet.x))) / 2, 0);
    const top = Math.max(m.layout.caseBand.y + m.layout.caseBand.h + 4, e.box.y - size * 1.1 - 8);
    // On a small phone that is as high as the first man's signs, and it ends before them.
    const first = m.layout.phone === true ? Math.min(...m.layout.chips.filter((c) => c.foot > top).map((c) => c.x)) - 4 - wide(e) / 2 : Infinity;
    return { position: "absolute", top, zIndex: 1, left: Math.min(Math.max(4, e.feet.x + aside), first), transform: "translateX(-50%)" };
  }
  const col = m.layout.leftColumn;
  const phone = m.layout.phone === true;
  const halfOf = (x: Extra): number => (x.name.length * size) / 4 + 6;
  const half = halfOf(e);
  const aside = phone && e.feet.x - 48 < col.x + col.w;
  const others = aside ? [] : m.extras.filter((x) => x !== e && x.kind === "person");
  const up = others.some((x) => Math.abs(x.feet.x - e.feet.x) < (phone ? (CROWDED * size) / 13 : half + halfOf(x))) && others.filter((x) => x.feet.x < e.feet.x).length % 2 === 1 ? size * 1.1 + (phone ? 5.7 : 8) : 0;
  // Whoever owes you one stands over the shoes of whoever is with you, and the name goes over them.
  const cards = m.layout.favors.filter((r) => Math.abs(r.x + r.w / 2 - e.feet.x) < r.w / 2 + half);
  const owed = cards.length === 0 ? null : Math.min(m.layout.favorsHead?.y ?? Infinity, ...cards.map((r) => r.y));
  // And so over the detective's plate, where that is at their feet (a phone has it under a witness stand), and the shield that stands out of it.
  const his = m.layout.playerPlate;
  const plate = overlaps(his, { x: e.feet.x - half, y: e.feet.y + 6, w: 2 * half, h: size * 1.1 + 2 }) ? his.y - 8 : Infinity;
  const low = Math.min(e.feet.y + 6, Math.min(owed ?? Infinity, plate) - size * 1.1 - 2) - up;
  // So it does over the room's sign where that is at their feet. Regression (2026-12-24, at a desk): half of ROSA QUILL lay under what her counter does.
  const sign = roomSign(m);
  const top = sign !== null && !aside && overlaps(sign, { x: e.feet.x - half, y: low, w: 2 * half, h: size * 1.1 + 2 }) ? sign.y - size * 1.1 - 4 : low;
  return { position: "absolute", top, zIndex: 1, ...(aside ? { left: col.x + col.w + 6 } : { left: e.feet.x, transform: "translateX(-50%)" }) };
}

export function Standers(props: { readonly m: EncounterModel; readonly reduced: boolean }) {
  const l = props.m.layout;
  const extras = props.m.extras;
  return (
    <>
      {extras.map((e, i) => (
        <Stander key={e.key} m={props.m} e={e} box={inView(e.box, l.phone === true ? [l.runBar, l.leftColumn, ...l.enemyPlates, l.playerPlate, ...extras.slice(i + 1).map((x) => x.box)] : [{ x: 0, y: -l.backdrop.h, w: l.backdrop.w, h: l.backdrop.h }, l.runBar])} reduced={props.reduced} />
      ))}
    </>
  );
}
