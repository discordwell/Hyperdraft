// A delve run as an account, fight by fight and Work by Work: what extract.ts (the owner's run logs) and bot-seeds.ts
// (the strongest player on his seeds) both write. It reads a replayed shell run's steps (packages/shell/node/replay.ts
// ShellStep: each step's observation before and after, its name and the engine's narration) and nothing else, so the
// owner's runs and the bot's are told the same way.

import { FIGHTS, fightId } from "../../games/delve/content/fights.ts";

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any -- the observation is the engine's JSON

const KIND = new Map<string, string>(FIGHTS.map((f) => [fightId(f.n) as string, f.kind]));
const TIER = ["bare", "slate", "bluesilver", "salt-iron", "roots-metal"];
const tierWord = (t: number): string => (t < TIER.length ? TIER[t]! : `roots+${t - 4}`);
export const short = (t: number): string => ["b", "s", "B", "S", "R"][t] ?? `R${t - 4}`;

export type WorkRec = {
  readonly n: number;
  readonly turn: number;
  readonly hpBefore: number;
  readonly hpAfter: number;
  readonly guardBefore: number;
  readonly row: readonly { readonly card: string; readonly tier: number; readonly at: number }[];
  readonly standing: readonly string[];
  /** The hand as the row was laid (name and tier mark). */
  readonly hand: readonly string[];
  readonly foes: readonly string[];
  readonly foesN: number;
  readonly hidden: number;
  readonly lit: boolean;
  readonly incoming: { readonly total: number; readonly afterBlock: number; readonly unknown: boolean } | null;
  readonly hp: Record<string, number>;
  /** HP lost to foes whose intent was hidden as the row was laid, and walls those foes struck. */
  readonly hiddenLoss: number;
  readonly hiddenWalls: number;
  /** Damage the Work dealt to foes (Guard included), by the card that fired it. */
  readonly dealtBy: Record<string, number>;
  /** A light stood or was laid this Work (Lampstone, Light the Room). */
  readonly light: boolean;
  readonly walls: number;
  readonly guard: number;
  readonly parsedLoss: number;
  readonly dug: number;
  readonly rang: number;
  readonly noise: string;
  readonly heard: number;
  readonly arrived: readonly string[];
  readonly ms: number;
  readonly lays: number;
  readonly lifts: number;
  readonly undos: number;
  readonly blockTips: number;
  readonly looks: readonly string[];
  readonly lines: readonly string[];
};

export type Between = { readonly n: number; readonly kind: string; readonly what: string; readonly options: readonly string[]; readonly ore: Record<string, number>; readonly ms: number; readonly looks: readonly string[] };

export type FightRec = {
  readonly i: number;
  readonly id: string;
  readonly name: string;
  readonly kind: string;
  readonly act: number;
  readonly day: number;
  readonly hpStart: number;
  readonly maxHp: number;
  hpEnd: number;
  result: "won" | "lost" | "open";
  readonly deck: readonly string[];
  /** Ore in the pack as the fight began, by metal (tier). */
  readonly oreAtStart: Record<string, number>;
  readonly works: WorkRec[];
  readonly after: Between[];
};

const ownMs = (a: Any): number => (a.ms === undefined ? 0 : Math.max(0, a.ms - (a.wait ?? 0)));

/** HP lost, walls and Guard by source, from the engine's narration of one Work. */
function damageOf(lines: readonly string[]): { hp: Record<string, number>; byFoe: Record<string, number>; wallsByFoe: Record<string, number>; walls: number; guard: number; total: number } {
  const hp: Record<string, number> = {};
  const byFoe: Record<string, number> = {};
  const wallsByFoe: Record<string, number> = {};
  let walls = 0;
  let guard = 0;
  let total = 0;
  const add = (who: string, n: number) => {
    const k = who.replace(/ \d+$/, "");
    hp[k] = (hp[k] ?? 0) + n;
    byFoe[who] = (byFoe[who] ?? 0) + n;
    total += n;
  };
  let snapper: string | null = null;
  for (const l of lines) {
    let m: RegExpExecArray | null;
    if ((m = /^(.+?) snaps back at you\.$/.exec(l))) {
      snapper = m[1]!;
      continue;
    }
    if (snapper !== null && (m = /^You take (\d+)\.$/.exec(l))) {
      add(`snap:${snapper}`, Number(m[1]));
      snapper = null;
      continue;
    }
    if (snapper !== null && (m = /^You take (?:nothing of )?(\d+): (\d+) into Guard, (\d+) taken by your walls, (\d+) off your HP\.$/.exec(l))) {
      guard += Number(m[2]);
      walls += Number(m[3]);
      add(`snap:${snapper}`, Number(m[4]));
      snapper = null;
      continue;
    }
    if ((m = /^(.+?): you take (\d+)\.$/.exec(l))) add(m[1]!, Number(m[2]));
    else if ((m = /^(.+?): you take (?:nothing of )?(\d+): (\d+) into Guard, (\d+) taken by your walls, (\d+) off your HP\.$/.exec(l))) {
      guard += Number(m[3]);
      walls += Number(m[4]);
      wallsByFoe[m[1]!] = (wallsByFoe[m[1]!] ?? 0) + Number(m[4]);
      if (Number(m[5]) > 0) add(m[1]!, Number(m[5]));
    }
  }
  return { hp, byFoe, wallsByFoe, walls, guard, total };
}

