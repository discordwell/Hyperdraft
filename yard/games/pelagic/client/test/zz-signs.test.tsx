import { it } from "vitest";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { HUNTER_SPECS } from "../../content/foes.ts";
import { FIGHTS } from "../../content/keys.ts";
import { Water } from "../../test/helpers/water.ts";
import { boardOf } from "../board/board.ts";
import type { Part } from "../board/signs.ts";
import { beadsOf, grownSign, signOf } from "../board/signs.ts";
import client from "../index.tsx";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { engine } from "../engine.tsx";
import { payloadText } from "../../mechanics/types.ts";
import { NO_DRAFT } from "../turn.tsx";
import { writeFileSync } from "node:fs";
it("dump", () => {
  let out = "";
  const text = (parts: readonly Part[]): string => parts.map((x) => `${x.not ? "no " : ""}${typeof x.mark === "string" ? x.mark : "pic"} ${x.n ?? ""}${x.then === undefined ? "" : `→${x.then}`}${x.most === undefined ? "" : `/${x.most}`}`.trim()).join(", ");
  for (const f of FIGHTS) {
    const w = new Water({ hunt: f.key, hard: true, first: "dealt", health: 80, deck: ["grouper", "goatfish", "rockfish", "rockfish", "wreckfish", "nip", "source-drift", "source-heat", "krill", "nip", "source-glow"] } as never);
    let state: any = { inner: w.state, draft: NO_DRAFT, spending: false };
    for (let i = 1; i <= 3; i++) {
      const store = new Store<any>({ randomSeed: () => 1, strict: true, game: client as any, clock: new ManualClock(), storage: null, replayer: fakeReplayer } as any);
      store.setSettings({ speed: "instant" } as any); store.loadFixture(state); store.settleNow();
      const b = boardOf(store.getSnapshot().model as any)!;
      const h = b.hunter;
      if (h === null) break;
      const s = signOf(b), g = grownSign(h);
      out += `${f.key.padEnd(18)} ${String(HUNTER_SPECS[f.key]?.own?.word).padEnd(9)} t${i} | ${s === null ? "-" : `${text(s.left)} | ${text(s.right)}`} || ${g === null ? "" : `${text(g.left)} | ${text(g.right)}`} || ${[...b.hard.values()].join(" ")} || next ${b.next.map((x) => x.amount).join("+")} || ${[...beadsOf(h, i)].join(" ")} || ${s?.now ?? ""}\n`;
      const r = engine.step(state, `endTurn:${payloadText(NO_DRAFT)}` as unknown as ActionKey);
      if (!r.ok) { out += r.reason + "\n"; break; }
      if (engine.observe(r.state).screen.view !== "encounter") break;
      state = { ...r.state, draft: NO_DRAFT };
    }
  }
  writeFileSync("/tmp/nx/signs.txt", out);
});
