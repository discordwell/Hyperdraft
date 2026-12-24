// harrow_pool.ts: Harrow's cards as the list check_pool.py reads. What each supplies and what it reads come from the
// card's own data; its job, in a few words, from docs/yard/four-dollars/cards-jobs.txt ("Name|job", one a line).
//
//   node tools/pool/harrow_pool.ts > /tmp/pool.json        (in yard/)
//   python3 tools/pool/check_pool.py /tmp/pool.json --keywords=exhaust,drink,pocket,both \
//     --given=boot,len,lip,key,book,symbols-in-hand,who-swing,cards-played,kill,floor,turn,enemie,comingin,paired,hunch
//
// Given: what every fight has without a card (who is about to swing, who comes in), and what the draw and the pitch make
// by themselves (a Paired card, a Hunch). check_pool.py takes a plural's s off a tag.

import { readFileSync } from "node:fs";
import type { Amount, CardDef, Condition, Count, Effect, Trigger } from "../../packages/core/src/index.ts";
import { cardText, upgradeText } from "../../packages/core/src/text/render.ts";
import { withVoice } from "../../packages/core/src/text/grammar.ts";
import { DECK_KINDS } from "../../packages/content-noir/src/deck-kinds.ts";
import { noir } from "../../packages/content-noir/src/index.ts";

const JOBS = new URL("../../../docs/yard/four-dollars/cards-jobs.txt", import.meta.url);
const jobs = new Map(readFileSync(JOBS, "utf8").split("\n").filter((l) => l.includes("|")).map((l) => l.split("|", 2) as [string, string]));

/** What a count reads, as a tag; a count not named here is its own tag. */
const READS: Readonly<Partial<Record<Count["count"], string>>> = {
  differentStatusesOn: "status", windowSize: "window", scriedThisEncounter: "window", pairedInHand: "paired", exhausted: "exhausted", drunk: "drink",
  filledSteps: "fill", playedThisTurn: "cards-played", spentThisEncounter: "pitch", aboutToAttack: "who-swings",
  drinksThisEncounter: "drink", onEnemies: "status", quiet: "hesitate", blows: "who-swings", blow: "who-swings", tookFromYou: "who-swings",
  stepsLeft: "steps-left", symbolsOnCase: "fill", inHand: "hand",
};
const countTag = (c: Count): string => {
  if (c.count === "statusStacks") return c.status;
  if (c.count === "differentSymbols") return c.in === "window" ? "window" : "symbols-in-hand";
  if (c.count === "playedThisTurn" && c.only !== undefined) return "drink";
  return READS[c.count] ?? c.count;
};
const HOOKS: Readonly<Partial<Record<Trigger["on"], string>>> = {
  hunch: "hunch", scried: "window", cardSpent: "pitch", cardDrawnPaired: "paired", pairedPlayed: "paired", drinkPlayed: "drink", cardMissed: "drink",
  enemyDefeated: "kill", anyStepFilled: "fill", playerStepFilled: "fill", enemyAttacked: "who-swings", floor: "floor",
};

