// The first game's story as data (DESIGN 6.2, 8.1; BUILD.md D2). Written from the third story,
// `docs/yard/noir/story-v3/STORY.md` (Her Mark: the hook is Augie's signature on Ida's note, B 5.14 and 5.17): its
// spine, cast, facts, scenes, pictures and seams. The game id stays `four-dollars` until story-v3/BUILD.md's rename
// unit moves this folder.
//
// The lines are the words table's (docs/yard/noir/words/words.json; BUILD-WORDS.md W12): each scene's way in, lines and
// close are in told.ts, which write-told.ts writes from the game, each beside the face that says it (VOICE.md
// rule 1). A scene here holds what its words lean on and what its pictures show: a hint at the turn that a line once
// said is `drawn` (docs/yard/harness/WORDS.md rule 2).
//
// How the bible counts what a player reads:
// - Words the client sets on a picture (a headline, the witness column) are `strings` with `story: true`, never lines,
//   so a cutscene's count is its spoken lines.
// - Room 9 and the screens outside a run are `strings`.
// - The intro is one spine scene: its four panels play once a profile, until a run has shown the last of them.
//
// Section numbers below are STORY.md's.
//
// What is one thing on every page, painted or written:
// - Ida's paper: one lilac sheet in three folds, a line to each: "One girl, on account", "X Ida Pruitt", "Witness: A.
//   Sloane". On the Ragman's stove in 1921 it is flat, and the place after "Witness:" is empty while the pen is held out.
//   Sloane has it from the first page; at the start of Act 3 the court's clerk takes it in, and Ida has it back at the end.
// - The court papers are others: white sheets under a red ribbon, the summons the clerk gives for hers. Sloane serves them
//   on Mr. Ashworth in Act 3's first case, whichever it is; Ashworth takes them and goes on. They are in his coat when he
//   is dead, however the last case was won, and the Ledger prints that.
// - The Ragman's book: a red-brown ledger as long as a man's forearm, on a chain, as large at his belt as on Sloane's desk.
//   Sloane takes it off him, reads it and burns it that night, so that nobody can collect on what he signed. Ida's paper
//   is no part of it, and the suit hangs on that.
// - Dot ran from the Ragman, who kept her ten years for Mr. Ashworth. His boys caught her at the rail yards while Sloane was
//   looking: a road kid says it on day 9, and the Ragman says it in every run. That she was never his is his last word:
//   beating him does not free her, and that is what the court is for.
// - The money is Mr. Ashworth's from the start, and the Ragman collects it: the man in gray with the pen is Ashworth, and
//   Ida says so. He is dead when the last case closes; the Ledger prints it, and the court sits after.
// - Dot wears a boy's grey tweed coat too big for her over a cream shirt, in the rooms as in the pictures, and carries her
//   picks in a flat tin.
// - Dot asks Sloane for work when Act 2 begins, over the miners' papers.
// - Sloane's office is one room: the map of Harrow, the calendar, the cot under the window, the green lamp and a
//   candlestick telephone on the desk.
// - Sloane's tie is red. White tape is on his left hand, over the knuckles, in every picture of 1931; his right is bare, and
//   in 1921 both are. The mayor's hands are bare. The gray gloves are Ashworth's.
// - He is Mr. Ashworth, or Corwin Ashworth, wherever a player reads his name, and a headline has no title for him.

import type { Bible, Scene, Speaker } from "../../../packages/lint/src/story/types.ts";
import { told } from "./told.ts";

const meet = (...people: readonly (readonly [string, Speaker])[]) => people.map(([person, by]) => ({ person, by }));

/**
 * A scene with the lines the game says in it (told.ts). Each speaker is shown beside their line (VOICE.md rule 1), so a
 * speaker the scene does not otherwise meet introduces themself there.
 */
function tell(s: Scene): Scene {
  const t = told[s.key];
  if (t === undefined) throw new Error(`told.ts has no lines for ${s.key}: run node games/four-dollars/bible/write-told.ts`);
  const lines = [t.opening, ...t.lines, t.close].filter((l) => l !== undefined);
  const met = new Set((s.meets ?? []).map((m) => m.person));
  const speakers = [...new Set(lines.map((l) => l.by))].filter((p) => p !== "narrator" && p !== "augie" && !met.has(p));
  return {
    ...s,
    ...(t.opening === undefined ? {} : { opening: t.opening }),
    lines: t.lines,
    ...(t.close === undefined ? {} : { close: t.close }),
    ...(speakers.length === 0 ? {} : { meets: [...(s.meets ?? []), ...speakers.map((p) => ({ person: p, by: p }))] }),
  };
}

// ---- 4. The cast ---------------------------------------------------------------------------------------------------

