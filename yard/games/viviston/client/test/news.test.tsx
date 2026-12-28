// Eight answers at signals tell what lies ahead, for a day, a container, blood or tired hands, and the map showed nothing of it (found 2026-12-28, by a program that plays through the page).
// The class: whatever the run was told of a stop is at that stop on the map and in its card.

import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { book, run } from "../../content/game.ts";
import type { SeenStop } from "../../rules/observe.ts";
import type { RunState } from "../../rules/types.ts";
import { Told } from "../chart.tsx";
import { nameOf } from "../engine.ts";

vi.mock("../ship.ts", async () => ({ KINDS: (await import("../../ship/kinds.ts")).MODELS, body: { high: 0.37, rise: () => 0 } }));

const press = (s: RunState, key: string): RunState => { const r = run.step(s, key); if (!r.ok) throw new Error(`${key}: ${r.why}`); return r.state; };
const TELL = Object.entries(book.signals).flatMap(([id, x]) => x.choices.filter((c) => c.gain.some((u) => u.v === "know" && u["what"] !== "weak")).map((c) => [id, c.id] as const));
/** What is in it, by name. */
const inIt = (told: NonNullable<SeenStop["told"]>): readonly string[] => (told.of === "port" ? told.deals.flatMap(({ goods }) => (goods.kind === "part" ? [nameOf(goods.card.id)] : goods.kind === "person" ? [nameOf(goods.id)] : [])) : told.of === "graveyard" ? told.things.map((t) => nameOf(t.card?.id ?? t.salvage ?? "")) : told.of === "lifeboat" ? told.people.map(nameOf) : []);
const read = (html: string): string => html.replace(/<[^>]*>/g, "|").replaceAll("&#x27;", "'").replaceAll("&amp;", "&");

it.each(TELL)("what one is told by %s, %s, is on the map", (signal, choice) => {
  const act = book.signals[signal]!.acts?.[0] ?? 1, r0 = run.newRun({ seed: 5, difficulty: "hard" }); let s: RunState = r0; while (s.act < act) s = press({ ...s, asks: [], place: { at: "seam" } }, "on");
  s = press({ ...s, containers: Math.max(4, s.containers), people: [], place: { at: "signal", id: signal } }, `choose:${choice}`); s = { ...s, asks: [], place: { at: "chart" } };
  const what = book.signals[signal]!.choices.find((c) => c.id === choice)!.gain.flatMap((u) => (u.v === "know" && u["what"] !== "weak" ? [u["what"]] : [])), obs = run.observe(s), stops = obs.chart.stops.filter((x) => x.told !== null && x.told.of !== "boss"), kinds = new Set(stops.map((x) => x.told!.of));
  expect(what.filter((w) => !kinds.has(({ ports: "port", lifeboat: "lifeboat", graveyard: "graveyard" } as const)[w as "ports"]) && !obs.awaits.includes(w as "ports"))).toEqual([]);
  for (const [form, w, h] of [["desk", 1280, 720], ["phone", 844, 390]] as const) {
    const r = boxFor({ w, h }, form, true); if (!r.ok) throw new Error("no box");
    for (const stop of stops) { const says = read(renderToStaticMarkup(<Told box={r.box} stop={stop} obs={obs} phone={form === "phone"} goes={false} left={false} send={() => undefined} />)); for (const name of inIt(stop.told!)) expect(says, `${form}, ${stop.kind}`).toContain(name); }
  }
});
