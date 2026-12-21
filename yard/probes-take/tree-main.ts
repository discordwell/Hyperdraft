// Take-or-skip probes on Pelagic (branch probe/take-or-skip, 2026-12-21; scratch, never merged). Plays whole runs with
// the shipped expert (sim flags, e.g. --hard --seeds dev --bot t2 --boss-c3 4,6,4) as the trunk, and at checkpoints
// forks the run into arms that change only the between-fight card rule, each arm continuing from the same state. One
// JSON line per seed and arm. Resumable: a seed whose arms are all in OUT is skipped.
//
//   node probes-take/tree.ts OUT.jsonl FAMILY FROM N -- <sim flags>
//
// Rules (what the card reward and the shop's card buys may take; removals, keepsakes, Unknown ways stay the expert's):
//   none   the expert's own choices (on Pelagic it skips every reward card)
//   gulp   reward: the offered card with the most Gulp roles (makes or reads `gulp`, by the game's own wiki reading),
//          ties by the module's cardWorth; skip when none is offered. Shop: a card buy outside the build is replaced by
//          the expert's best other action.
//   shoal  the same with Shoal roles (makes `shoal` or `fry`, reads `shoal`)
//   mix    the same with either build, taking from the build the deck holds fewer cards of (ties: more roles, worth)
//   shoalc shoal, but only a card whose colours the deck's spells already ask for (no third colour)
//   plain  the size control for shoalc: on a screen where shoalc would take a card, the in-colour offered spell of NEITHER
//          build with the most cardWorth; skip when there is none. Shop card buys: only in-colour cards of neither build.
//   worth  the offered card that lowers the predicted HP a plain fight costs the most, by two numbers fitted on the other
//          arms' fights (scripts/fights_v.py, seeds dev[0..100)): a deck costs W_SOLO x (each spell's cardWorth, seen
//          10/N of the time, times the chance its colours are there) + W_SIZE x N, the button's sources counted in N.
//          Skip when no card lowers it. No pair of cards is ever scored. A source card is never
//          taken (the fit has no price for one that comes in rested). The shop stays the expert's.
// No card is named in a rule. Cards named in FAMILY (start cards, an injected card) are the probe's fixed treatments.
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import type { CardId, GameState } from "../packages/core/src/index.ts";
import { cloneState, createCard, gainPlace, legalAction, newRun, observe, seed, step } from "../packages/core/src/index.ts";
import * as sim from "../packages/sim/src/index.ts";
import { reading } from "../games/pelagic/content/terms.ts";
import { cardOf } from "../games/pelagic/mechanics/fall/data.ts";
import { buttonAnswer, consistency, drawsOf } from "../games/pelagic/mechanics/fall/button.ts";
import { costOf } from "../games/pelagic/mechanics/fall/mana.ts";
import { fallTuning } from "../games/pelagic/mechanics/fall/tuning.ts";

type Rule = "none" | "gulp" | "shoal" | "mix" | "shoalc" | "plain" | "worth";
type Branch = { readonly arm: string; readonly rule: Rule; readonly inject?: readonly string[] };
type Checkpoint = { readonly at: "a1first" | "a2first" | "a2mid" | "a3first"; readonly branches: readonly Branch[] };
/** `trunkStops`: the trunk is played only until its last checkpoint, and gives no row of its own (its arm's rows exist). */
type Family = { readonly start: readonly string[]; readonly trunkArm: string; readonly checkpoints: readonly Checkpoint[]; readonly trunkStops?: true };

