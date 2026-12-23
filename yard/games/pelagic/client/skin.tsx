import type { CardFace, Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";
import { marks, pearlCount, type Mark } from "../skin/marks.ts";
import { p, water } from "../skin/palette.ts";
import { BodyNumbers } from "./body.tsx";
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

/**
 * The cost's marks: the pearl with its amount beside it over a row of the colours' marks (the packet's section 6). Its
 * width is about the shell's own disc's, so a face's name keeps its room: at 14 px marks the block was 27 px wide and
 * "Rockfish" was cut beside it on a narrow face (the slice's fixer, 2026-12-20).
 */
const COST_MARK = 12;

function cost(face: CardFace) {
  const head = headOfFace(face);
  if (!head?.cost || head.kind === "source") return null;
  const { generic, pips } = head.cost;
  const colours = pipsOf(head.cost);
  const words = generic ? [`${generic} mana`] : [];
  for (const c of new Set(colours)) words.push(`${pips[c]} ${title(c)}`);
  if (head.free) words.push("nothing now");
  if (!words.length) return null;
  return <span data-cost="" aria-label={`costs ${words.join(" and ")}${head.less ? ", less than its card says" : ""}`} style={{
    display: "inline-flex", flexDirection: "column", alignItems: "center", flex: "none",
    background: p.ink, color: p.paper, borderRadius: 5, fontSize: "var(--pg-cost, 13px)", fontWeight: 800,
    lineHeight: 1, padding: 1, gap: 1, ...(head.less ? { boxShadow: `0 0 0 1.5px ${p.ink}, 0 0 0 4px var(--game-grown)`, margin: "0 4px 0 3px" } : {}),
  }}>
    {(generic > 0 || head.free) && <span style={{ display: "flex", alignItems: "center", gap: 1 }}>
      {mark("generic", COST_MARK)}{generic}
    </span>}
    {!!colours.length && <span style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", maxWidth: 2 * COST_MARK }}>
      {colours.map((c, i) => mark(c, COST_MARK, i))}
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

function band(face: CardFace, small = false) {
  const head = headOfFace(face);
  if (head?.body) {
    const { power, toughness, powerIs = "printed", toughnessIs = "printed" } = head.body;
    const grown = powerIs === "more" || toughnessIs === "more";
    if (small) return <span data-body={`${power}/${toughness}`} className="display" aria-label={`${power} power, ${toughness} toughness`} style={{ background: p.ink, color: grown ? p.leaf : p.paper, borderRadius: "0 0 0 5px", padding: "2px 3px 2px 4px", fontSize: "var(--pg-cost, 12px)", fontWeight: 800, lineHeight: 1, letterSpacing: 0, fontVariantNumeric: "tabular-nums" }}>{power}/{toughness}</span>;
    return <BodyNumbers n={{ power, toughness, powerIs, toughnessIs }} size={18} />;
  }
  // A source's picture is its colour already.
  if (head?.kind !== "source" || small) return null;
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
    // A creature's number that is more than the printed one, and one that is less (body.tsx).
    grown: p.leaf, "on-grown": p.ink, hurt: p.red, "on-hurt": p.foam,
    // Maren's life and the hunter's.
    hers: DRAW.hero, hunt: DRAW.enemy,
  },
  // The rarity's pearls stand in the top right corner, 9 px wide: the name keeps clear of them by that and no more.
  card: { cost, rarity, rarityRoom: () => 8, band, frame: "game" },
};

export const skins: SkinSet = { skins: [mat], pick: () => mat };
