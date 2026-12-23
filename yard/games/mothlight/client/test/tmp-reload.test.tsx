import * as THREE from "three";
import { it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { createLog, newRun, observe, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { cardKey } from "../../content/cards.ts";
import { game } from "../../content/index.ts";
import { tellsOf } from "../skin/tells.ts";
import { makeFoe } from "../skin/foes.ts";
const sight = (key: string, tells: any) => { const foe = makeFoe(key), s: number[] = []; foe.animate(4, 0, 0, null, tells); foe.root.updateMatrixWorld(true); foe.root.traverse((n) => { if (n instanceof THREE.Mesh) s.push(...n.matrixWorld.elements, n.visible ? 1 : 0); }); return JSON.stringify([...s, ...foe.lamps].map((n) => Math.round(n * 1000))); };
it("x", () => {
  const bad = new Map<string, Set<string>>();
  for (const [id, room] of Object.entries(game.content.cases)) for (const how of ["one", "all", "none"]) {
    const state = newRun(game, { seed: seed(3), difficulty: "hard", deck: Array.from({ length: 12 }, () => ({ card: cardKey(how === "all" ? "wake" : "beam"), upgraded: false })) });
    state.run.act = Number(/_(\d)_/.exec(id)![1]) as any; state.run.maxHp = state.run.hp = 9999;
    startEncounter({ game, state, log: createLog(false) }, { caseId: room.id, soured: false, street: null });
    let now: GameState = state; const had = new Map<number, Set<string>>();
    for (let i = 0; i < 60 && now.screen.screen === "encounter"; i++) {
      now.run.hp = now.run.maxHp;
      const o = observe(game, now); if (o.screen.view !== "encounter") break;
      for (const e of o.screen.enemies) {
        const t: any = tellsOf(o, o.screen as any, e), h = had.get(e.uid) ?? had.set(e.uid, new Set()).get(e.uid)!;
        const live = { ...Object.fromEntries([...h].map((k) => [k, 0])), ...t };
        const gone = [...h].filter((k) => !(k in t) && !k.startsWith("next"));
        if (gone.length && sight(e.enemy, live) !== sight(e.enemy, t)) (bad.get(e.enemy) ?? bad.set(e.enemy, new Set()).get(e.enemy)!).add(gone.join("+"));
        for (const k of Object.keys(t)) h.add(k);
      }
      const plays = o.legal.filter((x) => x.key.startsWith("play:")), pick = how === "none" || i % 4 === 3 || plays.length === 0 ? o.legal.find((x) => x.key.startsWith("endTurn"))! : plays[i % plays.length]!;
      const r = step(game, now, pick.action); if (!r.ok) break; now = r.state;
    }
  }
  console.log("BAD", [...bad].map(([k, v]) => `${k}: ${[...v].join(" / ")}`));
}, 120_000);