const cast: Bible["cast"] = [
  {
    id: "augie", name: "Augie Sloane", role: "detective", born: 1890,
    want: "One honest act that counts in Harrow: Dot home, and his name off her mother's note.",
    fear: "That nothing he does sticks, and that Ida learns whose name is under her mark.",
    voice: ["I burned it so nobody could collect on what I'd signed.", "Then I swore to what I'd witnessed, and the court threw out every debt in the Trust's books."],
  },
  {
    id: "dot", name: "Dot Pruitt", role: "ally", born: 1912,
    want: "The note that put her on account voided, and nobody else on account; then it written down where nobody can burn it.",
    fear: "Paper with her name on it, and being owned again.",
    voice: ["The book's burned, and half the miners at Number Nine still pay on these. Hire me, mister.", "We can sue the Ashworth Trust over Ma's paper. You're the witness.", "They've come to burn the books. Don't let them near the table.", "Nothing now, Ma."],
  },
  {
    id: "ida", name: "Ida Pruitt", role: "ally", born: 1885,
    want: "Dot home, and someone she trusts to read her paper to her.",
    fear: "That Dot will never forgive her for making her mark.",
    voice: ["Keep it, Mr. Sloane. I won't have it in the house.", "What's it say?"],
  },
  { id: "ashworth", name: "Corwin Ashworth", role: "villain", gone: "a3.house", want: "To endure and to own Harrow outright: every deed, every note, every year of everyone in it.", fear: "Being read: his books opened in a public room, and a witness who swears.", voice: ["Ambrose Hale gave his whole life to this city.", "Thank you, Mr. Sloane. I'll read every word.", "Come in, Mr. Sloane. One of those windows is yours."] },
  { id: "ragman", name: "Silas Fenn", role: "boss", gone: "a1.loft.cage", want: "To be owed by everyone below the Hill.", fear: "The gentleman.", voice: ["Come about a debt, Mr. Sloane? You know this one. You witnessed it, at my stove."] },
  { id: "hale", name: "Ambrose Hale", role: "boss", gone: "a2.gate", want: "Harrow forever, with his face on it.", fear: "Dry land: a count, a recount, daylight on Number Nine.", voice: ["Come on in, Mr. Sloane. The water's fine.", "Mr. Ashworth has been very generous to this city."] },
  { id: "tuesday", name: "Old Tuesday", role: "recurring", want: "The jungle left alone, and a tally of everyone who never came back.", fear: "The mark nobody draws.", voice: ["The Ragman taught her that. And she drew a mark on my pillar that ain't one of ours.", "Hold still, Sloane. That's so you come back out."] },
  { id: "gorski", name: "Matt Gorski", role: "recurring", want: "A mayor who's been down a shaft, and safe headings.", fear: "His men selling the vote for a week's scrip." },
  { id: "nell", name: "Nell Pacek", role: "recurring", want: "Walt home.", fear: "The men forgetting him for the company's money." },
  { id: "walt", name: "Walt Pacek", role: "recurring", want: "Safe headings; his four reports answered." },
  { id: "dunne", name: "Harlan Dunne", role: "recurring", gone: "a2.gate", want: "Hale's money, and the chair Gorski holds.", fear: "The men's notes read aloud.", voice: ["Go on, sit down in Number Nine! I hope you drown down there."] },
  { id: "doc", name: "Doc Lyle Hennessy", role: "recurring", want: "A name for every body.", fear: "The ones that come in clean." },
  { id: "rosa", name: "Rosa Quill", role: "recurring", want: "To stay open on both sides of every law.", fear: "The Hill drinking at her bar.", voice: ["Take it with you. I never saw it."] },
  // Strand's Room 9 lines play after a run, not in one: they are `strings` below.
  { id: "strand", name: "Lt. Abel Strand", role: "recurring", want: "The file closed and the city quiet.", fear: "A telling that is true.", voice: ["This is company business, Mr. Sloane. Go home."] },
  { id: "sorkin", name: "Abe Sorkin", role: "recurring", want: "To keep his tickets and stay out of it." },
  { id: "graves", name: "Graves", role: "recurring", want: "His master's house kept.", voice: ["He's downstairs, sir. He's expecting you."] },
  { id: "joe", name: "Whistling Joe Mercer", role: "recurring", want: "None he can say: drowned and given back." },
  { id: "sal", name: "Big Sal", role: "recurring", want: "The ledger square." },
  { id: "benny", name: "Sgt. Benny Lusk", role: "minor", want: "His three kids fed.", voice: ["I got three kids. Don't make me do this."] },
  { id: "tom", name: "Tom Pruitt", role: "minor" },
  { id: "june", name: "June Lacey", role: "minor" },
  { id: "sergeant", name: "the desk sergeant", role: "minor" },
  { id: "lottie", name: "Lottie Brandt", role: "minor" },
  { id: "bridget", name: "Bridget", role: "minor" },
  { id: "haller", name: "Fritz Haller", role: "minor" },
  { id: "stanley", name: "Stanley Kowalczyk", role: "minor" },
  { id: "peacoat", name: "the Peacoat", role: "minor" },
  { id: "coyle", name: "Leland Coyle", role: "minor" },
  { id: "gus", name: "Gus Vukovich", role: "minor" },
  { id: "ostrow", name: "Emil Ostrow", role: "minor" },
  { id: "penhallow", name: "Josiah Penhallow", role: "minor" },
  { id: "feld", name: "Feld the cobbler", role: "minor" },
  { id: "clerk", name: "the county clerk", role: "minor" },
];

// ---- 2, 3 and 5. The facts a scene states, the ties of the chain, and the harms that make a boss worth felling -------