const GULP5 = ["sea_cucumber", "brittle_star", "basket_star", "sea_cucumber", "pelican_eel"];
const SHARK = ["lantern_shark"];
const FAMILIES: Record<string, Family> = {
  // Probe A: one build, or both mixed, from the first card screen. "None" is the expert's own rows (X0, reused).
  A: { start: [], trunkArm: "NONE", trunkStops: true, checkpoints: [{ at: "a1first", branches: [{ arm: "GULP@1", rule: "gulp" }, { arm: "SHOAL@1", rule: "shoal" }, { arm: "MIX@1", rule: "mix" }] }] },
  // Shoal with colour discipline, and its size control: as many cards, same colours, no build.
  AC: { start: [], trunkArm: "NONE", trunkStops: true, checkpoints: [{ at: "a1first", branches: [{ arm: "SHOALC@1", rule: "shoalc" }, { arm: "PLAIN@1", rule: "plain" }] }] },
  // The two one-build arms again, for the expert's hand (plan tool `expert`): does the cheap fighter misjudge a drafted deck?
  EX: { start: [], trunkArm: "NONE", trunkStops: true, checkpoints: [{ at: "a1first", branches: [{ arm: "XGULP@1", rule: "gulp" }, { arm: "XSHOALC@1", rule: "shoalc" }] }] },
  // The place-pricing rule with no pair terms.
  W: { start: [], trunkArm: "NONE", trunkStops: true, checkpoints: [{ at: "a1first", branches: [{ arm: "WORTH@1", rule: "worth" }] }] },
  // The census drafter (--draft lift:probes-take/lift-top14.json in the plan line's flags), played by the same fighter.
  D14: { start: [], trunkArm: "D14", checkpoints: [] },
  // Method probe 3's later starts: one build from Act 2's first card screen or Act 3's first.
  A23: {
    start: [], trunkArm: "NONE", trunkStops: true,
    checkpoints: [
      { at: "a2first", branches: [{ arm: "GULP@A2", rule: "gulp" }, { arm: "SHOAL@A2", rule: "shoal" }] },
      { at: "a3first", branches: [{ arm: "GULP@A3", rule: "gulp" }, { arm: "SHOAL@A3", rule: "shoal" }] },
    ],
  },
  // Probe B (method probe 4, built): the deck holds k Gulp cards from the start and takes no reward card until the fork
  // (the expert's own rule). At the fork the Lantern Shark is put in the deck as that screen's pick, and the run then
  // stays Gulp (STAY) or turns Shoal (TURN). Forks: the first card screen of Act 1, and the first of Act 2 from day 5.
  // B<k>0 holds the control: no Shark, stay Gulp.
  ...Object.fromEntries(
    [1, 3, 5].flatMap((k) => [
      [`B${k}`, { start: GULP5.slice(0, k), trunkArm: "NONE", trunkStops: true, checkpoints: (["a1first", "a2mid"] as const).map((at) => ({ at, branches: [{ arm: `STAY@${at}`, rule: "gulp" as Rule, inject: SHARK }, { arm: `TURN@${at}`, rule: "shoal" as Rule, inject: SHARK }] })) } satisfies Family],
      [`B${k}0`, { start: GULP5.slice(0, k), trunkArm: "NONE", trunkStops: true, checkpoints: (["a1first", "a2mid"] as const).map((at) => ({ at, branches: [{ arm: `STAY0@${at}`, rule: "gulp" as Rule }] })) } satisfies Family],
    ]),
  ),
  // Probe B as read in the report: the same forks with the colour-disciplined Shoal rule for the turn (AC showed that the
  // plain Shoal rule loses to the third colour it adds), and the control that never takes the Shark, in one family.
  ...Object.fromEntries(
    [1, 3, 5].map((k) => [
      `T${k}`,
      {
        start: GULP5.slice(0, k), trunkArm: "NONE", trunkStops: true,
        checkpoints: (["a1first", "a2mid"] as const).map((at) => ({ at, branches: [{ arm: `STAY0@${at}`, rule: "gulp" as Rule }, { arm: `STAY@${at}`, rule: "gulp" as Rule, inject: SHARK }, { arm: `TURN@${at}`, rule: "shoalc" as Rule, inject: SHARK }] })),
      } satisfies Family,
    ]),
  ),
  // Later starts with the colour-disciplined Shoal rule.
  L: {
    start: [], trunkArm: "NONE", trunkStops: true,
    checkpoints: [
      { at: "a2first", branches: [{ arm: "GULP@A2", rule: "gulp" }, { arm: "SHOALC@A2", rule: "shoalc" }] },
      { at: "a3first", branches: [{ arm: "GULP@A3", rule: "gulp" }, { arm: "SHOALC@A3", rule: "shoalc" }] },
    ],
  },
  // Probe C: the expert with blank cards (Hard's own junk, Silt: a draw that does nothing, which the button ignores).
  // C0 is the expert itself, run with PELAGIC_PROBE_SOURCES set for the source shifts.
  C0: { start: [], trunkArm: "X0", checkpoints: [] },
  C2: { start: ["silt", "silt"], trunkArm: "BLANK2", checkpoints: [] },
  C4: { start: ["silt", "silt", "silt", "silt"], trunkArm: "BLANK4", checkpoints: [] },
  C6: { start: ["silt", "silt", "silt", "silt", "silt", "silt"], trunkArm: "BLANK6", checkpoints: [] },
  // Smoke: a fork that changes nothing must reproduce the trunk.
  SMOKE: { start: [], trunkArm: "NONE", checkpoints: [{ at: "a2mid", branches: [{ arm: "SAME@mid", rule: "none" }] }] },
};