/** Damage dealt to foes by the card that fired it, from the narration: each "X takes N" goes to the last card that fired. */
function dealtOf(lines: readonly string[]): Record<string, number> {
  const out: Record<string, number> = {};
  let card: string | null = null;
  for (const l of lines) {
    let m: RegExpExecArray | null;
    if ((m = /^Block \d+: (.+?) fires/.exec(l))) card = m[1]!;
    else if (l === "—") card = null;
    else if (card !== null && (m = /^(?!Drystone Wall|Raise the Fold)(.+?) takes (\d+)[.:]/.exec(l)) && !/ on block \d+ /.test(l)) out[card] = (out[card] ?? 0) + Number(m[2]);
  }
  return out;
}

function foeLine(e: Any): string {
  const st = e.statuses ?? {};
  const extra = [st.rise ? `rise ${st.rise}` : null, st.ravenous ? `rav ${st.ravenous}` : null, e.block ? `guard ${e.block}` : null].filter(Boolean).join(", ");
  const intent = e.intentHidden ? "hidden" : (e.intent?.text ?? "none");
  return `${e.name} ${e.hp}/${e.maxHp}${extra === "" ? "" : ` (${extra})`} [${intent}]`;
}

export const oreText = (o: Record<string, number>): string =>
  Object.entries(o)
    .filter(([, n]) => n > 0)
    .map(([m, n]) => `${n} ${tierWord(Number(m))}`)
    .join(", ") || "none";