const facts: Bible["facts"] = [
  // 2.1, the hook.
  { id: "ida-cannot-read", says: "Ida Pruitt cannot read, and she has brought Augie her paper of the 1921 note." },
  // Said on no screen, so no line ever has Ida know him (critique-owner 8).
  { id: "ida-never-looked-up", says: "In 1921 Ida never looked up from the stove, and she does not know the patrolman's face." },
  { id: "dot-on-account", says: "In October 1921 Ida made her mark on the note that put Dot, nine, on the Ragman's account.", harm: { by: "ragman", to: "dot" } },
  { id: "dot-ran", says: "Dot ran from the Ragman." },
  { id: "mark-needs-witness", says: "An X is not a signature without a witness." },
  { id: "augie-witness", says: "Augie was the witness on Ida's note." },
  { id: "ida-asks", says: "Ida asks Augie, who stood up to his captain, to read her paper and bring Dot home." },
  { id: "name-on-carbon", says: "Augie's name is on Ida's paper, and he read her all of it but the last line." },
  { id: "augie-witnessed", says: "Augie witnessed two years of the Ragman's notes and never read one." },
  { id: "witness-column", says: "Augie's name stands in the witness column beside every name in the Ragman's book." },
  // Act 1.
  { id: "rest-go-up-the-hill", says: "The Ragman's children who do not learn pockets go up the Hill." },
  { id: "dot-clipping", says: "Dot keeps a clipping of Augie at his captain's trial under the picks in her tin." },
  { id: "dot-ran-from-gloves", says: "Dot ran from a gentleman in gray gloves, not from the Ragman's boys." },
  { id: "ragman-has-dot", says: "The Ragman's men found Dot, and his book.", harm: { by: "ragman", to: "dot" } },
  { id: "dot-in-cage", says: "Dot is in the Ragman's cage.", harm: { by: "ragman", to: "dot" } },
  { id: "loft-accusation", says: "The Ragman names Augie as the witness on Dot's note, in front of her." },
  { id: "hill-stakes-ragman", says: "The Hill stakes the Ragman, and the note's original went back up to it.", tie: { from: "ragman", to: "ashworth", how: "staked by" } },
  { id: "marked-for-the-hill", says: "Some of the Ragman's names are marked for the Hill in another hand, Dot's too." },
  { id: "book-unexplained", says: "The book's back pages hold marks that hurt to look at, and a man in gray gloves on the Hill feels the book burn." },
  { id: "ashworth-house", says: "The big house is Mr. Ashworth's, and even his maid is in debt." },
  { id: "letter-fenn-stake", says: "Ashworth's letter sends silver up the Hill every Friday, and the Ragman's stake renewed.", tie: { from: "ragman", to: "ashworth", how: "staked by" } },
  { id: "homburg-chalks", says: "A gray homburg chalked the water tower from a Packard with a city plate." },
  { id: "cil-mirrors", says: "Crates of silver hand mirrors go up the Hill consigned to the C.I.L." },
  { id: "joe-named", says: "Doc names the floater with chalked palms Whistling Joe Mercer." },
  { id: "interest-on-interest", says: "The Ragman's collectors take interest on interest." },
  { id: "dot-feared-gentleman", says: "Dot was scared of a gentleman, not the Ragman." },
  { id: "silver-to-charity", says: "The Ragman's silver goes to a charity that melts it down, and his vault is under his loft." },
  { id: "ida-pawned", says: "Ida pawned her wedding band at Sorkin's for the Ragman's interest, and cannot read what she marked." },
  { id: "sal-page", says: "Ida's page in Big Sal's ledger reads one girl, on account, 1921, and its witness was Augie." },
  { id: "homburg-pays-peacoat", says: "A gray homburg paid the Peacoat for notes on men who go missing from the jungle." },
  { id: "coats-on-pegs", says: "Small coats hang on the school's pegs with nobody in them." },
  // Act 2.
  { id: "miners-owe-ragman", says: "Hale's miners owe on the Ragman's paper, and the Trust holds it." },
  { id: "section-four", says: "The Hale Colliery left four men under a fall and called it God." },
  { id: "deep-shift", says: "Men Hale's foremen sent down the deep shift come up not knowing their wives, and Walt Pacek is among them.", harm: { by: "hale", to: "walt" } },
  { id: "cil-crates", says: "The deep heading digs black glass, and the crates go up the Hill stenciled C.I.L.: Mr. Ashworth's League.", tie: { from: "hale", to: "ashworth", how: "serves" } },
  { id: "special-police", says: "The company hired Coyle's guns as special police." },
  { id: "hill-remembers", says: "A voice on the telephone tells Augie the Hill remembers its witnesses." },
  { id: "strike-broken", says: "Hale wants the strike broken before the vote." },
  { id: "rally-notes", says: "The men's notes are endorsed to the Ashworth Trust, and Dunne threatens the gate." },
  { id: "hale-floods", says: "Hale floods his own men's sit-down, and the water does not touch him.", harm: { by: "hale", to: "gorski" } },
  { id: "hale-takes-money", says: "Hale takes Ashworth's money.", tie: { from: "hale", to: "ashworth", how: "paid by" } },
  { id: "paymaster-book", says: "The paymaster's book is stamped ASHWORTH TRUST on every page." },
  { id: "hale-gone", says: "Hale went under and never came up; Gorski has City Hall, and the Trust still has its paper." },
  { id: "rye-for-scrip", says: "Coyle's rye rides Hale Colliery coal cars to the company store, where scrip buys it at double." },
  { id: "walt-reports", says: "Walt filed four reports that Number Nine ran under the lake past the survey, and they put him on the deep shift." },
  { id: "plate-1889", says: "Ostrow's 1889 plate shows forty drowned and the mayor's grandfather standing dry at the gate." },
  { id: "hall-pays-guns", says: "City Hall pays Coyle's guns as special police, at twice what strikebreakers cost." },
  { id: "hill-account", says: "Every Friday's money is signed for C. Ashworth, for the C.I.L., and every Monday the same sum goes to the Hale-for-Mayor Committee.", tie: { from: "hale", to: "ashworth", how: "paid by" } },
  { id: "briefcase", says: "City Hall's briefcase holds Coyle's guns, paid a week ahead as special police." },
  { id: "coyle-burns", says: "Coyle burns the special police payroll, and the pages that won't burn read men down the shaft, money up the Hill." },
  { id: "pour-night", says: "Gus pours the new headframe's footings over three men who talked to the union's lawyers." },
  { id: "benny-envelope", says: "The envelope with Augie's name on it carries the Hale-for-Mayor Committee's stamp." },
  { id: "sal-collects", says: "Big Sal collects for the Trust: the Ragman's dead and his paper isn't." },
  // Act 3.
  { id: "the-suit", says: "Dot sues the Ashworth Trust in her own name on Ida's paper, with Augie as its witness." },
  { id: "ashworth-is-homburg", says: "Ashworth is the gray gloves and the gray homburg, and served, he walks into a mirror." },
  { id: "league-knows", says: "The League knows who served Ashworth, and its lamps lit the length of Cable Street." },
  { id: "dot-on-roll", says: "The Trust's books are a rent roll from 1849, every name witnessed, and Dot is on it, unpaid.", harm: { by: "ashworth", to: "dot" } },
  { id: "augie-on-roll", says: "Augie's name is on the Trust's roll beside Dot's.", harm: { by: "ashworth", to: "augie" } },
  { id: "door-working", says: "Page one says how his door opens: names read, something rung, something lit, words said, a door drawn, and three will do." },
  { id: "lamp-on-landing", says: "A League lamp burned on Augie's landing, and nobody had carried it up.", harm: { by: "ashworth", to: "augie" } },
  { id: "forty-mirrors", says: "Sorkin's ticket for forty silver mirrors: forty small doors, and Graves keeps the house." },
  { id: "forty-first-voice", says: "The choir has forty voices and a forty-first, and the hymn is the working's words." },
  { id: "paupers-1849", says: "Every October's paupers since 1849 are entered in one hand: C. Ashworth." },
  { id: "rent-taken", says: "A new League lamp marks where the rent will be taken." },
  { id: "one-window", says: "Behind the glass the windows hold people sent up on notes Augie witnessed, and one window is his." },
  { id: "ashworth-gone", says: "Ashworth came apart like an old coat, and the windows opened." },
  { id: "notes-void", says: "Augie swears to what he witnessed, and the court voids every note in the Trust's books." },
];

// ---- 5 to 7 and 10. Every scene a run can show ------------------------------------------------------------------------

