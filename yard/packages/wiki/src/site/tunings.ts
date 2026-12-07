// The tunings page (BRIEF 5.11, 2026-12-06: "let me play both the loose and the extra loose ones"): which named
// tuning the wiki's numbers are for, and every number another tuning changes, cards and relics shown in the text each
// tuning prints. Read from the game's tunings (core tunings.ts), so nothing here names a card.

import type { CardDef, Game, NamedTuning, RelicDef, TextCtx } from "@yard/core";
import { cardText, contentAt, enemyDef, namedTuningOf, relicText, withNamedTuning } from "@yard/core";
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

/** What a tuning changes, a row a thing: its name, and how it reads in `from` and in `to`. */
function changes(from: Game, to: Game, t: NamedTuning): Row[] {
  const tc = (g: Game): TextCtx => ({ game: g, combat: null });
  const rows: Row[] = [];
  const seen = new Set<string>();
  for (const path of Object.keys(t.sets)) {
    const [kind, id] = path.split(".");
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
      const sets = Object.keys(t.sets).filter((p) => p.startsWith(`enemies.${id}.`));
      const read = (g: Game) => sets.map((p) => `${p.slice(`enemies.${id}.`.length)} ${JSON.stringify(contentAt(g.content, p))}`).join("; ");
      rows.push([`Enemy: ${a.name}`, `HP ${a.hp}. ${read(from)}`, `HP ${b.hp}. ${read(to)}`]);
    } else rows.push([path, JSON.stringify(contentAt(from.content, path)), JSON.stringify(contentAt(to.content, path))]);
  }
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