export function readRun(run: Any): { fights: FightRec[]; pre: Between[]; looks: Record<string, Record<string, number>>; undoSteps: number; finalOre: Record<string, number>; finalDeck: readonly string[] } {
  const fights: FightRec[] = [];
  const pre: Between[] = [];
  let cur: FightRec | null = null;
  let turnAcc = { ms: 0, lays: 0, lifts: 0, undos: 0, looks: [] as string[] };
  // Looks by the kind of decision they came before.
  const looks: Record<string, Record<string, number>> = {};
  let undoSteps = 0;
  for (const s of run.steps as Any[]) {
    const b = s.before;
    const a = s.after;
    const scr = b.inner.screen;
    const name: string = s.name;
    const kind = name.startsWith("Lay ") ? "lay" : name.startsWith("Lift ") ? "lift" : name.startsWith("Work") ? "work" : name.startsWith("Forge ") ? "forge" : name.startsWith("Take ") ? "take" : name.startsWith("Skip") ? "skip" : scr.view === "board" ? "lead" : scr.view;
    for (const l of (s.entry.look ?? []) as string[]) {
      const k = l.replace(/[0-9]+/g, "#");
      (looks[kind] ??= {})[k] = ((looks[kind] ??= {})[k] ?? 0) + 1;
    }
    if (s.entry.undo !== undefined) undoSteps++;
    if (scr.view === "encounter") {
      if (cur === null || cur.id !== scr.case.id || cur.result !== "open") {
        cur = {
          i: fights.length + 1,
          id: scr.case.id,
          name: scr.case.name,
          kind: KIND.get(scr.case.id) ?? "?",
          act: b.inner.run.act,
          day: b.inner.run.day,
          hpStart: b.inner.run.hp,
          maxHp: b.inner.run.maxHp,
          hpEnd: b.inner.run.hp,
          result: "open",
          deck: (b.inner.run.deck as Any[]).map((c) => `${c.name}${c.tier > 0 ? `(${short(c.tier)})` : ""}`),
          oreAtStart: { ...(b.ore ?? {}) },
          works: [],
          after: [],
        };
        fights.push(cur);
        turnAcc = { ms: 0, lays: 0, lifts: 0, undos: 0, looks: [] };
      }
      turnAcc.ms += ownMs(s.entry);
      turnAcc.looks.push(...((s.entry.look ?? []) as string[]));
      if (s.entry.undo !== undefined) turnAcc.undos += (s.entry.undo as string[]).length;
      if (kind === "lay") turnAcc.lays++;
      if (kind === "lift") turnAcc.lifts++;
      if (kind === "work") {
        const hand = new Map<number, Any>((scr.hand as Any[]).map((h) => [h.uid, h]));
        const course = scr.mech?.course;
        const noise = scr.mech?.noise;
        const ac = a.inner.screen.view === "encounter" ? a.inner.screen.mech?.course : null;
        const lines: string[] = s.lines;
        const d = damageOf(lines);
        const hpAfter = a.inner.run.hp;
        const rang = lines.map((l) => /rings: (\d+) noise/.exec(l)).reduce((t, m) => t + (m === null ? 0 : Number(m[1])), 0);
        const dugL = lines.map((l) => /digs (\d+) ore/.exec(l)).reduce((t, m) => t + (m === null ? 0 : Number(m[1])), 0);
        const rec: WorkRec = {
          n: s.entry.n,
          turn: scr.turn,
          hpBefore: b.inner.run.hp,
          hpAfter,
          guardBefore: scr.block ?? 0,
          row: (b.row as Any[]).map((l) => ({ card: hand.get(l.uid)?.name ?? `#${l.uid}`, tier: hand.get(l.uid)?.tier ?? -1, at: l.at + 1 })),
          standing: ((course?.blocks ?? []) as Any[]).filter((x) => x.stands !== null).map((x) => `${x.stands.name}(${short(x.stands.tier)})@${x.at + 1}${x.stands.wall ? ` hp${x.stands.health}` : ""}${x.stands.spike ? ` n${x.stands.n}` : ""}`),
          hand: (scr.hand as Any[]).map((c) => `${c.name}${c.tier > 0 ? `(${short(c.tier)})` : ""}`),
          foes: (scr.enemies as Any[]).map(foeLine),
          foesN: scr.enemies.length,
          hidden: (scr.enemies as Any[]).filter((e) => e.intentHidden === true).length,
          lit: course?.lit === true,
          incoming: scr.incoming === undefined || scr.incoming === null ? null : { total: scr.incoming.total, afterBlock: scr.incoming.afterBlock, unknown: (scr.incoming.unknown ?? []).length > 0 },
          hp: d.hp,
          dealtBy: dealtOf(lines),
          hiddenLoss: (scr.enemies as Any[]).filter((e) => e.intentHidden === true).reduce((t, e) => t + (d.byFoe[`${e.name} ${e.uid}`] ?? 0), 0),
          hiddenWalls: (scr.enemies as Any[]).filter((e) => e.intentHidden === true).reduce((t, e) => t + (d.wallsByFoe[`${e.name} ${e.uid}`] ?? 0), 0),
          light: (b.row as Any[]).some((l) => ["Lampstone", "Light the Room"].includes(hand.get(l.uid)?.name)) || ((course?.blocks ?? []) as Any[]).some((x) => x.stands !== null && ["Lampstone", "Light the Room"].includes(x.stands.name)) || ((course?.beside ?? []) as Any[]).length > 0,
          walls: d.walls,
          guard: d.guard,
          parsedLoss: d.total,
          dug: ac === null || ac === undefined ? dugL : Math.max(dugL, (ac.dug ?? 0) - (course?.dug ?? 0)),
          rang,
          noise: noise === undefined ? "" : `${noise.rings}/${noise.of} L${noise.level}${(noise.told ?? []).length > 0 ? ` told ${noise.told.length}` : ""}`,
          heard: lines.filter((l) => l === "The dark heard you.").length,
          arrived: lines.filter((l) => / arrives \(HP \d+\)/.test(l)).map((l) => l.replace(/^.*?: /, "")),
          ms: turnAcc.ms,
          lays: turnAcc.lays,
          lifts: turnAcc.lifts,
          undos: turnAcc.undos,
          blockTips: turnAcc.looks.filter((l) => l === "tip:Block #" || /^tip:Block \d+$/.test(l)).length,
          looks: turnAcc.looks,
          lines,
        };
        cur.works.push(rec);
        turnAcc = { ms: 0, lays: 0, lifts: 0, undos: 0, looks: [] };
        cur.hpEnd = hpAfter;
        if (lines.includes("Fight won.")) cur.result = "won";
        if (lines.includes("You go down.")) cur.result = "lost";
      }
      continue;
    }
    // Outside a fight: the reward (with the forge), the board, anything else.
    const ore: Record<string, number> = { ...(b.ore ?? {}) };
    const options = (s.options as Any[]).map((o) => o.name);
    const rec: Between = { n: s.entry.n, kind, what: name, options, ore, ms: ownMs(s.entry), looks: (s.entry.look ?? []) as string[] };
    if (cur === null) pre.push(rec);
    else cur.after.push(rec);
  }
  const last = (run.steps as Any[]).at(-1);
  const finalOre: Record<string, number> = { ...(last?.after.ore ?? {}) };
  const finalDeck: string[] = ((last?.after.inner.run.deck ?? []) as Any[]).map((c) => `${c.name}${c.tier > 0 ? `(${short(c.tier)})` : ""}`);
  return { fights, pre, looks, undoSteps, finalOre, finalDeck };
}

