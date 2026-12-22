// One card of a hand, one choice the rules wait on, or one control of a page, used as a player would, and what was wrong
// with it (loops/touch.ts loads the states and says the lines). It grew from the hand's walk (gfx/hand-walk.ts), which
// asks of a click that it spends nothing; this asks as well whether each way a player would try plays the card, and
// whether what the game then asks can be answered.

import type { Page } from "@playwright/test";
import type { Gesture, ShellHooks } from "../src/page.ts";
import { cardSel } from "./hand-walk.ts";
import type { Control, Now, Point, TouchPage, Way } from "./touch-page.ts";

type Win = { __yard: ShellHooks; __touch: TouchPage };

/** The faults, worst first. The first alone means that nobody can play on. */
export const FAULTS = {
  "no-answer": "the game waits, and nothing drawn answers it",
  "no-gesture": "it can be played and paid for, and none of these plays it",
  "press-spends": "it is spent",
  "let-go-spends": "it is gone",
  "wrong-foe": "it is played at another",
  "place-dead": "it goes back",
  "ground-dead": "it goes back, and it has only one place to go",
  "press-dead": "nothing happens",
  "pick-dead": "it is not played",
  "none-dead": "the rules allow it, and nothing drawn does it",
  "control-dead": "nothing changes",
  "page-error": "the page threw",
} as const;
export type FaultKind = keyof typeof FAULTS;

/** `gesture`: what was done, in words. `orders`: the same for `yard look`, once the state is open. */
export type Fault = { readonly kind: FaultKind; readonly gesture: string; readonly what: string; readonly orders: readonly string[] };

export type CardRead = {
  /** Whether the rules let it be played where it was tried. */
  readonly legal: boolean;
  /** The ways that played it. */
  readonly played: readonly string[];
  /** What the game asked once it was played, and whether it was answered. */
  readonly asked: readonly string[];
  readonly faults: readonly Fault[];
};

/** How long a play is waited for before it is called none. */
const PLAY_MS = 900;
/** The most answers given to one card's play, one after another. */
const ANSWERS = 12;
const NOTHING = /^(?:doneChoosing|scryPlace:|[a-zA-Z:]*(?:none|nothing|skip|pass|done|decline)\b.*)$/i;

/** One page and the state it tries things on. `load` opens that state afresh. */
export class Toucher {
  readonly page: Page;
  load: () => Promise<void>;
  /** What each kind of choice came to once it was tried every way there is. */
  private readonly proved: Map<string, string>;
  constructor(page: Page, load: () => Promise<void>, proved: Map<string, string> = new Map()) {
    this.page = page;
    this.load = load;
    this.proved = proved;
  }

  now = (): Promise<Now> => this.page.evaluate(() => (window as unknown as Win).__touch.now());
  private point = (sel: string): Promise<Point | null> => this.page.evaluate((s) => (window as unknown as Win).__touch.point(s), sel);
  private drawn = (): Promise<string> => this.page.evaluate(() => (window as unknown as Win).__touch.drawn());
  private words = (): Promise<string> => this.page.evaluate(() => (window as unknown as Win).__touch.words());
  private stands = (): Promise<string> => this.page.evaluate(() => (window as unknown as Win).__touch.stands());
  private revision = (): Promise<number> => this.page.evaluate(() => (window as unknown as Win).__yard.revision());

