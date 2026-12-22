// The story's names and its promises that a test can hold (T2's synthesis). Ids are the roles people and facts play,
// never their names, and no identifier in the bible carries the title or the hook, so changing either later is cheap
// (delve's LN12, the owner, 2026-12-08, kept as every game's rule). This reads the title from the manifest, so it names
// no title itself.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { RULES, fromBible, linesOf } from "../../../packages/lint/src/story/index.ts";
import { gods, page, parties, story, tips } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { NEWCOMER } from "../content/keys.ts";
import { blessingsOf } from "../mechanics/debt/blessings.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";

const manifest = JSON.parse(readFileSync(new URL("../game.json", import.meta.url), "utf8")) as { readonly title: string; readonly hook?: string };
const ownerWords = JSON.parse(readFileSync(new URL("../bible/owner-words.json", import.meta.url), "utf8")) as readonly { readonly text: string; readonly said: string }[];
const screens = JSON.parse(readFileSync(new URL("../bible/screens.json", import.meta.url), "utf8")) as { readonly marks: readonly { readonly screen: string; readonly why?: string }[] };
const docs = new URL("../../../../docs/yard/only-skating/", import.meta.url);
const synthesis = readFileSync(new URL("story/synthesis.md", docs), "utf8");
const searched = JSON.parse(readFileSync(new URL("research/names/searched.json", docs), "utf8")) as { readonly searched: readonly { readonly name: string; readonly taken: string }[] };

const SMALL = new Set(["the", "a", "an", "of", "and", "in", "on", "to"]);

/** A name's words, lower case: `boss-1.harm` is boss, harm. */
const wordsOf = (key: string): readonly string[] =>
  key.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 0);

/** Every key the bible gives a thing: people, facts, scenes, groups, objects, parties, the page's stops. */
function bibleKeys(): readonly string[] {
  return [
    ...story.cast.map((p) => p.id),
    ...story.facts.map((f) => f.id),
    ...story.scenes.flatMap((s) => [s.key, ...(s.group === undefined ? [] : [s.group])]),
    ...story.objects.map((o) => o.id),
    ...story.pictures.map((p) => p.key),
    ...Object.keys(parties),
    ...Object.keys(page),
  ];
}

const allLines = story.scenes.flatMap((s) => linesOf(s).map((l) => ({ scene: s.key, by: l.by, text: l.text })));
const strings = story.strings ?? [];

describe("the story's names", () => {
  const title = wordsOf(manifest.title).filter((w) => !SMALL.has(w));
  const names = [...story.cast.map((p) => p.name), ...Object.values(parties).map((p) => p.name)].flatMap((n) => wordsOf(n).filter((w) => !SMALL.has(w)));

  it("reads a title of its own from the manifest", () => {
    expect(title.length).toBeGreaterThan(0);
  });

  it("gives no key of the bible a word of the title", () => {
    expect(bibleKeys().filter((k) => wordsOf(k).some((w) => title.includes(w)))).toEqual([]);
  });

  it("keys the cast and the parties by role, never by a name", () => {
    expect(bibleKeys().filter((k) => wordsOf(k).some((w) => names.includes(w)))).toEqual([]);
  });

  // LN282 (the T2 referee's finding 8): a string path is a key too. The dark gods' own carry a word of their cast name
  // until the lane that owns the debt renames them with the lookup that reads one (ask T7-story-ids): empty this then.
  // Round 4 (LN624): an offer and its refusal are keyed by act, whose god says them, and a blessing taken by its god's
  // kind of trick.
  const KINDS = ["spin", "grind", "flip", "hands"];
  const AWAITING_T7_STORY_IDS = ["gods/let-off", "gods/seen", ...KINDS.map((k) => `gods/taken/${k}`), ...[1, 2, 3, 4].flatMap((a) => [`gods/offer/act-${a}`, `gods/refused/act-${a}`])];
  it("gives no string path a word of the title or of a name, but the gods' own awaiting ask T7-story-ids", () => {
    const offenders = strings.map((s) => s.path).filter((p) => wordsOf(p).some((w) => title.includes(w) || names.includes(w)));
    expect([...offenders].sort()).toEqual([...AWAITING_T7_STORY_IDS].sort());
  });

  // T2 r4's referee, finding 7: the secret ending's control was keyed `fight/skate-with`, its own words, which are still
  // open (synthesis 15). A path names a role, so the words change in one place. The page's key and End turn are the
  // reference's own words for their roles, and say what they are.
  it("keys no string by its own words, but the page's key and End turn", () => {
    const slug = (t: string) => wordsOf(t).join("-");
    const ownWords = strings.filter((s) => !s.path.startsWith("page/key/") && s.path !== "fight/end-turn").filter((s) => {
      const last = s.path.split("/").at(-1)!;
      const said = slug(s.text);
      return said.length > 0 && (said === last || said.startsWith(`${last}-`) || last.startsWith(`${said}-`));
    });
    expect(ownWords.map((s) => s.path)).toEqual([]);
  });

  // LN282 (finding 8): the helper that put the hook's object in every scene was named for the object itself.
  it("names no helper of the bible by a word of the title or of the hook's object", () => {
    const src = readFileSync(new URL("../bible/story.ts", import.meta.url), "utf8");
    const ids = [...src.matchAll(/\b(?:const|let|function|type)\s+([A-Za-z_$][\w$]*)/g)].map((m) => m[1]!);
    const hook = story.objects.flatMap((o) => o.hook ?? []).flatMap(wordsOf);
    expect(hook.length).toBeGreaterThan(0);
    expect(ids.filter((id) => wordsOf(id).some((w) => title.includes(w) || hook.includes(w)))).toEqual([]);
  });
});