const act1: Scene[] = [
  {
    // 7.1: the black line plays every run; the four panels once a profile (the file's header).
    key: "a1.intro", title: "The intro", act: 1, slot: "intro", day: 0,
    meets: meet(["augie", "narrator"], ["ida", "augie"], ["ragman", "augie"], ["dot", "augie"], ["hale", "augie"]),
    objects: ["hook"], states: ["ida-cannot-read", "dot-on-account", "dot-ran", "mark-needs-witness", "augie-witness"],
  },
  {
    key: "a1.call", title: "Act 1's call", act: 1, slot: "call", day: 0.5,
    objects: ["hook"], states: ["ida-asks"], names: { people: ["ida", "dot"] },
  },
  {
    key: "a1.room", title: "Somebody's Been in Dot's Room", act: 1, slot: "cold-open", day: 1, group: "a1.cold-open", fight: true,
    names: { people: ["dot", "ragman"] },
    shows: [{ picture: "char.goon.idle", as: "a cousin", kind: "goon" }],
  },
  {
    key: "a1.night-court", title: "Night Court", act: 1, slot: "cold-open", day: 1, group: "a1.cold-open", fight: true,
    meets: meet(["june", "augie"], ["sergeant", "augie"]), states: ["dot-ran-from-gloves"], names: { people: ["dot", "ragman"] },
    shows: [{ picture: "person.june" }],
  },
  {
    key: "a1.fulton", title: "Fulton Street at Dawn", act: 1, slot: "cold-open", day: 1, group: "a1.cold-open", fight: true,
    names: { people: ["dot", "ragman"] },
    shows: [{ picture: "char.pickpocket.idle", kind: "pickpocket" }],
  },
  {
    // The office shows Ida's paper on the blotter, with no caption and no line (BUILD-WORDS W4).
    key: "a1.office", title: "The office, Act 1", act: 1, slot: "office", day: 2,
    states: ["name-on-carbon"], names: { people: ["ida"], objects: ["hook"] },
  },
  {
    key: "a1.jungle", title: "The Jungle Under the Viaduct", act: 1, slot: "midpoint", day: 4, fight: true,
    meets: meet(["tuesday", "augie"]), states: ["rest-go-up-the-hill", "dot-clipping"], names: { people: ["dot", "ragman"] },
    drawn: [{ what: "She drew a mark on Tuesday's pillar that nobody draws.", hint: { cover: "Tuesday's hobo code: a mark for a place to sleep" } }],
    optional: { name: "Learn the chalk marks", pays: [{ kind: "card" }], sets: ["tuesday_taught"] },
    shows: [{ picture: "person.tuesday" }, { picture: "char.yard_bull.idle", kind: "yard_bull" }],
  },
  {
    key: "a1.wine-cellar", title: "Down in the Wine Cellar", act: 1, slot: "pool", day: 2, fight: true,
    meets: meet(["bridget", "augie"], ["ashworth", "bridget"], ["haller", "bridget"]), states: ["ashworth-house"],
    drawn: [{ what: "The cellar door sticks, and the one below it doesn't open.", hint: { cover: "an old house" } }],
    shows: [{ picture: "person.bridget" }, { picture: "char.haller.idle" }, { picture: "char.rat.idle", kind: "rat" }],
  },
  {
    key: "a1.letter", title: "Her Employer's Letter", act: 1, slot: "follow-up", day: 3, follows: "a1.wine-cellar", fight: true,
    meets: meet(["graves", "augie"]), states: ["letter-fenn-stake"], names: { people: ["ashworth", "bridget", "ragman"] },
    optional: { name: "Pocket the cufflink", pays: [{ kind: "gold", amount: 10 }], sets: ["cufflink"] },
    shows: [{ picture: "char.butler.idle", as: "Graves" }],
  },
  {
    key: "a1.water-tower", title: "Chalk on the Water Tower", act: 1, slot: "pool", day: 2, fight: true,
    states: ["homburg-chalks"],
    drawn: [{ what: "A chalk door with a man in it.", hint: { cover: "hobo code" } }, { what: "The men who slept under it were gone, their boots left.", hint: { cover: "men move on" } }, { what: "A gray homburg chalked it from a Packard with a city plate.", hint: { cover: "a rich man slumming" } }],
    optional: { name: "Copy it into the notebook", pays: [{ kind: "heal", amount: 3 }], sets: ["mark_copied"] },
    shows: [{ picture: "char.yard_bull.idle", kind: "yard_bull" }],
  },
  {
    key: "a1.gray-homburg", title: "The Gray Homburg", act: 1, slot: "follow-up", day: 3, follows: "a1.water-tower", fight: true,
    states: ["cil-mirrors"],
    drawn: [{ what: "Crates of silver plate and hand mirrors, consigned C.I.L., by hand.", hint: { cover: "a charity's soup-kitchen silver" } }, { what: "Under the pier, a drowned man with chalked palms.", hint: { cover: "the river" } }],
    shows: [{ picture: "char.dockhand.idle", kind: "dockhand" }],
  },
  {
    key: "a1.clean-hands", title: "A Clean Pair of Hands", act: 1, slot: "follow-up", day: 4, follows: "a1.gray-homburg", fight: true,
    meets: meet(["doc", "augie"], ["joe", "doc"]), states: ["joe-named"], names: { people: ["ragman"] },
    drawn: [{ what: "His hands were clean, for a drowned man.", hint: { cover: "the river washes them" } }],
    shows: [{ picture: "person.doc" }],
  },
  {
    key: "a1.shakedown", title: "Ninth Street Shakedown", act: 1, slot: "pool", day: 2, fight: true,
    states: ["interest-on-interest"], names: { people: ["ragman"] },
    shows: [{ picture: "char.collector.idle", kind: "collector" }],
  },
  {
    key: "a1.smoke", title: "Smoke Over Tar Street", act: 1, slot: "pool", day: 2, fight: true,
    meets: meet(["lottie", "augie"]), states: ["dot-feared-gentleman"], names: { people: ["dot", "ragman"] },
    shows: [{ picture: "person.lottie" }],
  },
  {
    key: "a1.sorkin", title: "Sorkin Writes Everything Down", act: 1, slot: "pool", day: 2, fight: true,
    meets: meet(["sorkin", "augie"]), states: ["silver-to-charity", "ida-pawned"], names: { people: ["ragman", "ida"] },
    shows: [{ picture: "person.sorkin" }],
  },
  {
    key: "a1.big-sal", title: "Big Sal's Back Office", act: 1, slot: "elite", day: 3, fight: true,
    meets: meet(["sal", "augie"]), states: ["sal-page"], names: { people: ["ida", "dot", "ragman"] },
    shows: [{ picture: "char.big_sal.idle" }],
  },
  {
    key: "a1.peacoat", title: "Twelve Dollars and a Watch", act: 1, slot: "elite", day: 6, fight: true,
    meets: meet(["peacoat", "augie"]), states: ["homburg-pays-peacoat"],
    shows: [{ picture: "char.peacoat.idle" }],
  },
  {
    key: "a1.school", title: "The School on Cable Street", act: 1, slot: "elite", day: 6, hard: true, fight: true,
    meets: meet(["stanley", "augie"]), states: ["coats-on-pegs"],
    shows: [{ picture: "bust.stanley" }],
  },
  {
    key: "a1.day9", title: "Day 9: Tuesday's chalk", act: 1, slot: "office", day: 9,
    states: ["ragman-has-dot"], names: { people: ["tuesday", "ragman", "dot"] },
  },
  ...(["cage", "vault", "roofs"] as const).map((form): Scene => ({
    key: `a1.loft.${form}`,
    title: { cage: "The Ragman's Loft: the Ledger Cage", vault: "The Ragman's Loft: Sorkin's Vault", roofs: "The Ragman's Loft: the Roofs" }[form],
    act: 1, slot: "boss", day: 12, group: "a1.boss", fight: true,
    ...(form === "vault" ? { follows: "a1.sorkin" } : {}),
    states: ["dot-in-cage", "loft-accusation", "augie-witness", "hill-stakes-ragman"],
    names: { people: ["dot", "ragman", ...(form === "vault" ? ["sorkin"] : [])] },
    shows: [{ picture: "char.ragman.idle" }, { picture: "person.dot" }, { picture: "char.debtor.idle", kind: "debtor" }],
  })),
  {
    // 7.2. Panel 2's witness column is set in code (`strings`); its line says what the picture shows.
    key: "a1.close", title: "Closing Act 1: the book and the lighter", act: 1, slot: "cutscene", day: 13,
    states: ["marked-for-the-hill", "witness-column", "augie-witnessed", "book-unexplained"], names: { people: ["dot"] },
    drawn: [{ what: "A. Sloane, every row. Past them, marks that hurt to look at.", hint: { cover: null } }, { what: "Up on the Hill, a man in gray gloves felt it burn.", hint: { cover: null } }],
  },
];