function rowText(w: WorkRec): string {
  return w.row
    .slice()
    .sort((x, y) => x.at - y.at)
    .map((l) => `${l.at}:${l.card}(${short(l.tier)})`)
    .join(" ");
}

export function fightsMd(id: string, seed: number, result: string, fights: readonly FightRec[]): string {
  const out: string[] = [`# ${id} seed ${seed} ${result}`, ""];
  for (const f of fights) {
    const lost = f.hpStart - f.hpEnd;
    out.push(`## ${f.i}. ${f.name} (${f.kind}, act ${f.act} day ${f.day}) ${f.result}: HP ${f.hpStart} -> ${f.hpEnd}/${f.maxHp} (${lost >= 0 ? "-" : "+"}${Math.abs(lost)}), ${f.works.length} Works`);
    out.push(`deck: ${f.deck.join(", ")}`);
    const bySrc: Record<string, number> = {};
    for (const w of f.works) for (const [k, v] of Object.entries(w.hp)) bySrc[k] = (bySrc[k] ?? 0) + v;
    out.push(`hp lost by source: ${Object.entries(bySrc).map(([k, v]) => `${k} ${v}`).join(", ") || "none"}; walls took ${f.works.reduce((t, w) => t + w.walls, 0)}, guard ${f.works.reduce((t, w) => t + w.guard, 0)}; dug ${f.works.reduce((t, w) => t + w.dug, 0)}, rang ${f.works.reduce((t, w) => t + w.rang, 0)}, heard ${f.works.reduce((t, w) => t + w.heard, 0)}, arrived ${f.works.flatMap((w) => w.arrived).join("; ") || "none"}`);
    for (const w of f.works) {
      const healed = w.lines.map((l) => /^You heal (\d+)/.exec(l)).reduce((t, m) => t + (m === null ? 0 : Number(m[1])), 0);
      const check = w.hpBefore - w.hpAfter + healed === w.parsedLoss ? "" : ` [delta ${w.hpBefore - w.hpAfter + healed} vs parsed ${w.parsedLoss}]`;
      out.push(`- W${w.turn} n${w.n} HP ${w.hpBefore}->${w.hpAfter}${check} | ${(w.ms / 1000).toFixed(0)}s lay${w.lays} lift${w.lifts}${w.undos ? ` undo${w.undos}` : ""} blocktips${w.blockTips} | noise ${w.noise}${w.lit ? " LIT" : ""} hidden ${w.hidden}/${w.foesN}`);
      out.push(`  stood: ${w.standing.join(" ") || "-"} | row: ${rowText(w) || "(empty)"}`);
      out.push(`  foes: ${w.foes.join("; ")}`);
      const dmg = Object.entries(w.hp).map(([k, v]) => `${k} ${v}`).join(", ");
      out.push(`  took: ${dmg || "0"}${w.walls ? `, walls ${w.walls}` : ""}${w.guard ? `, guard ${w.guard}` : ""}${w.dug ? `; dug ${w.dug}` : ""}${w.rang ? `; rang ${w.rang}` : ""}${w.heard ? `; HEARD x${w.heard}` : ""}${w.arrived.length ? `; arrived ${w.arrived.join(", ")}` : ""}`);
    }
    for (const x of f.after) {
      if (x.kind === "lead") out.push(`> lead: chose ${x.what} of [${x.options.join(" | ")}] (${(x.ms / 1000).toFixed(0)}s)`);
      else if (x.kind === "forge" || x.kind === "take" || x.kind === "skip" || x.kind === "reward")
        out.push(`> ${x.kind}: ${x.what}; ore before ${oreText(x.ore)}; options [${x.options.join(" | ")}] (${(x.ms / 1000).toFixed(0)}s)`);
      else out.push(`> ${x.kind}: ${x.what} (${(x.ms / 1000).toFixed(0)}s)`);
    }
    out.push("");
  }
  return out.join("\n");
}