// LN282 (the T2 referee's finding 3): the run's opening choice is one rule, the pack's, said the same way in the screen
// list and in the story's telling. LN545 (the owner, 2026-12-19) and LN551 (T4 round 4, mechanic synthesis 2.7): three
// things left by earlier skaters, drawn at random, one taken, and the gods' first offer of two wrapped beside them.
describe("the run's opening choice", () => {
  const count = ["no", "one", "two", "three", "four", "five"];
  const choice = game.content.firstChoice!;
  const neow = screens.marks.find((m) => m.screen === "Neow (run start)")?.why ?? "";
  const start = synthesis.indexOf("**The run's opening choice.**");
  const told = start < 0 ? "" : synthesis.slice(start, synthesis.indexOf("\n\n", start)).replace(/\s+/g, " ");

  it("is the pack's: after the first fight, three board parts drawn at random of which one is taken, and the gods' offer of two beside them", () => {
    expect(choice.at).toBe("firstFight");
    expect(choice.drawRelics).toBe(3);
    expect(choice.relics!.length).toBeGreaterThan(choice.drawRelics!);
    expect(choice.cards ?? []).toEqual([]);
  });

  for (const [where, text] of [["bible/screens.json", neow], ["the story synthesis, 6.4", told]] as const)
    it(`is said the same way in ${where}`, () => {
      expect(text).toContain(`${count[choice.drawRelics!]} things left by earlier skaters, drawn at random, of which she takes one`);
      expect(text).toContain(`${count[DEBT_TUNING.shown]} more wrapped in a page with DON'T written on it`);
      expect(text).toMatch(/take (them |one |it )?as well or leave/);
      // Finding 3's guard: no "one of the three" that counts the gods' gifts in with the parts.
      expect(text).not.toMatch(/one of the (three|five)\b/i);
    });
});

// LN281 with LN282 (the T2 referee's finding 4): the armoured knights stand in a picture every run sees, and a player
// knows them by the trope's free parts, never by a cue of the other game's design.
describe("the armoured knights", () => {
  it("stand in the intro's first picture, which every run sees", () => {
    const intro = story.scenes.find((s) => s.slot === "intro")!;
    expect(intro.lines![0]!.when).toContain(parties.knights.name);
  });

  it("are known at a glance by none of the cues LN281 bars, nor are the knights who turned", () => {
    const barred = /\b(shoulder (plates?|pads?|guards?)|backpacks?|power (units?|packs?)|skulls?|eagles?|wings?|winged|numerals?|heraldry|tabards?|badges?|grilled|grilles?|beak(ed|s)?|rifles?|great helms?)\b/i;
    for (const id of ["knights", "turncoats"] as const) expect(parties[id].glance, id).not.toMatch(barred);
  });
});

// LN282 (the T2 referee's finding 7) and LN358: the Cook is renamed, the new name searched against existing works, and
// both judged in the research's list.
describe("the Cook's name", () => {
  const cook = story.cast.find((c) => c.id === "boss-2")!.name;
  const taken = (name: string) => searched.searched.find((r) => r.name === name)?.taken ?? "";

  it("is searched and taken, and the old one is recorded as renamed to it", () => {
    expect(taken(cook)).toBe("as proposed");
    expect(taken("Gristle the Cook")).toMatch(new RegExp(`^renamed ${cook}\\b`));
  });

  it("is the old one nowhere: not in the bible, nor on any foe, person, fight or intro of the pack", () => {
    const pack = game.content;
    const said = JSON.stringify([story, parties, page, pack.enemies, pack.people, pack.cases, pack.intro]);
    expect(said).not.toMatch(/gristle/i);
    expect(Object.values(pack.enemies).map((e) => e.name)).toContain(cook);
  });
});

// LN358: every name a later stage adds is searched against existing works with names.py, and judged.
describe("the names searched against other works", () => {
  const taken = (name: string) => searched.searched.find((r) => r.name === name)?.taken ?? "";

  // T2 r4's referee, finding 9: the owner's "4x4" and "8x4" had no searched row, and the gate's check reads the bible's
  // `name` and `title` strings only (ask T2-names-strings). Every feat the screen names is searched and judged.
  it("hold every feat the screen names", () => {
    const feats = strings.filter((s) => s.path.startsWith("feat/")).map((s) => s.text);
    expect(feats.length).toBeGreaterThan(0);
    expect(feats.filter((f) => taken(f) === "")).toEqual([]);
  });

  // The same finding: the research's list called the Lantern Men "not offered", and the hand-off offers them to T3.
  it("call nothing not offered that the hand-off to the later stages offers", () => {
    const handOff = synthesis.slice(synthesis.indexOf("## 12."), synthesis.indexOf("## 13."));
    expect(handOff.length).toBeGreaterThan(0);
    const bare = (n: string) => n.replace(/^(the|a|an) /i, "");
    const offered = searched.searched.filter((r) => r.taken.startsWith("not offered") && handOff.includes(bare(r.name)));
    expect(offered.map((r) => r.name)).toEqual([]);
  });
});

// LN282 (the T2 referee's findings 5 and 6): the lines read aloud and said again, each where it stood; then the two kinds
// of fault they were, held on every line.
describe("the lines said again at T7", () => {
  const sceneSays = (key: string) => linesOf(story.scenes.find((s) => s.key === key)!).map((l) => l.text);
  const SAID_AGAIN: readonly (readonly [string, string])[] = [
    ["a3-boss", "Whatever you sold the others, sir, sell it to me."],
    ["a2-bigger", "Still not signing it."],
    ["a1-boss", "I've got four coins and a zine."],
    ["a2-debt", "I'm all right as I am."],
    ["a3-oath", "No thanks."],
  ];
  for (const [key, old] of SAID_AGAIN)
    it(`${key} no longer says "${old}"`, () => {
      expect(sceneSays(key)).not.toContain(old);
    });

  // An offer is said at every Rest of its act and at the stash, so none points at a place she may not be standing in.
  it("give no offer of the gods a place to point at, and one offer to each of the four acts", () => {
    const offers = strings.filter((s) => s.path.startsWith("gods/offer/"));
    expect(offers.map((s) => s.path)).toEqual([1, 2, 3, 4].map((a) => `gods/offer/act-${a}`));
    expect(offers.filter((s) => /\b(those|these|that|this) (stairs?|steps?|trench|dome|pool|city)\b/.test(s.text))).toEqual([]);
  });

  // LN577: the bargain reads as sinister in its words. No offer names a price, as a shop does.
  it("name no price in an offer of the gods", () => {
    const terms = /\b(pay|price|cost|owe|later|debt)\b/i;
    expect(strings.filter((s) => s.path.startsWith("gods/offer/") && terms.test(s.text)).map((s) => s.path)).toEqual([]);
  });

  it("count no coin in a line: the bar counts it", () => {
    const coins = /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|a few) (coins?|crowns?|pence)\b/i;
    expect([...allLines.map((l) => l.text), ...strings.map((s) => s.text)].filter((t) => coins.test(t))).toEqual([]);
  });

  it("draw a picture in every way in or out with no words, never a caption", () => {
    const pictures = story.scenes.flatMap((s) => linesOf(s).filter((l) => l.text === "").map((l) => `${s.key}: ${l.when ?? ""}`));
    expect(pictures.length).toBeGreaterThan(0);
    expect(pictures.filter((p) => /: (this|here|that) is\b/i.test(p))).toEqual([]);
  });
});

