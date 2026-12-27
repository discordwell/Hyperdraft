// What the interface holds of a state, for `told.ts`: a folder as `play:session new` makes one, that stands at the state,
// and the session's own command line on it, as a player at the interface uses it. So nothing here knows how the text is
// made, and another checkout's session (an older one, with its faults) is asked the same way.

import { spawn } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Game, GameState } from "../packages/core/src/index.ts";
import { observe } from "../packages/core/src/index.ts";
import { stateHash } from "../packages/players/src/hash.ts";
import { actionNames } from "../packages/protocol/src/index.ts";

/** One command of a session, and what it printed. */
function run(tree: string, args: readonly string[], env: Readonly<Record<string, string>>, bin = "session.ts"): Promise<string> {
  return new Promise((done, fail) => {
    const p = spawn(process.execPath, [join(tree, "yard/packages/players/bin", bin), ...args], { stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, ...env } });
    let out = "";
    let err = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("error", fail);
    p.on("close", (code) => (code === 0 ? done(out) : fail(new Error(`session ${args.join(" ")}: ${err.trim().split("\n").slice(-3).join(" ")}`))));
  });
}

/** The session of a checkout, asked about states of one game. */
export class Interface {
  private readonly tree: string;
  private readonly at: string;
  private readonly env: Readonly<Record<string, string>>;
  private readonly game: Game;
  private readonly id: string;
  constructor(o: { readonly tree: string; readonly at: string; readonly game: Game; readonly id: string }) {
    [this.tree, this.at, this.game, this.id] = [o.tree, o.at, o.game, o.id];
    this.env = { YARD_SESSIONS: join(o.at, "hidden") };
  }

  /** A run's folder that stands at this state with nothing logged. What a player may not see lies in it too, for a session of before 2026-12-25 looks for it there. */
  private folder(name: string, state: GameState): string {
    const dir = join(this.at, name);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(join(this.at, "hidden", name), { recursive: true });
    mkdirSync(dir, { recursive: true });
    const plain = JSON.parse(JSON.stringify(state)) as GameState;
    const { run: r, contentHash } = plain;
    const meta = { schema: 1, game: this.id, seed: Number(r.seed), difficulty: r.difficulty, ...(r.tuning === undefined ? {} : { tuning: r.tuning }), coldOpen: r.coldOpen, contentHash, start: stateHash(plain) };
    for (const at of [dir, join(this.at, "hidden", name)]) {
      writeFileSync(join(at, "state.json"), JSON.stringify(plain));
      writeFileSync(join(at, "session.json"), JSON.stringify(at === dir ? { ...meta, kept: name } : meta));
    }
    writeFileSync(join(dir, "log.jsonl"), "");
    return dir;
  }

  /** `name`: a folder's, of hexadecimal digits, as the session names its own. */
  async show(name: string, state: GameState): Promise<string> {
    return run(this.tree, ["show", "--all", "--dir", this.folder(name, state)], this.env);
  }

  /** What `try` says of an action by its key; null where the interface lists none such. */
  async tried(name: string, state: GameState, key: string): Promise<string | null> {
    const listed = actionNames(observe(this.game, state)).find((n) => n.legal.key === key);
    return listed === undefined ? null : this.try(name, listed.name);
  }

