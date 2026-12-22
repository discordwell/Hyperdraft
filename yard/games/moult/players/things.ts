// Each relic and each jar in a set fight, played twice, with it and without: what it says, what was told as it was played
// with it, and every number that came out different. For reading, thing against text.
//
//   node games/moult/players/things.ts [stone oil jar_guts ...] [--quiet]
//
// A fight here is a hand, foes that stand still in their order, and a list of moves: "play plate", "play cut", "moult",
// "end", "jar guts", "kill" (what is left falls). A target is the first foe, or "play cut 2" for the second.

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

type Scene = { readonly at?: string; readonly hand: string; readonly rest?: string; readonly hp?: number; readonly does: readonly string[] };
const CUTS = "cut cut plate plate cut cut plate plate";
/** What each is given to do. Anything not named here plays the last one. */
const SCENES: Readonly<Record<string, Scene>> = {
  wedge: { hand: "cut plate", does: ["moult", "end", "end"] },
  stone: { hand: "plate cut", does: ["play plate", "moult", "play cut", "end"] },
  token: { hand: "plate cut", does: ["play plate", "moult", "kill"] },
  oil: { hand: "crusher cut plate", does: ["moult", "play crusher", "play cut"] },
  bud: { hand: "arm arm cut", does: ["play arm", "end", "play arm", "end"] },
  peg: { at: "t_two", hand: "arm cut", does: ["play arm", "end"] },
  jack: { hand: "cut cut cut plate", does: ["moult", "end", "play plate", "moult", "play cut", "play cut", "play cut"] },
  gauge: { hand: "plate plate plate brace", does: ["play plate", "play plate", "play plate", "end", "end"] },
  steel: { hand: "cut cut crusher", does: ["moult", "play cut", "play cut", "end", "play crusher"] },
  pauldron: { at: "t_two", hand: "cut", does: ["end", "play cut 2"] },
  shirt: { hand: "cut", hp: 40, does: ["moult", "kill"] },
  hook: { hand: "crusher cut plate", does: ["play cut", "end"] },
  aniseed: { at: "t_idle", hand: "cut", does: ["moult", "play cut", "end"] },
  eel: { hand: "cut cut", does: ["moult", "play cut", "play cut", "end"] },
  splint: { hand: "arm arm cut", does: ["play arm", "play arm", "moult"] },
  couple: { at: "t_two", hand: "claw joint+", does: ["play claw", "play joint 2"] },
  bucket: { hand: "plate plate plate brace", rest: "brace brace plate plate plate stand", does: ["play plate", "play plate", "play plate", "moult", "end", "play brace", "end", "play brace", "end", "play brace", "end", "play brace"] },
  shoehorn: { hand: "arm split spall", does: ["moult", "play spall", "end", "play arm", "moult", "play split"] },
  apron: { hand: "cut", does: ["moult", "end", "play plate", "moult"] },
  cover: { hand: "plate plate plate", does: ["play plate", "play plate", "kill", "next"] },
  sinkers: { hand: "plate plate cut cut", does: ["play plate", "play plate", "play cut", "end", "play cut"] },
  grindstone: { hand: "cut", does: ["rest"] },
  cord: { at: "t_hard", hand: "cut", does: ["kill", "next"] },
  cuirass: { hand: "crusher", does: ["moult", "play crusher", "end"] },
  kettle: { hand: "cut plate", does: ["moult", "end"] },
  broom: { hand: "plate plate cut", does: ["play plate", "play plate", "end", "play plate", "play plate", "moult", "end"] },
  sledge: { hand: "crusher cut", does: ["play crusher", "end", "play cut"] },
  blanket: { at: "t_two", hand: "slip cut", does: ["moult", "play slip", "end"] },
  moss: { hand: "arm arm cut", does: ["play arm", "play arm", "end", "end", "end"] },
  horn: { hand: "cut cut cut plate", does: ["moult", "play cut", "play cut", "play cut", "end"] },
  bolt: { hand: "cut", does: ["rest"] },
  key: { hand: "plate plate cut", does: ["play plate", "moult", "play plate", "moult"] },
  fare: { at: "t_two", hand: "cut", does: ["moult", "end"] },
  trap: { hand: "arm cut makedo", does: ["play arm", "moult", "end", "play makedo"] },
  hinge: { at: "t_two", hand: "cut", does: ["end", "play cut", "end"] },

  jar_goosefat: { at: "t_two", hand: "cut", does: ["moult", "jar goosefat", "end"] },
  jar_guts: { at: "t_idle", hand: "cut", does: ["jar guts", "play cut", "end"] },
  jar_liver: { at: "t_two", hand: "cut", does: ["moult", "jar liver", "end"] },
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
      for (const e of fight?.enemies ?? []) e.hp = 1;
      if (fight !== null) for (const h of fight.piles.hand) state.run.deck[h.uid] = { ...state.run.deck[h.uid]!, card: "cut" as CardId };
      if (fight !== null) fight.player.energy = Math.max(1, fight.player.energy);
      told = act((l) => l.action.t === "play");
    } else if (verb === "next") {
      startEncounter({ game, state, log: createLog(false) }, { caseId: "t_post" as never, soured: false, street: null });
    } else if (verb === "rest") {
      state.screen = { screen: "board" };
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
    const mine = play(scene, t.jar ? [] : [t.id], t.jar ? [t.id.slice(4)] : []);
    const bare = play(scene, [], []);
    console.log(`\n== ${t.name} (${t.id}, ${t.how}): ${t.says}`);
    if (mine.rows.length === 0) continue;
    let same = true;
    mine.rows.forEach((row, i) => {
      const was = bare.rows[i]!.now;
      const other = Object.entries(row.now).filter(([k, v]) => String(was[k]) !== String(v) && k !== "jars").map(([k, v]) => `${k} ${v} (without: ${was[k] ?? "-"})`);
      if (other.length > 0) same = false;
      console.log(`  ${row.did.padEnd(14)} ${other.length === 0 ? "the same" : other.join("; ")}`);
      if (!quiet) for (const line of row.told) console.log(`${" ".repeat(19)}| ${line.trim()}`);
    });
    if (same) console.log("  NOTHING CHANGED");
  }
}
