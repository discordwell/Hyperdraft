import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { keysOf, stepped } from "./helpers/stops.ts";

const OUT = `${import.meta.dirname}/zz-out`, NOTES = `${import.meta.dirname}/zz-in`;
it("boards for the reader", () => {
  mkdirSync(OUT, { recursive: true });
  let s = JSON.parse(readFileSync(`${NOTES}/offer-act1.json`, "utf8")) as GameState;
  for (const k of ["mech:debt:take:bloodIn", "mech:debt:take:again"]) s = stepped(s, k);
  s = stepped(s, keysOf(s).find((k) => k === "mech:debt:walk") ?? "travel:4b");
  if (s.screen.screen !== "encounter") s = stepped(s, "travel:4b");
  if (s.screen.screen === "encounter") {
    const p = s.screen.enc.piles as unknown as { hand: { uid: number; paired: boolean }[]; unseen: number[] };
    const all = [...p.hand.map((c) => c.uid), ...p.unseen], want = [4, 8, 5, 9, 1];
    p.hand = want.map((uid) => ({ uid, paired: false })); p.unseen = all.filter((u) => !want.includes(u));
  }
  writeFileSync(`${OUT}/two-debts.json`, JSON.stringify(s));
});
