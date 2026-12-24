// What `pnpm yard met` says of a made-up game (harness/met/): the shell's fixture game with a story of its own, whose fight
// says one line always, whose reward says one by chance and one for a hero who never comes, and which has one nobody asks
// for. Its people, scenes and tooltip are the shapes on which the command once called a line a player reads unmet, or
// one nobody can read met.

import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { expect, it } from "vitest";
import type { Manifest } from "../../packages/core/node/manifest.ts";
import { playRuns } from "../met/plays.ts";
import { adviceOf, fatesOf, unusedSaid } from "../met/report.ts";
import { writtenIn } from "../met/unused.ts";

const FIXTURE = join(import.meta.dirname, "../../packages/shell/test/fixture/game.tsx");

const FILES: Readonly<Record<string, string>> = {
  "story/said.ts": `export const SAID = {
  always: "Mind the step as you go in.",
  chance: "She has left by the other door.",
  never: "Nobody asks for this one.",
  far: "He has come through without a scratch.",
  behind: "So that was the card, then.",
  copy: "Mind the step as you go in.",
};
/** The words of a tooltip, one of which stands on a page too. */
export const tell = (n) => (n > 2 ? "Drifts off in the end." : n > 1 ? "Shoots at the nearest rib." : "Does nothing at all now.");
`,
  "story/people.ts": `export const PEOPLE = {
  ann: { was: "A baker of small loaves.", kept: "Her oven is still warm." },
  bea: { was: "The mender of the nets.", kept: "Her needle is still threaded." },
  cyd: { was: "A keeper of the light.", kept: "His lamp is still lit." },
};
`,
  "story/scenes.ts": `const scene = (key, says) => ({ key, says });
export const SCENES = [scene("gate", "The gate stands open tonight."), scene("ferry", "The ferry has gone without us."), scene("mill", "The mill turns by itself.")];
`,
  "rules/game.ts": "export const game = { content: {} };\n",
  "client/index.tsx": `import { SAID, tell } from "../story/said.ts";
import { PEOPLE } from "../story/people.ts";
import { SCENES } from "../story/scenes.ts";
import { tiny } from ${JSON.stringify(FIXTURE)};
const { fight: Fight, reward: Reward } = tiny.views;
const PLAYS = { first: "gate", second: "mill" };
const sceneOf = (at) => SCENES.find((s) => s.key === PLAYS[at]);
const card = ({ send }) => <button type="button" onClick={() => send({ kind: "local", msg: { t: "pick", uid: 1 } })}>GO ON</button>;
export default {
  ...tiny,
  id: "made",
  views: {
    ...tiny.views,
    fight: (p) => <section><p>{SAID.always}</p><p>{sceneOf("first").says}</p><p>{"Shoots at the nearest"} rib.</p><Fight {...p} /></section>,
    over: (m) => (m.obs?.page === "reward" && m.picked === null ? { name: "card", view: card } : null),
    reward: (p) => {
      const far = p.model.obs.hp > 900;
      return (
        <section>
          <p>{p.model.obs.hp % 4 === 0 ? SAID.chance : ""}</p>
          <p>{far ? SAID.far : ""}</p>
          <p>{far ? sceneOf("second").says : ""}</p>
          <p>{p.model.picked === null ? "" : SAID.behind}</p>
          <p>{PEOPLE.ann.was}</p>
          <p>{PEOPLE.bea.was}</p>
          <p>{PEOPLE.bea.kept}</p>
          <p>{far ? PEOPLE.ann.kept : ""}</p>
          <p>{far ? PEOPLE.cyd.was : ""}</p>
          <p>{far ? PEOPLE.cyd.kept : ""}</p>
          <button type="button" onClick={() => p.send({ kind: "tip", says: tell(p.model.obs.hp) })}>?</button>
          <Reward {...p} />
        </section>
      );
    },
  },
};
`,
};

it("tells a line nobody asks for from one no run met, one it cannot judge, one met by chance and one always there", async () => {
  const root = mkdtempSync(join(tmpdir(), "met-"));
  for (const [file, text] of Object.entries(FILES)) {
    const at = join(root, "yard/games/made", file);
    mkdirSync(dirname(at), { recursive: true });
    writeFileSync(at, text);
  }
  const m: Manifest = { id: "made", title: "Made", root, rules: "own", pack: { module: "yard/games/made/rules/game.ts", export: "game" }, client: "yard/games/made/client/index.tsx" };
  const w = await writtenIn(m);
  // A scene that is looked for by its key alone is nobody's once no code has that key.
  expect(w.unused.map((l) => l.text)).toEqual(["Nobody asks for this one.", "Mind the step as you go in.", "The ferry has gone without us."]);
  expect(adviceOf(m.id, w)).toBe(`3 of ${w.lines.length} written lines are used by no code. Nobody missed them: delete them (pnpm yard met --game made)`);
  // However many there are, each is named.
  expect(unusedSaid(m.title, w).join("\n")).toMatch(/SAID\.never[^]*SAID\.copy/);

  const p = await playRuns({ manifest: m, written: w, runs: 40, workers: 1, seconds: 40 });
  expect(p.runs.map((r) => r.why).filter((x) => x !== null)).toEqual([]);
  const told = fatesOf(w, p);
  const fates = Object.fromEntries(told.map((t) => [t.line.text, t.fate]));
  expect(fates).toEqual({
    "Mind the step as you go in.": "unused", // the copy, told last; the line itself is looked at below
    "She has left by the other door.": "met",
    "Nobody asks for this one.": "unused",
    "He has come through without a scratch.": "no run",
    // Said once the card that stood over the page is gone on from.
    "So that was the card, then.": "met",
    // A tooltip's words: nobody here points at anything, whatever page says one of them.
    "Drifts off in the end.": "unseen",
    "Shoots at the nearest rib.": "met",
    "Does nothing at all now.": "unseen",
    "A baker of small loaves.": "met",
    "Her oven is still warm.": "unsaid", // she came, and this of hers was not said
    "The mender of the nets.": "met",
    "Her needle is still threaded.": "met",
    "A keeper of the light.": "no run",
    "His lamp is still lit.": "no run",
    "The gate stands open tonight.": "met",
    "The ferry has gone without us.": "unused",
    "The mill turns by itself.": "no run",
  });
  const by = Object.fromEntries(told.map((t) => [t.line.key, t]));
  expect(by["SAID.always"]).toMatchObject({ fate: "met", runs: by["SAID.always"]!.of });
  // Its words were heard, and the line is nobody's all the same.
  expect(by["SAID.copy"]).toMatchObject({ fate: "unused", runs: by["SAID.copy"]!.of });
  expect(by["SAID.chance"]!.runs).toBeLessThan(by["SAID.chance"]!.of);
  // The page behind the card comes as often as the card.
  expect(by["SAID.behind"]!.runs).toBe(by["PEOPLE.ann.was"]!.runs);
});
