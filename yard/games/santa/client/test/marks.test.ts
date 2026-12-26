// A press on a house he could go to went in, when all he meant was to mark it, or to take its flag off again (the owner, 2026-12-25: "marking a house clicks it").

import { expect, it, vi } from "vitest";
import { stoodAt } from "../../../../packages/shell/test/presses.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";

it.each(["desk", "phone"] as const)("one press on a house marks it, a right click takes the flag off, and the second press on the same one goes in, on a %s", async (form) => {
  const { store, page } = await stoodAt(client, engine.starts!["act-2"]!(3), form), sent: string[] = [], really = store.send;
  store.send = (input) => (input.kind === "act" ? (sent.push(`${input.key}`), null) : really(input));
  const press = async (id: string): Promise<void> => page.pressOn(page.pressable().find((k) => k.attrs.get("data-stop") === id)!, form === "desk" ? "mouse" : "touch");
  const marked = (): readonly (string | undefined)[] => page.pressable().filter((k) => k.attrs.get("data-stop") !== undefined && k.attrs.get("aria-pressed") === "true").map((k) => k.attrs.get("data-stop"));
  // From 1b a street goes to 2c alone: each new flag takes those that no way joins with it.
  await press("2a");
  await press("1b");
  await press("2c");
  expect([sent, marked()]).toEqual([[], ["1b", "2c"]]);
  await press("2c");
  expect([sent, marked()]).toEqual([[], ["1b"]]);
  // From one he could go to now the flag comes off as well, and he does not go in.
  const right = (id: string) => page.rightClick("data-stop", id);
  await right("1b");
  expect([sent, marked()]).toEqual([[], []]);
  await right("1b");
  expect([sent, marked()]).toEqual([[], ["1b"]]);
  await press("1b");
  expect(sent).toEqual(["travel:1b"]);
  await page.away();
  vi.useRealTimers();
});
