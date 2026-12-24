// Two bosses of a test's own, added to the rows as anybody would add one: a foe, a fight, a scene with its lines. One more
// waits in Act 1, and in Act 3 the Devil has a second way to fight. They have no picture, sound or fall. A test file mocks the row files with these
// (`vi.mock` is hoisted, so each names its file itself):
//
//   vi.mock("../content/foes/act1.ts", async (real) => (await import("./helpers/more-bosses.ts")).foes1(await real()));

import type { Bible, Scene } from "../../../../packages/lint/src/story/types.ts";
import type { FightRows } from "../../content/fights/rows.ts";
import type { FoeRow } from "../../content/foes/rows.ts";

const machine = (name: string, hp: number, more: Partial<FoeRow> = {}): FoeRow => ({
  name, role: "boss", hp, data: { at: "alongside" }, cycle: [{ name: "Lean On It", how: "fist", does: [{ hit: 6 }] }, { name: "Get Up Steam", does: [{ block: 5 }] }], ...more,
});

export const foes1 = <M extends object>(m: M): M => ({ ...m, ACT1_FOES: { ...(m as { ACT1_FOES: object }).ACT1_FOES, spare: machine("The Spare", 30, { stands: { tall: 1.3, on: "water" } }) } });
export const foes3 = <M extends object>(m: M): M => ({ ...m, ACT3_FOES: { ...(m as { ACT3_FOES: object }).ACT3_FOES, second_spare: machine("The Devil", 30) } });

const fights = { a1_spare: { kind: "boss", trouble: "alongside", scene: "a1-spare", room: ["spare"] }, a3_spare: { kind: "boss", trouble: "alongside", scene: "a3-spare", room: ["second_spare"] } } as unknown as FightRows;
export const fights1 = <M extends object>(m: M): M => ({ ...m, ACT1_FIGHTS: { ...(m as { ACT1_FIGHTS: object }).ACT1_FIGHTS, a1_spare: fights["a1_spare"] } });
export const fights3 = <M extends object>(m: M): M => ({ ...m, ACT3_FIGHTS: { ...(m as { ACT3_FIGHTS: object }).ACT3_FIGHTS, a3_spare: fights["a3_spare"] } });

const quiet = { by: "narrator", text: "" } as const;
const scene = (key: string, act: number, title: string, close: Scene["close"] = quiet): Scene => ({ key, act, day: 12, slot: "boss", group: `boss-${act}`, title, fight: true, opening: quiet, close });

/** The bible with their scenes beside the ones that stand: the first has a line of its own in the Devil's threat and one of the stoker's as it closes, the second nothing but its title. */
export const bible = <M extends object>(m: M): M => {
  const { story } = m as unknown as { readonly story: Bible };
  const scenes = story.scenes.flatMap((s): Scene[] => {
    if (s.key === "a1-boss") return [{ ...s, group: "boss-1" }, scene("a1-spare", 1, "The Spare", { by: "stoker", text: "It's gone." })];
    if (s.key === "a3-boss") return [{ ...s, group: "boss-3" }, scene("a3-spare", 3, "The Devil on Foot")];
    if (s.key === "a1-mid") return [{ ...s, lines: [...(s.lines ?? []), { by: "villain", text: "Then I'll send the spare.", boss: "a1-spare" }] }];
    return [s];
  });
  const cast = [...story.cast, { id: "boss-1b", name: "The Spare", role: "boss" as const }];
  const bosses = [...story.spine.bosses, { act: 1, boss: "boss-1b", scene: "a1-spare", why: [] }, { act: 3, boss: "villain", scene: "a3-spare", why: [] }];
  return { ...m, story: { ...story, scenes, cast, spine: { ...story.spine, bosses } } };
};
