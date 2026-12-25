// play:foretold, throwaway: rooms with a hand laid by hand. node zz-pf-saves.ts > /tmp/pf-saves.json
import { writeFileSync } from "node:fs";
import { SCHEMA, contentHash, createLog, initialRun, observe, runTuning, seed, startEncounter } from "@yard/core";
import { noir } from "@yard/content-noir";

type Opts = { deck: string[]; hand: string[]; relics?: string[]; hp?: number; day?: number; tweak?: (enc: any, run: any) => void };
const out: Record<string, unknown> = {};

function room(name: string, caseId: string, difficulty: "regular" | "hard", o: Opts): void {
  const game = noir as any;
  const def = game.content.cases[caseId];
  const run: any = initialRun(game, { seed: seed(11), difficulty, forced: {}, deck: o.deck.map((c) => ({ card: c.replace("+", ""), upgraded: c.endsWith("+") })), gold: 60, relics: o.relics ?? [], flags: [] } as any);
  run.act = def.act;
  run.day = o.day ?? 5;
  run.maxHp = 200;
  run.hp = o.hp ?? 200;
  const state: any = { schema: SCHEMA, contentHash: contentHash(game.content), run: { ...run, ...runTuning(game) }, screen: { screen: "board" } };
  const kind = game.content.jobs?.of[def.id]?.[0];
  startEncounter({ game, state, log: createLog(false) } as any, { caseId: def.id, soured: false, street: null, job: kind === undefined ? undefined : { id: kind, since: 1, ...(game.content.jobs.kinds[kind].inKind === undefined ? {} : { inKind: 0 }) } } as any);
  const enc = state.screen.enc, mine = Object.keys(run.deck).map(Number);
  const deckOf = (uid: number): string => state.run.deck[uid].card ?? state.run.deck[uid].def;
  const left = mine.filter((u) => state.run.deck[u] !== undefined);
  const hand: number[] = [];
  for (const id of o.hand) {
    const i = left.findIndex((u) => deckOf(u) === id);
    if (i < 0) throw new Error(`${name}: no ${id} (${left.map(deckOf)})`);
    hand.push(left.splice(i, 1)[0]!);
  }
  const extra = enc.piles.hand.filter((h: any) => !mine.includes(h.uid));
  enc.piles.hand = [...hand.map((uid) => ({ uid, paired: false })), ...extra];
  enc.piles.unseen = left;
  enc.piles.discard = [];
  enc.piles.window = [];
  o.tweak?.(enc, state.run);
  out[name] = { save: state, stage: [] };
  const v: any = observe(game, state).screen;
  console.log(name, difficulty, "energy", v.energy ?? enc.player.energy, "drunk", enc.player.drunk, "|", v.enemies.map((e: any) => `${e.uid}:${e.name} ${e.hp} ${e.justIn ? "just in" : ""} ${e.intent?.text ?? "-"}`).join(" ; "), "| hand", v.hand.map((h: any) => `${h.uid}:${h.name ?? deckOf(h.uid)}[${(h.symbols ?? []).join("+")}]`).join(", "));
}

const start = ["jab", "jab", "duck", "duck", "duck", "rough_up", "snoop", "sweet_talk", "case_file", "gumshoe"];
const kinds = [...start, "dot_the_is", "one_for_the_road"];

room("rooke-a", "yes_or_no", "regular", { deck: kinds, hand: ["jab", "duck", "snoop", "sweet_talk", "case_file"] });
room("rooke-b", "yes_or_no", "regular", { deck: kinds, hand: ["jab", "jab", "duck", "duck", "gumshoe"] });
room("rooke-h", "yes_or_no", "hard", { deck: kinds, hand: ["jab", "duck", "snoop", "sweet_talk", "case_file"] });

room("nephews-a", "the_judges_private_bottle", "regular", { deck: kinds, hand: ["jab", "duck", "snoop", "case_file"], tweak: (e) => { e.player.drunk = 1; } });
room("nephews-b", "the_judges_private_bottle", "hard", { deck: [...kinds, "shot_of_rye", "black_coffee"], hand: ["shot_of_rye", "jab", "duck", "black_coffee"], tweak: (e) => { e.player.drunk = 2; } });

const burns = [...start, "burn_the_letter", "bluff", "weed_out", "throw_the_book", "clean_slate"];
room("loom-a", "dead_letter_office", "regular", { deck: burns, hand: ["bluff", "weed_out", "duck", "jab"] });
room("loom-b", "dead_letter_office", "hard", { deck: burns, hand: ["clean_slate", "jab", "duck", "snoop"] });

room("kid-a", "down_in_the_third", "regular", { deck: start, hand: ["duck", "duck", "duck", "snoop"] });
room("kid-b", "down_in_the_third", "hard", { deck: [...start, "bluff"], hand: ["duck", "duck", "duck", "snoop"] });
room("kid-c", "down_in_the_third", "regular", { deck: start, hand: ["duck", "duck", "duck", "snoop"], tweak: (e) => {
  const goon = structuredClone(e.enemies[0]);
  Object.assign(goon, { uid: 9, origin: "s9", enemy: "goon", hp: 30, maxHp: 30, cursor: { taken: 1, lastPick: null, prevPick: null }, intent: { action: Object.values((noir as any).content.enemies["goon"].pattern.actions)[0]!.id, hesitate: false } });
  e.enemies.push(goon);
} });

const sides = (hps: number[]) => (e: any) => { const s = e.enemies.filter((x: any) => x.enemy === "special"); s.forEach((x: any, i: number) => { x.hp = hps[i]!; }); for (const w of e.waves) w.came = 1; };
room("sides-a", "both_sides_of_the_street", "hard", { deck: start, hand: ["jab", "duck", "snoop", "sweet_talk", "case_file"], relics: ["smoked_glasses"], tweak: sides([4, 4]) });
room("sides-b", "both_sides_of_the_street", "hard", { deck: start, hand: ["jab", "duck", "snoop", "sweet_talk", "case_file"], relics: ["smoked_glasses"], tweak: sides([40, 40]) });
room("sides-c", "both_sides_of_the_street", "hard", { deck: start, hand: ["jab", "duck", "snoop", "sweet_talk", "case_file"], relics: [], tweak: sides([4, 4]) });

room("sides-d", "both_sides_of_the_street", "hard", { deck: start, hand: ["jab", "duck", "snoop", "gumshoe", "rough_up"], relics: ["smoked_glasses"], tweak: (e) => { sides([4, 40])(e); for (const x of e.progress.beats[0].steps) { x.filled = true; x.placed = x.def.goals[0].count; } e.progress.beats[1].steps[0].placed = e.progress.beats[1].steps[0].def.goals[0].count - 2; e.stage.augie = "get_gorskis_name_on_it"; } });
room("kid-d", "down_in_the_third", "hard", { deck: start, hand: ["duck", "duck", "duck", "snoop"], relics: ["smoked_glasses"] });
room("farrow", "fingers_farrow", "regular", { deck: kinds, hand: ["jab", "duck", "snoop", "sweet_talk", "case_file"] });
room("toll", "the_toll_on_hill_road", "regular", { deck: kinds, hand: ["jab", "duck", "snoop", "sweet_talk", "case_file"] });
room("victor", "three_minutes_with_victor", "regular", { deck: kinds, hand: ["duck", "duck", "duck", "sweet_talk", "jab"] });

writeFileSync("/tmp/pf-saves.json", JSON.stringify(out));