const argv = process.argv.slice(2);
const [out, famName, fromS, nS] = argv as [string, string, string, string];
const simFlags = argv.slice(argv.indexOf("--") + 1);
const fam = FAMILIES[famName];
if (fam === undefined) throw new Error(`no family ${famName}`);
const shift = Number(process.env["PELAGIC_PROBE_SOURCES"] ?? 0) || 0;
const trunkArm = shift === 0 ? fam.trunkArm : `${fam.trunkArm}${shift > 0 ? "+" : ""}${shift}SRC`;
const flags = sim.parseFlags(["--game", "pelagic", ...simFlags]);
const game = sim.applyOverrides(await sim.loadGame(flags.game), flags.overrides);
const opts = sim.botOptions(flags.spec);
const bot = sim.makeBot(game, flags.spec);
const seeds: number[] = sim.seedsOf(flags.pool, Number(nS), Number(fromS));
const allArms = [...(fam.trunkStops ? [] : [trunkArm]), ...fam.checkpoints.flatMap((c) => c.branches.map((b) => b.arm))];

// ---- builds by the game's own reading of its cards (no card names) ---------------------------------------------------
const roles = new Map<string, { shoal: number; gulp: number }>();
for (const def of Object.values(game.content.cards) as any[]) {
  const rs: { role: string; term: string }[] = reading.card(def, 0, game) as any;
  const has = (role: string, term: string) => rs.some((r) => r.role === role && r.term === term);
  const shoal = [has("makes", "shoal"), has("makes", "fry"), has("reads", "shoal")].filter(Boolean).length;
  const gulp = [has("makes", "gulp"), has("reads", "gulp")].filter(Boolean).length;
  roles.set(def.id, { shoal, gulp });
}
if (process.env["PROBE_SHOW_ROLES"] === "1") {
  for (const b of ["shoal", "gulp"] as const) console.log(b, [...roles].filter(([, r]) => r[b] > 0).map(([id, r]) => `${id}:${r[b]}`).join(" "));
  process.exit(0);
}
const worth = (id: string): number => (game.rules.mechanics as any).defining?.cardWorth?.(game, id, false) ?? 0;
const COLS = ["glow", "drift", "heat"] as const;
const pipsOf = (id: string): string[] => {
  const d = cardOf(game, id as CardId);
  if (d === null) return [];
  if (d.kind === "source") return [...(d.source?.colours ?? [])];
  const cost = costOf(d, 0, fallTuning(game));
  return COLS.filter((c) => (cost.pips[c] ?? 0) > 0);
};
/** Whether every colour of the card is one the deck's spells already ask for. */
const inColour = (id: string, s: GameState): boolean => {
  const held = new Set(Object.values(s.run.deck).filter((c) => cardOf(game, c.card)?.kind !== "source").flatMap((c) => pipsOf(c.card)));
  return pipsOf(id).every((c) => held.has(c));
};
const inBuild = (rule: Rule, id: string, s: GameState): boolean => {
  const r = roles.get(id);
  if (r === undefined) return false;
  if (rule === "shoalc") return r.shoal > 0 && inColour(id, s);
  if (rule === "plain") return r.shoal === 0 && r.gulp === 0 && inColour(id, s);
  return rule === "gulp" ? r.gulp > 0 : rule === "shoal" ? r.shoal > 0 : rule === "mix" ? r.gulp > 0 || r.shoal > 0 : true;
};
const deckCount = (s: GameState, b: "shoal" | "gulp"): number => Object.values(s.run.deck).filter((c) => (roles.get(c.card)?.[b] ?? 0) > 0).length;

