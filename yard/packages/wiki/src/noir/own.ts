// Her Mark's own words on its wiki's pages (own.ts `WikiOwn`): how its relics are offered, what its lead board hides,
// the rules its pages cite, its decks' names, its five symbols and Drunk's table. The builder prints them where any
// game's lines go; another game's are its own.

import { content } from "@yard/content-noir";
import type { ActionId, CaseId, EnemyId, EnemySlot, Game, Growth } from "@yard/core";
import { andList, drunkChances, drunkFree } from "@yard/core";
import type { Model } from "../model.ts";
import type { OwnPart, WikiOwn } from "../own.ts";
import { noirManual } from "./manual.ts";

/** Rule 165, which gives Drunk its chances: its section's page states them as a table, from the tuning the game runs on. */
const DRUNK_RULE = 165;

function drunkTable(model: Model): string {
  const t = model.game.content.tuning;
  const rows: string[] = [];
  for (let d = drunkFree(t) + 1; d <= t.drunkCap; d++) {
    const c = drunkChances(d, t);
    rows.push(`<tr><td>${d}</td><td>${c.miss / 100}%</td><td>${c.dead / 100}%</td></tr>`);
  }
  return `<table class="mini"><caption>Drunk as your turn starts</caption><thead><tr><th>Drunk</th><th>Attack misses</th><th>Symbols dead</th></tr></thead><tbody><tr><td>0 to ${drunkFree(t)}</td><td>0%</td><td>0%</td></tr>${rows.join("")}</tbody></table>`;
}

/** What a fight that gets ready has on the day it is walked into. */
function whenLine(g: Growth): string {
  const [from, to] = g.days;
  const [least, most] = g.healthBps.map((b) => b / 100);
  return `Up to day ${from} its people have ${least}% of their health, from day ${to} ${most}%${to - from > 1 ? ", and as much more each day between" : ""}.`;
}

type Line = { readonly line: string; readonly more?: string };
const whole = (s: Line): string => (s.more === undefined ? s.line : `${s.line} ${s.more}`);
/** What of it is otherwise on Hard: the line is said once where it is the same. */
const otherwise = (s: Line, hard: Line): string => (hard.line === s.line && hard.more !== undefined ? hard.more : whole(hard));

/** A fight's odd rule, as the fight says it at its start, and the day its people have grown by. */
function caseParts(id: string, game: Game): readonly OwnPart[] {
  const c = game.content.cases[id as CaseId];
  const room = c?.mech?.["case"] as { readonly says?: Line; readonly hard?: { readonly says?: Line } } | undefined;
  const says = room?.says, hard = room?.hard?.says;
  const onHard = hard === undefined ? [] : [`On Hard: ${says === undefined ? whole(hard) : otherwise(says, hard)}`];
  return [
    ...(says === undefined && hard === undefined ? [] : [{ title: "The odd rule", lines: [...(says === undefined ? [] : [whole(says)]), ...onHard] }]),
    ...(c?.grows === undefined ? [] : [{ title: "Early and late", lines: [whenLine(c.grows)] }]),
  ];
}

/** A move a foe makes before his order, on Hard (core `EnemySlot.hardAtIt`): as you walk in, or as he comes in later. */
const atItOnHard = (id: string, move: string): string | undefined => {
  const at = (slots: readonly EnemySlot[]): boolean => slots.some((s) => s.enemy === id && s.hardAtIt === move);
  const cases = Object.values(content.cases);
  if (cases.some((c) => at(c.enemies))) return "On Hard, on turn 1: ";
  const later = cases.filter((c) => at(c.waves.flatMap((w) => w.enemies))).map((c) => c.name);
  return later.length === 0 ? undefined : `On Hard, first of all in ${andList(later)}: `;
};

type Bids = { readonly id: string; readonly bid: ActionId; readonly bids: number; readonly instead: Readonly<Record<string, ActionId>> };

/** What somebody who bids against you does once the bids are made (mechanics `case/rooms/act3/lot.ts`): the order on the page is the one before. */
function enemyParts(id: string): readonly OwnPart[] {
  return Object.values(content.cases).flatMap((c): readonly OwnPart[] => {
    const rule = (c.mech?.["case"] as { readonly rule?: Bids } | undefined)?.rule;
    const swing = rule?.id === "lot" ? rule.instead[id] : undefined;
    if (rule === undefined || swing === undefined) return [];
    const name = (move: ActionId) => content.enemies[id as EnemyId]!.pattern.actions.find((a) => a.id === move)!.name;
    const both = andList(Object.keys(rule.instead).map((e) => content.enemies[e as EnemyId]!.name));
    return [{ title: "The last bid", lines: [`${both} go higher ${rule.bids} times between them. After that, ${name(swing)} replaces ${name(rule.bid)}.`] }];
  });
}

export const noirOwn: WikiOwn = {
  manual: noirManual,
  lines: {
    quickStart: "Play a card for its effect or spend it for symbols at no energy cost. Fill the last step to close the case, even if enemies are still standing.",
    relics: " Beat bosses for boss relics; a few of them may lie on a hard case's table too. Only the shop sells shop relics. Regular and Hard use the same relics.",
    cards: " Regular and Hard use the same cards.",
    // The legend of the rarity corners (the owner, 2026-12-06, BRIEF 5.14: "card rarity should have a visual indication").
    rarity: (c) => ` A card reward offers commons, uncommons and rares (rule ${c.refs([123])}); a boss offers only rares (rule ${c.refs([101])}).`,
    intents: (c) => `Damage here excludes statuses. In combat, intents include them (${c.rule(47)}). `,
    drawnAs: () => "Any of these may be the one you meet.",
    cases: (c) => `The lead board gives only hints (${c.rule(112)}). Open a case to see its leads, enemies, steps and rewards.`,
    caseFold: (act) => `Reveal Act ${act} leads, enemies, steps and rewards.`,
    people: "Find who appears in each case. You can only target people who fight.",
    examples: "Follow a fight, plan a day or compare rewards move by move.",
    called: atItOnHard,
  },
  deckNames: { starter: "Starter", bruiser: "Bruiser (boot)", legwork: "Legwork (lens)", grifter: "Grifter (lips)", fixer: "Fixer (key)", scholar: "Scholar (book)", bridge: "Bridges", drink: "Drinks", neutral: "Neutral", junk: "Junk" },
  symbols: ["boot", "lens", "lips", "key", "book"],
  ruleTables: { [DRUNK_RULE]: drunkTable },
  flagsRule: 103,
  caseParts,
  enemyParts,
};
