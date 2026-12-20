import type { CardFace, Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";
import { marks, pearlCount, type Mark } from "../skin/marks.ts";
import { p, water } from "../skin/palette.ts";
import { cardOfFace, coloursOf, headOfFace, pipsOf } from "./cards.tsx";

export const DRAW = {
  ...p, ground: p.deep, wall: p.ink, line: p.glow, hero: p.pink, enemy: p.hunt,
};

// A mark's key is given only where it stands in a list: two marks set side by side in the markup (a follower's strike
// and toughness) each keyed 0 drew React's duplicate-key error on every page with a follower's face (the slice's
// integrator, 2026-12-20, pnpm gfx's frames).
function mark(name: Mark, size: number, key?: number) {
  return <svg key={key} data-glyph={name} width={size} height={size} viewBox="0 0 24 24"
    aria-hidden="true" dangerouslySetInnerHTML={{ __html: marks[name] }} />;
}

const title = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function cost(face: CardFace) {
  const head = headOfFace(face);
  if (!head?.cost || head.kind === "source") return null;
  const { generic, pips } = head.cost;
  const colours = pipsOf(head.cost);
  const words = generic ? [`${generic} mana`] : [];
  for (const c of new Set(colours)) words.push(`${pips[c]} ${title(c)}`);
  if (!words.length) return null;
  return <span aria-label={`costs ${words.join(" and ")}`} style={{
    display: "inline-flex", flexDirection: "column", alignItems: "center", flex: "none",
    background: p.ink, color: p.paper, borderRadius: 6, fontSize: 14, fontWeight: 800,
    lineHeight: 1, padding: 1,
  }}>
    {generic > 0 && <span style={{ display: "flex", alignItems: "center", paddingRight: 2 }}>
      {mark("generic", 14)}{generic}
    </span>}
    {!!colours.length && <span style={{ display: "flex" }}>
      {colours.map((c, i) => mark(c, 14, i))}
    </span>}
  </span>;
}

function rarity(face: CardFace) {
  const count = pearlCount(face.rarity);
  return <span aria-label={face.rarity} style={{
    position: "absolute", right: 3, top: 2, background: p.ink, color: p.paper,
    borderRadius: 8, display: "flex", flexDirection: "column", padding: 1,
  }}>
    {Array.from({ length: count }, (_, i) => mark("rarity", 7, i))}
  </span>;
}

function band(face: CardFace) {
  const head = headOfFace(face);
  if (head?.body) {
    const { power, toughness } = head.body;
    return <span aria-label={`${power} power, ${toughness} toughness`}
      style={{ display: "flex", gap: 3, alignItems: "center", fontSize: 16, fontWeight: 750 }}>
      {mark("strike", 18)}{power}<span style={{ width: 6 }} />{mark("toughness", 18)}{toughness}
    </span>;
  }
  if (head?.kind !== "source") return null;
  const colours = coloursOf(cardOfFace(face) ?? "");
  return <span aria-label={colours.map(title).join(" or ")} style={{ display: "flex" }}>
    {colours.map((c, i) => mark(c, 21, i))}
  </span>;
}

const panel = { fill: p.ink, text: p.paper, frame: p.glow };
const mat: Skin = {
  id: "lime-mat",
  title: "The lime mat",
  tokens: {
    ink: p.ink, paper: p.paper, onPaper: p.ink, ground: p.deep, line: p.glow,
    shadow: p.ink, focus: p.light,
    hot: { fill: p.leaf, text: p.ink },
    button: panel, tip: panel, chip: panel,
    plate: {
      ...panel, trough: p.deep, back: p.ink,
      health: { hero: DRAW.hero, enemy: DRAW.enemy, boss: DRAW.boss },
    },
    card: {
      fill: p.paper, text: p.ink, frame: p.ink, back: panel,
      rarity: { starter: p.ink, common: p.ink, uncommon: p.plum, rare: p.cloak, special: p.wine },
    },
    stage: { keyline: null, flash: p.foam, pool: p.light, dark: p.ink, rim: p.core, shade: p.ink },
    frame: { page: p.deep, line: p.glow, mark: p.light, trough: p.ink, caption: panel },
  },
  fonts: {
    faces: { display: 'system-ui, sans-serif', body: 'system-ui, sans-serif', mono: 'Menlo, Consolas, monospace' },
    load: (fonts) => loadFaces(fonts, []),
  },
  game: {
    wall: p.scale, floor: water.blue.ground, sky: water.blue.high, block: p.lilac,
    deep: p.deep, hollow: p.ink, lit: p.light, glow: p.leaf, drift: p.drift, heat: p.heat,
  },
  card: { cost, rarity, rarityRoom: () => 10, band, frame: "game" },
};

export const skins: SkinSet = { skins: [mat], pick: () => mat };