const W_SOLO = Number(process.env["PROBE_W_SOLO"] ?? "-3.64");
const W_SIZE = Number(process.env["PROBE_W_SIZE"] ?? "0.26");
/** Predicted HP a plain fight costs with these cards, up to a constant (rule `worth`). */
function costOfDeck(cards: readonly string[]): number {
  const own = cards.filter((c) => !(cardOf(game, c as CardId)?.kind === "source" && cardOf(game, c as CardId)?.source?.basic === true));
  const a = buttonAnswer(game, own.map((c) => ({ card: c as CardId })));
  const spells = own.filter((c) => { const d = cardOf(game, c as CardId); return d !== null && d.kind !== "source"; });
  const blanks = own.filter((c) => cardOf(game, c as CardId) === null).length;
  const N = spells.length + a.total + blanks;
  let solo = 0;
  for (const id of spells) {
    const cost = costOf(cardOf(game, id as CardId)!, 0, fallTuning(game));
    const mv = cost.generic + COLS.reduce((t, c) => t + (cost.pips[c] ?? 0), 0);
    let q = 1;
    for (const c of COLS) {
      const P = cost.pips[c] ?? 0;
      if (P === 0) continue;
      const r = consistency(N, a.total, a.sources[c], mv, P, drawsOf(game));
      q *= r === null ? 0 : Number(r.num) / Number(r.den);
    }
    solo += (0.175 / 6.05) * worth(id) * q * (10 / N);
  }
  return W_SOLO * solo + W_SIZE * N;
}

/** The rule's pick among offered card ids, or null to skip. */
function pick(rule: Rule, offered: readonly string[], s: GameState): string | null {
  const score = (b: "shoal" | "gulp", id: string): [number, number] => [roles.get(id)?.[b] ?? 0, worth(id)];
  const best = (b: "shoal" | "gulp"): string | null => {
    const c = offered.filter((id) => (roles.get(id)?.[b] ?? 0) > 0);
    if (c.length === 0) return null;
    return c.sort((x, y) => { const [a1, a2] = score(b, x); const [b1, b2] = score(b, y); return b1 - a1 || b2 - a2 || (x < y ? -1 : 1); })[0]!;
  };
  if (rule === "gulp") return best("gulp");
  if (rule === "shoal") return best("shoal");
  if (rule === "shoalc" || rule === "plain") {
    const mine = offered.filter((id) => inColour(id, s));
    const shoal = mine.filter((id) => (roles.get(id)?.shoal ?? 0) > 0);
    if (shoal.length === 0) return null;
    if (rule === "shoalc") return pick("shoal", shoal, s);
    const other = mine.filter((id) => inBuild("plain", id, s) && cardOf(game, id as CardId)?.kind !== "source");
    return other.sort((x, y) => worth(y) - worth(x) || (x < y ? -1 : 1))[0] ?? null;
  }
  if (rule === "worth") {
    const deck = Object.values(s.run.deck).map((c) => c.card as string);
    const now = costOfDeck(deck);
    const ranked = offered.filter((id) => cardOf(game, id as CardId)?.kind !== "source").map((id) => ({ id, gain: now - costOfDeck([...deck, id]) })).sort((x, y) => y.gain - x.gain || (x.id < y.id ? -1 : 1));
    return ranked[0] !== undefined && ranked[0].gain > 0 ? ranked[0].id : null;
  }
  if (rule === "mix") {
    const g = best("gulp"), h = best("shoal");
    if (g === null || h === null) return g ?? h;
    const ng = deckCount(s, "gulp"), nh = deckCount(s, "shoal");
    return ng < nh ? g : nh < ng ? h : score("gulp", g)[1] >= score("shoal", h)[1] ? g : h;
  }
  return null;
}

type Ctl = { rule: Rule; skipNextCard: boolean };

