// The cards that stay in play, as tags inside the picture's border: the sign and the name of each, in rows along its upper edge
// on the desk, in one row on a phone. In a column at the left they lay over her face wherever something stands before her (a player, 2026-12-28). A tag lights as its card does something. Pointing at it says what the card does,
// and so does a press: the shell's own row (ui/InPlay.tsx) opens the rules at the card's page, over the fight.

import type { CSSProperties } from "react";
import type { CardFace, Rect } from "../../../packages/shell/src/game.ts";
import { PHONE, pressRoom } from "../../../packages/shell/src/theme/css.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { Fired } from "../../../packages/shell/src/ui/InPlay.tsx";
import { plaquesOf } from "../../../packages/shell/src/ui/InPlay.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { MoultView } from "../mechanics/moult.ts";
import type { Measure } from "./hand/lay.ts";

const H = 30, W = 34;
const LIT = "@keyframes m-tag { from { opacity: 1; transform: scale(1.18); } 40% { opacity: 1; } to { opacity: 0; transform: scale(1); } }";
const FRAME: CSSProperties = { position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center", height: H, boxSizing: "border-box", background: "var(--chip)", color: "var(--on-chip)", border: "var(--stroke) solid var(--chip-frame)", lineHeight: 1, whiteSpace: "nowrap" };

/** `n`: the number that holds now, where the card has one that changes. `signs`: there is no room for the names, and each is its sign, painted. */
function Tag(props: { readonly face: CardFace; readonly uids: readonly number[]; readonly n: number | null; readonly fired: Fired | null; readonly phone: boolean; readonly signs: boolean }) {
  const { face, uids, n, fired, phone, signs } = props;
  const name = `${face.title}${face.upgraded ? "+" : ""}`;
  const tip = useTip({ title: uids.length > 1 ? `${name}, ${uids.length} in play` : name, line: face.text }, { acts: false });
  return (
    <span {...tip} onClick={tip.onContextMenu} data-in-play="" data-card-uid={uids[0]} data-card-zone="inPlay" role="img" aria-label={`${name}, in play: ${face.text}`} style={{ display: "inline-flex", pointerEvents: "auto", ...(phone ? { ...pressRoom({ w: W, h: H }), flex: "0 1 auto", minWidth: W } : {}) }}>
      <span className="display" style={{ ...FRAME, ...(phone ? { gap: 4, minWidth: W, padding: signs ? "0 4px" : "0 6px 0 4px", fontSize: PHONE.text, letterSpacing: 0 } : { gap: 6, padding: "0 10px 0 6px", fontSize: "var(--fs-md)" }) }}>
        {face.glyph !== null && <Glyph name={face.glyph} size={phone && !signs ? 16 : 20} />}
        {!signs && <span style={{ display: "inline-flex", minWidth: 0 }}><span style={{ minWidth: 0, overflow: "hidden" }}>{face.title}</span>{face.upgraded && <i className="m-plus">+</i>}</span>}
        {uids.length > 1 && <span>×{uids.length}</span>}
        {n !== null && <span data-now="" style={{ flex: "none", fontSize: phone ? 17 : "var(--fs-xl)" }}>{n}</span>}
        {fired !== null && uids.includes(fired.uid) && <span key={fired.n} data-lit="" aria-hidden="true" style={{ position: "absolute", inset: -4, border: "3px solid var(--hot)", opacity: 0, animation: "m-tag .7s ease-out", pointerEvents: "none" }} />}
      </span>
    </span>
  );
}

type Plaque = ReturnType<typeof plaquesOf>[number];
/** A row of them, and how far it reaches. */
type Row = { readonly tags: readonly Plaque[]; readonly w: number };
/** They stand side by side as far as they may reach, and the rest below; on a phone all in one row. */
export function tagRows(faces: readonly CardFace[], reach: number, phone: boolean, measure: Measure): readonly Row[] {
  const tags = plaquesOf(faces), signs = phone && tags.length > 2, rows: Row[] = [];
  for (const t of tags) {
    const w = 40 + (signs ? 0 : measure(`${t.face.title}+`, 18, "pen")) + (t.uids.length > 1 ? 26 : 0), row = rows.at(-1);
    if (row !== undefined && (phone || row.w + 6 + w <= reach)) rows[rows.length - 1] = { tags: [...row.tags, t], w: row.w + 6 + w };
    else rows.push({ tags: [t], w });
  }
  return rows;
}
/** How far down they reach from their place. */
export const tagsTo = (rows: readonly Row[], phone: boolean): number => (rows.length === 0 ? 0 : phone ? H + 9 : rows.length * (H + 6));
/** What they take of the page, from their place on. */
export const tagsIn = (rows: readonly Row[], at: { readonly x: number; readonly y: number }, phone: boolean): readonly Rect[] => rows.map(({ w }, i) => ({ x: at.x, y: at.y + i * (H + 6), w, h: tagsTo([rows[i]!], phone) }));

export function Tags(props: { readonly rows: readonly Row[]; readonly most: MoultView["most"]; readonly fired: Fired | null; readonly phone: boolean; readonly style: CSSProperties }) {
  const { phone, fired, most, rows } = props, all = rows.reduce((n, r) => n + r.tags.length, 0);
  return (
    <div data-table="" data-region="in-play" data-zone="inPlay" role="group" aria-label="In play" style={{ position: "absolute", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 6, pointerEvents: "none", zIndex: "var(--z-live)", ...(phone ? { translate: "3px 6px" } : {}), ...props.style }}>
      <style>{LIT}</style>
      {rows.map(({ tags }) => (
        <div key={tags[0]!.uids[0]} style={{ display: "flex", gap: 6 }}>
          {tags.map((t) => <Tag key={t.uids[0]} {...t} n={most !== null && t.uids.includes(most.card as number) ? most.n : null} fired={fired} phone={phone} signs={phone && all > 2} />)}
        </div>
      ))}
    </div>
  );
}
