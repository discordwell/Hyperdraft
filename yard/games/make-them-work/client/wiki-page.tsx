// The wiki on a page of its own, `wiki/` beside the game (packages/shell/src/wiki/own-page.tsx): the same dress, entries and pictures as in the
// game, and its cards drawn as the game's own pages have them.

import type { CardEntry, Entries } from "../../../packages/wiki/src/entries.ts";
import { bare } from "../../../packages/wiki/src/entries.ts";
import type { CardLook, Draw } from "../../../packages/shell/src/wiki/frame/draw.ts";
import { openWiki } from "../../../packages/shell/src/wiki/own-page.tsx";
import { glyphs } from "./glyphs.tsx";
import { CSS } from "./skin-wiki.tsx";
import { INK, SIGNS, skins } from "./skin.tsx";
import { Still } from "./stills.tsx";

const Sign = ({ name, size }: { readonly name: string; readonly size: number }) => ((g) => (g === undefined ? null : <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ display: "block" }} dangerouslySetInnerHTML={{ __html: g.svg }} />))(glyphs[name]);

/** From this width on a card has room for its sentence, and for how rare it is. */
const READS = 130;
/** How wide a letter of a name is, for one of its height: by that the longest word of a name stands whole. */
const LETTER = 0.56;
/** A card as the game's own pages have it: its cost, its name, what is drawn on it, how rare it is, and its sentence. */
function Paper({ c, tier, w }: { readonly c: CardEntry; readonly tier: number; readonly w: number }) {
  const t = c.tiers[tier] ?? c.tiers[0], better = tier > 0, reads = w >= READS, k = Math.min(1, w / 208), text = bare(t.text[0]!.text), px = Math.max(w < 180 ? 13 : 15, Math.round(17 - Math.max(0, text.length - 55) / 22)), sign = reads ? SIGNS[c.rarity ?? ""] : undefined;
  const pad = 6 * k, cost = Math.max(16, 28 * k), room = w - 2 * pad - cost - 10 - (sign === undefined ? 0 : 24), longest = Math.max(...t.name!.split(" ").map((x) => x.length));
  return (
    <div style={{ display: "flex", flexDirection: "column", position: "relative", height: "100%", overflow: "hidden", borderRadius: 7, border: `2px solid ${better ? INK.biro : INK.dark}`, background: INK.paper, color: INK.dark, padding: pad }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, minHeight: 42 * k, paddingRight: sign === undefined ? 0 : 24 }}>
        <span style={{ flex: "none", display: "grid", placeItems: "center", width: cost, height: cost, borderRadius: "50%", background: INK.dark, color: INK.paper, font: `700 ${Math.round(cost * 0.64)}px/1 var(--font-display)` }}>{t.cost}</span>
        <span style={{ font: `400 ${Math.min(Math.max(13, 19 * k), room / (LETTER * longest)).toFixed(1)}px/1.02 var(--font-display)`, textTransform: "uppercase", color: better ? INK.biro : INK.dark }}>{t.name}</span>
      </div>
      {sign !== undefined && <svg aria-hidden="true" width="20" height="20" viewBox="-3 -3 30 30" style={{ position: "absolute", right: 5, top: 5, borderRadius: 3, background: `var(--rarity-${c.rarity})` }}><path d={sign} fill={INK.paper} fillRule="evenodd" /></svg>}
      <span style={{ position: "relative", flex: reads ? "none" : 1, height: reads ? Math.round(w * 0.52) : undefined, margin: "4px 0", overflow: "hidden" }}><Still pic={`c:${c.id}`} w={w} h={w * 0.52} fit="cover" /></span>
      {reads && <span style={{ flex: 1, display: "grid", placeItems: "center", textAlign: "center", fontSize: px, lineHeight: 1.24, textWrap: "balance" }}>{text}</span>}
    </div>
  );
}

function drawing(e: Entries): Draw {
  const cards = new Map(e.cards.map((c) => [c.id, c]));
  return {
    Card: ({ id, tier, w }: CardLook) => ((c) => (c === undefined ? null : <Paper c={c} tier={tier} w={w} />))(cards.get(id)),
    shape: 1 / 1.4,
    tiers: (id) => cards.get(id)?.tiers.length ?? 0,
    Pic: Still,
    Sign,
  };
}

void openWiki({
  game: "make-them-work", skin: skins.skins[0], draw: drawing, beside: <a href="?start=great">Watch a great turn</a>,
  css: `${CSS}\n.wk-root .wk-hole { background: url("wiki/pics/opens/1.png") 20% 60% / cover; image-rendering: pixelated; }`,
});