function tagsOf(c: Exclude<CardDef, { type: "junk" }>): { readonly makes: Set<string>; readonly reads: Set<string> } {
  const makes = new Set<string>(c.symbols), reads = new Set<string>();
  const amount = (a: Amount): void => void (typeof a === "object" && reads.add(countTag(a.of)));
  const condition = (x: Condition | null): void => {
    if (x === null) return;
    if (x.cond === "compare") reads.add(countTag(x.of));
    if (x.cond === "paired") reads.add("paired");
    if (x.cond === "targetDefeated") reads.add("kill");
    if (x.cond === "targetAboutToAttack") reads.add(x.is ? "who-swings" : "hesitate");
    if (x.cond === "targetHurt") reads.add("damage");
  };
  const walk = (effect: Effect): void => {
    for (const op of effect)
      switch (op.op) {
        case "applyStatus":
          amount(op.stacks);
          if (op.target.sel === "player") break;
          makes.add(op.status);
          makes.add("status");
          break;
        case "gainGrit": makes.add("grit"); amount(op.n); break;
        case "block": makes.add("block"); amount(op.amount); break;
        case "damage":
          makes.add("damage");
          amount(op.amount);
          if (op.times !== 1) reads.add("grit");
          amount(op.times);
          break;
        case "draw": makes.add("draw"); amount(op.n); break;
        case "drawUntil": makes.add("draw"); reads.add("symbols-in-hand"); break;
        case "scry": case "topdeck": makes.add("window"); break;
        case "gainEnergy": if (typeof op.n !== "number" || op.n > 0) makes.add("energy"); amount(op.n); break;
        case "fill": makes.add("fill"); amount(op.n); break;
        case "hunch": makes.add("hunch").add("fill"); break;
        case "changeIntent": makes.add("hesitate"); break;
        case "pin": makes.add("fill"); reads.add("kill"); break;
        case "call": makes.add("who-comes"); break;
        case "sleepOn": makes.add("fill"); reads.add("pitch"); break;
        case "goad": makes.add("who-swings"); break;
        case "turnAround": makes.add("hesitate").add("damage"); break;
        case "drink": makes.add("drink"); break;
        case "setPaired": makes.add("paired"); break;
        case "exhaustFromHand": makes.add("exhausted"); break;
        case "spendLimit": if (op.delta > 0) makes.add("pitch"); break;
        case "changePlaces": makes.add("pitch").add("energy"); reads.add("energy"); break;
        case "spendBeside": makes.add("pitch"); break;
        case "takeSymbols": reads.add("fill"); break;
        case "putSymbolsBack": makes.add("fill"); break;
        case "giveBoth": makes.add("pitch"); break;
        case "spread": makes.add("status"); reads.add("status"); break;
        case "twice": makes.add("cards-played"); break;
        case "comeBack": makes.add("cards-played"); break;
        case "takeGrit": makes.add("grit"); break;
        case "bleedNow": makes.add("damage"); reads.add("bleeding"); break;
        case "soberUp": reads.add("drink"); break;
        case "thisTurn": makes.add(op.rule === "both" ? "pitch" : op.rule); break;
        case "if": condition(op.cond); walk(op.then); walk(op.else); break;
        case "delay": walk(op.effect); break;
      }
  };
  walk(c.base.effect);
  walk(c.base.spent ?? []);
  if (c.base.keywords.includes("exhaust")) makes.add("exhausted");
  if (c.type === "habit") {
    for (const t of c.base.passives.triggers) {
      condition(t.when);
      walk(t.effect);
      if (t.on === "statusApplied") reads.add(t.status ?? (t.to === "enemy" ? "status" : "grit"));
      else if (HOOKS[t.on] !== undefined) reads.add(HOOKS[t.on]!);
    }
    const statics = JSON.stringify(c.base.passives.statics);
    for (const [says, tag] of [[/hunch/i, "hunch"], [/"paired"/, "paired"], [/status/i, "status"], [/blockStays/, "block"], [/"bribe"/, "pitch"]] as const) if (says.test(statics)) reads.add(tag);
  }
  return { makes, reads };
}

const tc = withVoice({ game: noir, combat: null }, "you");
const list = (Object.values(noir.content.cards) as readonly CardDef[]).flatMap((c) => {
  const job = jobs.get(c.name);
  if (job === undefined || c.type === "junk") return [];
  const { makes, reads } = tagsOf(c);
  const reward = c.rarity !== "starter" && c.rarity !== "special";
  return [{
    key: c.id, name: c.name, kind: "trick", rarity: reward ? c.rarity : "starter", colours: [], cost: { generic: c.base.cost }, upgrade_cost: { generic: c.upgraded.cost },
    text: cardText(tc, c, false), upgrade: upgradeText(tc, c), job, enables: [...makes], wants: [...reads], builds: DECK_KINDS.filter((k) => k.cards.includes(c.id)).map((k) => k.id),
  }];
});
console.log(JSON.stringify(list, null, 1));
