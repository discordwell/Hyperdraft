// The signs that stand on a fight's page at rest, fight by fight: written to /tmp/p10/inv.json and told in lines. Copied into client/test to run, never committed.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { mkdirSync, writeFileSync } from "node:fs";
import { it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { FIGHT_KEYS, FIGHTS } from "../../content/keys.ts";
import { edit, endTurn } from "../../test/helpers/fight.ts";
import { spotFight, tricksFor, unhurt } from "../../test/helpers/spots.ts";
import { Fight } from "../fight.tsx";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";

const b = boxFor({ w: 1728, h: 934 }, "desk"); if (!b.ok) throw new Error("no box");
function drawn(state: GameState): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" }); store.loadFixture(state as Shape["state"]); store.settleNow();
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { model: store.getSnapshot().model, send: () => undefined, box: (b as any).box } as never)));
}
const VOID = new Set(["area", "base", "br", "col", "hr", "img", "input", "link", "meta", "path", "circle", "rect", "ellipse", "line", "polyline", "polygon", "use", "stop"]);
const un = (s: string) => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
type El = { tag: string; attrs: Record<string, string>; parent: El | null; kids: El[]; text: string };
function parse(markup: string): El {
  const root: El = { tag: "#", attrs: {}, parent: null, kids: [], text: "" }; let at = root;
  for (const m of markup.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>|([^<]+)/g)) {
    if (m[5] !== undefined) { if (at.tag !== "style") at.text += un(m[5]); continue; }
    if (m[1] === "/") { if (!VOID.has(m[2]!.toLowerCase())) at = at.parent ?? at; continue; }
    const attrs: Record<string, string> = {}; for (const a of m[3]!.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)) attrs[a[1]!] = un(a[2] ?? "");
    const el: El = { tag: m[2]!.toLowerCase(), attrs, parent: at, kids: [], text: "" }; at.kids.push(el);
    if (!VOID.has(el.tag) && m[4] !== "/") at = el;
  }
  return root;
}
const all = (e: El, p: (x: El) => boolean): El[] => [...(p(e) ? [e] : []), ...e.kids.flatMap((k) => all(k, p))];
const text = (e: El): string => (e.text + e.kids.map(text).join("")).trim();
const has = (k: string, v?: string) => (e: El) => k in e.attrs && (v === undefined || e.attrs[k] === v);
const glyphs = (e: El): string[] => all(e, has("data-glyph")).map((x) => x.attrs["data-glyph"]!);
const tipOf = (e: El): string => e.attrs["data-tip-line"] ?? "";
type Row = { where: string; sign: string; tip: string };
function signs(markup: string): Row[] {
  const root = parse(markup), out: Row[] = [];
  const add = (where: string, e: El, sign: string) => out.push({ where, sign: sign.trim(), tip: tipOf(e) });
  for (const p of all(root, has("data-region", "place-sign"))) {
    const sent = all(p, has("data-sentence"))[0], skip = (e: El): boolean => { for (let x: El | null = e; x; x = x.parent) if (x.attrs["aria-hidden"] !== undefined && all(x, has("data-sentence")).length > 0) return true; return false; };
    for (const e of all(p, has("data-sign-thing")).filter((e) => !skip(e))) add("place", e, `[${glyphs(e).join(" ")}] ${text(e)}`);
    for (const e of all(p, has("data-sign-over"))) add("place", e, `over:${e.attrs["data-sign-over"]}`);
    for (const e of all(p, has("data-mark"))) add("place", e, `${e.attrs["data-mark"]} ${text(e)}`);
    for (const e of all(p, has("data-spot-pays"))) add("place", e, `pays ${glyphs(e).join("+")} ${text(e)}`);
    for (const e of all(p, has("data-favours"))) add("place", e, `kind ${e.attrs["data-favours"]} ${text(e)}`);
    void sent;
  }
  for (const h of all(root, has("data-intent-of"))) for (const e of all(h, (x) => x !== h && x.attrs["role"] === "img" && (x.attrs["data-blow-does"] !== undefined || x.attrs["data-blow"] !== undefined || x.attrs["data-chip-glyph"] !== undefined))) {
    const does = e.attrs["data-blow-does"], blow = e.attrs["data-blow"] !== undefined;
    add(blow ? "blow" : `over ${h.attrs["data-intent-of"]}`, e, does !== undefined ? `${does} ${e.attrs["data-blow-does-n"] ?? ""}` : blow ? `hits ${text(e)}` : `${e.attrs["data-chip-glyph"]} ${text(e)}`);
  }
  for (const h of all(root, has("data-plate-of"))) for (const r of all(h, has("data-status-row"))) for (const e of r.kids) add(`plate ${h.attrs["data-plate-of"]}`, e, `${glyphs(e).join("+") || e.attrs["data-status"] || ""} ${text(e)}`);
  for (const e of all(root, has("data-scrape"))) add("bar", e, `leaves ${e.attrs["data-scrape"]} (${e.attrs["data-signs"]})`);
  for (const e of all(root, has("data-no-landing"))) add("no land", e, glyphs(e).join("+") + " " + text(e));
  for (const e of all(root, has("data-land"))) { add("LAND", e, text(e)); for (const a of [...all(e, has("data-land-asks")), ...all(e, has("data-part"))]) add("land part", a, `${a.attrs["data-land-asks"] ?? a.attrs["data-part"]} ${text(a)}`); }
  for (const h of all(root, has("data-tail"))) { for (const e of all(h, has("data-part"))) add("RIDE part", e, `${e.attrs["data-part"]} ${text(e)}`); }
  for (const h of all(root, (x) => x.attrs["data-region"] === "next" || "data-next-in" in x.attrs)) add("next in", h, `${glyphs(h).join("+")} ${text(h)}`);
  for (const h of all(root, has("data-board-sign"))) add("board", h, glyphs(h).join("+"));
  for (const h of all(root, has("data-region", "crowd-sign"))) add("crowd", h, glyphs(h).join("+"));
  // Any other picture that stands in none of these, off the cards.
  const known = (e: El): boolean => { for (let x: El | null = e; x; x = x.parent) if (x.attrs["data-region"] === "place-sign" || ["data-intent-of", "data-status-row", "data-scrape", "data-no-landing", "data-land", "data-tail", "data-board-sign", "data-next-in", "data-card", "data-card-face", "data-hand-card"].some((k) => k in x!.attrs) || x.attrs["data-region"] === "next" || x.attrs["data-zone"] === "hand" || x.attrs["data-zone"] === "line") return true; return false; };
  for (const e of all(root, has("data-glyph")).filter((e) => !known(e))) { const c: string[] = []; for (let x: El | null = e; x; x = x.parent) for (const [k, v] of Object.entries(x.attrs)) if (/^data-/.test(k) && !/^data-(tip|glyph)/.test(k)) c.push(k.slice(5) + (v ? "=" + v.slice(0, 18) : "")); out.push({ where: "else", sign: e.attrs["data-glyph"]!, tip: c.slice(0, 5).join(" ") }); }
  return out;
}
const WANT = (process.env.FIGHTS_OF ?? "").split(",").filter(Boolean);
const keys = FIGHT_KEYS.filter((k) => (WANT.length > 0 ? WANT.includes(k) : k.startsWith("a1-") || (/^a[23]/.test(k) && FIGHTS[k]!.tier === "boss")));
const block = (s: GameState, n: number): GameState => edit(game, s, (es) => void (es.enc.player.block = n));
it("tells them", () => {
  mkdirSync("/tmp/p10", { recursive: true });
  const all_: Record<string, Record<string, Row[]>> = {};
  for (const key of keys) {
    const s = unhurt(spotFight(key)), two = [[4, "flip"], [5, "grind"], [6, "spin"]] as const;
    const live = (x: GameState): boolean => client.engine.observe(x).screen.view === "encounter";
    const on = (x: GameState): GameState => { try { return endTurn(game, x, "ride").state; } catch { return x; } };
    const t2 = on(tricksFor(s, [[1, "flip"]])), t3 = live(t2) ? on(t2) : t2;
    const m: [string, GameState][] = [["1 open", s], ["1 line", tricksFor(s, two)], ["1 line+block", block(tricksFor(s, two), 20)], ...(live(t2) ? [["2 open", t2], ["2 line", tricksFor(t2, two)]] as [string, GameState][] : []), ...(live(t3) && t3 !== t2 ? [["3 line", tricksFor(t3, two)]] as [string, GameState][] : [])];
    all_[key] = Object.fromEntries(m.map(([n, x]) => [n, signs(drawn(x))]));
  }
  writeFileSync(process.env.INV_OUT ?? "/tmp/p10/inv.json", JSON.stringify(all_));
}, 140000);