// Rule 1 on the first draft of this file (2026-12-07): STORY.md's Act 2 pool cases lean on "Coyle" (his boys, his
// bookkeeper, his guns; story-v2/BUILD.md A2_1, A2_3B, A2_4 and Last Call's opening), and nothing on Act 2's spine
// introduces him before day 5's flag, so a run can meet "Coyle's bookkeeper" before anyone says who Coyle is. Each
// case that names him here introduces him (`meets`), by the face beside his line or his name under his figure.
const act2: Scene[] = [
  {
    key: "a2.open", title: "Opening Act 2: Number Nine", act: 2, slot: "cutscene", day: 0,
    states: ["miners-owe-ragman"], names: { people: ["dot", "ida", "hale", "ragman"], objects: ["hook"] },
  },
  { key: "a2.call", title: "Act 2's call", act: 2, slot: "call", day: 0.5 },
  {
    key: "a2.office", title: "The office, Act 2", act: 2, slot: "office", day: 2,
    names: { people: ["ida"], objects: ["hook"] },
  },
  {
    key: "a2.section-four", title: "Section Four", act: 2, slot: "cold-open", day: 1, fight: false,
    meets: meet(["strand", "augie"]), states: ["section-four"], names: { people: ["hale"] },
    drawn: [{ what: "Hale came down for the photographers after, in wet shoes.", hint: { cover: null } }],
    shows: [{ picture: "bust.strand" }, { picture: "person.strand" }, { picture: "person.company_guard", as: "the company guard" }, { picture: "person.shift_boss", as: "the shift boss" }],
  },
  {
    key: "a2.down-nine", title: "Down Number Nine", act: 2, slot: "midpoint", day: 4, fight: true,
    meets: meet(["nell", "augie"], ["walt", "nell"], ["ashworth", "augie"]), states: ["deep-shift", "cil-crates"], names: { people: ["hale"] },
    // The close is a picture with no words (Her Mark 4b): a lump of black glass with Augie's face in it a little late, and
    // the crates on the cage stenciled «Consigned to C. Ashworth · Civic Improvement League · Crown Hill».
    drawn: [{ what: "The deep shift worked with their lamps out, humming.", hint: { cover: null } }, { what: "Something blind and white came out of the old workings.", hint: { cover: null } }, { what: "The deep heading was black glass, not coal, and Augie's face in it moved a little late. The crates going up the shaft were consigned to C. Ashworth, Civic Improvement League.", hint: { cover: null } }],
    optional: { name: "Say Nell's name", pays: [{ kind: "heal", amount: 5 }], sets: ["walt_home"] },
    shows: [{ picture: "person.nell" }, { picture: "char.deep_shift.idle", kind: "deep_shift" }, { picture: "char.miner.idle", kind: "miner" }, { picture: "char.crawler.idle", kind: "crawler" }],
  },
  {
    key: "a2.day5", title: "Day 5: Doc's toe tag", act: 2, slot: "office", day: 5,
    meets: meet(["doc", "augie"], ["coyle", "narrator"]), states: ["special-police"],
    // Doc's toe tag, opened large, its words set in code (Her Mark 4b, W11; the words table's).
    drawn: [{ what: "Two drowned miners came in with salt water in their lungs. Where'd they find salt water in Harrow?", hint: { cover: "Harrow's a lake" } }],
  },
  {
    key: "a2.day7", title: "Day 7: the telephone", act: 2, slot: "office", day: 7,
    states: ["hill-remembers"],
  },
  { key: "a2.day9", title: "Day 9: the strike", act: 2, slot: "office", day: 9, states: ["strike-broken"], names: { people: ["hale"] } },
  {
    key: "a2.day10", title: "Day 10: the handbill", act: 2, slot: "office", day: 10, meets: meet(["gorski", "augie"]),
  },
  {
    key: "a2.rally", title: "Union Hall, the Last Rally", act: 2, slot: "late", day: 11, fight: true,
    meets: meet(["dunne", "augie"]), states: ["rally-notes"], names: { people: ["gorski", "dot", "hale"] },
    drawn: [{ what: "Family resemblance.", hint: { cover: "three portraits of a mayor's family" } }],
    optional: { name: "The pin under the seats", pays: [{ kind: "gold", amount: 10 }], sets: ["lapel_lamp"] },
    shows: [{ picture: "person.dot" }, { picture: "person.chairman" }, { picture: "person.dunne" }, { picture: "char.delegate.idle", kind: "delegate" }, { picture: "char.torpedo.idle", as: "a special policeman", kind: "torpedo" }, { picture: "char.miner.idle", kind: "miner" }],
  },
  {
    key: "a2.gate", title: "Sluice Gate Nine", act: 2, slot: "boss", day: 12, fight: true,
    states: ["hale-floods", "hale-takes-money", "paymaster-book"], objects: ["paymaster-book"], names: { people: ["dunne", "hale", "ashworth"] },
    shows: [{ picture: "char.hale.idle" }, { picture: "char.diver.idle", kind: "diver" }, { picture: "char.deep_shift.idle", kind: "deep_shift" }, { picture: "char.torpedo.idle", as: "a special policeman", kind: "torpedo" }, { picture: "person.strikers", as: "the strikers" }],
    drawn: [{ what: "The night before the vote, Dunne opened Sluice Gate Nine on the sit-down. The water took him at the wheel. Hale was standing in it, talking.", hint: { cover: null } }],
  },
  {
    key: "a2.molly-b", title: "Crates Off the Molly B.", act: 2, slot: "pool", day: 2, fight: true,
    meets: meet(["coyle", "augie"]), states: ["rye-for-scrip"],
    shows: [{ picture: "char.bootlegger.idle", kind: "bootlegger" }],
  },
  {
    key: "a2.steward", title: "The Steward's Report", act: 2, slot: "pool", day: 2, fight: true,
    meets: meet(["nell", "augie"], ["walt", "nell"]), states: ["walt-reports"],
    shows: [{ picture: "char.goon.idle", as: "the gang boss", kind: "goon" }],
  },
  {
    key: "a2.plates", title: "Glass Plates", act: 2, slot: "follow-up", day: 3, follows: "a2.steward", fight: true,
    meets: meet(["ostrow", "augie"]), states: ["plate-1889"],
    drawn: [{ what: "His 1889 plate of Number Nine's first flood showed forty drowned, and the mayor's grandfather standing dry at the gate.", hint: { cover: "Spitting image: a family face" } }],
    shows: [{ picture: "person.ostrow" }],
  },
  {
    key: "a2.rosa", title: "Rosa Hears Things", act: 2, slot: "pool", day: 2, fight: true,
    meets: meet(["rosa", "augie"], ["coyle", "rosa"]), states: ["hall-pays-guns"], names: { people: ["hale"] },
    optional: { name: "Rosa's tip", pays: [{ kind: "tip" }] },
    shows: [{ picture: "person.rosa" }, { picture: "char.torpedo.idle", kind: "torpedo" }],
  },
  {
    key: "a2.hill-account", title: "The Hill Account", act: 2, slot: "pool", day: 3, fight: true,
    meets: meet(["ashworth", "narrator"]), states: ["hill-account"], names: { people: ["hale"] },
    shows: [{ picture: "char.bouncer.idle", as: "a night man", kind: "bouncer" }],
  },
  {
    key: "a2.last-call", title: "Last Call at the Gilded Bell", act: 2, slot: "pool", day: 2, fight: true,
    meets: meet(["rosa", "augie"], ["coyle", "rosa"]), states: ["briefcase"], names: { people: ["hale"] },
    shows: [{ picture: "person.rosa" }, { picture: "char.dry_agent.idle", kind: "dry_agent" }],
  },
  {
    key: "a2.furnace", title: "The Deacon's Furnace", act: 2, slot: "elite", day: 3, fight: true,
    meets: meet(["coyle", "augie"], ["gorski", "augie"]), states: ["coyle-burns"],
    shows: [{ picture: "char.coyle.idle" }],
  },
  {
    key: "a2.pour-night", title: "Pour Night", act: 2, slot: "elite", day: 6, fight: true,
    meets: meet(["gus", "augie"]), states: ["pour-night"],
    shows: [{ picture: "char.gus.idle" }],
  },
  {
    key: "a2.benny", title: "Benny's Envelope", act: 2, slot: "elite", day: 7, hard: true, fight: true,
    meets: meet(["benny", "augie"]), states: ["benny-envelope"],
    shows: [{ picture: "char.benny.idle" }],
  },
  {
    key: "a2.policy-writer", title: "The Policy Writer", act: 2, slot: "street", day: 2, fight: true,
    meets: meet(["sal", "augie"]), states: ["sal-collects"],
    shows: [{ picture: "char.big_sal.idle" }],
  },
  {
    key: "a2.pit-mouth", title: "The Pit Mouth", act: 2, slot: "street", day: 2, fight: true,
    drawn: [{ what: "Two of the haulers wore diving dress, at a coal mine.", hint: { cover: "salvage men for the flooded workings" } }],
    shows: [{ picture: "char.diver.idle", kind: "diver" }],
  },
  {
    // 7.3. The headline over `panel.ledger` is set in code (`strings`).
    key: "a2.close", title: "Closing Act 2: the mayor goes under", act: 2, slot: "cutscene", day: 13,
    states: ["hale-gone"], names: { people: ["hale", "gorski", "nell"] },
  },
];

