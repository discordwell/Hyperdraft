// Plays one card or one beast's move in the page and lays twelve moments of it side by side in one picture, from the
// drawing back to home again, each with what it is and its ms from the start.
//
//   node games/moult/tools/strip.mjs <card> [...]            crusher  crusher+  joint
//   node games/moult/tools/strip.mjs <foe>/<move> [...]      stag/hooks  annis/mallet  sexton/lunge
//
//   --at <foe>     whom a card is played at (the Sexton else)      --shell <n>   what she has on (12; 0 is Soft)
//   --cast <n>     a cast of so much lies behind her               --stand       and stands before her
//   --out <dir>    where the pictures go (strips/ in the temp folder else)      --wide <px>  of one moment
//   --all          the others of its fight stand there too            --hp <n>      the health of the first
//   --few          six moments in one row, to lay many under one another
//   --live         builds nothing: plays the page as it was last built
//
// Several names make a picture each. It wants ImageMagick's `montage` and `convert`, and the browser the graphics checks use.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addBlock, actionId, cardId, createLog, encSim, legalAction, newRun, observe, seed, showMove, startEncounter } from "../../../packages/core/src/index.ts";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { launch } from "../../../packages/client/gfx/browser.ts";
import { buildClient } from "../../../packages/shell/bin/build.ts";
import { serve } from "../../../packages/shell/gfx/serve.ts";
import { openUp } from "../../../loops/page-up.ts";
import { game } from "../content/index.ts";

const TAKES = new Set(["at", "shell", "cast", "out", "wide", "hp"]);
const names = [], opts = {};
for (let i = 2, all = process.argv; i < all.length; i++) {
  if (!all[i].startsWith("--")) names.push(all[i]);
  else if (TAKES.has(all[i].slice(2))) opts[all[i].slice(2)] = all[++i];
  else opts[all[i].slice(2)] = true;
}
if (names.length === 0) throw new Error("node games/moult/tools/strip.mjs <card> | <foe>/<move> [...]");

const DIST = join(tmpdir(), "moult-strip-page"), OUT = opts.out ?? join(tmpdir(), "strips"), STEP = opts.few === true ? 40 : 1000 / 60;
mkdirSync(OUT, { recursive: true });
if (opts.live !== true || !existsSync(join(DIST, "index.html"))) await buildClient(readManifest("moult"), { quiet: true, into: DIST });

/** A fight with this one foe in it, her turn, and nothing in her hand but what is played. */
function fightWith(foe, cards) {
  const caseId = Object.entries(game.content.cases).find(([, c]) => (c.enemies ?? []).some((e) => e.enemy === foe))?.[0];
  if (caseId === undefined) throw new Error(`no fight has a ${foe} in it`);
  const state = structuredClone(newRun(game, { seed: seed(7), difficulty: "regular" })), one = Object.values(state.run.deck)[0];
  if (state.run.map?.scenes) delete state.run.map.scenes;
  state.run.deck = Object.fromEntries(cards.map((c, i) => [100 + i, { ...one, uid: 100 + i, card: cardId(c.replace("+", "")), tier: c.endsWith("+") ? 1 : 0 }]));
  startEncounter({ game, state, log: createLog(false) }, { caseId, soured: false, street: null });
  const enc = state.screen.enc, own = enc.mech.moult;
  if (opts.all !== true) enc.enemies = [enc.enemies.find((e) => e.enemy === foe)];
  enc.enemies[0].hp = Number(opts.hp ?? Math.max(60, enc.enemies[0].hp));
  enc.player.block = Number(opts.shell ?? 12);
  enc.player.energy = 9;
  if (opts.cast !== undefined) own.cast = Number(opts.cast);
  if (opts.stand === true) own.stand = { hp: own.cast || 12, of: own.cast || 12 };
  return state;
}

/** The state it is played from, and the key that plays it. */
function setUp(name) {
  if (!name.includes("/")) {
    const state = fightWith((opts.at ?? "sexton").replaceAll("-", "_"), [name, "cut", "plate", "plate", "plate"]);
    const key = observe(game, state).legal.find((l) => l.key.startsWith("play:100"))?.key;
    if (key === undefined) throw new Error(`${name} cannot be played here: ${JSON.stringify(observe(game, state).screen.hand.find((h) => h.uid === 100)?.why ?? "no such card in the hand")}`);
    return { state, key };
  }
  const [foe, move] = name.split("/"), state = fightWith(foe.replaceAll("-", "_"), ["plate", "plate", "plate", "plate", "plate"]);
  const es = encSim({ game, state, log: createLog(false) }), e = es.enc.enemies[0];
  // Told as a foe that smelled her, so that no rule of its own puts another move in this one's place.
  es.enc.mech.moult.smelt.push(e.uid);
  showMove(es, e.uid, actionId(move.replaceAll("-", "_")));
  return { state, key: "end" };
}

