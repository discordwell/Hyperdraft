// turns.ts [--all] YARD GAME SAVE...: a player's run gone through again by its own record, turn by turn: what stood against
// the player as the turn began and as it ended, what was played, and the player's health. For the great turns and what they
// had cost. Printed are the turns that took half or more of all a fight began with; with --all every turn.
//
// SAVE is a file of a seat (`~/hands/NAME.lead/kept/NNN.json`), the last one for the whole run. YARD is the yard/ of a tree
// at the build the run was played on: on another build its acts may not be on offer, and it stops there and says so.
// Every game of the shell, and Hold Fast.   node --disable-warning=ExperimentalWarning yard/tools/hands/turns.ts ...
import { readFileSync } from "node:fs";

const words = process.argv.slice(2), all = words[0] === "--all", [yard, game, ...files] = all ? words.slice(1) : words;
if (yard === undefined || game === undefined || files.length === 0) throw new Error("turns.ts [--all] YARD GAME SAVE...");

/** The foes that stand, each with the health it has left. */
type Foes = readonly { readonly name: string; readonly hp: number }[];
/** A game as this tool needs it. `S`: the state of its run. */
type Way<S> = {
  readonly start: (setup: Setup) => S;
  /** The state after an act, or why it was refused. */
  readonly step: (s: S, key: string) => { readonly next: S } | { readonly why: string };
  /** The fight that goes on, or null outside of one. `turn`: which turn of which fight; `fight`: which fight. */
  readonly fight: (s: S) => { readonly fight: string; readonly turn: number; readonly name: string; readonly foes: Foes } | null;
  readonly health: (s: S) => number;
  /** An act in words, before it is taken. */
  readonly says: (s: S, key: string) => string;
};
type Setup = { readonly seed: number; readonly difficulty: string };

const sum = (foes: Foes): number => foes.reduce((n, f) => n + f.hp, 0);
const list = (foes: Foes): string => (foes.length === 0 ? "nobody" : foes.map((f) => `${f.name} ${f.hp}`).join(", "));

/** The run a save holds: how it began, and every act, those the page had not sent yet too. */
function recordOf(file: string): { readonly setup: Setup; readonly keys: readonly string[] } {
  const kept = JSON.parse(readFileSync(file, "utf8")) as Record<string, string>, { rec } = JSON.parse(kept[`yard.${game}.save`]!);
  const lines = [...rec.lines, ...(rec.tentative ?? []).map((t: any) => t.line ?? t)];
  return { setup: lines[0].setup, keys: lines.filter((l: any) => l.t === "act").map((l: any) => l.key) };
}

async function shellGame(): Promise<Way<any>> {
  const { readManifest, onCore, packUrl } = await import(`${yard}/packages/core/node/manifest.ts`), core = await import(`${yard}/packages/core/src/index.ts`);
  const m = onCore(readManifest(game)), def = (await import(packUrl(m)))[m.pack.export], name = (id: string): string => def.content?.enemies?.[id]?.name ?? id;
  return {
    start: (setup) => core.newRun(def, { seed: core.seed(setup.seed), difficulty: setup.difficulty }),
    step: (s, key) => {
      const legal = core.legalAction(def, s, key); if (legal === null) return { why: "not on offer" };
      const done = core.step(def, s, legal.action, { events: false }); return done.ok ? { next: done.state } : { why: done.reason };
    },
    fight: ({ screen: { enc }, run }) => (enc == null ? null : { fight: `act ${run.act}, day ${run.day}, ${enc.caseId}`, turn: enc.turn, name: enc.caseId, foes: enc.enemies.filter((e: any) => e.hp > 0).map((e: any) => ({ name: name(e.enemy), hp: e.hp })) }),
    health: (s) => s.run.hp,
    says: ({ screen: { enc }, run }, key) => {
      const uid = Number(key.split(":")[1]), card = key.startsWith("play:") ? (run.deck[uid] ?? enc?.made?.[uid]) : undefined;
      return card === undefined ? key : `${def.content?.cards?.[card.card]?.name ?? card.card}${card.upgraded ? "+" : ""}`;
    },
  };
}

async function holdFast(): Promise<Way<any>> {
  const { run, tongue } = await import(`${yard}/games/viviston/content/index.ts`);
  const name = (id: string): string => { try { return tongue.name(id); } catch { return id; } };
  return {
    start: ({ seed, difficulty }) => run.newRun({ seed, difficulty }),
    step: (s, key) => { const done = run.step(s, key); return done.ok ? { next: done.state } : { why: done.why }; },
    fight: ({ place, act, day }) => (place.at !== "fight" || place.fight === null ? null : { fight: `act ${act}, day ${day}, ${name(place.group)}`, turn: place.fight.turn, name: place.group, foes: place.fight.foes.filter((f: any) => f.hull > 0).map((f: any) => ({ name: name(f.kind), hp: f.hull })) }),
    health: (s) => s.blood,
    says: (_s, key) => key,
  };
}

const way = game === "viviston" ? await holdFast() : await shellGame();
for (const file of files) {
  const { setup, keys } = recordOf(file); let s = way.start(setup), n = 0, whole = 0;
  let turn: { readonly at: string; readonly of: string; readonly foes: Foes; readonly health: number; readonly played: string[] } | null = null;
  /** The turn is over: `left` stands against the player now. */
  const close = (left: Foes): void => {
    if (turn === null) return;
    const took = sum(turn.foes) - sum(left), share = whole === 0 ? 0 : took / whole;
    if (all || share >= 0.5) console.log(`${share >= 0.5 ? "!!" : "  "} ${turn.at}: ${sum(turn.foes)} to ${sum(left)}, ${Math.round(100 * share)}% of ${whole} | ${list(turn.foes)} => ${list(left)} | health ${turn.health} to ${way.health(s)} | ${turn.played.join(", ")}`);
    turn = null;
  };
  console.log(`\n${file}: seed ${setup.seed}, ${setup.difficulty}, ${keys.length} acts`);
  for (const key of keys) {
    const now = way.fight(s);
    if (now !== null) {
      const at = `${now.fight}, turn ${now.turn}`;
      if (turn?.at !== at) { const same: boolean = turn?.of === now.fight; close(same ? now.foes : []); if (!same) whole = sum(now.foes); turn = { at, of: now.fight, foes: now.foes, health: way.health(s), played: [] }; }
    } else close([]);
    const said = way.says(s, key), done = way.step(s, key);
    if ("why" in done) { console.log(`   act ${n}, ${key}, was refused here: ${done.why}`); break; }
    s = done.next; n++;
    const then = way.fight(s), off = now === null ? 0 : sum(now.foes) - (then?.fight === now.fight ? sum(then.foes) : 0);
    (turn as { played: string[] } | null)?.played.push(off === 0 ? said : `${said} (${off > 0 ? "-" : "+"}${Math.abs(off)})`);
  }
  const last = way.fight(s); close(last?.foes ?? []);
  console.log(`   it stands after act ${n}, health ${way.health(s)}`);
}