const act3: Scene[] = [
  {
    // 7.3. The paper's band is set in code (`strings`); the clerk's panel sets none.
    key: "a3.open", title: "Opening Act 3: by the books", act: 3, slot: "cutscene", day: 0,
    meets: meet(["clerk", "augie"]), states: ["the-suit"], names: { people: ["dot", "ida", "ashworth"], objects: ["hook"] },
  },
  { key: "a3.call", title: "Act 3's call", act: 3, slot: "call", day: 0.5 },
  {
    // The lamp outside the window lighting itself is the act's first office (sections/seams.read.md).
    key: "a3.office", title: "The office, Act 3", act: 3, slot: "office", day: 2,
    drawn: [{ what: "The lamp outside my window lit itself at dusk. Nobody climbed the pole.", hint: { cover: null } }],
  },
  {
    key: "a3.ball", title: "The Civic Improvement Ball", act: 3, slot: "cold-open", day: 1, fight: true,
    states: ["ashworth-is-homburg"], names: { people: ["hale", "ashworth"] },
    // Her Mark 4c (story v2 C8): the close is a picture with no words, so its drawn hint says what close/ball shows.
    drawn: [{ what: "Things with a lit window for a face walked out of the glass.", hint: { cover: null } }, { what: "Ashworth half through the mirror with the papers under his arm, the guests gone out through the French doors, the band still playing.", hint: { cover: null } }],
    shows: [{ picture: "person.ashworth_lectern" }, { picture: "char.usher.idle", kind: "usher" }, { picture: "char.tenant.idle", kind: "tenant" }],
  },
  { key: "a3.day5", title: "Day 5: the League knows", act: 3, slot: "office", day: 5, states: ["league-knows"], names: { people: ["ashworth"] } },
  {
    key: "a3.discovery", title: "Discovery", act: 3, slot: "midpoint", day: 4, fight: true,
    states: ["dot-on-roll", "augie-on-roll", "door-working"], names: { people: ["dot", "ashworth"] },
    drawn: [{ what: "The reading lamps lit themselves, one by one.", hint: { cover: null } }],
    optional: { name: "Read one more page", pays: [{ kind: "card" }], sets: ["joe_named"] },
    shows: [{ picture: "person.dot" }, { picture: "char.usher.idle", as: "the night porter", kind: "usher" }, { picture: "char.lamplighter.idle", kind: "lamplighter" }],
  },
  {
    key: "a3.day9", title: "Day 9: the cobbler", act: 3, slot: "office", day: 9,
    meets: meet(["feld", "augie"]), states: ["lamp-on-landing"],
    drawn: [{ what: "Feld the cobbler, up the stairs with a message: a League lamp burned on my landing. Nobody had carried it up.", hint: { cover: null } }],
  },
  {
    key: "a3.mirrors", title: "Ashworth's Mirrors", act: 3, slot: "elite", day: 3, fight: true,
    meets: meet(["graves", "augie"], ["sorkin", "augie"]), states: ["forty-mirrors"], names: { people: ["dot", "ashworth"] },
    drawn: [{ what: "Every mirror in the hall showed the room a moment late.", hint: { cover: null } }],
    shows: [{ picture: "char.butler.idle", as: "Graves" }, { picture: "char.tenant.idle", kind: "tenant" }],
  },
  {
    key: "a3.choir", title: "The Athenaeum Choir", act: 3, slot: "elite", day: 6, fight: true,
    states: ["forty-first-voice"],
    drawn: [{ what: "Forty voices, and a forty-first nobody stood to sing.", hint: { cover: null } }],
    shows: [{ picture: "char.chorister.idle", kind: "chorister" }],
  },
  {
    key: "a3.every-death", title: "Every Death in Harrow", act: 3, slot: "elite", day: 7, hard: true, fight: true,
    meets: meet(["penhallow", "augie"]), states: ["paupers-1849"],
    shows: [{ picture: "char.penhallow.idle" }],
  },
  {
    key: "a3.man-in-rain", title: "The Man in the Rain", act: 3, slot: "pool", day: 2, fight: true,
    meets: meet(["joe", "augie"]), names: { people: ["tuesday"] },
    drawn: [{ what: "Whistling Joe Mercer, drowned and given back, standing in rain that falls nowhere else.", hint: { cover: null } }],
    shows: [{ picture: "person.joe" }, { picture: "person.tuesday" }],
  },
  {
    key: "a3.lamplighters", title: "The Lamplighters' Round", act: 3, slot: "pool", day: 2, fight: true,
    states: ["rent-taken"],
    shows: [{ picture: "char.lamplighter.idle", kind: "lamplighter" }],
  },
  {
    key: "a3.stop-press", title: "Stop Press", act: 3, slot: "pool", day: 2, fight: true,
    optional: { name: "Read the telegrams", pays: [{ kind: "tip" }] },
    shows: [{ picture: "person.foreman", as: "the composing-room foreman" }],
  },
  {
    key: "a3.rats", title: "Rats in the Coal Cellar", act: 3, slot: "street", day: 2, fight: true,
    drawn: [{ what: "Rats fleeing something long and white that came up the chute from Number Nine's drowned heading.", hint: { cover: null } }],
    shows: [{ picture: "char.rat.idle", kind: "rat" }, { picture: "person.super", as: "the super" }],
  },
  {
    key: "a3.coffee", title: "Coffee in the Jungle", act: 3, slot: "street", day: 2, fight: true,
    names: { people: ["tuesday"] },
    drawn: [{ what: "Tuesday's fire under the Viaduct, and something faceless sitting at it, humming.", hint: { cover: null } }],
    shows: [{ picture: "person.tuesday" }, { picture: "char.tenant.idle", kind: "tenant" }],
  },
  {
    key: "a3.last-car", title: "The Last Car Up the Hill", act: 3, slot: "street", day: 2, fight: true,
    shows: [{ picture: "person.motorman", as: "the motorman" }, { picture: "person.marked_man", as: "the marked man" }, { picture: "char.usher.idle", as: "a man in black", kind: "usher" }],
  },
  {
    key: "a3.truck", title: "A Truck Off Pier Nine", act: 3, slot: "street", day: 2, fight: true,
    shows: [{ picture: "person.laundry_driver", as: "the laundry driver" }],
  },
  {
    key: "a3.house", title: "The Ashworth House", act: 3, slot: "boss", day: 12, fight: true,
    states: ["one-window", "ashworth-gone"], names: { people: ["ashworth"] },
    shows: [{ picture: "char.ashworth.idle" }, { picture: "char.usher.idle", kind: "usher" }, { picture: "char.tenant.idle", kind: "tenant" }],
  },
  {
    // 7.4. The headline over `panel.ledger` is set in code (`strings`).
    key: "a3.ending", title: "The ending", act: 3, slot: "ending", day: 13,
    states: ["notes-void"], names: { people: ["ida", "dot", "ashworth"], objects: ["hook"] },
    drawn: [{ what: "The windows opened. The ones who could walked out.", hint: { cover: null } }],
  },
];

