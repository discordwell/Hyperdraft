// The watch over hosted builds (src/readings-watch.ts) on a made-up repository with a remote of its own: a release
// moves, the build is read, and its page is on the trunk whatever else happens there meanwhile.

import { spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterAll, beforeAll, expect, it } from "vitest";
import { tempDir } from "../../tmp/src/index.ts";
import type { Facts } from "../src/reading.ts";
import { factsOf } from "../src/reading.ts";
import { filed } from "../src/reading-words.ts";
import type { Hosted, Watch } from "../src/readings-watch.ts";
import { READINGS, brought, checked, hostedBefore, judgedOtherwise, look, sameRules } from "../src/readings-watch.ts";
import { lostTo } from "./reading-world.ts";

/** Nobody's own git settings: the watch's own git calls read them from the environment. */
const MADE_UP = { GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@t", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@t", GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1" };
const ENV = { ...process.env, ...MADE_UP };
const before = Object.keys(MADE_UP).map((k) => [k, process.env[k]] as const);
beforeAll(() => void Object.assign(process.env, MADE_UP));
afterAll(() => before.forEach(([k, v]) => (v === undefined ? delete process.env[k] : (process.env[k] = v))));

type World = { readonly remote: string; readonly w: Watch; readonly other: string; readonly log: string[]; readonly reads: string[]; readonly time: { now: number }; readonly branches: Set<string> };

const run = (cwd: string, ...args: string[]): string => {
  const r = spawnSync("git", args, { cwd, encoding: "utf8", env: ENV });
  if (r.status !== 0) throw new Error(`git ${args.join(" ")}: ${r.stderr}`);
  return r.stdout.trim();
};
const put = (dir: string, file: string, text: string): void => {
  mkdirSync(dirname(join(dir, file)), { recursive: true });
  writeFileSync(join(dir, file), text);
};
/** Another person's change to a branch, pushed. */
let clock = 1_760_000_000;
function change(o: World, branch: string, files: Readonly<Record<string, string>>): void {
  run(o.other, "fetch", "-q", "origin");
  run(o.other, "checkout", "-q", "--detach", o.branches.has(branch) ? `origin/${branch}` : "origin/main");
  o.branches.add(branch);
  for (const [f, t] of Object.entries(files)) put(o.other, f, t);
  run(o.other, "add", "-A");
  const at = `${(clock += 60)} +0000`;
  spawnSync("git", ["commit", "-qm", `change ${Object.keys(files).join(" ")}`], { cwd: o.other, env: { ...ENV, GIT_COMMITTER_DATE: at, GIT_AUTHOR_DATE: at } });
  run(o.other, "push", "-q", "origin", `HEAD:refs/heads/${branch}`);
}
const release = (o: World, game: string, commit: string): void => change(o, "main", { [`yard/games/${game}/release.json`]: JSON.stringify({ commit }) });
const onTrunk = (o: World, file: string): string => run(o.remote, "show", `yard-trunk:${file}`);

/** What a reading leaves: a page and facts that name the build. */
const pageOf = (h: Hosted, to: string, last: string | null): void => {
  writeFileSync(join(to, `${h.game}.md`), `# ${h.game} ${h.commit}\n`);
  writeFileSync(join(to, `${h.game}.json`), JSON.stringify({ commit: h.commit, before: h.before, last: last === null ? null : (JSON.parse(readFileSync(last, "utf8")) as { commit: string }).commit, words: last === null ? null : readFileSync(last.replace(/json$/, "md"), "utf8") }));
};

function made(reader?: (o: World, h: Hosted) => void, leaves: typeof pageOf = pageOf): World {
  const root = tempDir("readings-watch-");
  const [remote, repo, other] = ["remote.git", "repo", "other"].map((d) => join(root, d)) as [string, string, string];
  run(root, "init", "-q", "--bare", "-b", "main", remote);
  run(root, "clone", "-q", remote, other);
  put(other, "yard/README.md", "the yard\n");
  run(other, "add", "-A");
  run(other, "commit", "-qm", "start");
  run(other, "push", "-q", "origin", "HEAD:refs/heads/main", "HEAD:refs/heads/yard-trunk");
  run(root, "clone", "-q", remote, repo);
  const [log, reads, time] = [[] as string[], [] as string[], { now: 1_000_000 }];
  const o: World = {
    ...{ remote, other, log, reads, time, branches: new Set(["main", "yard-trunk"]) },
    w: checked({
      ...{ repo, state: join(root, "state"), remote: "origin", main: "main", trunk: "yard-trunk" },
      read: async (h, to, last, newer) => {
        reads.push(`${h.game} ${h.commit}`);
        reader?.(o, h);
        if (newer()) return "overtaken";
        leaves(h, to, last);
        return "read";
      },
      say: (l) => void log.push(l),
      now: () => time.now,
    }),
  };
  return o;
}

/** Someone else's change to the trunk that lands between the watch's next fetch and its push. */
function late(o: World, file: string, text: string): void {
  const hook = join(o.w.repo, ".git/hooks/pre-push");
  put(o.w.repo, "late", text);
  put(o.w.repo, ".git/hooks/pre-push", `#!/bin/sh\n[ -e "${hook}.done" ] && exit 0\ntouch "${hook}.done"\ncd "${o.other}" && unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE GIT_PREFIX && git fetch -q origin && git checkout -q --detach origin/yard-trunk && mkdir -p "$(dirname ${file})" && cp "${o.w.repo}/late" ${file} && git add -A && git commit -qm late && git push -q origin HEAD:refs/heads/yard-trunk\n`);
  chmodSync(hook, 0o755);
}
/** A build of a game on its own branch, these files changed, and its release. */
const built = (o: World, files: Readonly<Record<string, string>>): string => {
  change(o, "reef/main", files);
  const commit = run(o.remote, "rev-parse", "reef/main");
  release(o, "reef", commit);
  return commit;
};
const REEF = "yard/games/reef", PAGE = `${READINGS}/reef.md`, FACTS = `${READINGS}/reef.json`;

// The promise of the watch: a hosted build is read once, and nothing but its page changes.
it("reads a build when a release moves, once, beside the build before it, and changes nothing of the trunk but the page, and nothing of main", async () => {
  const o = made();
  release(o, "reef", "aaa1");
  const [main, trunk] = ["main", "yard-trunk"].map((b) => run(o.remote, "rev-parse", b)) as [string, string];
  expect([await look(o.w), await look(o.w), o.reads]).toEqual([true, false, ["reef aaa1"]]);
  expect(onTrunk(o, PAGE)).toBe("# reef aaa1");
  expect(run(o.remote, "rev-parse", "main")).toBe(main);
  expect(run(o.remote, "diff", "--name-only", trunk, "yard-trunk").split("\n").sort()).toEqual([FACTS, PAGE]);
  expect(() => checked({ ...o.w, trunk: "main" })).toThrow(/never to main/);
  release(o, "reef", "aaa2");
  await look(o.w);
  expect(JSON.parse(onTrunk(o, FACTS))).toEqual({ commit: "aaa2", before: "aaa1", last: "aaa1", words: "# reef aaa1\n" });
  // 2026-12-22: a page set beside the newest build but one, and not beside the one before its own.
  release(o, "reef", "aaa3");
  run(o.other, "fetch", "-q", "origin");
  expect(["aaa1", "aaa2", "aaa3"].map((c) => hostedBefore(o.other, "origin/main", "reef", c))).toEqual([null, "aaa1", "aaa2"]);
});

it("a reading that fails is logged, holds up no other game, and is tried again", async () => {
  let broken = true;
  const o = made((_, h) => {
    if (broken && h.game === "reef") throw new Error("the build has no cards");
  });
  release(o, "barn", "bbb1");
  release(o, "reef", "aaa1");
  while (await look(o.w));
  expect(o.log.join("\n")).toContain("the build has no cards");
  broken = false;
  o.time.now += 11 * 60_000;
  while (await look(o.w));
  expect(o.reads).toEqual(["reef aaa1", "barn bbb1", "reef aaa1"]);
});

// 2026-12-22: a person's page of the same build was gone from the trunk, without a word.
it("a page somebody puts on the trunk for the build while it is read stays, however late it comes, and the log says so", async () => {
  const o = made();
  built(o, { [`${REEF}/content/cards.ts`]: "1\n" });
  const its = built(o, { [`${REEF}/content/cards.ts`]: "2\n" });
  const page = `# Reef: the build of today (${its.slice(0, 9)}), read by 18:24\n\n- By hand.\n`;
  late(o, PAGE, page);
  expect(await look(o.w)).toBe(true);
  expect(onTrunk(o, PAGE)).toBe(page.trim());
  expect(o.log.join("\n")).toMatch(/push 1 refused[^]*came onto yard-trunk meanwhile and stays/);
  expect(readFileSync(join(o.w.state, "pages", its.slice(0, 12), "reef.md"), "utf8")).toBe(`# reef ${its}\n`);
  expect(await look(o.w)).toBe(false);
});

// 2026-12-22: a build of which only the looks had changed was played for half an hour, and luck was told as a change.
it("a build with the rules of the one its page was read on is not played: the page says it stands for it", async () => {
  const o = made();
  const first = built(o, { [`${REEF}/content/cards.ts`]: "1\n", [`${REEF}/client/skin.css`]: "a\n" });
  await look(o.w);
  const second = built(o, { [`${REEF}/client/skin.css`]: "b\n" });
  expect(await look(o.w)).toBe(true);
  const page = onTrunk(o, PAGE);
  expect(page).toMatch(new RegExp(`^# reef ${first}\n- .*${second.slice(0, 9)}.* has the same rules`));
  expect(JSON.parse(onTrunk(o, FACTS))).toMatchObject({ commit: first });
  // The next that plays otherwise is read, beside the page that stood.
  built(o, { [`${REEF}/content/cards.ts`]: "2\n" });
  await look(o.w);
  expect(o.reads).toHaveLength(2);
  expect(JSON.parse(onTrunk(o, FACTS))).toMatchObject({ last: first, before: second, words: `${page}\n` });
});

// 2026-12-22: nine runs of a new build took the place of a page that said much.
it("a reading too short to say anything leaves the page on the trunk, and is not begun again", async () => {
  let runs = 60;
  const o: World = made(undefined, (h, to, last) => {
    const played = Array.from({ length: runs }, (_, seed) => ({ arm: { arm: "plain", who: "strongest", quick: false } as const, row: { ...lostTo(2, 2), seed, deck: [h.commit] } }));
    const facts = factsOf({ ...{ game: h.game, title: "Reef", commit: h.commit, built: "2026-12-20", read: "2026-12-22", minutes: 9, played, failed: [], refused: [], pilot: null, before: null, paid: false, kinds: [], stated: true }, cardName: (id) => id });
    const its = filed(facts, last === null ? null : (JSON.parse(readFileSync(last, "utf8")) as Facts), last === null ? null : readFileSync(last.replace(/json$/, "md"), "utf8"));
    writeFileSync(join(to, `${h.game}.md`), its.text);
    writeFileSync(join(to, `${h.game}.json`), JSON.stringify(its.facts));
  });
  const full = built(o, { [`${REEF}/content/cards.ts`]: "1\n" });
  await look(o.w);
  runs = 9;
  const thin = built(o, { [`${REEF}/content/cards.ts`]: "2\n" });
  while (await look(o.w));
  expect([(JSON.parse(onTrunk(o, FACTS)) as Facts).commit, onTrunk(o, PAGE).includes(thin.slice(0, 9)), o.reads.length]).toEqual([full, true, 2]);
});

// 2026-12-22: what counts as other rules decides whether a build is read at all.
it("tells a change of the rules from one that is only seen, heard, told or tested, wherever the game keeps its cards", () => {
  const o = made();
  built(o, { [`${REEF}/game.json`]: JSON.stringify({ pack: { module: "yard/packages/content-sea/src/index.ts" } }), "yard/packages/content-sea/src/cards.ts": "1\n" });
  const differs = (file: string) => {
    const [a, b] = [run(o.remote, "rev-parse", "reef/main"), built(o, { [file]: "2\n" })];
    brought(o.w.repo, "origin", b);
    return [file, !sameRules(o.w.repo, "reef", a, b), judgedOtherwise(o.w.repo, "reef", a, b)];
  };
  const seen = [`${REEF}/client/app.ts`, `${REEF}/test/c.ts`, `${REEF}/content/notes.md`, "yard/packages/core/src/text/en.ts", "yard/packages/sim/src/reading-words.ts"];
  const rules = [`${REEF}/content/client/x.ts`, "yard/packages/content-sea/src/cards.ts", "yard/packages/core/src/run.ts"];
  expect(seen.map(differs)).toEqual(seen.map((f) => [f, false, []]));
  expect(rules.map(differs)).toEqual(rules.map((f) => [f, true, []]));
  // And of those, what a test player judges a move by.
  expect([`${REEF}/value.ts`, "yard/packages/sim/src/policy.ts"].map((f) => differs(f).slice(1))).toEqual([[true, ["value"]], [true, ["player"]]]);
});
