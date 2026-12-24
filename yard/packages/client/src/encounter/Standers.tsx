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
import { stepsOf } from "./beats.ts";
import type { IntentContext } from "./chips.ts";
import type { EncounterModel, Extra } from "./model.ts";
import { patternTip } from "./Pattern.tsx";
import { at } from "./place.ts";
import type { Rect } from "../shared/layout/screens.ts";
import { overlaps } from "../shared/layout/screens.ts";
import { lineOver } from "./Says.tsx";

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
  const tip = useTip(waiting ? { ...words, page: `e:${e.id}`, press: "Press for its wiki page.", extra: patternTip(pattern, null, Math.min(1, m.layout.u) * 0.8, ctx) } : { ...words, page: "t:bystander" }, { reduced: props.reduced, acts: waiting });
  const named = useNamedOnce(!waiting && isProperName(e.name) ? e.id : null);
  // A thin figure is tapped as a tap's width on a phone (its box is placed absolutely, so the pad needs no style).
  const pad = useTapPad(true);
  return (
    <>
      {named && <NameLabel who={e.id} name={e.name} size={nameSize(m)} style={nameAt(m, e)} />}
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

/** Two people nearer than this on a phone, and their names would run into each other. */
const CROWDED = 84;

const nameSize = (m: EncounterModel): number => 13 * Math.max(1, m.layout.u);

/**
 * A first meeting's name under its feet; on a phone set right of the left column where it would stand under the piles
 * (verify r1: Bridget's name under the draw pile), and every second one of a crowd stands a line higher, over the shoes:
 * five along a wall are nearer each other there than their names are long. The odd rule's line lies over the shoes
 * through the first turn, so a name it would cover stands on it.
 */
function nameAt(m: EncounterModel, e: Extra): CSSProperties {
  const col = m.layout.leftColumn;
  const phone = m.layout.phone === true;
  const size = nameSize(m);
  const half = (e.name.length * size) / 4 + 6;
  const aside = phone && e.feet.x - 48 < col.x + col.w;
  const others = phone && !aside ? m.extras.filter((x) => x !== e && x.kind === "person") : [];
  const up = others.some((x) => Math.abs(x.feet.x - e.feet.x) < CROWDED) && others.filter((x) => x.feet.x < e.feet.x).length % 2 === 1 ? 20 : 0;
  const line = lineOver(m, aside ? col.x + col.w + 6 + half : e.feet.x, half);
  // Whoever owes you one stands over the shoes of whoever is with you, and the name goes over them.
  const cards = m.layout.favors.filter((r) => Math.abs(r.x + r.w / 2 - e.feet.x) < r.w / 2 + half);
  const owed = cards.length === 0 ? null : Math.min(m.layout.favorsHead?.y ?? Infinity, ...cards.map((r) => r.y));
  const top = Math.min(e.feet.y + 6, ...[line, owed].map((y) => (y === null ? Infinity : y - size * 1.1 - 2))) - up;
  return { position: "absolute", top, zIndex: 1, ...(aside ? { left: col.x + col.w + 6 } : { left: e.feet.x, transform: "translateX(-50%)" }) };
}

export function Standers(props: { readonly m: EncounterModel; readonly reduced: boolean }) {
  const l = props.m.layout;
  const extras = props.m.extras;
  return (
    <>
      {extras.map((e, i) => (
        <Stander key={e.key} m={props.m} e={e} box={inView(e.box, l.phone === true ? [l.runBar, l.leftColumn, ...l.enemyPlates, l.playerPlate, ...extras.slice(i + 1).map((x) => x.box)] : [l.runBar])} reduced={props.reduced} />
      ))}
    </>
  );
}