// ---- 4 and art-list.md. Each cast painting and the one person it shows -------------------------------------------------

const own = (person: string, ...keys: readonly string[]) => keys.map((key) => ({ key, person }));
const kinds = (...ids: readonly string[]) => ids.map((kind) => ({ key: `char.${kind}.idle`, kind }));

const pictures: Bible["pictures"] = [
  ...own("augie", "char.augie.idle", "bust.augie"),
  ...own("dot", "person.dot", "bust.dot"),
  ...own("ida", "person.ida", "bust.ida"),
  // 5.3: at the Ball Ashworth stands as a bystander at the lectern, his own person figure (Her Mark 4c, story v2 C8);
  // behind the glass he fights on his figure.
  ...own("ashworth", "char.ashworth.idle", "person.ashworth_lectern"),
  ...own("ragman", "char.ragman.idle"),
  ...own("hale", "char.hale.idle"),
  ...own("tuesday", "person.tuesday", "bust.tuesday"),
  // The old miner's painting, renamed: Gorski (4, Matt Gorski).
  ...own("gorski", "person.chairman", "bust.chairman"),
  ...own("nell", "person.nell", "bust.nell"),
  ...own("dunne", "person.dunne"),
  ...own("doc", "person.doc", "bust.doc"),
  ...own("rosa", "person.rosa", "bust.rosa"),
  // Her Mark 4b: Strand at Section Four's gate on a figure of his own.
  ...own("strand", "bust.strand", "person.strand"),
  ...own("sorkin", "person.sorkin", "bust.sorkin"),
  ...own("graves", "char.butler.idle"),
  ...own("joe", "person.joe"),
  ...own("sal", "char.big_sal.idle"),
  ...own("benny", "char.benny.idle"),
  ...own("june", "person.june", "bust.june"),
  ...own("lottie", "person.lottie", "bust.lottie"),
  ...own("bridget", "person.bridget", "bust.bridget"),
  ...own("haller", "char.haller.idle", "bust.haller"),
  ...own("stanley", "bust.stanley"),
  ...own("peacoat", "char.peacoat.idle"),
  ...own("coyle", "char.coyle.idle"),
  ...own("gus", "char.gus.idle"),
  ...own("ostrow", "person.ostrow", "bust.ostrow"),
  ...own("penhallow", "char.penhallow.idle"),
  { key: "person.shift_boss", members: ["the shift boss"] },
  // Her Mark 4b: the company guard beside Strand at Section Four's gate; the strikers waist-deep at Sluice Gate Nine.
  { key: "person.company_guard", members: ["the company guard"] },
  { key: "person.strikers", members: ["the strikers"] },
  { key: "person.foreman", members: ["the composing-room foreman"] },
  { key: "person.super", members: ["the super"] },
  { key: "person.motorman", members: ["the motorman"] },
  // Her Mark 4c (story v2 C9): the laundry truck's own driver, and the marked man on the Last Car, each on a figure of his own.
  { key: "person.laundry_driver", members: ["the laundry driver"] },
  { key: "person.marked_man", members: ["the marked man"] },
  ...kinds("goon", "pickpocket", "yard_bull", "rat", "dockhand", "collector", "debtor", "deep_shift", "miner", "crawler", "delegate", "torpedo", "diver", "bootlegger", "bouncer", "dry_agent", "usher", "tenant", "lamplighter", "chorister"),
];

// ---- 2.5, 7 and 11. Words a player reads outside the scenes' lines: set on a picture, after a run, or off the game ----