function decide(ctl: Ctl, s: GameState): { key: string; steered?: string } {
  const obs = observe(game, s);
  const d = bot.decide(obs, sim.publicModel(game, s));
  if (ctl.rule === "none" && !ctl.skipNextCard) return d;
  const legal = obs.legal as readonly any[];
  const skip = legal.find((l) => l.action.t === "skipCard");
  const takes = legal.filter((l) => l.action.t === "takeCard");
  const answersCard = skip !== undefined && (d.key === skip.key || takes.some((t) => t.key === d.key));
  if (answersCard) {
    if (ctl.skipNextCard) {
      ctl.skipNextCard = false;
      return { key: skip.key, steered: "injected" };
    }
    if (ctl.rule === "none") return d;
    const id = pick(ctl.rule, takes.map((t) => t.action.card), s);
    const key = id === null ? skip.key : takes.find((t) => t.action.card === id)!.key;
    return key === d.key ? d : { key, steered: "rule" };
  }
  const chosen = legal.find((l) => l.key === d.key);
  if (ctl.rule !== "none" && ctl.rule !== "worth" && chosen?.action.t === "buyCard" && !inBuild(ctl.rule, chosen.action.card, s)) {
    const ranked = sim.runChoice(game, obs, opts.run, opts.variant) as any[];
    const alt = ranked.find((x) => !(x.legal.action.t === "buyCard" && !inBuild(ctl.rule, x.legal.action.card, s)));
    if (alt !== undefined) return { key: alt.legal.key, steered: "shop" };
  }
  return d;
}

const caseTier = (id: string): string => (game.content.cases as any)[id]?.tier ?? "?";
const isCardReward = (s: GameState): boolean => s.screen.screen === "reward" && (s.screen as any).queue?.[0]?.choice === "card";
const atCheckpoint = (cp: Checkpoint["at"], s: GameState): boolean =>
  isCardReward(s) && (cp === "a1first" ? s.run.act === 1 : cp === "a2first" ? s.run.act === 2 : cp === "a2mid" ? s.run.act === 2 && s.run.day >= 5 : s.run.act === 3);

type Trace = { ev: any[]; i: number; enc: { case: string; tier: string; act: number; day: number; hp0: number; deck: string; relics: number } | null };

/** Plays from `s` to the run's end; at the trunk, snapshots each checkpoint met. */
function play(s0: GameState, ctl: Ctl, tr: Trace, cps: readonly Checkpoint[], snaps: Map<string, { s: GameState; tr: Trace }>, stops = false): { result: string; last: GameState } {
  let s = s0;
  const hpByTurn: number[] = [];
  for (;;) {
    if (s.screen.screen === "over") return { result: (s.screen as any).result, last: s };
    if (stops && cps.every((cp) => snaps.has(cp.at))) return { result: "stopped", last: s };
    if (tr.i >= 20_000) return { result: "capped", last: s };
    if (s.screen.screen === "encounter" && (s.screen as any).enc.turn > sim.STALL_TURNS) return { result: sim.endAtCap(hpByTurn, s.run.hp), last: s };
    for (const cp of cps) if (!snaps.has(cp.at) && atCheckpoint(cp.at, s)) snaps.set(cp.at, { s, tr: { ev: [...tr.ev], i: tr.i, enc: null } });
    const d = decide(ctl, s);
    const legal = legalAction(game, s, d.key);
    if (legal === null) throw new Error(`chose ${d.key}, which is not legal`);
    const r = step(game, s, legal.action, { events: false });
    if (!r.ok) throw new Error(`legal action ${d.key} was rejected`);
    const a = r.state;
    tr.i++;
    const inB = s.screen.screen === "encounter", inA = a.screen.screen === "encounter";
    if (!inB) {
      const e: any = { k: d.key, act: s.run.act, day: s.run.day, hp: s.run.hp, gold: s.run.gold };
      if (d.steered) e.steered = d.steered;
      if (d.key.startsWith("travel:")) e.stop = (s.run as any).map?.stops.find((x: any) => x.id === d.key.slice(7))?.kind;
      if (d.key.startsWith("removeCard")) e.card = s.run.deck[(legal.action as any).card]?.card;
      tr.ev.push(e);
    }
    if (!inB && inA) {
      tr.enc = { case: (a.screen as any).enc.caseId, tier: caseTier((a.screen as any).enc.caseId), act: a.run.act, day: a.run.day, hp0: a.run.hp, deck: Object.values(s.run.deck).map((c) => c.card).sort().join(","), relics: s.run.relics.length };
      hpByTurn.length = 0;
      hpByTurn.push(a.run.hp);
    } else if (inB && inA && (a.screen as any).enc.turn !== (s.screen as any).enc.turn) hpByTurn.push(a.run.hp);
    if (inB && !inA && tr.enc !== null) {
      const lost = a.screen.screen === "over" && (a.screen as any).result === "lost";
      tr.ev.push({ fight: tr.enc.case, tier: tr.enc.tier, act: tr.enc.act, day: tr.enc.day, hp0: tr.enc.hp0, hp1: lost ? 0 : a.run.hp, lost, deck: tr.enc.deck, relics: tr.enc.relics });
      tr.enc = null;
    }
    s = a;
  }
}

