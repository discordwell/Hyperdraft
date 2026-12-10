// The picture a string stands on, in a clause: the story plan's own words for a panel (STORY.md's cutscene tables and
// art-list.md), the art tables' words for a place (`place`), a hub picture (`asks`), a picture of the words (`asks`) and
// a person (`name`), and the key itself when nothing describes it.

import { readFileSync } from "node:fs";
import { HUB } from "../../games/four-dollars/art/hub.ts";
import { PEOPLE, VOICES } from "../../games/four-dollars/art/people.ts";
import { PANEL_SCENES, PLATE_SCENES } from "../../games/four-dollars/art/scenes.ts";
import { WORDS_PANELS } from "../../games/four-dollars/art/words.ts";

/** A key with dots for slashes: `panel/intro/city` and `panel.intro.city` are one picture. */
const dotted = (key: string): string => key.replace(/\//g, ".");

/** The first clause of a description, cut at its first semicolon or full stop, with no "Scene:" before it. */
export const firstClause = (s: string): string => {
  const t = s.replace(/^Scene:\s*/, "").trim();
  const cut = t.search(/[;.](\s|$)/);
  return (cut === -1 ? t : t.slice(0, cut)).trim();
};

/** Panels as the plan describes them: "`panel.a1.book` (kept): the loft after the fight, ..." in a table cell or a list. */
function planPanels(paths: readonly string[]): Map<string, string> {
  const out = new Map<string, string>();
  for (const path of paths) {
    const text = readFileSync(path, "utf8");
    for (const m of text.matchAll(/`((?:panel|office\.prop|person|scene|char|relic)\.[\w.]+)`(?:, or `[\w.]+`[^(|]*)?\s*\(([^)]*)\):\s*([^|\n]+)/g)) {
      const key = m[1]!;
      if (out.has(key)) continue;
      out.set(key, firstClause(m[3]!));
    }
  }
  return out;
}

export type Pictures = { readonly of: (key: string | null | undefined) => string | null; readonly person: (id: string) => string };

export function pictures(storyMd: string, artListMd: string): Pictures {
  const plan = planPanels([storyMd, artListMd]);
  const hubAsk = (key: string): string | null => {
    const asks = (HUB as Readonly<Record<string, { readonly asks?: string }>>)[key]?.asks;
    if (asks === undefined) return null;
    const colon = asks.indexOf(": ");
    return colon === -1 ? null : firstClause(asks.slice(colon + 2));
  };
  const person = (id: string): string => {
    const p = (PEOPLE as Readonly<Record<string, { readonly name: string }>>)[id] ?? (VOICES as Readonly<Record<string, { readonly name: string }>>)[id];
    return p?.name ?? id.replace(/_/g, " ");
  };
  const of = (key: string | null | undefined): string | null => {
    if (key === null || key === undefined) return null;
    const d = dotted(key);
    const planned = plan.get(d);
    if (planned !== undefined) return planned;
    const place = (PLATE_SCENES as Readonly<Record<string, { readonly place?: string }>>)[key]?.place;
    if (place !== undefined) return place;
    const hub = hubAsk(key);
    if (hub !== null) return key === "office/base" ? `Augie's office (${hub})` : hub;
    // The words' pictures (W13): a close's found thing, a lead card's own picture, a day off's close, by their asks.
    const words = WORDS_PANELS[key]?.asks;
    if (words !== undefined) return firstClause(words.slice(words.indexOf(": ") + 2));
    if (d.startsWith("bust.")) return `${person(d.slice(5))}'s portrait`;
    if (d.startsWith("person.")) return `${person(d.slice(7))}, standing in the picture`;
    if (d.startsWith("panel.")) {
      const scene = (PANEL_SCENES as Readonly<Record<string, { readonly scene: string }>>)[d.slice(6)]?.scene;
      if (scene !== undefined) return firstClause(scene);
    }
    return key;
  };
  return { of, person };
}
