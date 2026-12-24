import { appendFileSync, readFileSync } from "node:fs";
import { it } from "vitest";
import { openEnvelope } from "../../../../packages/shell/src/game.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { Session, expectOf } from "../../../../packages/shell/src/session/session.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { rules } from "../lookback/rules.ts";
import type { PgState, Shape } from "../shape.tsx";
const now = expectOf({ ns: "pelagic", engine } as never);
const stateOf = (s: Session<Shape>): PgState => (s as unknown as { now: { state: PgState } }).now.state;
const said = (s: PgState) => ({ hp: s.inner.run.hp, screen: s.inner.screen.screen, foes: s.inner.screen.screen === "encounter" ? s.inner.screen.enc.enemies.map((e) => [e.enemy, e.hp]) : [], fall: s.inner.screen.screen === "encounter" ? (s.inner.screen.enc.mech as any)?.fall?.followers?.map((f: any) => [f.key, f.power, f.toughness, f.damage]) : [] });
it("reads", () => {
  const all = (JSON.parse(readFileSync("/tmp/reached/saves.json", "utf8")) as { save: string; undo: number; then: string[]; want?: unknown; id: string }[]).filter((_, i) => i % 8 === 0);
  const t = { opened: 0, undo: 0, back: 0, told: 0, tells: 0, same: 0, compared: 0, refused: 0 }; const bad: string[] = [];
  for (const x of all) { appendFileSync("/tmp/reached/read2.txt", `${Date.now() % 1e7} ${x.id} ${JSON.stringify(t)}\n`);
    const o = openEnvelope<Shape>(x.save, now);
    if (o.kind !== "ok") { bad.push(`${x.id}: ${o.kind}`); continue; }
    t.opened++;
    const init = { runlog: null, client: null, kept: () => null, at: () => null };
    const s = Session.resume(client, o.envelope, { ...init, store: memoryStore(), by: "this-build" } as never);
    if (s.undoDepth() === x.undo) t.undo++; else bad.push(`${x.id}: undo ${s.undoDepth()} of ${x.undo}`);
    const f = o.envelope.fights?.now ?? null;
    if (f !== null && f !== undefined) { t.tells++; try { const lost = rules.page!.from(f); const end = lost.keys.reduce((at: any, key: any) => { const r = rules.engine.step(at, key); if (!r.ok) throw new Error(`${key} refused`); return r.state; }, lost.base as any); if (end.inner.run.hp === stateOf(s).inner.run.hp) t.told++; else bad.push(`${x.id}: told ${end.inner.run.hp}, is ${stateOf(s).inner.run.hp}`); } catch (e) { bad.push(`${x.id}: ${String(e).slice(0, 100)}`); } }
    if (x.want !== undefined) { let ok = true; const g = Session.resume(client, openEnvelope<Shape>(x.save, now).envelope as never, { ...init, store: memoryStore(), by: "this-build" } as never); for (const key of x.then) if (!(g.act(key as never) as { ok: boolean }).ok) { ok = false; t.refused++; bad.push(`${x.id}: refused ${key}`); break; } if (ok) { t.compared++; if (JSON.stringify(said(stateOf(g))) === JSON.stringify(x.want)) t.same++; else bad.push(`${x.id}: other ${JSON.stringify(said(stateOf(g))).slice(0, 160)} for ${JSON.stringify(x.want).slice(0, 160)}`); } }
    let d = s.undoDepth(); try { while (s.undoDepth() > 0) { s.undo(); if (s.undoDepth() >= d) throw new Error("stuck"); d = s.undoDepth(); } t.back++; } catch (e) { bad.push(`${x.id}: ${String(e).slice(0, 100)}`); }
  }
  console.log(all.length, JSON.stringify(t)); console.log(bad.slice(0, 30).join("\n"));
}, 600000);