const strings: Bible["strings"] = [
        { path: "panel.intro.desk and panel.a3.carbon: Ida's paper", text: "One girl, on account · X Ida Pruitt · Witness: A. Sloane", story: true },
        { path: "panel.intro.stove: Ida's paper before he signed", text: "One girl, on account · X Ida Pruitt · Witness:", story: true },
  { path: "panel.a1.pages: the witness column, every row", text: "A. Sloane", story: true },
  { path: "panel.ledger: Act 2's closing headline", text: "MAYOR LOST IN MINE FLOOD", story: true },
    { path: "panel.a3.paper: the paper's band", text: "PRUITT, IDA · ONE GIRL, ON ACCOUNT · OCT. 1921 · WITNESS: A. SLOANE", story: true },
    { path: "panel.ledger: the ending's headline", text: "ASHWORTH DEAD", story: true },
    { path: "panel.ledger: the line under the ending's headline", text: "COURT PAPERS FOUND IN HIS COAT", story: true },
    { path: "client/src/run/Room9.tsx: From the Top (from-the-top)", text: "You say you died, Mr. Sloane, and here you are drinking my coffee. Take it from the top.", story: true },
    { path: "client/src/run/Room9.tsx: Where It Says Witness (strands-pen)", text: "Sign it where it says witness.", story: true },
  { path: "client/src/run/Over.tsx: the lost run's button", text: "AGAIN, FROM THE TOP", story: true },
    { path: "client/src/run/Over.tsx: the won run", text: "That'll do, Mr. Sloane. We'll keep this one.", story: true },
  { path: "client/src/shared/theme/skin-a.ts: the title", text: "Harrow, 1931", story: false },
  { path: "games/four-dollars/game.json: the shelf's line", text: "You’re a hard-drinking private eye with a missing girl to find. Play your cards to crack skulls or pitch them to crack the case.", story: false },
];

export const story: Bible = {
  game: "four-dollars",
  spine: {
    villain: "ashworth",
    bosses: [
      { act: 1, boss: "ragman", scene: "a1.loft.cage", why: ["dot-on-account", "ragman-has-dot", "dot-in-cage", "loft-accusation"] },
      { act: 2, boss: "hale", scene: "a2.gate", why: ["section-four", "deep-shift", "hale-floods"] },
      { act: 3, boss: "ashworth", scene: "a3.house", why: ["ashworth-is-homburg", "dot-on-roll", "augie-on-roll", "lamp-on-landing"] },
    ],
    // Section 5's table: the villain's tie to each boss, and the turn, on every run; 2.5: the hook on the spine.
    must: ["hill-stakes-ragman", "marked-for-the-hill", "cil-crates", "hale-takes-money", "book-unexplained", "the-suit", "door-working", "augie-witness", "augie-witnessed", "notes-void"],
    turn: { fact: "book-unexplained", scene: "a1.close" },
  },
  cast,
  facts,
  scenes: [...act1, ...act2, ...act3].map(tell),
  pictures,
  strings,
  // Two paintings that carry one man each under two entries, by Her Mark 4c's rulings: the butler who opens the door is
  // Graves, and the Reflection is Ashworth's own figure, silvered.
  onePerson: [
    { names: ["butler", "Graves"], why: "Her Mark 4c's ruling 11: the butler at the door is Graves" },
    { names: ["Corwin Ashworth", "Ashworth's Reflection"], why: "Her Mark 4c's ruling 12: the Reflection is his own figure, silvered" },
  ],
  // Section 7: the order between acts. The heal is rule 186's, as the content sets it (economy.bossHealMissing: all
  // missing HP on Regular, 90% on Hard; Her Mark 4d made the bible true of it, where it said 80%).
  seams: [
    { from: 1, to: 2, steps: [{ kind: "boss-close", scene: "a1.loft.cage" }, { kind: "rewards" }, { kind: "closing", scene: "a1.close" }, { kind: "heal", regular: 1, hard: 0.9 }, { kind: "act-card", words: "ACT TWO" }, { kind: "opening", scene: "a2.open" }, { kind: "case", scene: "a2.section-four" }] },
    { from: 2, to: 3, steps: [{ kind: "boss-close", scene: "a2.gate" }, { kind: "rewards" }, { kind: "closing", scene: "a2.close" }, { kind: "heal", regular: 1, hard: 0.9 }, { kind: "act-card", words: "ACT THREE" }, { kind: "opening", scene: "a3.open" }, { kind: "case", scene: "a3.ball" }] },
  ],
  // 2.2: one object, Ida's paper, from the intro to her doorstep. Its hook words name it and nothing else (W12).
  objects: [
    { id: "hook", name: "Ida's paper", hook: ["her mark", "Ida's paper"], held: { "1-2": "Augie, on the blotter: Ida won't have it in the house", "2-3": "Augie on the blotter, then the court: filed at the clerk's window", end: "Ida, from Dot on the doorstep" } },
    { id: "paymaster-book", name: "the paymaster's book", held: { "2-3": "Augie", end: "the court, as an exhibit" } },
  ],
  // Section 8: the ritual.
  collectible: {
    act: 3,
    kinds: ["book", "bell", "candle", "chant", "chalk"],
    fixed: { kind: "book", scene: "a3.discovery", name: "The Trust's books" },
    cap: 3,
    floor: 2,
    promised: [3, 4],
    carried: [{ scene: "a1.jungle", kind: "chalk", name: "Tuesday's mark" }, { scene: "a1.water-tower", kind: "chalk", name: "A mark in the notebook" }],
    finds: [
      { scene: "a3.mirrors", kind: "bell", name: "A service bell", elite: true },
      { scene: "a3.choir", kind: "chant", name: "The choir's hymn", elite: true },
      { scene: "a3.every-death", kind: "candle", name: "A black candle", elite: true },
      { scene: "a3.man-in-rain", kind: "chalk", name: "Yellow chalk", elite: false },
      { scene: "a3.lamplighters", kind: "candle", name: "A lamplighter's taper", elite: false },
      { scene: "a3.stop-press", kind: "chant", name: "A hymn verse", elite: false },
      { scene: "a3.rats", kind: "candle", name: "A tallow candle", elite: false },
      { scene: "a3.coffee", kind: "chalk", name: "Tuesday's chalk", elite: false },
      { scene: "a3.last-car", kind: "bell", name: "A trolley bell", elite: false },
    ],
  },
  // 2.1. "Two years" of witnessing (1921 and 1922) is a span the type cannot date without `since`, which counts to the
  // story's year; it stays undated in the lines, and its ends are events here.
  chronology: { now: 1931, events: { charter: 1849, "first-flood": 1889, "tom-died": 1921, "ida-borrowed": 1921, "dot-went-on-account": 1921, "witnessed-from": 1921, "witnessed-to": 1922, "dot-read-carbon": 1926, testimony: 1928 } },
  // A cutscene's screens together, its act card counted: the largest of the seams' totals the words table holds (Act 2's
  // opening with its card, 31; sections/seams.read.md). A sentence has no budget (W12).
  limits: { cutsceneWords: 31 },
  // The first game takes every default of method, because they came from its rewrite (DESIGN 6.2).
  method: { "2": { taken: true }, "3": { taken: true }, "4": { taken: true }, "5": { taken: true }, "6": { taken: true }, "7": { taken: true }, "8": { taken: true }, "10": { taken: true }, "11": { taken: true }, "12": { taken: true } },
};
