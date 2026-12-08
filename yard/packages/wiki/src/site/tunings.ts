// The tunings page (BRIEF 5.11, 2026-12-06: "let me play both the loose and the extra loose ones"): which named
// tuning the wiki's numbers are for, and every number another tuning changes, cards and relics shown in the text each
// tuning prints. Read from the game's tunings (core tunings.ts), so nothing here names a card.

import type { CardDef, CaseDef, Game, NamedTuning, PatternDef, RelicDef, TextCtx } from "@yard/core";
import { actionText, cardText, contentAt, enemyDef, namedTuningOf, relicText, withNamedTuning } from "@yard/core";
import type { Model } from "../model.ts";
import { esc, page, table } from "./html.ts";

/** The sentence every page's footer carries: the tuning this build's numbers are for. Empty for a game with none. */
export function tuningNote(game: Game): string {
  const t = namedTuningOf(game);
  if (t === null || game.tunings === undefined || game.tunings.list.length < 2) return "";
  const others = game.tunings.list.filter((x) => x.name !== t.name).map((x) => x.title);
  return `The numbers here are the ${t.title} tuning's. ${others.join(" and ")} changes some of them: see Tunings.`;
}

type Row = readonly [string, string, string];

const tc = (g: Game): TextCtx => ({ game: g, combat: null });

/**
 * The changed actions of a pattern as the game prints them ("Interest: the Ragman gains 2 Grit"), read from the set
 * paths under `prefix` (`<prefix>.pattern.actions.<n>.…`); any other path under it as itself. teeth-check
 * (2026-12-07): the loft's interest and the Ragman's Grit read as content paths here, not as what they do.
 */
function patternRead(g: Game, pattern: PatternDef | null, prefix: string, sets: readonly string[], actor: "enemy" | "scene"): string[] {
  const parts: string[] = [];
  const done = new Set<number>();
  for (const p of sets) {
    const m = new RegExp(`^${prefix.replace(/\./g, "\\.")}\\.pattern\\.actions\\.(\\d+)\\.`).exec(p);
    const action = m === null || pattern === null ? undefined : pattern.actions[Number(m[1])];
    if (action === undefined) parts.push(`${p.slice(prefix.length + 1)} ${JSON.stringify(contentAt(g.content, p))}`);
    else if (!done.has(Number(m![1]))) {
      done.add(Number(m![1]));
      parts.push(actionText(tc(g), action, actor));
    }
  }
  return parts;
}

/** What a tuning changes, a row a thing: its name, and how it reads in `from` and in `to`. */
function changes(from: Game, to: Game, t: NamedTuning): Row[] {
  const rows: Row[] = [];
  const seen = new Set<string>();
  const scenes = new Map<string, { scene: string; cases: string[]; from: string; to: string }>();
  for (const path of Object.keys(t.sets)) {
    const [kind, id, part] = path.split(".");
    if (kind === "cases" && part === "scene") {
      // A Scene that one tuning changes alike in several cases is one row (the loft in its three boss cases).
      const sets = Object.keys(t.sets).filter((p) => p.startsWith(`cases.${id}.scene.`));
      const read = (g: Game) => patternRead(g, g.content.cases[id as CaseDef["id"]]!.scene.pattern, `cases.${id}.scene`, sets, "scene").join("; ");
      const c = from.content.cases[id as CaseDef["id"]]!;
      const row = { from: read(from), to: read(to) };
      const k = `${c.scene.name}|${row.from}|${row.to}`;
      const had = scenes.get(k);
      if (had === undefined) scenes.set(k, { scene: c.scene.name, cases: [c.name], ...row });
      else if (!had.cases.includes(c.name)) had.cases.push(c.name);
      continue;
    }
    const key = kind === "cards" || kind === "relics" || kind === "enemies" ? `${kind}.${id}` : path;
    if (seen.has(key)) continue;
    seen.add(key);
    if (kind === "cards") {
      const a = from.content.cards[id as CardDef["id"]]!;
      const b = to.content.cards[id as CardDef["id"]]!;
      const both = (g: Game, d: CardDef) => (d.type === "junk" ? cardText(tc(g), d, false) : `${d.rarity}. Costs ${d.base.cost}: ${cardText(tc(g), d, false)} Upgraded, costs ${d.upgraded.cost}: ${cardText(tc(g), d, true)}`);
      rows.push([`Card: ${a.name}`, both(from, a), both(to, b)]);
    } else if (kind === "relics") {
      const a = from.content.relics[id as RelicDef["id"]]!;
      const b = to.content.relics[id as RelicDef["id"]]!;
      rows.push([`Relic: ${a.name}`, `${a.rarity}. ${relicText(tc(from), a)}`, `${b.rarity}. ${relicText(tc(to), b)}`]);
    } else if (kind === "enemies") {
      const a = enemyDef(from.content, id as Parameters<typeof enemyDef>[1]);
      const b = enemyDef(to.content, id as Parameters<typeof enemyDef>[1]);
      const sets = Object.keys(t.sets).filter((p) => p.startsWith(`enemies.${id}.`) && p !== `enemies.${id}.hp`);
      const read = (g: Game, d: typeof a) => [`HP ${d.hp}.`, patternRead(g, d.pattern, `enemies.${id}`, sets, "enemy").join("; ")].join(" ").trim();
      rows.push([`Enemy: ${a.name}`, read(from, a), read(to, b)]);
    } else rows.push([path, JSON.stringify(contentAt(from.content, path)), JSON.stringify(contentAt(to.content, path))]);
  }
  for (const s of scenes.values()) rows.push([`Scene: ${s.scene} (${s.cases.join(", ")})`, s.from, s.to]);
  return rows;
}

/** The tunings page, or null for a game with fewer than two tunings: each tuning beside the default, thing by thing. */
export function tuningsPage(model: Model): string | null {
  const game = model.game;
  const here = namedTuningOf(game);
  if (here === null || game.tunings === undefined || game.tunings.list.length < 2) return null;
  const list = game.tunings.list;
  const base = withNamedTuning(game, list[0].name);
  const sections = list
    .slice(1)
    .map((t) => {
      const rows = changes(base, withNamedTuning(game, t.name), t);
      return `<section><h2>${esc(t.title)}</h2><p>${esc(t.about)} It changes ${rows.length} things.</p>${table(`tuning-${t.name}`, ["What", list[0].title, t.title], rows.map((r) => r.map(esc)))}</section>`;
    })
    .join("\n");
  const intro = list.map((t) => `<li><b>${esc(t.title)}</b>${t.name === here.name ? " (this wiki's numbers)" : ""}: ${esc(t.about)}</li>`).join("");
  return page({ path: "tunings.html", title: "Tunings", crumbs: [], kind: "The game's named tunings", lede: esc(tuningNote(game)), body: `<ul>${intro}</ul>\n${sections}` });
}