  /** Lets the page draw what a press set off. */
  private rest(ms = 50): Promise<void> {
    return this.page.evaluate((ms) => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, ms)))), ms);
  }
  /** Ends what plays, on a page whose time is held. */
  private settle = (): Promise<void> => this.page.evaluate(() => (window as unknown as Win).__yard.settle());

  /** Whether the game moves past `from`. */
  private moved(from: number, ms = PLAY_MS): Promise<boolean> {
    return this.page.waitForFunction((r) => (window as unknown as Win).__yard.revision() !== r, from, { timeout: ms }).then(() => true, () => false);
  }

  private async press(p: Point): Promise<void> {
    await this.page.mouse.move(p.x, p.y);
    await this.page.mouse.down();
    await this.page.mouse.up();
  }

  /**
   * Takes hold at `from`, lifts it, carries it through `through` and lets it go at the last of them. Each move waits for a
   * frame, so a carry is no more of them than a page needs to see one, but for a `slow` one.
   */
  private async carry(from: Point, through: readonly Point[], slow = false): Promise<void> {
    const { mouse } = this.page;
    await mouse.move(from.x, from.y);
    await mouse.down();
    await mouse.move(from.x, from.y - 30);
    for (const p of through) await mouse.move(p.x, p.y, { steps: slow ? 8 : 1 });
    await mouse.move(through.at(-1)!.x, through.at(-1)!.y + 1);
    await this.rest(slow ? 200 : 0);
    await mouse.up();
  }

  /** Whether a card taken up where `hold` finds it and let go at `to` moves the game: what a quick hand missed is tried slowly. */
  private async lands(hold: () => Promise<Point | null>, to: Point, from: number): Promise<boolean> {
    for (const slow of [false, true]) {
      const at = await hold();
      if (at === null) return false;
      await this.carry(at, [to], slow);
      if (await this.moved(from, slow ? 2 * PLAY_MS : PLAY_MS)) return true;
    }
    return false;
  }

  /** Takes a legal action by the page's own gesture for it, or by a control that carries its key. Whether the game moved. */
  async make(key: string): Promise<boolean> {
    const from = await this.revision();
    const g = await this.page.evaluate((k) => (window as unknown as Win).__yard.gesture(k), key);
    const parts = (x: Gesture): readonly Exclude<Gesture, { kind: "steps" }>[] => (x.kind === "steps" ? x.steps.flatMap(parts) : [x]);
    const all = g === null ? [{ kind: "click", at: `[data-action-key="${key}"]` } as const] : parts(g);
    for (const one of all) {
      if (one.kind === "key") await this.page.keyboard.press(one.key);
      else if (one.kind === "drag") {
        const at = await this.point(one.from);
        const to = await this.page.evaluate((s) => (window as unknown as Win).__touch.drop(s), one.to);
        if (at === null || to === null) return false;
        await this.carry(at, [to]);
      } else {
        for (const sel of (await this.point(one.at)) !== null ? [one.at] : [...(one.via ?? []), one.at]) {
          const at = (await this.point(sel)) ?? (await this.rest(300), await this.point(sel));
          if (at === null) return false;
          await this.press(at);
          await this.rest(0);
        }
      }
    }
    return this.moved(from);
  }

  /** Whether one of the ways it is shown answers the choice: the first that does, by its key. */
  private async answer(first?: string): Promise<string | null> {
    const shown = await this.page.evaluate(() => (window as unknown as Win).__touch.answers());
    const order = first === undefined ? shown : [first];
    const kinds = new Set<string>();
    // One key of a kind, then others: a game that lists sixty orders of three cards takes them all the same way.
    for (const key of [...order.filter((k) => !kinds.has(k.split(":")[0]!) && kinds.add(k.split(":")[0]!)), ...order].slice(0, 5)) if (await this.make(key)) return key;
    return null;
  }

  /**
   * Every control drawn pressed in turn, and each card then each other control, from the state `again` opens: null when
   * one of them takes a legal action, else how many were tried. Undo answers nothing.
   */
  private async nothingAnswers(again: () => Promise<void>, asked: string): Promise<string | null> {
    const had = this.proved.get(asked);
    if (had !== undefined) return had;
    const list = (await this.page.evaluate(() => (window as unknown as Win).__touch.controls())).filter((c) => !c.undo && !c.leaves);
    const tryAll = async (firsts: readonly (Control | null)[], then: readonly Control[]): Promise<boolean> => {
      for (const a of firsts)
        for (const b of then) {
          if (a !== null && a.name === b.name && a.nth === b.nth) continue;
          await again();
          const from = await this.revision();
          if (a !== null) {
            await this.press(a.at);
            await this.rest(0);
          }
          await this.press(b.at);
          if (await this.moved(from, 250)) return true;
        }
      return false;
    };
    const cards = list.filter((c) => c.card);
    if (await tryAll([null], list)) return null;
    if (await tryAll(cards.slice(0, 2), list.slice(0, 20))) return null;
    const names = [...new Set(list.map((c) => c.name))];
    const said = names.length === 0 ? "it draws no control at all" : `none of what it draws answers (${names.slice(0, 8).join(", ")}${names.length > 8 ? ` and ${names.length - 8} more` : ""})`;
    this.proved.set(asked, said);
    return said;
  }

  /**
   * What stands once an action was taken, held to its one rule: where the rules wait, something drawn answers. `again`
   * brings the page back to where it stands now. Answers what is asked, the first way offered, until nothing is.
   */
  async followed(again: () => Promise<void>, how: string, orders: readonly string[]): Promise<{ readonly asked: readonly string[]; readonly faults: readonly Fault[]; readonly none: string | null }> {
    const asked: string[] = [];
    const taken: string[] = [];
    let none: string | null = null;
    const back = async (): Promise<void> => {
      await again();
      for (const k of taken) await this.act(k);
    };
    for (let i = 0; i < ANSWERS; i++) {
      await this.settle();
      const at = await this.now();
      if (at.legal.length === 0) break;
      const waits = at.pending !== null;
      await this.goOn();
      const shown = await this.page.evaluate(() => (window as unknown as Win).__touch.answers());
      if (!waits && shown.length > 0) break;
      const name = at.pending ?? `the ${at.kind} page`;
      if (waits) {
        asked.push(name);
        none ??= at.legal.find((k) => NOTHING.test(k)) ?? (at.legal[0]!.startsWith("scryPlace:") ? "scryPlace:" : null);
      }
      let key = await this.answer();
      // What is drawn over the page may stand in the way, and go at a press.
      if (key === null && at.over !== null) {
        const from = await this.drawn();
        await this.page.keyboard.press("Escape");
        await this.rest();
        if ((await this.drawn()) !== from) key = await this.answer();
      }
      if (key === null) {
        const said = await this.nothingAnswers(back, `${name} ${[...new Set(at.legal.map((k) => k.split(":")[0]))].join()}`);
        if (said !== null) return { asked, none, faults: [{ kind: "no-answer", gesture: how, what: `the game waits (${name}) and ${said}`, orders }] };
        break;
      }
      taken.push(key);
    }
    return { asked, none, faults: [] };
  }

  /** Presses past what is drawn over the page that takes a press to go on and is no action of the rules (page.ts `moveOn`). */
  private async goOn(): Promise<void> {
    for (let i = 0; i < 12; i++) {
      const on = await this.point("[data-move-on]:not([data-action-key])");
      if (on === null) return;
      const before = await this.drawn();
      await this.press(on);
      await this.rest();
      await this.settle();
      if ((await this.drawn()) === before) return;
    }
  }

  private act = (key: string): Promise<boolean> => this.page.evaluate(async (k) => (await (window as unknown as Win).__yard.act(k)).ok, key);

  /** What a play of the card leads to, taken through the page's hook: the way it was played does not matter here. */
  async asks(ways: readonly Way[], card: string): Promise<{ readonly asked: readonly string[]; readonly faults: readonly Fault[] }> {
    const asked: string[] = [];
    const faults: Fault[] = [];
    // One way of each kind: at a foe, over the table, on a place of its own.
    const each = ways.filter((w, i) => ways.findIndex((v) => v.to === w.to && v.key.split(":")[0] === w.key.split(":")[0]) === i).slice(0, 2);
    for (const w of each) {
      let orders: readonly string[] = [];
      const again = async (): Promise<void> => {
        await this.load();
        if (orders.length === 0) {
          const to = w.to === "table" || w.drop === null ? null : await this.page.evaluate((s) => (window as unknown as Win).__touch.drop(s), w.drop);
          orders = [`drag ${card} to ${to === null ? "table" : `${Math.round(to.x)},${Math.round(to.y)}`}`];
        }
        await this.act(w.key);
        await this.settle();
      };
      await again();
      const threw = (await this.page.evaluate(() => (window as unknown as Win).__yard.errors())).filter((e) => !/art|glyph|image|load|404|net::/i.test(e));
      if (threw.length > 0) faults.push({ kind: "page-error", gesture: "played", what: `the page threw: ${threw[0]!.split("\n")[0]!.slice(0, 160)}`, orders });
      const got = await this.followed(again, "played", orders);
      asked.push(...got.asked);
      faults.push(...got.faults);
      if (got.faults.length === 0 && got.none !== null) {
        await again();
        const from = await this.revision();
        const can = await this.page.evaluate((k) => (window as unknown as Win).__yard.legal().some((l) => l.key === k) || (window as unknown as Win).__yard.gesture(k) !== null, got.none);
        if (can && !(await this.make(got.none)) && (await this.revision()) === from) faults.push({ kind: "none-dead", gesture: "played, then nothing chosen", what: FAULTS["none-dead"], orders });
      }
    }
    return { asked, faults };
  }

  /**
   * One card of the hand, on the state `load` opens: pressed, pressed again, let go over the hand, over the open table and
   * on each foe or place, and picked up and its place pressed. `name` is how `yard look` is told of it.
   */
  async card(uid: number, name: string, o: { readonly asksOnly?: boolean; readonly placesOnly?: boolean } = {}): Promise<CardRead> {
    await this.load();
    const ways = await this.page.evaluate((u) => (window as unknown as Win).__touch.ways(u), uid);
    if (ways.length === 0) return { legal: false, played: [], asked: [], faults: [] };
    if (o.asksOnly === true) return { legal: true, played: [], ...(await this.asks(ways, name)) };
    const faults: Fault[] = [];
    const played: string[] = [];
    const sel = cardSel(uid);
    const from = await this.now();
    const inHand = async (): Promise<boolean> => (await this.page.locator(sel).count()) > 0;
    const hold = async (): Promise<Point | null> => this.point(sel);
    let dirty = false;
    /** Back on the state as it was, where a try moved it; the card put down where one left it picked up. */
    const fresh = async (): Promise<Point | null> => {
      if (dirty || (await this.revision()) !== from.revision) await this.load();
      else await this.page.keyboard.press("Escape");
      dirty = false;
      return hold();
    };
    const at = await hold();
    if (at === null) return { legal: true, played, asked: [], faults: [{ kind: "no-gesture", gesture: "a press", what: "no point of the card can be pressed", orders: [] }] };
    let picks = false;

    if (o.placesOnly !== true) {
      await this.page.mouse.move(at.x, at.y);
      await this.rest();
      const before = await this.drawn();
      await this.press(at);
      await this.rest();
      const spent = async (): Promise<boolean> => (await this.revision()) !== from.revision;
      if (await spent()) {
        played.push("a press");
        faults.push({ kind: "press-spends", gesture: "one press", what: FAULTS["press-spends"], orders: [`press ${name}`] });
      } else {
        picks = (await this.drawn()) !== before;
        await this.press(at);
        await this.rest();
        if (await spent()) {
          played.push("a second press");
          faults.push({ kind: "press-spends", gesture: "a second press in the same place", what: FAULTS["press-spends"], orders: [`press ${name}`, `press ${name}`] });
        } else if (!(await inHand())) faults.push({ kind: "press-spends", gesture: "two presses", what: "after two presses it is not drawn in the hand", orders: [`press ${name}`, `press ${name}`] });
      }
      const p = await fresh();
      if (p !== null) {
        await this.carry(p, [{ x: p.x, y: p.y * 0.6 }, p]);
        await this.rest(120);
        if ((await spent()) || !(await inHand())) faults.push({ kind: "let-go-spends", gesture: "lifted and let go over the hand", what: FAULTS["let-go-spends"], orders: [`drag ${name} to hand`] });
      }
    }

    // Over the open table: a card that goes anywhere on it, or one with a single place to go. One with a foe and a place of
    // its own to choose between may well go back.
    const table = ways.filter((w) => w.to !== "spot");
    const ground = o.placesOnly === true || !(ways.length === 1 || (table.length === 1 && table[0]!.to === "table")) ? null : (await fresh(), await this.page.evaluate(() => (window as unknown as Win).__touch.ground()));
    if (ground !== null) {
      if (await this.lands(fresh, ground, from.revision)) played.push("let go over the open table");
      else faults.push({ kind: "ground-dead", gesture: "let go over the open table", what: FAULTS["ground-dead"], orders: [`drag ${name} to table`] });
    }

    // Each foe it can be played at, and the first and the last of its other places.
    const spots = ways.filter((w) => w.to === "spot");
    const goes = [...table.filter((w) => w.to === "foe").slice(0, 4), ...spots.filter((_, i) => i === 0 || i === spots.length - 1)];
    const after = new Map<string, string>();
    for (const w of goes) {
      if (w.drop === null) continue;
      await fresh();
      const to = await this.page.evaluate((s) => (window as unknown as Win).__touch.drop(s), w.drop);
      if (to === null) continue;
      const place = w.to === "foe" ? "on the foe" : "on its place";
      const order = [`drag ${name} to ${Math.round(to.x)},${Math.round(to.y)}`];
      if (!(await this.lands(fresh, to, from.revision))) {
        faults.push({ kind: "place-dead", gesture: `let go ${place}`, what: `${w.name}: it goes back`, orders: order });
        continue;
      }
      played.push(`let go ${place}`);
      const here = (await this.now()).here;
      const same = here === null ? undefined : [...after].find(([, h]) => h === here)?.[0];
      // Two foes that come to the same are a fault only where the rules make a difference between them.
      if (same !== undefined && w.to === "foe") {
        await this.load();
        await this.act(w.key);
        if ((await this.now()).here !== here) faults.push({ kind: "wrong-foe", gesture: `let go ${place}`, what: `"${w.name}" comes to what "${same}" does`, orders: order });
        dirty = true;
      }
      if (here !== null) after.set(w.name, here);
    }

    if (o.placesOnly !== true && !played.includes("a press")) {
      const w = table[0] ?? spots[0]!;
      const p = await fresh();
      if (p !== null) {
        await this.press(p);
        await this.rest();
        const places = await this.page.evaluate((k) => (window as unknown as Win).__touch.places(k), ways.map((x) => x.key));
        const bare = w.drop === null || w.to === "table" ? await this.page.evaluate(() => (window as unknown as Win).__touch.ground()) : await this.page.evaluate((s) => (window as unknown as Win).__touch.drop(s), w.drop);
        let took = false;
        for (const q of [...places.slice(0, 1), ...(bare === null ? [] : [bare])]) {
          await this.press(q);
          took = await this.moved(from.revision);
          if (took) break;
        }
        if (took) played.push("picked up and its place pressed");
        else if (!picks) faults.push({ kind: "press-dead", gesture: "a press", what: FAULTS["press-dead"], orders: [`press ${name}`] });
        else faults.push({ kind: "pick-dead", gesture: "a press on it and one on its place", what: FAULTS["pick-dead"], orders: [`press ${name}`, bare === null ? "picture" : `press ${Math.round(bare.x)},${Math.round(bare.y)}`] });
      }
    }
    await fresh();
    if (played.length === 0 && faults.length > 0) {
      const took = await this.act(ways[0]!.key);
      dirty = true;
      const said = took ? `the rules take "${ways[0]!.name}", and none of ${faults.length} gestures plays it` : `the page offers "${ways[0]!.name}" and refuses it`;
      faults.splice(0, faults.length, { kind: "no-gesture", gesture: faults.map((f) => f.gesture).join(", "), what: said, orders: faults[0]!.orders });
    }
    if (o.placesOnly === true) return { legal: true, played, asked: [], faults };
    const then = await this.asks(ways, name);
    return { legal: true, played, asked: then.asked, faults: [...faults, ...then.faults] };
  }

  /**
   * The state opened again and what stood on it at `first`, no more: the rules, or a game's own map, once a press opened
   * them stay open over any state that is loaded under them.
   */
  private async afresh(first: string): Promise<void> {
    // The pointer goes to the page's edge: left on a thing, it holds a tooltip open with controls of its own.
    await this.page.mouse.move(1, 1);
    const same = async (): Promise<boolean> => (await this.load(), (await this.stands()) === first);
    if (await same()) return;
    await this.page.keyboard.press("Escape");
    if (await same()) return;
    await this.page.reload();
    await this.page.waitForFunction(() => "__yard" in window, null, { timeout: 60_000 });
    await this.page.evaluate(() => (window as unknown as Win).__yard.ready());
    await this.load();
  }

  /** Every control of the page `load` opens but those in `skip` and the links that leave it, pressed once each: the ones that change nothing. */
  async controls(skip: (c: Control) => boolean): Promise<{ readonly pressed: readonly string[]; readonly faults: readonly (Fault & { readonly control: string })[] }> {
    await this.load();
    const list = (await this.page.evaluate(() => (window as unknown as Win).__touch.controls())).filter((c) => !c.leaves && !skip(c));
    const stood = await this.stands();
    const faults: (Fault & { readonly control: string })[] = [];
    for (const [i, c] of list.entries()) {
      if (i > 0) await this.afresh(stood);
      await this.page.mouse.move(c.at.x, c.at.y);
      await this.rest(80);
      const first = await this.drawn();
      await this.rest(20);
      const look = (await this.drawn()) === first ? this.drawn : this.words;
      const before = await look();
      const from = await this.revision();
      const changed = async (): Promise<boolean> => (await this.revision()) !== from || (await look()) !== before;
      let left = false;
      const gone = (): void => void (left = true);
      this.page.once("popup", gone);
      this.page.once("filechooser", gone);
      await this.press(c.at);
      await this.rest(60);
      // What a press set off may stand still with the page's clock until it is moved on.
      if (!(await changed()) && !(await this.rest(300), await changed()) && !(await this.settle(), await this.rest(), await changed()) && !left)
        faults.push({ control: c.name, kind: "control-dead", gesture: "a press", what: FAULTS["control-dead"], orders: [`press ${Math.round(c.at.x)},${Math.round(c.at.y)}`] });
      this.page.off("popup", gone);
      this.page.off("filechooser", gone);
    }
    await this.afresh(stood);
    return { pressed: list.map((c) => c.name), faults };
  }

  /**
   * A card of a page whose rules are its own: pressed, then each of the first few controls that press brought up. How many
   * it brought, and whether one of them, or the press itself, moved the game.
   */
  async picked(c: Control): Promise<{ readonly brought: number; readonly plays: boolean }> {
    const key = (x: Control): string => `${x.name}#${x.nth}`;
    const list = (): Promise<readonly Control[]> => this.page.evaluate(() => (window as unknown as Win).__touch.controls());
    let brought = 0;
    for (let i = 0; i < 4; i++) {
      await this.load();
      const from = await this.revision();
      const before = new Set((await list()).map(key));
      await this.press(c.at);
      if (await this.moved(from, 300)) return { brought, plays: true };
      const now = (await list()).filter((x) => !before.has(key(x)));
      brought = Math.max(brought, now.length);
      if (now[i] === undefined) break;
      await this.press(now[i]!.at);
      if (await this.moved(from)) return { brought, plays: true };
    }
    return { brought, plays: false };
  }
}