// One page plays them all, one after another: it takes longer to come up than a blow does.
const server = await serve(0, DIST), browser = await launch(), wrong = new Set();
const page = await (await browser.newContext({ viewport: { width: 1728, height: 934 } })).newPage();
page.on("pageerror", (e) => wrong.add(e.message));
await openUp(page, `${server.url}index.html?hooks=1&frozen=1`, 60_000);
for (const name of names) {
  let set;
  try { set = setUp(name); } catch (error) { console.log(`${name}: ${error.message}`); continue; }
  const { state, key } = set;
  wrong.clear();
  const y = (body, arg) => page.evaluate(`(async (arg) => { const y = window.__yard; ${body} })(${JSON.stringify(arg) ?? "null"})`);
  await y("await y.loadSave(arg); await y.settled(); await y.clock.advance(3000);", state);
  const press = key === "end" ? (await y("return y.legal();")).find((l) => l.key.startsWith("end")).key : key;
  const was = await y("return window.__moultStage.told()?.n ?? 0;");
  const done = await y("return y.press(arg);", press);
  if (!done.ok) throw new Error(`${name}: ${done.reason}`);
  let told = null, now = 0;
  const on = async (ms) => { await y("await y.clock.advance(arg);", ms); now += ms; };
  for (let i = 0; i < 600; i++) {
    const t = await y("return window.__moultStage.told();");
    if (t !== null && t.n > was && (key !== "end" || t.who !== "player")) { told = t; break; }
    await on(STEP);
  }
  if (told === null) { console.log(`${name}: nothing was struck`); continue; }
  const b = told.blow, land = b.wind + b.wait + b.go, free = land + b.stop, home = free + b.stay + b.back;
  const at = [[0, "begins"], [b.wind * 0.55, "draws"], [b.wind, "drawn"], [b.wind + b.wait, "holds"], [land - b.go * 0.35, "goes"], [land + 8, "lands"], [land + b.stop * 0.7, "stopped"], [free + 50, "thrown"], [free + 130, "back"], [free + 280, ""], [free + 520, ""], [Math.max(home, free + 800), "home"]];
  if (opts.few === true) at.splice(0, 12, at[2], at[4], at[5], at[7], at[9], at[10]);
  const wide = Number(opts.wide ?? (opts.few === true ? 286 : 570)), [x0, y0, x1, y1] = told.room, tag = name.replace("/", "-").replace("+", "-up");
  const clip = { x: Math.max(0, x0 - 60), y: Math.max(36, y0 - 60), width: Math.min(1728, x1 + 60) - Math.max(0, x0 - 60), height: Math.min(934, y1 + 90) - Math.max(36, y0 - 60) };
  if (opts.few === true) at[0][1] = name;
  const dir = join(OUT, `.${tag}`), files = [];
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const start = now + (told.t - (await y("return window.__moultStage.now();")));
  for (const [i, [ms, says]] of at.entries()) {
    while (now < start + ms) await on(Math.min(STEP, start + ms - now) || STEP);
    const file = join(dir, `${String(i).padStart(2, "0")}.png`);
    await page.screenshot({ path: file, clip });
    spawnSync("convert", [file, "-resize", `${wide}x`, "-gravity", "NorthWest", "-fill", "black", "-undercolor", "#ffffffcc", "-pointsize", "15", "-annotate", "+4+4", ` ${says === "" ? "" : `${says}, `}${Math.round(ms)} `, file]);
    files.push(file);
  }
  const out = join(OUT, `${tag}.png`);
  spawnSync("montage", [...files, "-tile", opts.few === true ? "6x" : "3x", "-geometry", "+3+3", out]);
  rmSync(dir, { recursive: true, force: true });
  console.log(`${out}  winds ${b.wind}, waits ${b.wait}, goes ${b.go}, stops ${b.stop}, stays ${b.stay}, home ${b.back}${wrong.size === 0 ? "" : `  PAGE: ${[...wrong].join("; ")}`}`);
}
await browser.close();
server.close();
process.exit(0);