// LN494, LN505, LN506 (the owner, 2026-12-19): the build's lines read as machine-written, clauses stacked on "and" with
// a made-up saying to close on, and each is said again as a plain thing a person would say, or cut. Round 2 wrote every
// line again; this holds the kinds of fault it named, on every line and story string.
describe("the lines written again in round 2 (LN494)", () => {
  const told = [...allLines.map((l) => l.text), ...strings.filter((t) => t.story).map((t) => t.text)].filter((t) => t !== "");
  const words = (t: string) => t.split(/\s+/).filter((w) => w.length > 0).length;
  const sentences = (t: string) => t.split(/(?<=[.!?])\s+/);

  // The build of 2026-12-16 told its story in 176 lines and 1,504 words (the bible at 62d4b0c25, counted the same way).
  const BUILD = { lines: 176, words: 1504 };

  it("stacks no sentence on \"and\": none joins three clauses with it", () => {
    expect(told.filter((t) => sentences(t).some((sen) => (sen.match(/\band\b/gi) ?? []).length >= 2))).toEqual([]);
  });

  it("keeps none of the build's sayings, stings and covers", () => {
    const FAULTED = [
      "That's how good I am.",
      "and nobody does",
      "There never is.",
      "Then they took them back.",
      "Everybody falls. You don't have to.",
      "The quick ones always taste best.",
      "He'll tell you it's style.",
      "She got further than most.",
      "They all come back.",
      "We've got forever.",
      "something to look forward to",
      "Somebody will pay for that later.",
      "That is what I mean.",
      "They're polishing me off.",
      "You know where I'll be.",
      "He got further than any of us.",
      "The gentleman never leaves a mark",
      "Something in the dark offered me a hand.",
    ];
    const low = told.map((t) => t.toLowerCase());
    expect(FAULTED.filter((f) => low.some((t) => t.includes(f.toLowerCase())))).toEqual([]);
  });

  // The build told three acts. Round 4 adds the owner's fourth (LN613), a Rest and a park, so the three acts are held
  // to the build with every string, and the fourth to being the shortest act, with both its endings counted. The twelve
  // fights added on 2026-12-22 (the map ran out of them) have a line of ten words each over that, and so have the
  // undercity's four.
  it("says less than the build did in its three acts, and least in the fourth (WORDS rule 5)", () => {
    // The fight that teaches is told once in a player's life (content/keys.ts `NEWCOMER`), so it is not in a run's count.
    const once = story.scenes.filter((s) => s.key === NEWCOMER).flatMap((s) => linesOf(s)).filter((l) => l.text !== "").length;
    const toldIn = (act: number) => story.scenes.filter((s) => s.act === act && s.key !== NEWCOMER).flatMap((s) => linesOf(s).map((l) => l.text)).filter((t) => t !== "");
    const three = [...[1, 2, 3].flatMap(toldIn), ...strings.filter((t) => t.story).map((t) => t.text)];
    expect(three.length).toBeLessThan(BUILD.lines * 0.85 + 16);
    expect(three.reduce((n, t) => n + words(t), 0)).toBeLessThan(BUILD.words * 0.8 + 16 * 10);
    expect(toldIn(4).length).toBeLessThan(Math.min(...[1, 2, 3].map((a) => toldIn(a).length)));
    // The undercity's fights say six lines between them.
    expect(told.length - once).toBeLessThan(BUILD.lines + 6);
  });

  // A retort after every fight is a sting on every line: most ways out are pictures, and Scuff has the last word after few.
  it("gives Scuff the last word after few fights, and most ways out to the picture", () => {
    const fights = story.scenes.filter((s) => s.fight === true && s.key !== NEWCOMER);
    const hers = fights.filter((s) => s.close?.by === "player" && s.close.text !== "");
    const pictures = fights.filter((s) => s.close?.text === "");
    expect(hers.length).toBeLessThanOrEqual(fights.length / 6);
    expect(pictures.length).toBeGreaterThan(fights.length / 2);
  });

  // LN283 (the T2 referee's findings 1 and 2): her own board never breaks, and she drops into the pool once.
  it("breaks a board off the cart at Act 2's home, never hers, and drops her into the pool once, as the last fight opens", () => {
    const home = story.scenes.find((s) => s.key === "a2-home")!;
    expect(home.lines![0]!.when).toContain("a board off Wheels's cart");
    const drops = story.scenes.filter((s) => linesOf(s).some((l) => /\bdrops? in/.test(`${l.text} ${l.when ?? ""}`))).map((s) => s.key);
    expect(drops).toEqual(["a3-boss"]);
  });

  // LN520, LN524: what a figure holds reads as a weapon of its kind, never a household thing. The shovel is the T2 r2
  // referee's finding 3, row 8: the cooks of a fight's party stirred their pots with one.
  it("puts no broom, cloth, mop, fork or shovel in a party's hands or in a picture", () => {
    const household = /\b(brooms?|cloths?|mops?|dusters?|forks?|plungers?|shovels?)\b/i;
    const drawn = [...Object.values(parties).map((p) => p.glance), ...story.scenes.flatMap((s) => [...linesOf(s).map((l) => l.when ?? ""), ...(s.drawn ?? []).map((d) => d.what)])];
    expect(drawn.filter((t) => household.test(t))).toEqual([]);
  });
});

