// The last day of a run lost, torn off the calendar and stood on Strand's table (../Room9.tsx): the place, and in it, in their
// own bodies, whoever felled him over him on one knee. The bodies are the page's, so a head may stand out over the paper.

import { useSnap, useStore } from "../../shared/app/context.tsx";
import { sound } from "../../audio/door.ts";
import type { RunView } from "@yard/core";
import { reachOf } from "../../shared/assets/shapes.ts";
import { useTip } from "../../shared/ui/Tip.tsx";
import { CasePicture } from "../LeadCard.tsx";
import { EndCount } from "../Streak.tsx";
import { useRow } from "../hub/parts.tsx";
import { caseOfDay, fatalDay, lastCase } from "../last-case.ts";
import PAPER from "../pocket/paper.webp";
import type { EndSize, OnPage } from "./EndPage.tsx";
import { AUGIE, felledBy } from "./who.ts";

/** Where the leaf stands on the page: from its right edge, on a phone clear of the corner's buttons and of the row under it; and its paper's edges round the picture. */
const LEAF = { right: 26, top: 78, phoneTop: 122, w: 832, h: 622, edge: 15, foot: 78 } as const;
/** When it is put down, and when his knee gives, in ms at Normal. */
export const LAID_MS = 160;
const KNEE_MS = 700;
/** The tallest and the least anybody is drawn in it, and the detective at most, upright. On a phone no head stands out over the paper, where the buttons are. */
const TALL = { most: 572, phone: 520, least: 210, his: 536 } as const;

export function leafAt(size: EndSize): { readonly x: number; readonly y: number; readonly w: number; readonly h: number } {
  return { x: size.w - LEAF.right - LEAF.w, y: size.phone ? LEAF.phoneTop : LEAF.top, w: LEAF.w, h: LEAF.h };
}

/** How far what Strand says stays from whoever felled him, who may point or swing at it, and how far in from the leaf's edge their reach stays on the other side. */
const CLEAR = { words: 14, edge: 24 } as const;

/**
 * Whoever felled him, and him before them. `words`: how far to the right what Strand says goes. Whoever would reach under it
 * stands further to the right, as far as the leaf has room. Regression (a player whom Royce beat, 2026-12-24): the words
 * lay over the hand he points with.
 */
export function useFallen(size: EndSize, words: number): { readonly people: readonly OnPage[]; /** How far to the right the page is free of whoever felled him. */ readonly free: number } {
  const store = useStore();
  const { profile, obs } = useSnap();
  const by = felledBy(store.game.content, profile.beatenBy);
  const at = leafAt(size);
  const floor = at.y + at.h - LEAF.foot - 26;
  const his = Math.min(TALL.his, by === null ? TALL.his : (size.phone ? TALL.phone : TALL.most) / by.share);
  const him: OnPage = { file: AUGIE.file, rest: AUGIE.file, faces: AUGIE.faces, then: { file: AUGIE.down, at: KNEE_MS }, x: at.x + (by === null ? 400 : 186), y: floor + 14, tall: his, name: "Augie Sloane", act: obs?.run.act ?? 1 };
  if (by === null) return { people: [him], free: words };
  const tall = Math.max(TALL.least, his * by.share);
  const reach = reachOf(by.file, tall);
  const x = Math.max(at.x + 446, Math.min(words + CLEAR.words + reach.left, at.x + at.w - CLEAR.edge - reach.right));
  return { people: [{ file: by.file, faces: by.faces, x, y: floor, tall, name: by.name }, him], free: x - reach.left - CLEAR.words };
}

export function Leaf(props: { readonly run: RunView; readonly size: EndSize }) {
  const store = useStore();
  const snap = useSnap();
  const { content } = store.game;
  const last = lastCase(snap.journal, content.economy.maxHp, true);
  const words = last === null ? { title: "", line: "" } : fatalDay(last);
  useRow(last === null ? 0 : 1, LAID_MS, 0, () => sound("leaf"));
  const tip = useTip(words);
  const at = leafAt(props.size);
  const id = last === null ? null : caseOfDay(content, last.name);
  return (
    <section className="end-leaf" data-region="account" style={{ left: at.x, top: at.y, width: at.w, height: at.h }}>
      <i className="end-paper" style={{ backgroundImage: `url(${PAPER})` }} />
      <span className="end-place" style={{ inset: `${LEAF.edge}px ${LEAF.edge}px ${LEAF.foot}px` }}>
        {id !== null && last !== null ? <CasePicture content={content} caseId={id} act={last.act} /> : null}
      </span>
      {last !== null && (
        <span {...tip} className="end-day" data-day-tile={last.day} data-fatal="true" role="img" aria-label={`${words.title}. ${words.line}`}>
          {last.day}
        </span>
      )}
      <EndCount end={snap.runEnd} />
    </section>
  );
}
