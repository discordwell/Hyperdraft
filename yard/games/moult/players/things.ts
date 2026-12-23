// Each relic and each jar in a set fight, played twice, with it and without: what it says, what was told as it was played
// with it, and every number that came out different. For reading, thing against text.
//
//   node games/moult/players/things.ts [stone oil jar_guts ...] [--quiet]
//
// A fight here is a hand, foes that stand still in their order, and a list of moves: "play plate", "play cut", "moult",
// "end", "jar guts", "kill" (the first of them falls). A target is the first foe, or "play cut 2" for the second.

import { fileURLToPath } from "node:url";
import { createLog, indexById, legalActions, newRun, observe, relicId, favorId, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import type { CardId, CardUid, FavorId, Game, GameState, RelicId } from "../../../packages/core/src/index.ts";
import { narrate } from "../../../packages/protocol/src/index.ts";
import { beast, fight, grows, move, strikes } from "../content/foes/kit.ts";
import { game as real } from "../content/index.ts";
import { viewOf } from "../mechanics/moult.ts";

const posts = [
  beast("post", "Post", { hp: 300, moves: [move("hit", "Hits", "bite", strikes(10))] }),
  beast("twice", "Flail", { hp: 300, moves: [move("hits", "Hits twice", "bite", strikes(4, 2))] }),
  beast("idler", "Idler", { hp: 300, lunge: move("lunge", "Goes for her", "bite", strikes(12)), moves: [move("grow", "Grows", null, grows(2))] }),
];
const cases = [fight(1, "t_post", "A post", "normal", "post"), fight(1, "t_two", "Two", "normal", "post", "twice"), fight(1, "t_idle", "Idlers", "normal", "idler", "post"), fight(1, "t_hard", "A hard one", "elite", "post")];
export const game: Game = { ...real, content: { ...real.content, enemies: { ...real.content.enemies, ...indexById(posts) }, cases: { ...real.content.cases, ...indexById(cases) } } };

type Scene = { readonly at?: string; readonly hand: string; readonly rest?: string; readonly hp?: number; readonly jars?: string; readonly does: readonly string[] };
const CUTS = "cut cut plate plate cut cut plate plate";
/** What each is given to do. Anything not named here plays the last one. */
const SCENES: Readonly<Record<string, Scene>> = {
  wedge: { hand: "cut plate", does: ["moult", "end", "end"] },
  stone: { hand: "plate cut plate", does: ["moult", "play plate", "moult", "end"] },
  token: { hand: "plate cut", does: ["play plate", "moult", "kill"] },
  oil: { hand: "crusher cut plate", does: ["moult", "play crusher", "play cut"] },
  bud: { hand: "arm arm cut", does: ["play arm", "end", "play arm", "end"] },
  peg: { at: "t_two", hand: "arm cut", does: ["play arm", "end", "end"] },
  jack: { hand: "cut cut cut plate", does: ["moult", "end", "play plate", "moult", "play cut", "play cut", "play cut"] },
  gauge: { hand: "plate plate plate brace", does: ["play plate", "play plate", "play plate", "end", "end"] },
  steel: { hand: "cut cut crusher", does: ["moult", "play cut", "play cut", "end", "play crusher"] },
  pauldron: { at: "t_two", hand: "cut", does: ["end", "play cut 2"] },
  shirt: { hand: "cut", hp: 40, does: ["moult", "kill"] },
  hook: { hand: "cut crusher plate", does: ["play cut", "end"] },
  aniseed: { at: "t_idle", hand: "cut", does: ["moult", "play cut", "end"] },
  silk: { at: "t_two", hand: "cut cut", does: ["moult", "play cut", "end"] },
  splint: { hand: "arm arm cut", does: ["play arm", "play arm", "moult", "end"] },
  couple: { at: "t_two", hand: "crusher cut", does: ["play cut", "kill"] },
  shoehorn: { hand: "split cut spall", does: ["moult", "play split", "end", "moult"] },
  apron: { hand: "cut", does: ["moult", "end", "play plate", "moult"] },
  cover: { hand: "plate plate plate", does: ["play plate", "play plate", "kill", "next"] },
  sinkers: { hand: "plate plate cut cut", does: ["play cut", "end", "play cut"] },
  grindstone: { hand: "cut", does: ["rest"] },
  cord: { at: "t_hard", hand: "cut", does: ["kill", "next", "moult"] },
  cuirass: { hand: "crusher cut", does: ["end", "end", "end", "end"] },
  kettle: { hand: "cut plate", does: ["moult", "end"] },
  broom: { hand: "plate plate cut", does: ["play plate", "play plate", "end", "play plate", "play plate", "moult", "play cut", "end", "play cut"] },
  sledge: { hand: "crusher cut", does: ["play crusher", "end", "play cut"] },
  blanket: { at: "t_two", hand: "slip cut", does: ["end", "moult", "play slip", "end"] },
  moss: { hand: "arm arm cut", hp: 40, does: ["play arm", "play arm", "end", "end", "end", "kill"] },
  horn: { hand: "cut cut cut plate", does: ["moult", "play cut", "play cut", "play cut", "end"] },
  bolt: { hand: "cut", does: ["rest"] },
  bed: { hand: "cut plate cut eyes buckram", does: ["play eyes", "moult", "play plate", "play buckram", "end", "play plate", "moult"] },
  grease: { at: "t_two", hand: "plate buckram cut crusher", does: ["play plate", "play buckram", "end", "end"] },
  nippers: { hand: "crusher crusher cut plate", does: ["play crusher", "play crusher", "play cut", "moult", "end"] },
  lodger: { at: "t_two", hand: "plate cut", does: ["play plate", "moult", "play cut", "end", "end"] },
  key: { hand: "plate plate cut", does: ["play plate", "moult", "play plate", "moult"] },
  fare: { hand: "crusher crusher rap cut plate", does: ["play crusher", "play crusher", "play rap", "play cut", "play plate", "moult", "end", "end", "end"] },
  trap: { hand: "cut arm makedo", does: ["play cut", "play makedo", "play arm", "moult", "end"] },
  "trap moss": { hand: "arm arm cut", does: ["play arm", "end", "end"] },
  hinge: { at: "t_two", hand: "cut", does: ["end", "play cut", "end"] },

  rasp: { hand: "cut cut plate crusher", does: ["moult", "play crusher", "play plate", "end", "play cut", "play cut"] },
  jaws: { hand: "cut cut cut cut makedo", does: ["moult", "end"] },
  thumb: { hand: "crusher cut plate", does: ["play cut", "play crusher", "end", "play crusher", "end", "kill"] },
  belt: { hand: "plate cut plate", does: ["play plate", "end", "end"] },
  contract: { at: "t_hard", hand: "cut", does: ["kill", "pass"] },
  gaff: { hand: "crusher arm cut", does: ["play crusher", "play arm", "play cut"] },
  irons: { hand: "cut", does: ["road"] },
  ticket: { hand: "cut", does: ["kill", "pass"] },
  creel: { hand: "cut", does: ["kill"] },
  funnel: { at: "t_two", hand: "cut", jars: "lime clove", does: ["jar lime", "jar clove"] },

  jar_slime: { at: "t_two", hand: "cut", does: ["moult", "jar slime", "end"] },
  jar_chalk: { hand: "plate drop cut", jars: "guts", does: ["jar chalk", "moult", "jar guts", "end", "moult"] },
  jar_vinegar: { at: "t_two", hand: "cut cut", does: ["wall", "play cut", "jar vinegar", "play cut", "end"] },
  jar_ammonia: { hand: "cut", does: ["jar ammonia"] },
  jar_broth: { hand: "cut", hp: 30, does: ["moult", "jar broth"] },
  jar_spirit: { hand: "crusher crusher cut", does: ["play crusher", "jar spirit", "play crusher", "end"] },
  jar_clove: { hand: "arm spall cut", does: ["play arm", "jar clove", "moult", "end"] },
  jar_lime: { at: "t_two", hand: "cut", does: ["wall", "jar lime"] },
  jar_honey: { at: "t_two", hand: "cut", does: ["moult", "jar honey", "end"] },
  jar_pepper: { hand: "crusher split cut", does: ["jar pepper", "play crusher"] },
  jar_guts: { at: "t_idle", hand: "cut", does: ["jar guts", "play cut", "end"] },
  jar_meat: { at: "t_two", hand: "cut", does: ["moult", "jar meat", "end"] },
  jar_glue: { hand: "cut", does: ["moult", "jar glue", "end"] },
  jar_blister: { hand: "crusher cut", does: ["moult", "jar blister", "play crusher", "end", "play cut"] },
  other: { at: "t_two", hand: "cut plate crusher arm", does: ["play arm", "moult", "play crusher", "end", "play cut", "play plate", "end"] },
};

export function begin(caseId: string, hand: string, relics: readonly string[], favors: readonly string[], hp = 70, rest = CUTS, over = 7): GameState {
  const words = (x: string): { card: CardId; upgraded: boolean }[] => x.split(" ").filter(Boolean).map((w) => ({ card: w.replace("+", "") as CardId, upgraded: w.endsWith("+") }));
  const state = newRun(game, { seed: seed(over), difficulty: "hard", deck: [...words(hand), ...words(rest)] });
  state.run.relics = relics.map((r) => relicId(r));
  state.run.hp = hp;
  if (favors.length > 0) state.run.favors = favors.map((f) => favorId(f)) as FavorId[];
  start(state, caseId, words(hand).length);
  return state;
}
function start(state: GameState, caseId: string, first: number): void {
  startEncounter({ game, state, log: createLog(false) }, { caseId: caseId as never, soured: false, street: null });
  if (state.screen.screen !== "encounter") throw new Error("no fight began");
  const { piles } = state.screen.enc;
  const all = [...piles.hand.map((h) => h.uid), ...piles.window, ...piles.unseen].sort((a, b) => a - b);
  // Never more in the hand than she drew: a limb short is a card short.
  const n = Math.min(first, piles.hand.length);
  piles.hand = all.slice(0, n).map((uid) => ({ uid, paired: false }));
  piles.window = [];
  piles.unseen = all.slice(n);
}

type Figures = Record<string, string | number>;
function figures(state: GameState): Figures {
  const obs = observe(game, state);
  const run: Figures = { health: state.run.hp, gold: state.run.gold, jars: (state.run.favors ?? []).join(" ") };
  if (obs.screen.view !== "encounter" || state.screen.screen !== "encounter") return { ...run, screen: obs.screen.view, ways: obs.legal.map((l) => l.key).slice(0, 6).join(" | ") };
  const { enc } = state.screen, v = viewOf(obs.screen as never)!;
  const name = (uid: CardUid): string => state.run.deck[uid]?.card ?? "?";
  const foes: Figures = {};
  for (const e of obs.screen.enemies) {
    const marks = Object.entries(e.statuses).filter(([, n]) => (n as number) > 0).map(([k, n]) => `${{ grit: "Might", exposed: "Cracked", shaken: "Numb", bleeding: "Leaking" }[k] ?? k} ${n}`);
    foes[`${e.name}`] = [`${e.hp}`, ...marks].join(", ");
  }
  return {
    ...run, energy: enc.player.energy, Shell: `${v.shell}/${v.holds}`, Might: enc.player.statuses.grit, hand: enc.piles.hand.map((h) => name(h.uid)).join(" "), "limbs lost": v.lost,
    cast: v.cast, standing: v.stand?.hp ?? 0, "hits that miss": v.slip, coming: obs.screen.incoming.total, "a moult": v.moult.why ?? `${v.moult.cost} energy, ${v.moult.might} Might`, ...foes,
  };
}

type Played = { readonly rows: { readonly did: string; readonly now: Figures; readonly told: readonly string[] }[] };
export function play(scene: Scene, relics: readonly string[], favors: readonly string[]): Played {
  let state = begin(scene.at ?? "t_post", scene.hand, relics, favors, scene.hp, scene.rest);
  const rows: Played["rows"] = [{ did: "(start)", now: figures(state), told: [] }];
  const act = (key: (l: ReturnType<typeof legalActions>[number]) => boolean): readonly string[] => {
    const chosen = legalActions(game, state).find(key);
    if (chosen === undefined) return ["(cannot)"];
    const before = observe(game, state);
    const done = step(game, state, chosen.action, { events: true });
    if (!done.ok) return ["(refused)"];
    state = done.state;
    return narrate(done.events, before, observe(game, state));
  };
  /** On the map: to a rest by the ordinary road with every fight won, or to the first row with more than one way on. */
  const walk = (to: string): string[] => {
    state = newRun(game, { seed: seed(3), difficulty: "regular" });
    state.run.relics = relics.map((r) => relicId(r));
    for (let k = 0; k < 900 && state.screen.screen !== "over"; k++) {
      state.run.hp = 40;
      const ways = legalActions(game, state);
      if (to === "road" && state.screen.screen === "board" && state.run.map?.at !== null && state.run.day > 2) return [`${ways.length} ways on: ${ways.map((w) => w.key).join(", ")}`];
      const at = state.run.map?.stops.find((x) => x.id === state.run.map!.at)?.kind;
      if (to === "rest" && at === "rest" && ways.some((w) => w.action.t === "offDuty")) {
        const told = [`at a rest: ${ways.map((w) => w.key).slice(0, 5).join(", ")}`];
        const better = (): number => Object.values(state.run.deck).filter((c) => c.tier > 0).length;
        const had = better();
        act((l) => l.action.t === "offDuty" && l.action.what === "study");
        while (state.screen.screen === "study" && act((l) => l.action.t === "upgrade")[0] !== "(cannot)");
        return [...told, `upgraded ${better() - had}`];
      }
      if (state.screen.screen === "encounter") for (const e of state.screen.enc.enemies) { e.hp = 1; e.block = 0; }
      const pick = ways.find((w) => w.action.t === "play") ?? ways.find((w) => w.key.startsWith("skip") || w.key.startsWith("leave")) ?? ways[0]!;
      const done = step(game, state, pick.action);
      if (!done.ok) return ["(refused)"];
      state = done.state;
    }
    return ["(never came to it)"];
  };
  for (const did of scene.does) {
    const [verb, what, nth] = did.split(" ");
    const fight = state.screen.screen === "encounter" ? state.screen.enc : null;
    let told: readonly string[] = [];
    if (verb === "moult") told = act((l) => l.action.t === "mech");
    else if (verb === "end") told = act((l) => l.action.t === "endTurn");
    else if (verb === "play" || verb === "jar") {
      const card = verb === "jar" ? `jar_${what}` : what!;
      const foe = fight?.enemies[Number(nth ?? 1) - 1]?.uid ?? null;
      told = act((l) => l.action.t === "play" && state.run.deck[l.action.card]?.card === card && (l.action.target === null || l.action.target === foe));
    } else if (verb === "kill") {
      for (const [i, e] of (fight?.enemies ?? []).entries()) e.hp = i === 0 ? 1 : 20;
      if (fight !== null) for (const h of fight.piles.hand) state.run.deck[h.uid] = { ...state.run.deck[h.uid]!, card: "cut" as CardId };
      if (fight !== null) fight.player.energy = Math.max(1, fight.player.energy);
      told = act((l) => l.action.t === "play");
    } else if (verb === "mark" && fight !== null) {
      fight.player.statuses = { ...fight.player.statuses, exposed: 2 };
    } else if (verb === "wall" && fight !== null) {
      for (const e of fight.enemies) e.block = 15;
    } else if (verb === "pass") {
      for (let k = 0; k < 4 && state.screen.screen === "reward"; k++) told = [...told, ...act((l) => l.action.t === "skipCard" || l.action.t === "leaveRelic")];
    } else if (verb === "road" || verb === "rest") {
      told = walk(verb);
    } else if (verb === "next") {
      startEncounter({ game, state, log: createLog(false) }, { caseId: "t_post" as never, soured: false, street: null });
    }
    rows.push({ did, now: figures(state), told });
  }
  return { rows };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2);
  const quiet = argv.includes("--quiet");
  const ids = argv.filter((a) => !a.startsWith("--"));
  const { relics, favors, cards } = game.content;
  const things = [...Object.values(relics).map((r) => ({ id: r.id as string, name: r.name, how: r.rarity as string, says: r.says ?? "", jar: false })), ...Object.values(favors ?? {}).map((f) => ({ id: `jar_${f.id}`, name: f.name, how: "jar", says: (cards[f.cards[0]] as { mech?: { moult?: { says?: string[] } } }).mech?.moult?.says?.[0] ?? "", jar: true }))];
  for (const t of things) {
    if (ids.length > 0 && !ids.includes(t.id)) continue;
    const scene = SCENES[t.id] ?? SCENES["other"]!;
    const jars = (scene.jars ?? "").split(" ").filter(Boolean);
    const mine = play(scene, t.jar ? [] : [t.id], t.jar ? [t.id.slice(4)] : jars);
    const bare = play(scene, [], jars);
    console.log(`\n== ${t.name} (${t.id}, ${t.how}): ${t.says}`);
    if (mine.rows.length === 0) continue;
    let same = true;
    mine.rows.forEach((row, i) => {
      const was = bare.rows[i]!.now;
      const other = Object.entries(row.now).filter(([k, v]) => String(was[k]) !== String(v) && !(t.jar && k === "jars")).map(([k, v]) => `${k} ${v} (without: ${was[k] ?? "-"})`);
      if (other.length > 0) same = false;
      console.log(`  ${row.did.padEnd(14)} ${other.length === 0 ? "the same" : other.join("; ")}`);
      if (!quiet) for (const line of row.told) console.log(`${" ".repeat(19)}| ${line.trim()}`);
    });
    if (same) console.log("  NOTHING CHANGED");
  }
}
