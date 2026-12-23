// A bystander shows as a painting wherever one of them is on disk. Regression (2026-12-22): the landlady of Dot's room
// stood as a drawn paper doll beside painted people, because her own case names a painting that was never made while her
// ordinary one was there.
import { afterAll, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { initAssets } from "../../src/shared/assets/resolve.ts";
import { awakeIn, figureIn } from "../../src/shared/assets/figure-in.ts";

const withArt = (...files: string[]) => initAssets(noir.content, async () => ({ style: "B", source: null, real: Object.fromEntries(files.map((f) => [f, `${f}.webp`])), standins: {} }), async () => null);
afterAll(() => withArt());

it("draws a case's bystander from a painting that is on disk", async () => {
  await withArt("person.landlady");
  expect(figureIn("somebodys_been_in_her_room", { who: "landlady" })).toBe("landlady");
  await withArt("person.landlady", "person.landlady_word");
  expect(figureIn("somebodys_been_in_her_room", { who: "landlady" })).toBe("landlady_word");
});

it("stands a sleeper asleep, and awake in the picture everybody knows once he is named", async () => {
  await withArt("person.rosa", "person.rosa_asleep", "person.nell");
  expect(figureIn("the_midnight_incline", { who: "rosa" })).toBe("rosa_asleep");
  expect(awakeIn("the_midnight_incline", { who: "rosa" })).toBe("rosa");
  // Nobody sleeps in a painting that is not there, and nobody sleeps anywhere else.
  expect(figureIn("the_midnight_incline", { who: "nell" })).toBe("nell");
  expect(figureIn("rosa_hears_things", { who: "rosa" })).toBe("rosa");
});