  /**
   * The same of ending the turn: as the page's own controls would, by the keys of their acts, for what a page foretells is
   * of the orders it stands on. Without them each way that names no card: a train's lever has three.
   */
  async ends(name: string, state: GameState, keys: readonly string[]): Promise<readonly { readonly act: string; readonly said: string }[]> {
    const listed = actionNames(observe(this.game, state)).filter((n) => n.legal.action.t === "endTurn" && !/#\d/.test(n.name));
    const acts = keys.length > 0 ? keys.map((k) => ({ act: listed.find((n) => n.legal.key === k)?.name ?? "End turn", by: k })) : listed.map((n) => ({ act: n.name, by: n.name }));
    return Promise.all(acts.map(async (a) => ({ act: a.act, said: await this.try(name, a.by) })));
  }

  /**
   * What its wiki says of each of these, for what the page has behind a press on a thing; those it does not know are left
   * out. Asked at one state for all of them, the first alone: it takes half a minute, and what it made is there for the others.
   */
  async wiki(name: string, titles: readonly string[]): Promise<ReadonlyMap<string, string>> {
    const out = new Map<string, string>();
    const ask = (t: string): Promise<unknown> => run(this.tree, ["wiki", t, "--anyway", "--dir", join(this.at, name)], this.env).then((said) => out.set(t, said), () => undefined);
    const [first, ...left] = titles;
    if (first !== undefined) await ask(first);
    const next = async (): Promise<void> => {
      for (let t = left.shift(); t !== undefined; t = left.shift()) await ask(t);
    };
    await Promise.all(Array.from({ length: 4 }, next));
    return out;
  }

  private try(name: string, act: string): Promise<string> {
    return run(this.tree, ["try", act, "--dir", join(this.at, name)], this.env);
  }
}

/** A session of a game with rules of its own: its command, and what it needs beside the seed to stand at a state. */
type OwnSession = { readonly bin: string; readonly knows?: "page"; /** The run as the session keeps it; without one it goes there from the seed by the run's keys. */ readonly kept?: (run: unknown) => unknown; /** What of its text is of this moment, where it tells the rules, every card and the whole way ahead each time: a page has those on pages of its own. */ readonly moment?: RegExp };
const OWN: Readonly<Record<string, OwnSession>> = {
  broadside: { bin: "broadside-session.ts", kept: (run) => ({ run, base: run, keys: [] }), moment: /^SHE: [^]*?(?=^MAP\.)|^HER SHIPS [^]*?(?=^HER HAND )/gm },
  viviston: { bin: "hold-session.ts", knows: "page", kept: (run) => run, moment: /^HOLD FAST, [^]*?(?=^TURN )|^TURN [^]*?(?=^What you can do now)|^HOLD FAST, [^]*?(?=^THE RULES)/gm },
  "put-it-down": { bin: "put-it-down-session.ts", knows: "page", moment: /^Floor \d+ of [^]*?(?=^What you can do now)/gm },
};

/** The same for a game with rules of its own. It has no `try`: what its page foretells is looked for in what it shows. */
export class OwnInterface {
  private readonly o: { readonly tree: string; readonly at: string; readonly id: string };
  private readonly own: OwnSession;
  constructor(o: { readonly tree: string; readonly at: string; readonly id: string }) {
    this.o = o;
    const own = OWN[o.id];
    if (own === undefined) throw new Error(`${o.id} has rules of its own, and no session is known for it here`);
    this.own = own;
  }
  /** The part of its text that is held against the page of this moment. */
  momentOf(text: string): string {
    const { moment } = this.own;
    return moment === undefined ? text : (text.match(moment) ?? []).join("\n").replaceAll(/\] /g, "]\n");
  }
  /** `state`: the run as the game's own rules hold it. `keys`: what was done from its seed on to come there. */
  async show(name: string, state: unknown, seed: number, keys: readonly string[]): Promise<string> {
    const { at, tree, id } = this.o, { bin, knows, kept } = this.own, dir = join(at, name), hidden = join(at, "hidden", name), meta = { game: id, difficulty: "regular", ...(knows === undefined ? {} : { knows }) };
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(hidden, { recursive: true });
    mkdirSync(dir, { recursive: true });
    const plain = JSON.parse(JSON.stringify(state)) as unknown;
    writeFileSync(join(hidden, "session.json"), JSON.stringify({ ...meta, seed }));
    if (kept !== undefined) writeFileSync(join(hidden, "state.json"), JSON.stringify(kept(plain)));
    writeFileSync(join(dir, "session.json"), JSON.stringify({ ...meta, kept: name }));
    // The last line leads to the state, by its hash: a session that finds another begins the run anew, or says so.
    const lines = (kept === undefined ? keys : [""]).map((key, i) => ({ line: i + 1, key, words: "", happened: [], after: stateHash(plain as GameState) }));
    writeFileSync(join(dir, "log.jsonl"), lines.map((l) => `${JSON.stringify(l)}\n`).join(""));
    return run(tree, ["show", "--all", "--dir", dir], { YARD_SESSIONS: join(at, "hidden") }, bin);
  }
}

/**
 * What a `try` says, a line each, and what it leaves to be worked out of it, as a page writes it on a figure: how much
 * is left of whom. A number that follows from two that are told is no gap.
 */
export function triedLines(said: string, hero: number, foes: readonly { readonly name: string; readonly hp: number; /** What stops a blow before its health does. */ readonly block: number; readonly max: number }[]): readonly string[] {
  const lines = said.split("\n").slice(1).map((l) => l.trim()).filter((l) => l !== "");
  const sum = (ls: readonly string[], of: RegExp): number => ls.reduce((n, l) => n + Number(of.exec(l)?.slice(1).find((x) => x !== undefined) ?? 0), 0);
  // "hits you for 17." is all of it where nothing stopped a part: the lines that say what was stopped say what you take.
  const lost = sum(lines, /\byou (?:take|lose) (?:the )?(\d+)|\b(?:hits|reaches) you for (\d+)(?=[ .](?!.*\byou take\b))/i);
  const own = lost === 0 ? `you lose no health, and ${hero} are left` : lost >= hero || /\bthe run is over\b/i.test(said) ? "nothing is left of you, 0 are left: the run is lost" : `you lose ${lost} health, and ${hero - lost} are left`;
  return [
    ...lines,
    own,
    ...foes.flatMap((f, i) => {
      // Pelagic's lines name the one that is struck after the strike, and its boss by what he is.
      const struck = new RegExp(`\\b(?:strikes|bites) (?:${f.name.replace(/[^\w ]/g, ".")}${i === 0 ? "|the hunter" : ""}) for (\\d+)${i === 0 ? "|\\bthe hunter takes (\\d+)" : ""}`, "i");
      const n = sum(lines, struck) + sum(lines.filter((l) => l.startsWith(`${f.name} `)), /\bit takes (?:the )?(\d+)/) + sum(lines.filter((l) => l.startsWith(`${f.name} `)), /\bloses (\d+) (?:health|to )/);
      const into = sum(lines.filter((l) => l.startsWith(`${f.name} `)), /\b(\d+) into /);
      // A thing that is frightened and not hurt: the page counts up to where it breaks, and past it.
      const its = lines.filter((l) => l.startsWith(`${f.name} `));
      const fright = sum(its, /\bloses (\d+) Fright to break\b/), past = Number(/\bextra push (\d+)/.exec(its.filter((l) => / than it breaks at/.test(l)).at(-1) ?? "")?.[1] ?? 0);
      if (fright + past > 0) return [`${f.name}: at ${past > 0 ? f.max + past : f.max - f.hp + fright} of the ${f.max} Fright it breaks at, ${Math.max(0, f.hp - fright)} left`];
      return [...(into === 0 ? [] : [`${f.name}: ${Math.max(0, f.block - into)} left of ${f.block} before its health`]), ...(n === 0 ? [] : [n >= f.hp ? `${f.name} falls: nothing is left of it, 0 of ${f.hp}` : `${f.name}: ${f.hp - n} left of ${f.hp}`])];
    }),
  ];
}