function rowOf(sd: number, arm: string, res: { result: string; last: GameState }, tr: Trace, fork: any): any {
  const deck = Object.values(res.last.run.deck).map((c) => c.card).sort();
  const fights = tr.ev.filter((e) => e.fight !== undefined);
  const death = fights.find((f) => f.lost) ?? null;
  return {
    seed: sd, family: famName, arm, shift, fork, result: res.result, act: res.last.run.act, day: res.last.run.day,
    deck, relics: [...res.last.run.relics], shoal: deckCount(res.last, "shoal"), gulp: deckCount(res.last, "gulp"),
    death: death === null ? null : { case: death.fight, tier: death.tier, act: death.act, day: death.day, hp0: death.hp0 },
    ev: tr.ev,
  };
}

const done = new Map<number, Set<string>>();
if (existsSync(out)) for (const line of readFileSync(out, "utf8").split("\n")) if (line.trim()) { const r = JSON.parse(line); (done.get(r.seed) ?? done.set(r.seed, new Set()).get(r.seed)!).add(r.arm); }
const startCards = fam.start.map((k) => k);
for (const sd of seeds) {
  if (allArms.every((a) => done.get(sd)?.has(a))) continue;
  const t0 = performance.now();
  const deck = startCards.length === 0 ? {} : { deck: [...game.content.starterDeck, ...(flags.difficulty === "hard" ? [game.content.hardJunk] : []), ...(startCards as CardId[])].map((card) => ({ card, upgraded: false })) };
  const s0 = newRun(game, { seed: seed(sd), difficulty: flags.difficulty, relics: [], ...deck } as any);
  const rows: any[] = [];
  bot.reset();
  const snaps = new Map<string, { s: GameState; tr: Trace }>();
  const trunkTr: Trace = { ev: [], i: 0, enc: null };
  const trunk = play(s0, { rule: "none", skipNextCard: false }, trunkTr, fam.checkpoints, snaps, fam.trunkStops === true);
  if (!fam.trunkStops) rows.push(rowOf(sd, trunkArm, trunk, trunkTr, null));
  for (const cp of fam.checkpoints) {
    const snap = snaps.get(cp.at);
    for (const b of cp.branches) {
      if (snap === undefined) {
        rows.push(rowOf(sd, b.arm, trunk, trunkTr, { at: cp.at, reached: false }));
        continue;
      }
      let s = snap.s;
      if (b.inject !== undefined && b.inject.length > 0) {
        s = cloneState(s);
        const place = gainPlace(s);
        for (const c of b.inject) createCard(s.run, c as CardId, 0, "run", place);
      }
      bot.reset();
      const tr: Trace = { ev: [...snap.tr.ev, { fork: cp.at, arm: b.arm, act: s.run.act, day: s.run.day, hp: s.run.hp }], i: snap.tr.i, enc: null };
      const res = play(s, { rule: b.rule, skipNextCard: b.inject !== undefined && b.inject.length > 0 }, tr, [], new Map());
      rows.push(rowOf(sd, b.arm, res, tr, { at: cp.at, reached: true, act: s.run.act, day: s.run.day, hp: s.run.hp, deck: Object.values(s.run.deck).map((c) => c.card).sort() }));
    }
  }
  const secs = (performance.now() - t0) / 1000;
  for (const r of rows) r.seedSeconds = secs;
  appendFileSync(out, rows.map((r) => JSON.stringify(r)).join("\n") + "\n");
  process.stderr.write(`${famName} ${sd}: ${rows.map((r) => `${r.arm}=${r.result[0]}${r.act}`).join(" ")} ${secs.toFixed(1)} s\n`);
}