// The T2 r2 referee's finding 3: lines and picture notes that were false on some runs or broke the voice page's rules.
describe("the lines and notes the round 2 referee faulted", () => {
  const zineNotes = story.scenes.flatMap((s) => linesOf(s).filter((l) => (l.when ?? "").startsWith("the zine's note")).map((l) => ({ scene: s, text: l.text })));

  // Row 1: the offer is said at every Rest of its act, and at the stash, which show some of the gifts and not the rest.
  it("names no gift in a line of the gods, since a stop shows only some of them", () => {
    const gifts = blessingsOf(DEBT_TUNING.bargain).map((b) => b.name);
    expect(DEBT_TUNING.shown).toBeLessThan(gifts.length);
    const theirs = strings.filter((s) => s.path.startsWith("gods/"));
    expect(theirs.filter((s) => gifts.some((g) => new RegExp(`\\b${g}\\b`, "i").test(s.text))).map((s) => s.path)).toEqual([]);
  });

  // Row 2: the bar counts her coin, and the Levy take it in fights, so she never says all she has is what she names.
  it("has her claim to own nothing but what she names in no line", () => {
    const allShe = /\b(all (I've|I have) got|(I've|I have) (only|just) got|I've got nothing|nothing but)\b/i;
    expect(allLines.filter((l) => l.by === "player" && allShe.test(l.text)).map((l) => `${l.scene}: ${l.text}`)).toEqual([]);
  });

  // Rows 3 and 4: the zine speaks only for a warning or a dare (the voice page), so it tells no history.
  it("has the zine tell no history", () => {
    expect(zineNotes.length).toBeGreaterThan(0);
    const history = /\b(used to|older than|years? ago|long ago|in the old days|once was|was once)\b/i;
    expect(zineNotes.filter((n) => history.test(n.text)).map((n) => `${n.scene.key}: ${n.text}`)).toEqual([]);
  });

  // Row 5: where the zine dares the spot's trick, it asks for what the trick asks, never less.
  it("has a zine dare ask for no less than its spot's trick", () => {
    const ALL = /\b(every|all|whole)\b/i;
    const less = zineNotes.filter(({ scene, text }) => {
      const t = scene.optional?.name;
      if (t === undefined || !ALL.test(t)) return false;
      const verb = new RegExp(`\\b${t.split(" ")[0]!}\\b`, "i");
      return sentencesOfText(text).some((s) => verb.test(s) && !ALL.test(s));
    });
    expect(less.map((n) => `${n.scene.key}: ${n.text} / ${n.scene.optional!.name}`)).toEqual([]);
  });

  // Row 6: no joke about what the Greedyguts eat (the voice page's wrong list). The pot, the bib and the napkin are
  // shown; no brute names a cut of her.
  it("has no brute name a cut of her", () => {
    const cuts = /\b(legs?|arms?|ribs?|thighs?|livers?|hearts?|bones?|fingers?|toes?|shanks?|haunch(es)?|chops?|cutlets?|drumsticks?)\b/i;
    expect(allLines.filter((l) => (l.by === "boss-2" || l.by === "scout") && cuts.test(l.text)).map((l) => `${l.scene}: ${l.text}`)).toEqual([]);
  });

  // Row 7: a speaker far off in one note of a scene is not at hand in another of the same scene.
  it("puts no speaker both far off and at hand in one scene", () => {
    const FAR = /\b(through cupped hands|far off|from afar|from (the|a|his|her) (camp|gallery|distance|far side))\b/i;
    const NEAR = /\b(picking|picks|grabbing|grabs|lifting|lifts|holding|holds|carrying|carries) (him|her|them|it)( up)? by\b/i;
    const both = story.scenes.filter((s) => {
      const notes = linesOf(s).filter((l) => l.when !== undefined && l.by !== "narrator");
      return notes.some((a) => FAR.test(a.when!) && notes.some((b) => b.by === a.by && NEAR.test(b.when!)));
    });
    expect(both.map((s) => s.key)).toEqual([]);
  });
});

// T7 r5 (2026-12-20): the slice reads every line it shows aloud (LN494, LN578). T2 round 5's referee left five things for
// the cold read's eye (LN631); each mend is held here by the kind of fault it was, and one picture that did not hang
// together with the scene before it (LN578).
describe("the lines the slice reads aloud (T7 r5)", () => {
  const scene = (key: string) => story.scenes.find((s) => s.key === key)!;
  const notesOf = (key: string) => linesOf(scene(key)).map((l) => l.when ?? "");
  const said = (key: string) => linesOf(scene(key)).map((l) => l.text).filter((t) => t !== "").join(" ");
  const nameOf = (role: string) => (role === "player" ? "Scuff" : story.cast.find((c) => c.id === role)!.name);

  // LN631 (2): the first home drew her board across her knees and, two lines on, her wheels above the iron.
  it("never draws Velvet's board off her feet in a scene that draws her wheels above the ground", () => {
    const above = /\bwheels?\b[^;.]*\bfinger's width above\b/;
    const offFeet = /\bboard (across|on) her (knees|lap)\b|\bboard under her arm\b|\bcarrying her board\b/;
    const both = story.scenes.filter((s) => {
      const notes = linesOf(s).map((l) => l.when ?? "");
      return notes.some((n) => above.test(n)) && notes.some((n) => offFeet.test(n));
    });
    expect(both.map((s) => s.key)).toEqual([]);
  });

  // LN631 (1): Wheels covered the tracks Velvet never leaves with the duckboards, and at the pool she says Velvet has not
  // touched the ground since she asked. A cover about the ground in the mouth of someone who tells the turn is a lie a
  // cold reader takes for a slip.
  it("has nobody who tells the turn at the pool cover a hint about the ground before it", () => {
    const turn = scene(story.spine.turn!.scene);
    const at = (s: (typeof story.scenes)[number]) => s.act * 100 + s.day;
    const tellers = linesOf(turn).filter((l) => l.by !== story.spine.villain && /\b(ground|fall)\b/.test(l.text)).map((l) => nameOf(l.by));
    expect(tellers.length).toBeGreaterThan(0);
    const ground = /\b(ground|tracks?|duckboards?|mud|floor|feet)\b/i;
    const lies = story.scenes
      .filter((s) => at(s) < at(turn))
      .flatMap((s) => linesOf(s).filter((l) => (l.hint?.cover ?? null) !== null).map((l) => ({ key: s.key, hint: l.text, cover: l.hint!.cover! })))
      .filter((h) => tellers.some((t) => h.cover.startsWith(`${t}:`)) && (ground.test(h.hint) || ground.test(h.cover)));
    expect(lies.map((h) => `${h.key}: ${h.cover}`)).toEqual([]);
  });

  // LN631 (4): Act 4 opened on "He bought from me. They've come for it.", with neither the takers nor the thing named.
  it("names the hidden park and the dark gods in Act 4's opening before it says it or they", () => {
    const words = said("a4-open");
    const first = words.search(/\b(it|they|them)\b/i);
    expect(first).toBeGreaterThanOrEqual(0);
    for (const named of [/\bpark\b/, /\bdark gods\b/]) {
      const n = words.search(named);
      expect(n, String(named)).toBeGreaterThanOrEqual(0);
      expect(n, String(named)).toBeLessThan(first);
    }
  });

  // LN631 (5): "Look what eight of them did to me." read as eight gods, and the game has four. A count says what it counts.
  it("counts nothing in a line as so many of them", () => {
    expect(allLines.filter((l) => /\b(two|three|four|five|six|seven|eight) of them\b/i.test(l.text)).map((l) => `${l.scene}: ${l.text}`)).toEqual([]);
  });

  // LN578: Nibs was with her at the bunker and stood at the Cook's side at the old road with nothing to say how.
  it("shows how Nibs comes to be at the Cook's side on the old road", () => {
    const beside = notesOf("a2-late").filter((n) => /\bNibs\b/.test(n) && /\bbeside\b/.test(n));
    expect(beside.length).toBeGreaterThan(0);
    for (const n of beside) expect(n).toMatch(/\b(brought|caught|dragged|carried|grabbed)\b/);
  });

  // LN633, ask T3-park-bailiffs: whom the Last Park's Bailiffs collect for is the rules' fork (DEBT_TUNING.park.bailiffs),
  // so the story's picture and lines there name no account, and read true under either arm.
  it("puts Bailiffs on the Last Park's rails without saying whom they collect for", () => {
    const park = scene(story.spine.bosses[3]!.scene);
    const all = [...linesOf(park).flatMap((l) => [l.text, l.when ?? ""]), ...(park.drawn ?? []).map((d) => d.what), parties.collectors.want, parties.collectors.glance];
    expect(all.some((t) => /\bBailiffs\b[^;.]*\brails\b/.test(t))).toBe(true);
    expect(all.filter((t) => /\b(account|every run|whatever (she|Scuff) owes|for each debt)\b/i.test(t))).toEqual([]);
  });
});

/** A text's sentences, for the checks that read one sentence at a time. */
function sentencesOfText(t: string): readonly string[] {
  return t.split(/(?<=[.!?])\s+/);
}

// LN270 with the research's row xenos-22: the collector has a design of his own, and the theme's collector carries a
// staff, so he carries none (the T2 r2 referee's finding 1). His Attendants hold staves (LN520, LN524, LN526), lit in a
// colour of the game's own, never the green the research gives the theme's metal dead (xenos-29).
describe("the collector's design", () => {
  const STAFF = /\b(staff|staves)\b/i;
  const LORD = /\b(lord|alabaster)\b/i;
  const NONE = /\b(no|never|without)( a)? (staff|staves)\b/i;
  // The plan's sentences and table cells, one at a time, so a party's row that names "their lord" is not read as his.
  const planParts = synthesis.split(/\n\s*\n|\n(?=\s*[-|#])/).flatMap((p) => p.replace(/\s+/g, " ").split(/(?<=[.!?])\s+|\s*\|\s*/));
  const handsHimOne = (t: string) => LORD.test(t) && STAFF.test(t) && !NONE.test(t);

  it("gives the lord no staff, in the plan or in a picture of the bible", () => {
    const pictures = story.scenes.flatMap((s) => linesOf(s)).map((l) => `${l.text} ${l.when ?? ""}`);
    expect([...planParts, ...pictures].filter(handsHimOne)).toEqual([]);
  });

  it("lights the Attendants' blades in a colour of the game's own, never green", () => {
    const colours = parties.keepers.glance.match(/\b(white|blue|red|amber|gold(en)?|violet|purple|yellow|orange|silver|green)\b/gi) ?? [];
    expect(colours.length).toBeGreaterThan(0);
    expect(colours.filter((c) => /green/i.test(c))).toEqual([]);
  });
});

describe("the hook's home", () => {
  // 2026-12-19, LN535, the owner's words, exactly, with no full stop since he wrote none: the game's description on its
  // title, its page and the shelf. LN534: a description says one thing a person would say.
  it("is the manifest, beside the title, and is the owner's sentence to the letter (LN535)", () => {
    const m = readManifest("only-skating");
    expect(m.title).toBe(manifest.title);
    expect(m.hook).toBe("In the grim darkness of the far future, there is only skating");
  });
});

// WORDS rule 10: a line the owner worded is kept as he wrote it, as a line of its own, so the cold read knows it his.
describe("the owner's words", () => {
  const letOff = "yeah, consequences are for other people.";

  it("lists his two lines, dated: the gods' let-off and the game's description", () => {
    expect(ownerWords.map((w) => w.text)).toEqual([letOff, manifest.hook]);
    for (const w of ownerWords) expect(w.said).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  // LN264: built first exactly as given, to the letter. It is what the dark gods say when a landed Ultimate lets her
  // off: the 720 is spin's, and every kind of trick has its own (LN498, LN509, LN533).
  it("puts LN264 on one screen exactly as he wrote it: where a landed Ultimate lets her off a debt", () => {
    expect(strings.filter((t) => t.text === letOff).map((t) => t.path)).toEqual(["gods/let-off"]);
  });

  // The trick is the player's to land (LN263): no cutscene lands one for her, and no scene says the line as if she had.
  it("says it in no scene, so no run hears it that did not land the trick", () => {
    expect(allLines.filter((l) => /consequences/i.test(l.text)).map((l) => l.scene)).toEqual([]);
  });

  // Every line of the gods is in lower case, as his is, so his reads as their voice and not as a slip.
  it("has the gods speak in lower case on every screen", () => {
    const theirs = [...allLines.filter((l) => l.by === "sellers").map((l) => l.text), ...strings.filter((t) => t.path.startsWith("gods/")).map((t) => t.text)];
    expect(theirs.length).toBeGreaterThan(9);
    expect(theirs.filter((t) => t !== t.toLowerCase())).toEqual([]);
  });

  // LN523: the 720 is one god trick of a class. The way out is a fact the first home states, which a picture may carry,
  // and no line or string gives the 720 as the only way out. This reads no line's wording (the T2 r2 referee's finding
  // 2: the test before it held a line of Velvet's to the words "something good, like a seven-twenty", which WORDS bars).
  const sentencesOf = (t: string) => t.split(/(?<=[.!?])\s+/);
  const NAMES_720 = /\b720\b|\bseven-twenty\b/i;
  const ALONE = /\b(only|just|nothing but|nothing short of|nothing less than|except|unless)\b((?!\b(like|such as|say|as)\b)[^.!?])*(\b720\b|\bseven-twenty\b)|(\b720\b|\bseven-twenty\b)[^.!?]*\b(the )?(only|one|single) (way|thing|trick)\b/i;
  const givesTheOneWay = (t: string) => sentencesOf(t).some((s) => NAMES_720.test(s) && ALONE.test(s));

  it("tells the 720 alone from one of a class, on sentences of its own", () => {
    for (const bad of ["They only let you off for a seven-twenty.", "Nothing but a 720 gets you off.", "Unless you land a seven-twenty, they collect.", "A seven-twenty is the only way out."])
      expect(givesTheOneWay(bad), bad).toBe(true);
    for (const good of ["Only something good gets you off, like a seven-twenty.", "Show them a trick, say a seven-twenty.", "There's a 720 painted on the wall."])
      expect(givesTheOneWay(good), good).toBe(false);
  });

  it("gives the 720 as the only way out of a debt in no line or string", () => {
    expect([...allLines.map((l) => l.text), ...strings.map((s) => s.text)].filter(givesTheOneWay)).toEqual([]);
  });

  // T2 r4's referee, finding 3: the fact told round 3's rule, an Ultimate alone. LN611: Act 1 also takes a Hat Trick, and
  // the feat grows by act. The feats are named by the screen's own words, so a rename there is read here.
  it("states the way out at the first home, before she can owe, as Act 1's feats, and that it grows (LN509, LN611)", () => {
    const home = story.scenes.find((s) => s.act === 1 && s.slot === "office")!;
    expect(home.states).toContain("price.later");
    const says = story.facts.find((f) => f.id === "price.later")!.says;
    const feat = (path: string) => strings.find((s) => s.path === path)!.text;
    for (const path of ["feat/four-of-a-kind", "feat/three-kinds"]) expect(says).toContain(feat(path));
    expect(says).toMatch(/\bmore\b/);
  });

  it("has the Levy say booty in earnest, in the call (LN259)", () => {
    const call = story.scenes.find((s) => s.act === 1 && s.slot === "call")!;
    expect(call.lines!.some((l) => l.by === "chaser" && /\bbooty\b/.test(l.text))).toBe(true);
  });

  it("has the mentor say it never ends well, in the intro (LN262)", () => {
    const intro = story.scenes.find((s) => s.slot === "intro")!;
    expect(intro.lines!.some((l) => l.by === "mentor" && l.text.includes("It never ends well."))).toBe(true);
  });

  // T2 r4's referee, finding 5: LN612 is an owner's number, kept, and had no dated comment. Each owner's row the bible
  // builds as given carries one, starting a comment of the bible's source.
  const BUILT_AS_GIVEN = ["LN258", "LN259", "LN262", "LN264", "LN535", "LN580", "LN611", "LN612", "LN621", "LN622"];
  it("carries a dated comment for each owner's row it builds as given", () => {
    const src = readFileSync(new URL("../bible/story.ts", import.meta.url), "utf8");
    const dated = (row: string) => new RegExp(`//\\s+\\d{4}-\\d{2}-\\d{2}, (LN\\d+ and )?${row}\\b`).test(src);
    expect(BUILT_AS_GIVEN.filter((row) => !dated(row))).toEqual([]);
  });
});

// LN624: each kind of trick is one god's. T2 r4's referee, finding 1: no screen every run sees gave a god's name with its
// kind, so a run could end without a player learning that spin is the Carver's.
describe("the gods' names", () => {
  const kindWord = (k: string) => new RegExp(`\\b${k}\\b`, "i");
  const mark = (screen: string) => screens.marks.find((m) => m.screen === screen)?.why ?? "";

  it("are written beside their kinds' signs in the intro's third picture, which every run sees", () => {
    const intro = story.scenes.find((s) => s.slot === "intro")!;
    const named = intro.lines!.find((l) => Object.values(gods).every((g) => (l.when ?? "").includes(g.name)));
    expect(named, "a picture of the intro that names all four").toBeDefined();
    // Each name in one clause with its own kind.
    const clauses = (named!.when ?? "").split(/[,:;]\s*/);
    for (const [kind, g] of Object.entries(gods)) expect(clauses.some((c) => c.includes(g.name) && kindWord(kind).test(c)), g.name).toBe(true);
  });

  it("are shown on a blessing wherever the screen list offers one, and on a Rest's blot", () => {
    for (const screen of ["Neow (run start)", "Rest site"]) expect(mark(screen), screen).toMatch(/\bshows its own god's name and sign\b/);
    expect(mark("Rest site")).toMatch(/\bblot\b[^.]*\bthe act's god's sign\b[^.]*\bname\b/);
  });

  // T2 r4's referee, finding 2: two marks of the screen list said each blessing speaks in its own god's voice, where the
  // bible's strings key an offer by act, whose god makes it, and a blessing taken by its own god's kind.
  it("give one rule for who speaks at an offer, in the screen list as in the strings: the act's god makes it", () => {
    for (const screen of ["Neow (run start)", "Rest site"]) {
      expect(mark(screen), screen).toMatch(/\bthe act's god makes the offer\b/);
      expect(mark(screen), screen).not.toMatch(/\bown god's voice\b|\bwhose blessing it is makes\b/);
    }
    expect(strings.filter((s) => s.path.startsWith("gods/offer/")).map((s) => s.path)).toEqual([1, 2, 3, 4].map((a) => `gods/offer/act-${a}`));
    expect(strings.filter((s) => s.path.startsWith("gods/taken/")).map((s) => s.path.split("/").at(-1)).sort()).toEqual(Object.keys(gods).sort());
  });
});

// LN266, LN270, LN274: the theme's own names are another game's, and none is said or written anywhere in the bible. The
// description is not read here: it is the owner's sentence, exactly (LN535, 2026-12-19, later than LN274), and "the
// hook's home" above holds it to the letter.
describe("the names that belong to another game", () => {
  it("are in no line, name, title or string", () => {
    const theirs = /\b(imperial guard|orks?|trazyn|chaos|warhammer|necrons?|space marines?|astartes|grim darkness)\b/i;
    const texts = [
      ...allLines.map((l) => l.text),
      ...strings.map((t) => t.text),
      ...story.cast.map((p) => p.name),
      ...story.scenes.map((s) => s.title),
      ...story.facts.map((f) => f.says),
      ...Object.values(parties).flatMap((p) => [p.name, p.trope, p.want, p.glance]),
      manifest.title,
    ];
    expect(texts.filter((t) => theirs.test(t))).toEqual([]);
  });

  // LN268: no notice that a character is someone's copyright.
  it("carry no copyright notice", () => {
    expect([...allLines.map((l) => l.text), ...strings.map((t) => t.text)].filter((t) => /copyright|trademark|©|®|™/i.test(t))).toEqual([]);
  });
});

// LN261: the collector is met in every act by what he and his servants do to the ground, and is the last boss.
describe("the three bosses and the villain behind them", () => {
  // Round 4 (LN613, LN620): the villain is fought, once, as the last act's boss, with the thing the gods keep in her.
  it("are three people and then the villain herself, who is fought in the last act and nowhere else", () => {
    const bosses = story.spine.bosses.map((b) => b.boss);
    expect(bosses).toEqual(["boss-1", "boss-2", "boss-3", story.spine.villain]);
    expect(story.spine.bosses.map((b) => b.act)).toEqual([1, 2, 3, 4]);
    expect(story.scenes.filter((s) => s.fight === true && linesOf(s).some((l) => l.by === story.spine.villain) && s.slot !== "boss").map((s) => s.key)).toEqual([]);
    const last = story.scenes.find((s) => s.key === story.spine.bosses[3]!.scene)!;
    expect(linesOf(last).some((l) => l.by === "holder")).toBe(true);
  });

  // LN629: Scuff is a grown woman and Velvet is a woman, in every line and every note for a picture.
  it("call Scuff no kid and Velvet no man, in a line or in a picture's note", () => {
    const all = story.scenes.flatMap((s) => [...linesOf(s).flatMap((l) => [l.text, l.when ?? "", l.hint?.cover ?? ""]), ...(s.drawn ?? []).flatMap((d) => [d.what, d.hint.cover ?? ""])]);
    expect(all.filter((t) => /\b(kid|child|young lady|girl|Mr Velvet|salesman)\b/i.test(t))).toEqual([]);
    const notes = story.scenes.flatMap((s) => linesOf(s).filter((l) => l.by === "villain").map((l) => l.when ?? ""));
    expect(notes.filter((t) => /\b(he|him|his|man)\b/.test(t))).toEqual([]);
    expect(story.facts.find((f) => f.id === "turn.cost")!.says).not.toMatch(/\b(he|him|his)\b/);
  });

  // LN624: four gods of the game's own, one a kind of trick, and each boss bought from a different one.
  it("stand each behind a different god, by its kind of trick", () => {
    expect(Object.keys(gods).sort()).toEqual(["flip", "grind", "hands", "spin"]);
    expect(new Set(Object.values(gods).map((g) => g.name)).size).toBe(4);
    expect(Object.values(gods).map((g) => g.bought.by).sort()).toEqual(["boss-1", "boss-2", "boss-3", "villain"]);
    const theirs = /\b(khorne?|nurgle|slaanesh|tzeentch|blood god|plague|change|pleasure)\b/i;
    for (const g of Object.values(gods)) expect(`${g.name} ${g.is}`).not.toMatch(theirs);
  });

  it("put the collector's servants in every act", () => {
    for (const act of [1, 2, 3]) expect(story.scenes.some((s) => s.act === act && linesOf(s).some((l) => l.by === "sweeper")), `act ${act}`).toBe(true);
    expect(parties.keepers.acts).toEqual([1, 2, 3]);
  });
});

// LN273: many parties, each with its own want; LN269: the five tropes the owner named are among them.
describe("the parties", () => {
  it("are sixteen, each with a want of its own", () => {
    const wants = Object.values(parties).map((p) => p.want);
    expect(wants).toHaveLength(16);
    expect(new Set(wants).size).toBe(wants.length);
  });

  it("hold the tropes the owner named", () => {
    const tropes = Object.values(parties).map((p) => p.trope).join("; ");
    for (const t of ["armoured knights of a fanatic empire", "conscript infantry", "skeletal metal undead", "green brutes"]) expect(tropes).toContain(t);
    // The dark gods sell, and are no party of fighters: their collectors are.
    expect(story.cast.some((p) => p.id === "sellers")).toBe(true);
  });

  it("each stand in a fight of every act they are listed in, and nowhere else", () => {
    for (const [id, p] of Object.entries(parties)) {
      const acts = [...new Set(Object.entries(page).filter(([, s]) => s.party === id).map(([k]) => story.scenes.find((s) => s.key === k)!.act))].sort();
      // The Bailiffs come wherever a debt lands, in any act (T3's); the story gives them one piece of their own.
      if (id === "collectors") expect(acts).toEqual([3]);
      else expect(acts, id).toEqual([...p.acts]);
    }
  });

  // T2 r4's referee, finding 4: the Last Park stands the Bailiffs on its rails on every run, and they were listed in Acts
  // 1 to 3 only, so a stage that reads `parties` would not place them in Act 4. A party a fight draws is in its act.
  it("are listed in every act whose fights draw them", () => {
    const notesOf = (s: (typeof story.scenes)[number]) => [...linesOf(s).map((l) => l.when ?? ""), ...(s.drawn ?? []).map((d) => d.what)].join(" ");
    const one = (name: string) => {
      const words = name.replace(/^the /, "").split(" ");
      const last = words.at(-1)!;
      return [...words.slice(0, -1), last.endsWith("s") ? `${last.slice(0, -1)}s?` : last].join(" ");
    };
    const missing = Object.entries(parties).flatMap(([id, p]) =>
      story.scenes.filter((s) => s.fight === true && new RegExp(`\\b${one(p.name)}\\b`).test(notesOf(s)) && !(p.acts as readonly number[]).includes(s.act)).map((s) => `${id} in ${s.key}`),
    );
    expect(missing).toEqual([]);
    expect(parties.collectors.acts).toContain(4);
  });
});

describe("the pool", () => {
  const pool = (act: number) => story.scenes.filter((s) => s.act === act && ["pool", "follow-up", "elite", "street"].includes(s.slot));

  it("is largest in Act 1 (L15), and every act links a pair (L14)", () => {
    expect(pool(1).length).toBeGreaterThan(pool(2).length);
    expect(pool(1).length).toBeGreaterThan(pool(3).length);
    for (const act of [1, 2, 3]) expect(pool(act).some((s) => s.follows !== undefined)).toBe(true);
  });

  it("stands no piece past row 9: the late scene, the Rest stops and the boss follow", () => {
    expect(story.scenes.filter((s) => ["pool", "follow-up", "elite"].includes(s.slot) && s.day > 9).map((s) => s.key)).toEqual([]);
  });

  // No stop kind the engine lacks: every piece is a fight at a spot, and a spot's trick is its fight's optional step.
  it("is fights at spots, each marked on the page with its party and its spot's shape", () => {
    const cases = story.scenes.filter((s) => ["cold-open", "pool", "follow-up", "elite"].includes(s.slot));
    expect(cases.filter((s) => s.fight !== true).map((s) => s.key)).toEqual([]);
    expect(cases.filter((s) => page[s.key] === undefined).map((s) => s.key)).toEqual([]);
    expect(Object.keys(page).filter((k) => !cases.some((s) => s.key === k))).toEqual([]);
    for (const s of cases) expect(page[s.key]!.stop === "hard-fight", s.key).toBe(s.slot === "elite");
  });
});

// L75: nothing counts down, and no line announces a turn or a time.
describe("no clock", () => {
  it("is in no line or string", () => {
    const clock = /\b(\d+ (turns?|minutes?|seconds?|hours?)|countdown|timer|time is running|before (noon|midnight|dawn|dusk)|at (noon|midnight|dawn|dusk))\b/i;
    expect([...allLines.map((l) => l.text), ...strings.map((t) => t.text)].filter((t) => clock.test(t))).toEqual([]);
  });
});

// The ending reads what the run did (synthesis 8.4): two tellings of one picture, and the 720 is in neither.
describe("the ending", () => {
  // Round 4 (LN622): the plain ending and the secret one stand in for each other, and Act 3's old ending is its closing.
  it("has two endings, one a run, after Act 3 has closed on the pool skated", () => {
    expect(story.scenes.filter((s) => s.group === "a4-end").map((s) => s.slot)).toEqual(["ending", "ending"]);
    expect(story.scenes.filter((s) => s.slot === "ending").map((s) => s.act)).toEqual([4, 4, 4]);
    expect(story.scenes.find((s) => s.key === "a3-close")!.states).toContain("end.ridden");
  });

  // LN622, LN580: the secret ending kisses in a picture with no words, and its last line is the pilot's. T2 r4's referee,
  // finding 8: this held the line to a word of its own, which a rewrite after a cold read would fail (WORDS). It holds
  // the speaker and the picture she says it in.
  it("ends the secret telling on a kiss with no words and a pilot who does not land", () => {
    const free = story.scenes.find((s) => s.key === "a4-free")!;
    expect(linesOf(free).filter((l) => l.text === "" && /\bkiss\b/.test(l.when ?? ""))).toHaveLength(1);
    const last = linesOf(free).filter((l) => l.text !== "").at(-1)!;
    expect(last.by).toBe(story.spine.villain);
    expect(last.when ?? "").toMatch(/\bdrop ship\b/);
    expect(linesOf(free).some((l) => l.text === "" && /never touches down/.test(l.when ?? ""))).toBe(true);
  });

  // T2 r4's referee, finding 6 (LN578): Velvet's shadow grows act by act and stands up as the Receiver, which only the
  // plain run sees. The secret run gives it an end too.
  it("gives Velvet's shadow an end on both runs: stood up on the plain one, back to her size on the secret one", () => {
    const shadowIn = (key: string) => {
      const s = story.scenes.find((x) => x.key === key)!;
      return [...linesOf(s).map((l) => l.when ?? ""), ...(s.drawn ?? []).map((d) => d.what)].some((t) => /\bshadow\b/.test(t));
    };
    expect(shadowIn("a4-boss")).toBe(true);
    expect(shadowIn("a4-free")).toBe(true);
  });

  it("lands no 720 for the player", () => {
    const end = story.scenes.filter((s) => s.slot === "ending");
    expect(end.flatMap((s) => linesOf(s)).filter((l) => /720|seven-twenty/i.test(`${l.text} ${l.when ?? ""}`))).toEqual([]);
  });
});

// The loss is in the bible's strings as story text, so the words checks read it.
describe("the loss", () => {
  it("is story text", () => {
    expect(strings.filter((s) => s.path.startsWith("loss/")).map((s) => s.story)).toEqual([true, true]);
  });
});

// T2 r3 (2026-12-19), the round 2 referee's tuning 4: Act 2's tip pointed only at the Huntsman, who stands from row 5,
// from the Field Kitchen, which stands from row 7, so the fight it marked could only be level with her or behind.
describe("the tips (B5.14-optional-list)", () => {
  const sceneOf = (key: string) => story.scenes.find((s) => s.key === key)!;
  const tipped = story.scenes.filter((s) => s.optional?.pays.some((p) => p.kind === "tip")).map((s) => s.key);

  it("give every spot that pays a tip the hard fights of its act it may point at", () => {
    expect(Object.keys(tips).sort()).toEqual([...tipped].sort());
    for (const [spot, fights] of Object.entries(tips)) {
      expect(fights.length, spot).toBeGreaterThan(0);
      for (const f of fights) {
        expect(page[f]?.stop, `${spot} to ${f}`).toBe("hard-fight");
        expect(sceneOf(f).act, `${spot} to ${f}`).toBe(sceneOf(spot).act);
      }
    }
  });

  it("point each at a hard fight whose own row is later than the spot's, so it is not spent on one behind her", () => {
    for (const [spot, fights] of Object.entries(tips)) expect(Math.max(...fights.map((f) => sceneOf(f).day)), spot).toBeGreaterThan(sceneOf(spot).day);
  });
});

// The fifteen story rules, read on the bible as the stage's gate reads them: no finding.
describe("the story rules", () => {
  const read = fromBible(story);
  for (const rule of RULES)
    it(`${rule.id} finds nothing`, () => {
      const r = rule.read(read);
      expect(r.read).toBe(true);
      if (r.read) expect(r.found).toEqual([]);
    });
});
