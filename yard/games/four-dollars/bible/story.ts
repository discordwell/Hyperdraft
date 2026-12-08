// The first game's story as data (DESIGN 6.2, 8.1; BUILD.md D2). Written from the third story,
// `docs/yard/noir/story-v3/STORY.md` (Her Mark: the hook is Augie's signature on Ida's note, B 5.14 and 5.17), not
// from the game's current strings: the trunk's content still holds the story before the rewrite, and the story checks
// read both (harness/checks/story/). Lines STORY.md gives in the game's voice are copied as written; a kept case
// STORY.md only summarises carries its summary ("what it reveals") as its close. The game id stays `four-dollars`
// until story-v3/BUILD.md's rename unit moves this folder.
//
// How the bible counts what a player reads (story-v3/BUILD.md, unit H1):
// - Words the client sets on a picture (a carbon's band, a headline, the witness column) are `strings` with
//   `story: true`, never lines, so a cutscene's count is its spoken and narrated lines, as STORY.md counts them.
// - A caption or a tooltip that plays in the office is a line of that act's office scene; Room 9 and the screens
//   outside a run are `strings`.
// - The intro is one spine scene: its black line plays every run and its four panels once a profile, until a run has
//   shown the last of them (story-v3/BUILD.md K9).
//
// Section numbers below are STORY.md's.

import type { Bible, Line, Scene, Speaker } from "../../../packages/lint/src/story/types.ts";

const say = (by: Speaker, text: string, more: Omit<Line, "by" | "text"> = {}): Line => ({ by, text, ...more });
/** A hint at the occult before the turn, with the plain cover story the same scene says (5.1). */
const tease = (by: Speaker, text: string, cover: string | null): Line => ({ by, text, hint: { cover } });
const meet = (...people: readonly (readonly [string, Speaker])[]) => people.map(([person, by]) => ({ person, by }));

// ---- 4. The cast ---------------------------------------------------------------------------------------------------

const cast: Bible["cast"] = [
  {
    id: "augie", name: "Augie Sloane", role: "detective", born: 1890,
    want: "One honest act that counts in Harrow: Dot home, and his name off her mother's note.",
    fear: "That nothing he does sticks, and that Ida learns whose name is under her mark.",
    voice: ["Start with what I signed.", "An X isn't a signature without a witness. I was the witness.", "I read it to her. Not the last line.", "I'd witnessed two years of them and never read one.", "I knew his gray gloves.", "He had something of mine.", "This time I read every one.", "I swore to what I'd witnessed. Every note in his books, void.", "Rent's paid, Landlord. Nobody else goes in."],
  },
  {
    id: "dot", name: "Dot Pruitt", role: "ally", born: 1912,
    want: "The note that put her on account voided, and nobody else on account; then it written down where nobody can burn it.",
    fear: "Paper with her name on it, and being owned again.",
    voice: ["You know the Ragman's paper, mister. Hale's miners owe on it.", "You burned it? That was evidence. There's a whole legal system.", "Ma's carbon. Your name under her mark. That's a case.", "Dorothy Pruitt. Spell it right.", "Nobody looks for girls like me, mister. That's the whole trick.", "Nothing now, Ma."],
  },
  {
    id: "ida", name: "Ida Pruitt", role: "ally", born: 1885,
    want: "Dot home, and someone she trusts to read her carbon to her.",
    fear: "That Dot will never forgive her for making her mark.",
    voice: ["They say you stood up to your captain. Read me this carbon. Bring my Dot home.", "He gave me a paper. I made my mark. Who reads?", "Keep it, Mr. Sloane. I won't have it in the house.", "What's it say?"],
  },
  { id: "ashworth", name: "Corwin Ashworth", role: "villain", gone: "a3.house", want: "To endure and to own Harrow outright: every deed, every note, every year of everyone in it.", fear: "Being read: his books opened in a public room, and a witness who swears.", voice: ["Everyone in Harrow owes somebody, Mr. Sloane. In the end, me.", "Serve me, by all means. I've waited eighty years for the paperwork.", "Come in, Mr. Sloane. You witnessed their notes. One window is yours."] },
  { id: "ragman", name: "Silas Fenn", role: "boss", gone: "a1.loft.cage", want: "To be owed by everyone below the Hill.", fear: "The gentleman.", voice: ["Come about a debt, Mr. Sloane? You witnessed hers, at my stove.", "Principal ain't the debt, Mr. Sloane. Interest is.", "Hill stakes me. Her paper went back up."] },
  { id: "hale", name: "Ambrose Hale", role: "boss", gone: "a2.gate", want: "Harrow forever, with his face on it.", fear: "Dry land: a count, a recount, daylight on Number Nine.", voice: ["Come on in, Mr. Sloane. The water's fine.", "Mr. Ashworth is a generous man. I take his money. Nobody takes me.", "A strike is a kind of drowning. I simply hurried it."] },
  { id: "tuesday", name: "Old Tuesday", role: "recurring", want: "The jungle left alone, and a tally of everyone who never came back.", fear: "The mark nobody draws.", voice: ["Ragman's kid. Ma couldn't pay. Lucky ones learn pockets. The rest go up the Hill.", "That one's square.", "So you come back out."] },
  { id: "gorski", name: "Matt Gorski", role: "recurring", want: "A mayor who's been down a shaft, and safe headings.", fear: "His men selling the vote for a week's scrip.", voice: ["A mayor who's been down a shaft. That's the whole platform.", "Family resemblance."] },
  { id: "nell", name: "Nell Pacek", role: "recurring", want: "Walt home.", fear: "The men forgetting him for the company's money.", voice: ["Walt filed four reports. They answered the fourth one."] },
  { id: "walt", name: "Walt Pacek", role: "recurring", want: "Safe headings; his four reports answered." },
  { id: "dunne", name: "Harlan Dunne", role: "recurring", gone: "a2.gate", want: "Hale's money, and the chair Gorski holds.", fear: "The men's notes read aloud.", voice: ["Sit down in Number Nine, then. Gate Nine's mine to open."] },
  { id: "doc", name: "Doc Lyle Hennessy", role: "recurring", want: "A name for every body.", fear: "The ones that come in clean.", voice: ["Two miners, drowned. Salt in their lungs. Harrow's a lake, Augie."] },
  { id: "rosa", name: "Rosa Quill", role: "recurring", want: "To stay open on both sides of every law.", fear: "The Hill drinking at her bar.", voice: ["Shook the mayor's hand once. Like something off the bottom of the icebox."] },
  // Strand's Room 9 lines ("Again, from what you signed."; "Where it says witness, Mr. Sloane.") play after a run, not
  // in one: they are `strings` below.
  { id: "strand", name: "Lt. Abel Strand", role: "recurring", want: "The file closed and the city quiet.", fear: "A telling that is true.", voice: ["Company business, Sloane. Be somewhere else."] },
  { id: "sorkin", name: "Abe Sorkin", role: "recurring", want: "To keep his tickets and stay out of it." },
  { id: "graves", name: "Graves", role: "recurring", want: "His master's house kept.", voice: ["He's downstairs. He's expecting you."] },
  { id: "joe", name: "Whistling Joe Mercer", role: "recurring", want: "None he can say: drowned and given back." },
  { id: "sal", name: "Big Sal", role: "recurring", want: "The ledger square.", voice: ["Ledger don't lie. Ledger don't forgive either.", "Ragman's dead. His paper ain't."] },
  { id: "benny", name: "Sgt. Benny Lusk", role: "minor", want: "His three kids fed.", voice: ["Three kids, Augie."] },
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
  { id: "ida-cannot-read", says: "Ida Pruitt cannot read, and she has brought Augie her carbon of the 1921 note." },
  // Said on no screen, so no line ever has Ida know him (critique-owner 8).
  { id: "ida-never-looked-up", says: "In 1921 Ida never looked up from the stove, and she does not know the patrolman's face." },
  { id: "dot-on-account", says: "In October 1921 Ida made her mark on the note that put Dot, nine, on the Ragman's account.", harm: { by: "ragman", to: "dot" } },
  { id: "dot-ran", says: "Dot ran from the Ragman." },
  { id: "mark-needs-witness", says: "An X is not a signature without a witness." },
  { id: "augie-witness", says: "Augie was the witness on Ida's note." },
  { id: "ida-asks", says: "Ida asks Augie, who stood up to his captain, to read her carbon and bring Dot home." },
  { id: "name-on-carbon", says: "Augie's name is on Ida's carbon, and he read her all of it but the last line." },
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
  { id: "ashworth-house", says: "The big house is Alderman Ashworth's, and even his maid is in debt." },
  { id: "letter-fenn-stake", says: "Ashworth's letter sends silver up the Hill every Friday, and Mr. Fenn's stake renewed.", tie: { from: "ragman", to: "ashworth", how: "staked by" } },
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
  { id: "tom-killed", says: "Number Nine killed Tom Pruitt in 1921." },
  { id: "section-four", says: "The Hale Colliery left four men under a fall and called it God, as it called Tom Pruitt's death.", harm: { by: "hale", to: "tom" } },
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
  { id: "the-suit", says: "Dot sues the Ashworth Trust in her own name on Ida's carbon, with Augie as its witness." },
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
    lines: [
      say("augie", "Start with what I signed.", { when: "on black, every run" }),
      say("augie", "Harrow, 1931. Hale's face on every wall. Men in every boxcar."),
      say("augie", "Ida Pruitt can't read. She brought me her carbon from '21.", { dates: [{ event: "dot-went-on-account", year: 1921 }] }),
      say("augie", "It put Dot on the Ragman's account at nine. She ran.", { dates: [{ person: "dot", age: 9, year: 1921 }] }),
      say("augie", "An X isn't a signature without a witness. I was the witness.", { when: "over the 1921 stove and the gray glove holding out the pen" }),
    ],
  },
  {
    key: "a1.call", title: "Act 1's call", act: 1, slot: "call", day: 0.5,
    objects: ["hook"], states: ["ida-asks"], names: { people: ["ida", "dot"] },
    lines: [say("ida", "They say you stood up to your captain. Read me this carbon. Bring my Dot home.", { when: "on the cold open's case card, after the joint: Ida Pruitt on the landing, smelling of lye:" })],
  },
  {
    key: "a1.room", title: "Somebody's Been in Her Room", act: 1, slot: "cold-open", day: 1, group: "a1.cold-open", fight: true,
    names: { people: ["dot", "ragman"] },
    opening: say("augie", "Dot's room on Tar Street, and the Ragman's cousins already in it."),
    close: say("augie", "The Ragman's cousins were hunting her. Under her floorboard, a train schedule with one line underlined. She meant to run."),
    shows: [{ picture: "char.goon.idle", as: "a cousin", kind: "goon" }],
  },
  {
    key: "a1.night-court", title: "Night Court", act: 1, slot: "cold-open", day: 1, group: "a1.cold-open", fight: true,
    meets: meet(["june", "augie"], ["sergeant", "augie"]), states: ["dot-ran-from-gloves"], names: { people: ["dot", "ragman"] },
    opening: say("augie", "Night court, and June Lacey in the dock with the Ragman's lawyer watching her."),
    lines: [say("sergeant", "June Lacey's on the bench. Ragman's lawyer's on his way.", { when: "the cold open's first frame" })],
    close: say("augie", "June told it twice, the same both times. Dot ran from a gentleman in gray gloves, not from the Ragman's boys. She ran toward the Viaduct."),
    shows: [{ picture: "person.june" }],
  },
  {
    key: "a1.fulton", title: "Fulton Street at Dawn", act: 1, slot: "cold-open", day: 1, group: "a1.cold-open", fight: true,
    names: { people: ["dot", "ragman"] },
    opening: say("augie", "Fulton Street at dawn. Dot's crew had the Ragman's book, and every fence wanted it."),
    close: say("augie", "Dot picked the lock on the Ragman's wrist chain and lifted his own book. Every fence in Harrow wants it."),
    shows: [{ picture: "char.pickpocket.idle", kind: "pickpocket" }],
  },
  {
    // 10.4: the caption shows on day 2 of each act (`Office.tsx`, as built); the tooltip on hover over the blotter. The
    // line when only the walk is left ("...I walked the beat.") names the walk in every act, as a button does, and is
    // not carried here.
    key: "a1.office", title: "The office, Act 1", act: 1, slot: "office", day: 2,
    states: ["name-on-carbon"], names: { people: ["ida"], objects: ["hook"] },
    lines: [
      say("augie", "Cable Street. Ida's carbon on the blotter, my name on it.", { when: "the caption, day 2" }),
      say("augie", "I read it to her. Not the last line.", { when: "the blotter's tooltip, Ida's carbon" }),
    ],
  },
  {
    key: "a1.jungle", title: "The Jungle Under the Viaduct", act: 1, slot: "midpoint", day: 4, fight: true,
    meets: meet(["tuesday", "augie"]), states: ["rest-go-up-the-hill", "dot-clipping"], names: { people: ["dot", "ragman"] },
    opening: say("augie", "The jungle under the Kessler Viaduct, where Dot's trail ran out at Tuesday's fire."),
    lines: [
      say("tuesday", "Ragman's kid. Ma couldn't pay. Lucky ones learn pockets. The rest go up the Hill."),
      tease("augie", "She drew a mark on Tuesday's pillar that nobody draws.", "Tuesday's hobo code: a mark for a place to sleep"),
    ],
    close: say("augie", "Under Dot's lockpicks, a clipping: my picture, from the captain's trial. \"Ragman's kid,\" Tuesday said. \"Ma couldn't pay. Lucky ones learn pockets. The rest go up the Hill. She drew a mark I never taught her.\""),
    optional: { name: "Learn the marks", pays: [{ kind: "card" }], sets: ["tuesday_taught"], lines: [say("augie", "He taught me the rest of the marks.")] },
    shows: [{ picture: "person.tuesday" }, { picture: "char.yard_bull.idle", kind: "yard_bull" }],
  },
  {
    key: "a1.wine-cellar", title: "Down in the Wine Cellar", act: 1, slot: "pool", day: 2, fight: true,
    meets: meet(["bridget", "augie"], ["ashworth", "bridget"], ["haller", "bridget"]), states: ["ashworth-house"],
    opening: say("augie", "Bridget, the Ashworths' maid, owed Fritz Haller, and Haller wanted a letter from the Alderman's study."),
    lines: [tease("bridget", "The cellar door sticks, and the one below it doesn't open.", "an old house")],
    close: say("augie", "The big house was Alderman Ashworth's, and even his maid was in debt."),
    shows: [{ picture: "person.bridget" }, { picture: "char.haller.idle" }, { picture: "char.rat.idle", kind: "rat" }],
  },
  {
    key: "a1.letter", title: "Her Employer's Letter", act: 1, slot: "follow-up", day: 3, follows: "a1.wine-cellar", fight: true,
    meets: meet(["graves", "augie"]), states: ["letter-fenn-stake"], names: { people: ["ashworth", "bridget", "ragman"] },
    opening: say("augie", "The Alderman's study, for Bridget's letter, with the butler burning papers in the grate."),
    lines: [say("augie", "His cufflink was a little brass lamp.")],
    close: say("augie", "The letter was in Ashworth's hand: silver up the Hill every Friday, \"and Mr. Fenn's stake renewed.\""),
    optional: { name: "Pocket the cufflink", pays: [{ kind: "gold", amount: 15 }], sets: ["cufflink"] },
    shows: [{ picture: "char.butler.idle", as: "Graves" }],
  },
  {
    key: "a1.water-tower", title: "Chalk on the Water Tower", act: 1, slot: "pool", day: 2, fight: true,
    states: ["homburg-chalks"],
    opening: say("augie", "The water tower by the yards, where men slept under a chalk mark and stopped coming back."),
    lines: [
      tease("augie", "A chalk door with a man in it.", "hobo code"),
      tease("augie", "The men who slept under it were gone, their boots left.", "men move on"),
      tease("augie", "A gray homburg chalked it from a Packard with a city plate.", "a rich man slumming"),
    ],
    close: say("augie", "A gray homburg chalked that door from a Packard with a city plate."),
    optional: { name: "Copy it into the notebook", pays: [{ kind: "heal", amount: 5 }], sets: ["mark_copied"] },
    shows: [{ picture: "char.yard_bull.idle", kind: "yard_bull" }],
  },
  {
    key: "a1.gray-homburg", title: "The Gray Homburg", act: 1, slot: "follow-up", day: 3, follows: "a1.water-tower", fight: true,
    states: ["cil-mirrors"],
    opening: say("augie", "The Packard's plate led to a pier and a warehouse with the lights off."),
    lines: [
      tease("augie", "Crates of silver plate and hand mirrors, consigned C.I.L., by hand.", "a charity's soup-kitchen silver"),
      tease("augie", "Under the pier, a drowned man with chalked palms.", "the river"),
    ],
    close: say("augie", "Crates of silver hand mirrors, consigned C.I.L., by hand. Under the pier a drowned man with chalked palms."),
    shows: [{ picture: "char.dockhand.idle", kind: "dockhand" }],
  },
  {
    key: "a1.clean-hands", title: "A Clean Pair of Hands", act: 1, slot: "follow-up", day: 4, follows: "a1.gray-homburg", fight: true,
    meets: meet(["doc", "augie"], ["joe", "doc"]), states: ["joe-named"], names: { people: ["ragman"] },
    opening: say("augie", "Doc Hennessy's cold room, and the drowned man from under the pier."),
    lines: [tease("augie", "His hands were clean, for a drowned man.", "the river washes them")],
    close: say("augie", "Doc named the floater Whistling Joe Mercer. The Ragman's people wanted his coat."),
    shows: [{ picture: "person.doc" }],
  },
  {
    key: "a1.shakedown", title: "Ninth Street Shakedown", act: 1, slot: "pool", day: 2, fight: true,
    states: ["interest-on-interest"], names: { people: ["ragman"] },
    opening: say("augie", "Ninth Street, where the Ragman's collectors were working a cobbler who never borrowed."),
    close: say("augie", "The Ragman's collectors took interest on interest, even from a man who never borrowed."),
    shows: [{ picture: "char.collector.idle", kind: "collector" }],
  },
  {
    key: "a1.smoke", title: "Smoke Over Tar Street", act: 1, slot: "pool", day: 2, fight: true,
    meets: meet(["lottie", "augie"]), states: ["dot-feared-gentleman"], names: { people: ["dot", "ragman"] },
    opening: say("augie", "A fire on Tar Street, and Lottie Brandt, who ran with Dot, in a doorway across from it."),
    close: say("augie", "Lottie said Dot was scared of a gentleman, not the Ragman."),
    shows: [{ picture: "person.lottie" }],
  },
  {
    // From A1-8B: the lead's passage is the opening and Ida's words (6.5); the case's close is A1-8's.
    key: "a1.sorkin", title: "Sorkin Writes Everything Down", act: 1, slot: "pool", day: 2, fight: true,
    meets: meet(["sorkin", "augie"]), states: ["silver-to-charity", "ida-pawned"], names: { people: ["ragman", "ida"] },
    opening: say("augie", "Ida pawned her wedding band at Sorkin's for the Ragman's interest."),
    lines: [say("ida", "He gave me a paper. I made my mark. Who reads?"), say("sorkin", "Front counter's for buying, Mr. Sloane. I never heard of anybody.")],
    close: say("augie", "The Ragman's silver went to a charity that melted it down for soup kitchens, and his vault was under his loft."),
    shows: [{ picture: "person.sorkin" }],
  },
  {
    key: "a1.big-sal", title: "Big Sal's Back Office", act: 1, slot: "elite", day: 3, fight: true,
    meets: meet(["sal", "augie"]), states: ["sal-page"], names: { people: ["ida", "dot", "ragman"] },
    opening: say("augie", "Big Sal's back office, where the Ragman's ledger was kept square."),
    lines: [say("sal", "Ledger don't lie. Ledger don't forgive either.")],
    close: say("augie", "Sal's ledger had every name on Tar Street. Ida Pruitt's page said one girl, on account, 1921, and the witness was me. I tore it out, and Sal watched me do it.", { dates: [{ event: "dot-went-on-account", year: 1921 }] }),
    shows: [{ picture: "char.big_sal.idle" }],
  },
  {
    key: "a1.peacoat", title: "Twelve Dollars and a Watch", act: 1, slot: "elite", day: 6, fight: true,
    meets: meet(["peacoat", "augie"]), states: ["homburg-pays-peacoat"],
    opening: say("augie", "A night clerk's notes, twelve dollars and a watch, and the Peacoat who bought them."),
    lines: [say("augie", "A gray homburg paid the Peacoat for notes on men who go missing from the jungle.")],
    close: say("augie", "A gray homburg paid the Peacoat for a night clerk's notes on men who go missing from the jungle."),
    shows: [{ picture: "char.peacoat.idle" }],
  },
  {
    key: "a1.school", title: "The School on Cable Street", act: 1, slot: "elite", day: 6, hard: true, fight: true,
    meets: meet(["stanley", "augie"]), states: ["coats-on-pegs"],
    opening: say("augie", "The Professor's school on Cable Street, where the Ragman's children learn pockets."),
    lines: [say("stanley", "Lucky ones learn pockets. The rest went up the Hill in a laundry truck.")],
    close: say("augie", "Small coats on the pegs by the door, nobody in them."),
    shows: [{ picture: "bust.stanley" }],
  },
  {
    key: "a1.day9", title: "Day 9: Tuesday's chalk", act: 1, slot: "office", day: 9,
    states: ["ragman-has-dot"], names: { people: ["tuesday", "ragman", "dot"] },
    lines: [say("augie", "Chalk on my door at dawn, in Tuesday's hand: a cage. By noon the whole Flats said it. The Ragman had her."), say("narrator", "The Ragman's men found Dot, and his book. Every hard case on the waterfront wants his money.")],
  },
  ...(["cage", "vault", "roofs"] as const).map((form): Scene => ({
    key: `a1.loft.${form}`,
    title: { cage: "The Ragman's Loft: the Ledger Cage", vault: "The Ragman's Loft: Sorkin's Vault", roofs: "The Ragman's Loft: the Roofs" }[form],
    act: 1, slot: "boss", day: 12, group: "a1.boss", fight: true,
    ...(form === "vault" ? { follows: "a1.sorkin" } : {}),
    states: ["dot-in-cage", "loft-accusation", "augie-witness", "hill-stakes-ragman"],
    names: { people: ["dot", "ragman", ...(form === "vault" ? ["sorkin"] : [])] },
    opening: say("augie", {
      cage: "The Ragman kept Dot in a wire cage in his loft. I went up to read his book.",
      vault: "Sorkin's tickets put the Ragman's vault under his loft, and Dot in it. I went in under.",
      roofs: "Somebody had warned the Ragman. He waited on the roofs in the rain, Dot in his pigeon loft.",
    }[form]),
    lines: [
      say("ragman", "Come about a debt, Mr. Sloane? You witnessed hers, at my stove.", { when: form === "vault" ? "from the ladder, as his wave waits" : "as it opens" }),
      say("ragman", "Principal ain't the debt, Mr. Sloane. Interest is.", { when: "when Read the debts fills" }),
      say("ragman", "Hill stakes me. Her paper went back up.", { when: "dying" }),
    ],
    close: say("augie", "Fenn died laughing in his rags. 'Hill stakes me,' he said. 'Her paper went back up.' Dot came out on her own feet. I gave her back her tin. She didn't take my hand. I took the book off his wrist."),
    shows: [{ picture: "char.ragman.idle" }, { picture: "person.dot" }, { picture: "char.debtor.idle", kind: "debtor" }],
  })),
  {
    // 7.2. Panel 2's witness column is set in code (`strings`); its line says what the picture shows.
    key: "a1.close", title: "Closing Act 1: the book and the lighter", act: 1, slot: "cutscene", day: 13,
    states: ["marked-for-the-hill", "witness-column", "augie-witnessed", "book-unexplained"], names: { people: ["dot"] },
    lines: [
      say("augie", "Ten years of names. Some marked for the Hill. Hers, too."),
      tease("augie", "A. Sloane, every row. Past them, marks that hurt to look at.", null),
      say("augie", "I'd witnessed two years of them and never read one."),
      tease("augie", "Up on the Hill, a man in gray gloves felt it burn.", null),
    ],
  },
];

// Rule 1 on the first draft of this file (2026-12-07): STORY.md's Act 2 pool cases lean on "Coyle" (his boys, his
// bookkeeper, his guns; story-v2/BUILD.md A2_1, A2_3B, A2_4 and Last Call's opening), and nothing on Act 2's spine
// introduces him before day 5's flag, so a run can meet "Coyle's bookkeeper" before anyone says who Coyle is. Each
// case that names him here introduces him in its own words ("Leland Coyle, who runs the rye and the guns"); F1's
// line writers must do the same.
const act2: Scene[] = [
  {
    key: "a2.open", title: "Opening Act 2: Number Nine", act: 2, slot: "cutscene", day: 0,
    meets: meet(["tom", "augie"]), states: ["miners-owe-ragman", "tom-killed"], names: { people: ["dot", "ida", "hale", "ragman"], objects: ["hook"] },
    lines: [
      say("augie", "Dot went home. Ida wouldn't have her carbon back in the house."),
      say("dot", "You know the Ragman's paper, mister. Hale's miners owe on it."),
      say("augie", "Number Nine killed Tom Pruitt in '21. It fell again at dawn.", { dates: [{ event: "tom-died", year: 1921 }] }),
    ],
  },
  { key: "a2.call", title: "Act 2's call", act: 2, slot: "call", day: 0.5, lines: [say("augie", "The colliery whistle at six, three long blasts: men under a fall. By seven the company was calling it God.")] },
  {
    key: "a2.office", title: "The office, Act 2", act: 2, slot: "office", day: 2,
    names: { people: ["ida"], objects: ["hook"] },
    lines: [
      say("augie", "Rain on Cable Street. Ida's carbon on the blotter, still.", { when: "the caption, day 2" }),
      say("ida", "Keep it, Mr. Sloane. I won't have it in the house.", { when: "the blotter's tooltip, Ida's carbon" }),
    ],
  },
  {
    key: "a2.section-four", title: "Section Four", act: 2, slot: "cold-open", day: 1, fight: false,
    meets: meet(["strand", "augie"]), states: ["section-four"], names: { people: ["hale", "tom"] },
    opening: say("augie", "Section Four of the Hale Colliery. The company's guard had a rifle and his orders. Under the fall, four men tapping on a pipe, and under them, something tapping back.", { hint: { cover: null } }),
    lines: [say("strand", "Company business, Sloane. Be somewhere else.", { when: "as it opens" }), tease("augie", "Hale came down for the photographers after, in wet shoes.", null)],
    close: say("augie", "We brought all four up by their tapping. The shift boss sat down in the mud. 'God don't shore with green timber.' Hale came down for the photographers after, in wet shoes."),
    shows: [{ picture: "bust.strand" }, { picture: "person.shift_boss", as: "the shift boss" }],
  },
  {
    key: "a2.down-nine", title: "Down Number Nine", act: 2, slot: "midpoint", day: 4, fight: true,
    meets: meet(["nell", "augie"], ["walt", "nell"], ["ashworth", "augie"]), states: ["deep-shift", "cil-crates"], names: { people: ["hale"] },
    lines: [
      say("augie", "Nell Pacek on my landing in her husband's pit coat. Walt went down on the deep shift a month ago. The ones who come up don't know their wives.", { when: "as it arrives" }),
      tease("augie", "The deep shift worked with their lamps out, humming.", null),
      tease("augie", "Something blind and white came out of the old workings.", null),
    ],
    opening: say("augie", "The cage down Number Nine at the shift change. Below the third level, every lamp was out."),
    close: say("augie", "The deep heading wasn't coal. It was black glass, and my face in it moved a little late. The crates going up the shaft were stenciled C.I.L.: Mr. Ashworth's League.", { hint: { cover: null } }),
    optional: { name: "Say Nell's name", pays: [{ kind: "heal", amount: 5 }], sets: ["walt_home"], lines: [say("augie", "Walt came up holding Nell's hand. He never said a word.")] },
    shows: [{ picture: "char.deep_shift.idle", kind: "deep_shift" }, { picture: "char.miner.idle", kind: "miner" }, { picture: "char.crawler.idle", kind: "crawler" }],
  },
  {
    key: "a2.day5", title: "Day 5: Doc's toe tag", act: 2, slot: "office", day: 5,
    meets: meet(["doc", "augie"], ["coyle", "narrator"]), states: ["special-police"],
    lines: [tease("doc", "Two miners, drowned. Salt in their lungs. Harrow's a lake, Augie.", "Harrow's a lake"), say("narrator", "The company hired Coyle's guns as special police.")],
  },
  {
    // 10.2: the passage carries its own lead-in, so R8 prints no joint before it.
    key: "a2.day7", title: "Day 7: the telephone", act: 2, slot: "office", day: 7,
    states: ["hill-remembers"],
    lines: [say("augie", "The telephone. A voice that gave no name: \"The Hill remembers its witnesses, Mr. Sloane.\"")],
  },
  { key: "a2.day9", title: "Day 9: the strike", act: 2, slot: "office", day: 9, states: ["strike-broken"], names: { people: ["hale"] }, lines: [say("narrator", "Hale wants the strike broken before the vote.")] },
  {
    key: "a2.day10", title: "Day 10: the handbill", act: 2, slot: "office", day: 10, meets: meet(["gorski", "augie"]),
    lines: [say("augie", "A union handbill under the door: Gorski's last rally before the vote, tomorrow night at Local 12's hall. The company's special police would line the walls.")],
  },
  {
    key: "a2.rally", title: "Union Hall, the Last Rally", act: 2, slot: "late", day: 11, fight: true,
    meets: meet(["dunne", "augie"]), states: ["rally-notes"], names: { people: ["gorski", "dot", "hale"] },
    opening: say("augie", "Local 12's last rally before the vote. Gorski in the chair, special police on the walls, and Dunne telling the floor I was company."),
    lines: [
      say("gorski", "A mayor who's been down a shaft. That's the whole platform.", { when: "when Get the floor fills" }),
      say("dunne", "Sit down in Number Nine, then. Gate Nine's mine to open.", { when: "when The men's notes fills" }),
      say("gorski", "Family resemblance.", { hint: { cover: "three portraits of a mayor's family" } }),
    ],
    close: say("augie", "I read the men's notes into the microphone, every one endorsed to the Ashworth Trust. The men walked out with Gorski to sit down in Number Nine. Gorski looked up at the three Hales. 'Family resemblance.'"),
    optional: { name: "The lamp on the floor", pays: [{ kind: "gold", amount: 10 }], sets: ["lapel_lamp"], lines: [say("augie", "A brass lamp pin went in my pocket.")] },
    shows: [{ picture: "person.dot" }, { picture: "person.chairman" }, { picture: "person.dunne" }, { picture: "char.delegate.idle", kind: "delegate" }, { picture: "char.torpedo.idle", as: "a special policeman", kind: "torpedo" }, { picture: "char.miner.idle", kind: "miner" }],
  },
  {
    key: "a2.gate", title: "Sluice Gate Nine", act: 2, slot: "boss", day: 12, fight: true,
    states: ["hale-floods", "hale-takes-money", "paymaster-book"], objects: ["paymaster-book"], names: { people: ["dunne", "hale", "ashworth"] },
    opening: say("augie", "The night before the vote, Dunne opened Sluice Gate Nine on the sit-down. The water took him at the wheel. Hale was standing in it, talking.", { hint: { cover: null } }),
    lines: [
      say("hale", "Come on in, Mr. Sloane. The water's fine.", { when: "as it opens" }),
      say("hale", "Mr. Ashworth is a generous man. I take his money. Nobody takes me.", { when: "when The paymaster's book fills" }),
      say("hale", "A strike is a kind of drowning. I simply hurried it.", { when: "when Close the gate fills" }),
    ],
    close: say("augie", "The gate held. The water went down, and Hale went down with it, smiling. The paymaster's book floated past me, open. Every page was stamped ASHWORTH TRUST."),
    shows: [{ picture: "char.hale.idle" }, { picture: "char.diver.idle", kind: "diver" }, { picture: "char.deep_shift.idle", kind: "deep_shift" }],
  },
  {
    key: "a2.molly-b", title: "Crates Off the Molly B.", act: 2, slot: "pool", day: 2, fight: true,
    meets: meet(["coyle", "augie"]), states: ["rye-for-scrip"],
    opening: say("augie", "The Molly B. unloading fish at night, and Leland Coyle's rye under the fish."),
    close: say("augie", "Coyle's rye rode Hale Colliery coal cars to the company store, where scrip bought it at double."),
    shows: [{ picture: "char.bootlegger.idle", kind: "bootlegger" }],
  },
  {
    key: "a2.steward", title: "The Steward's Report", act: 2, slot: "pool", day: 2, fight: true,
    meets: meet(["nell", "augie"], ["walt", "nell"]), states: ["walt-reports"],
    lines: [say("nell", "Walt filed four reports. They answered the fourth one.")],
    opening: say("augie", "Nell Pacek brought me her husband's reports on Number Nine, and the gang boss wanted them back."),
    close: say("augie", "Walt's reports said Number Nine ran under the lake past anything on the survey. They answered the fourth by putting him on the deep shift."),
    shows: [{ picture: "char.goon.idle", as: "the gang boss", kind: "goon" }],
  },
  {
    key: "a2.plates", title: "Glass Plates", act: 2, slot: "follow-up", day: 3, follows: "a2.steward", fight: true,
    meets: meet(["ostrow", "augie"]), states: ["plate-1889"],
    opening: say("augie", "Emil Ostrow photographs every heading for the mine inspector, and keeps the plates."),
    lines: [tease("augie", "His 1889 plate of Number Nine's first flood showed forty drowned, and the mayor's grandfather standing dry at the gate.", "Spitting image: a family face"), say("ostrow", "Spitting image.")],
    close: say("augie", "Forty drowned in 1889, and the same face dry at the gate. Ostrow called it a family face.", { dates: [{ event: "first-flood", year: 1889 }] }),
    shows: [{ picture: "person.ostrow" }],
  },
  {
    key: "a2.rosa", title: "Rosa Hears Things", act: 2, slot: "pool", day: 2, fight: true,
    meets: meet(["rosa", "augie"], ["coyle", "rosa"]), states: ["hall-pays-guns"], names: { people: ["hale"] },
    opening: say("augie", "Rosa Quill at the Gilded Bell, with Leland Coyle's bookkeeper drinking at her bar. Coyle runs the rye and the guns."),
    lines: [say("hale", "Harrow endures. Harrow improves. Harrow remembers its own.", { when: "on the radio" })],
    close: say("augie", "Coyle's bookkeeper said City Hall paid Coyle's guns as special police, at twice what strikebreakers cost."),
    optional: { name: "Rosa's tip", pays: [{ kind: "tip" }] },
    shows: [{ picture: "person.rosa" }, { picture: "char.torpedo.idle", kind: "torpedo" }],
  },
  {
    key: "a2.hill-account", title: "The Hill Account", act: 2, slot: "pool", day: 3, fight: true,
    meets: meet(["ashworth", "narrator"]), states: ["hill-account"], names: { people: ["hale"] },
    opening: say("augie", "A bank vault on Lantern Row, and the account Friday's money goes to."),
    close: say("augie", "Every Friday's money was signed for C. Ashworth, for the C.I.L. Every Monday the same sum went to the Hale-for-Mayor Committee."),
    shows: [{ picture: "char.bouncer.idle", as: "a night man", kind: "bouncer" }],
  },
  {
    key: "a2.last-call", title: "Last Call at the Gilded Bell", act: 2, slot: "pool", day: 2, fight: true,
    meets: meet(["rosa", "augie"], ["coyle", "rosa"]), states: ["briefcase"], names: { people: ["hale"] },
    opening: say("augie", "The dry squad raided the Gilded Bell over a missed envelope to Leland Coyle, who runs the rye and the guns."),
    lines: [tease("rosa", "Shook the mayor's hand once. Like something off the bottom of the icebox.", "a cold fish of a politician")],
    close: say("augie", "The coat check held City Hall's briefcase: Coyle's guns, paid a week ahead as special police."),
    shows: [{ picture: "person.rosa" }, { picture: "char.dry_agent.idle", kind: "dry_agent" }],
  },
  {
    key: "a2.furnace", title: "The Deacon's Furnace", act: 2, slot: "elite", day: 3, fight: true,
    meets: meet(["coyle", "augie"], ["gorski", "augie"]), states: ["coyle-burns"],
    opening: say("augie", "Matt Gorski telephoned it in: Leland Coyle at his furnace, burning paper."),
    close: say("augie", "Coyle burned the special police payroll before the union's lawyers could subpoena it. The pages that wouldn't burn read men down the shaft, money up the Hill."),
    shows: [{ picture: "char.coyle.idle" }],
  },
  {
    key: "a2.pour-night", title: "Pour Night", act: 2, slot: "elite", day: 6, fight: true,
    meets: meet(["gus", "augie"]), states: ["pour-night"],
    opening: say("augie", "The new headframe's footings, poured at night by Gus Vukovich."),
    close: say("augie", "Gus poured the footings at night over three men who talked to the union's lawyers."),
    shows: [{ picture: "char.gus.idle" }],
  },
  {
    key: "a2.benny", title: "Benny's Envelope", act: 2, slot: "elite", day: 7, hard: true, fight: true,
    meets: meet(["benny", "augie"]), states: ["benny-envelope"],
    opening: say("augie", "Sgt. Benny Lusk, my old partner, at the Bell's door with an envelope."),
    lines: [say("benny", "Three kids, Augie.")],
    close: say("augie", "The envelope with my name on it carried the Hale-for-Mayor Committee's stamp."),
    shows: [{ picture: "char.benny.idle" }],
  },
  {
    key: "a2.policy-writer", title: "The Policy Writer", act: 2, slot: "street", day: 2, fight: true,
    meets: meet(["sal", "augie"]), states: ["sal-collects"],
    opening: say("augie", "The numbers paid out in scrip, and Big Sal collected there for the Trust."),
    lines: [say("sal", "Ragman's dead. His paper ain't.")],
    close: say("augie", "A collector outlives his boss."),
    shows: [{ picture: "char.big_sal.idle" }],
  },
  {
    key: "a2.pit-mouth", title: "The Pit Mouth", act: 2, slot: "street", day: 2, fight: true,
    opening: say("augie", "The pit mouth at night, crates coming up the shaft."),
    lines: [tease("augie", "Two of the haulers wore diving dress, at a coal mine.", "salvage men for the flooded workings")],
    close: say("augie", "Crates came up the shaft at night under the company's divers."),
    shows: [{ picture: "char.diver.idle", kind: "diver" }],
  },
  {
    // 7.3. The headline over `panel.ledger` is set in code (`strings`).
    key: "a2.close", title: "Closing Act 2: the mayor goes under", act: 2, slot: "cutscene", day: 13,
    states: ["hale-gone"], names: { people: ["hale", "gorski", "nell"] },
    lines: [
      say("augie", "Hale went under like a man going home. He never came up."),
      say("augie", "The men came up at dawn. Most of them."),
      say("augie", "Gorski had City Hall by midnight. The Trust still had its paper."),
    ],
  },
];

const act3: Scene[] = [
  {
    // 7.3. The carbon's band is set in code (`strings`); the clerk's panel sets none.
    key: "a3.open", title: "Opening Act 3: by the books", act: 3, slot: "cutscene", day: 0,
    meets: meet(["clerk", "augie"]), states: ["the-suit"], names: { people: ["dot", "ida", "ashworth"], objects: ["hook"] },
    lines: [
      say("dot", "You burned it? That was evidence. There's a whole legal system."),
      say("dot", "Ma's carbon. Your name under her mark. That's a case."),
      say("clerk", "Plaintiff's name?"),
      say("dot", "Dorothy Pruitt. Spell it right."),
      say("dot", "Serve him at the League's ball. By the books, mister."),
    ],
  },
  { key: "a3.call", title: "Act 3's call", act: 3, slot: "call", day: 0.5, lines: [tease("augie", "The lamp outside my window lit itself at dusk. Nobody climbed the pole.", null)] },
  {
    key: "a3.office", title: "The office, Act 3", act: 3, slot: "office", day: 2,
    lines: [
      say("augie", "A gas lamp outside my window. The Flats never had one.", { when: "the caption, day 2; the blotter bare where Ida's carbon lay, the kit's pieces on it" }),
    ],
  },
  {
    key: "a3.ball", title: "The Civic Improvement Ball", act: 3, slot: "cold-open", day: 1, fight: true,
    states: ["ashworth-is-homburg"], names: { people: ["hale", "ashworth"] },
    opening: say("augie", "The League's memorial ball for Mayor Hale. Ashworth gave the eulogy. I knew his gray gloves. He had something of mine. I had papers for him, my affidavit on top."),
    lines: [
      say("ashworth", "Everyone in Harrow owes somebody, Mr. Sloane. In the end, me.", { when: "as it opens" }),
      say("ashworth", "Serve me, by all means. I've waited eighty years for the paperwork.", { when: "when Serve the papers fills" }),
      tease("augie", "Things with a lit window for a face walked out of the glass.", null),
    ],
    close: say("augie", "Ashworth read my affidavit and smiled. He took his gray homburg from a footman, and the mirror behind him opened like a mouth. He stepped into it. The chandeliers went out. The band kept playing.", { hint: { cover: null } }),
    shows: [{ picture: "person.ashworth" }, { picture: "char.usher.idle", kind: "usher" }, { picture: "char.tenant.idle", kind: "tenant" }],
  },
  { key: "a3.day5", title: "Day 5: the League knows", act: 3, slot: "office", day: 5, states: ["league-knows"], names: { people: ["ashworth"] }, lines: [say("narrator", "The League knows who served Ashworth. Its lamps lit the length of Cable Street.")] },
  {
    key: "a3.discovery", title: "Discovery", act: 3, slot: "midpoint", day: 4, fight: true,
    states: ["dot-on-roll", "augie-on-roll", "door-working"], names: { people: ["dot", "ashworth"] },
    lines: [
      tease("augie", "The reading lamps lit themselves, one by one.", null),
      say("augie", "The Trust's lawyers said Mr. Ashworth was abroad. The court ordered its books produced anyway, at the Athenaeum at midnight. Dot was already there.", { when: "as it arrives" }),
      say("dot", "Nobody looks for girls like me, mister. That's the whole trick.", { when: "as it opens" }),
    ],
    opening: say("augie", "The Athenaeum's reading room at midnight. The Trust's books on the long table, Dot across from me, the reading lamps lighting one by one."),
    close: say("augie", "A rent roll from 1849, every name witnessed. Dot was in it, unpaid. Beside her name, mine. Page one said how his door opens: names read, something rung, something lit, words said, a door drawn. Three will do.", { dates: [{ event: "charter", year: 1849 }] }),
    optional: { name: "Page nine", pays: [{ kind: "card" }], sets: ["joe_named"], lines: [say("augie", "Whistling Joe Mercer was on page nine.")] },
    shows: [{ picture: "person.dot" }, { picture: "char.usher.idle", as: "the night porter", kind: "usher" }, { picture: "char.lamplighter.idle", kind: "lamplighter" }],
  },
  {
    key: "a3.day9", title: "Day 9: the cobbler", act: 3, slot: "office", day: 9,
    meets: meet(["feld", "augie"]), states: ["lamp-on-landing"],
    lines: [tease("augie", "Feld the cobbler, up the stairs with a message: a League lamp burned on my landing. Nobody had carried it up.", null), say("narrator", "A lamp was lit on my landing.")],
  },
  {
    key: "a3.mirrors", title: "Ashworth's Mirrors", act: 3, slot: "elite", day: 3, fight: true,
    meets: meet(["graves", "augie"], ["sorkin", "augie"]), states: ["forty-mirrors"], names: { people: ["dot", "ashworth"] },
    opening: say("augie", "Under Dot's subpoena, Abe Sorkin's ticket for forty silver mirrors, delivered to the Ashworth house."),
    lines: [say("graves", "He's downstairs. He's expecting you."), tease("augie", "Every mirror in the hall showed the room a moment late.", null)],
    close: say("augie", "Forty mirrors, forty small doors. Graves, the Ashworths' butler, kept the house while his master was behind the glass. He rang his bell twice and gave it to me."),
    shows: [{ picture: "char.butler.idle", as: "Graves" }, { picture: "char.tenant.idle", kind: "tenant" }],
  },
  {
    key: "a3.choir", title: "The Athenaeum Choir", act: 3, slot: "elite", day: 6, fight: true,
    states: ["forty-first-voice"],
    opening: say("augie", "The League's choir at the Athenaeum, rehearsing at midnight."),
    lines: [tease("augie", "Forty voices, and a forty-first nobody stood to sing.", null)],
    close: say("augie", "Forty voices and a forty-first. The hymn was the working's words."),
    shows: [{ picture: "char.chorister.idle", kind: "chorister" }],
  },
  {
    key: "a3.every-death", title: "Every Death in Harrow", act: 3, slot: "elite", day: 7, hard: true, fight: true,
    meets: meet(["penhallow", "augie"]), states: ["paupers-1849"],
    opening: say("augie", "Recorder Josiah Penhallow's office, where Harrow's dead are entered."),
    close: say("augie", "Every October's paupers since 1849, in one hand: C. Ashworth. Penhallow wrote by a black candle.", { dates: [{ event: "charter", year: 1849 }] }),
    shows: [{ picture: "char.penhallow.idle" }],
  },
  {
    key: "a3.man-in-rain", title: "The Man in the Rain", act: 3, slot: "pool", day: 2, fight: true,
    meets: meet(["joe", "augie"]), names: { people: ["tuesday"] },
    opening: say("augie", "Whistling Joe Mercer, drowned and given back, standing in rain that falls nowhere else.", { hint: { cover: null } }),
    lines: [say("tuesday", "That one's square.")],
    close: say("augie", "I said his name, and Joe walked to Tuesday's fire. Tuesday chalked his palm for me."),
    shows: [{ picture: "person.joe" }, { picture: "person.tuesday" }],
  },
  {
    key: "a3.lamplighters", title: "The Lamplighters' Round", act: 3, slot: "pool", day: 2, fight: true,
    states: ["rent-taken"],
    opening: say("augie", "The League's lamplighters on their round at the Kessler yards."),
    close: say("augie", "A new League lamp at the Kessler yards marked where the rent would be taken. I kept a lamplighter's taper."),
    shows: [{ picture: "char.lamplighter.idle", kind: "lamplighter" }],
  },
  {
    key: "a3.stop-press", title: "Stop Press", act: 3, slot: "pool", day: 2, fight: true,
    opening: say("augie", "The Ledger's composing room after midnight, setting obituaries a day early."),
    close: say("augie", "Eleven paupers' obituaries set a day early on copy from the Hill, a hymn verse set under the names."),
    optional: { name: "The night wire", pays: [{ kind: "tip" }] },
    shows: [{ picture: "person.foreman", as: "the composing-room foreman" }],
  },
  {
    key: "a3.rats", title: "Rats in the Coal Cellar", act: 3, slot: "street", day: 2, fight: true,
    opening: say("augie", "A coal cellar full of rats, all running the same way."),
    close: say("augie", "Rats fleeing something long and white that came up the chute from Number Nine's drowned heading.", { hint: { cover: null } }),
    shows: [{ picture: "char.rat.idle", kind: "rat" }, { picture: "person.super", as: "the super" }],
  },
  {
    key: "a3.coffee", title: "Coffee in the Jungle", act: 3, slot: "street", day: 2, fight: true,
    names: { people: ["tuesday"] },
    opening: say("augie", "Tuesday's fire under the Viaduct, and something faceless sitting at it, humming.", { hint: { cover: null } }),
    lines: [say("tuesday", "So you come back out.")],
    close: say("augie", "When it went, Tuesday chalked a door on my palm."),
    shows: [{ picture: "person.tuesday" }, { picture: "char.tenant.idle", kind: "tenant" }],
  },
  {
    key: "a3.last-car", title: "The Last Car Up the Hill", act: 3, slot: "street", day: 2, fight: true,
    opening: say("augie", "The last trolley up Crown Hill, and two men in black marking a passenger."),
    close: say("augie", "The motorman rang twice at the bottom, which he never does, and gave me his bell."),
    shows: [{ picture: "person.motorman", as: "the motorman" }, { picture: "char.usher.idle", as: "a man in black", kind: "usher" }],
  },
  {
    key: "a3.truck", title: "A Truck Off Pier Nine", act: 3, slot: "street", day: 2, fight: true,
    opening: say("augie", "A laundry truck off Pier Nine, bound up the Hill with no linen."),
    close: say("augie", "Its chalk-palmed driver had orders to wait at the gate."),
    shows: [{ picture: "person.truck_driver", as: "the laundry driver" }],
  },
  {
    key: "a3.house", title: "The Ashworth House", act: 3, slot: "boss", day: 12, fight: true,
    states: ["one-window", "ashworth-gone"], names: { people: ["ashworth"] },
    opening: say("augie", "The Long Night. Ashworth's front door stood open. His cellar stairs went down past the wine, to a door that never opened. It was open.", { hint: { cover: null } }),
    lines: [
      say("augie", "This time I read every one.", { when: "when Read the names fills" }),
      say("ashworth", "Come in, Mr. Sloane. You witnessed their notes. One window is yours.", { when: "as the beat behind the glass opens" }),
      say("augie", "Rent's paid, Landlord. Nobody else goes in.", { when: "as Back through the glass opens" }),
    ],
    close: say("augie", "Ashworth came apart like an old coat. I opened every window and came back through the glass. After that it was only a mirror."),
    shows: [{ picture: "char.ashworth.idle" }, { picture: "char.usher.idle", kind: "usher" }, { picture: "char.tenant.idle", kind: "tenant" }],
  },
  {
    // 7.4. The headline over `panel.ledger` is set in code (`strings`).
    key: "a3.ending", title: "The ending", act: 3, slot: "ending", day: 13,
    states: ["notes-void"], names: { people: ["ida", "dot", "ashworth"], objects: ["hook"] },
    lines: [
      tease("augie", "The windows opened. The ones who could walked out.", null),
      say("augie", "Nobody found Ashworth. They found his gloves, and a lot of dust."),
      say("augie", "I swore to what I'd witnessed. Every note in his books, void."),
      say("ida", "What's it say?"),
      say("dot", "Nothing now, Ma."),
    ],
  },
];

// ---- 4 and art-list.md. Each cast painting and the one person it shows -------------------------------------------------

const own = (person: string, ...keys: readonly string[]) => keys.map((key) => ({ key, person }));
const kinds = (...ids: readonly string[]) => ids.map((kind) => ({ key: `char.${kind}.idle`, kind }));

const pictures: Bible["pictures"] = [
  ...own("augie", "char.augie.idle", "bust.augie"),
  ...own("dot", "person.dot", "bust.dot"),
  ...own("ida", "person.ida", "bust.ida"),
  // 5.3: at the Ball Ashworth stands as a bystander on his own person figure; behind the glass he fights on his figure.
  ...own("ashworth", "char.ashworth.idle", "person.ashworth"),
  ...own("ragman", "char.ragman.idle"),
  ...own("hale", "char.hale.idle"),
  ...own("tuesday", "person.tuesday", "bust.tuesday"),
  // The old miner's painting, renamed: Gorski (4, Matt Gorski).
  ...own("gorski", "person.chairman", "bust.chairman"),
  ...own("nell", "person.nell", "bust.nell"),
  ...own("dunne", "person.dunne"),
  ...own("doc", "person.doc", "bust.doc"),
  ...own("rosa", "person.rosa", "bust.rosa"),
  ...own("strand", "bust.strand"),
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
  { key: "person.foreman", members: ["the composing-room foreman"] },
  { key: "person.super", members: ["the super"] },
  { key: "person.motorman", members: ["the motorman"] },
  { key: "person.truck_driver", members: ["the laundry driver"] },
  ...kinds("goon", "pickpocket", "yard_bull", "rat", "dockhand", "collector", "debtor", "deep_shift", "miner", "crawler", "delegate", "torpedo", "diver", "bootlegger", "bouncer", "dry_agent", "usher", "tenant", "lamplighter", "chorister"),
];

// ---- 2.5, 7 and 11. Words a player reads outside the scenes' lines: set on a picture, after a run, or off the game ----

const strings: Bible["strings"] = [
  { path: "client/src/run/NewRun.tsx: the epigraph, every run", text: "The Flats smell like wet coal and other people's laundry. Mrs. Pruitt's hands smelled like lye, and her carbon copy smelled like both.", story: true },
  { path: "panel.intro.desk: the carbon's band", text: "IDA PRUITT, HER X MARK · WITNESS A. SLOANE, FOURTH PCT.", story: true },
  { path: "panel.intro.stove: the band", text: "X · WITNESS", story: true },
  { path: "panel.a1.pages: the witness column, every row", text: "A. Sloane", story: true },
  { path: "panel.ledger: Act 2's closing headline", text: "MAYOR LOST IN MINE FLOOD · GORSKI ELECTED", story: true },
  { path: "panel.a3.carbon: the carbon's band", text: "IDA PRUITT, HER X MARK · ONE GIRL, ON ACCOUNT · PAY TO THE ASHWORTH TRUST · WITNESS A. SLOANE, FOURTH PCT.", story: true },
  { path: "the Ball's case card: the papers", text: "My affidavit. Then the exhibits held: Ashworth's letter to Fenn, Sorkin's tickets, Ida's page, Walt's survey, Ostrow's plates, the special police figure, the Hill Account's signature, Coyle's unburned pages.", story: true },
  { path: "panel.ledger: the ending's headline", text: "ASHWORTH TRUST CLOSES ITS DOORS", story: true },
  { path: "client/src/run/Room9.tsx: From the Top (from-the-top)", text: "You say you died in an alley on Tar Street, Mr. Sloane. You're drinking my coffee. Again, from what you signed.", story: true },
  { path: "client/src/run/Room9.tsx: Where It Says Witness (strands-pen)", text: "Strand slides a statement across and uncaps his pen. 'Where it says witness, Mr. Sloane.'", story: true },
  { path: "client/src/run/Over.tsx: the lost run's button", text: "AGAIN, FROM THE TOP", story: true },
  { path: "client/src/run/Over.tsx: the won run", text: "Seven tellings, Mr. Sloane. This is the one we'll keep.", story: true },
  { path: "client/src/shared/theme/skin-a.ts: the title", text: "Her Mark", story: false },
  { path: "frontend/src/roguelike/shelf.ts: the shelf's line", text: "Harrow, 1931. A laundress who can't read brings an ex-cop the paper that sold her daughter. His name is on it. A noir detective deckbuilder.", story: false },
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
  scenes: [...act1, ...act2, ...act3],
  pictures,
  strings,
  // Section 7: the order between acts. The heal is rule 101's, as the story assumes it (all missing HP on Regular, 80%
  // on Hard); yard-core2 sets and measures the number.
  seams: [
    { from: 1, to: 2, steps: [{ kind: "boss-close", scene: "a1.loft.cage" }, { kind: "rewards" }, { kind: "closing", scene: "a1.close" }, { kind: "heal", regular: 1, hard: 0.8 }, { kind: "act-card", words: "ACT TWO · BLACK WATER" }, { kind: "opening", scene: "a2.open" }, { kind: "safe", place: "the office" }, { kind: "case", scene: "a2.section-four" }] },
    { from: 2, to: 3, steps: [{ kind: "boss-close", scene: "a2.gate" }, { kind: "rewards" }, { kind: "closing", scene: "a2.close" }, { kind: "heal", regular: 1, hard: 0.8 }, { kind: "act-card", words: "ACT THREE · THE LONG NIGHT" }, { kind: "opening", scene: "a3.open" }, { kind: "safe", place: "the office" }, { kind: "case", scene: "a3.ball" }] },
  ],
  // 2.2: one object, Ida's carbon, from the intro to her doorstep. Its name says "carbon", and no other line does.
  objects: [
    { id: "hook", name: "Ida's carbon", hook: ["carbon", "her mark"], held: { "1-2": "Augie, on the blotter: Ida won't have it in the house", "2-3": "Augie on the blotter, then the court: filed at the clerk's window", end: "Ida, from Dot on the doorstep" } },
    { id: "paymaster-book", name: "the paymaster's book", held: { "2-3": "Augie", end: "the court, as an exhibit" } },
  ],
  // Section 8: the ritual.
  collectible: {
    act: 3,
    kinds: ["book", "bell", "candle", "chant", "chalk"],
    fixed: { kind: "book", scene: "a3.discovery", name: "The Trust's rent roll" },
    cap: 3,
    floor: 2,
    promised: [3, 4],
    carried: [{ scene: "a1.jungle", kind: "chalk", name: "Tuesday's mark" }, { scene: "a1.water-tower", kind: "chalk", name: "The water tower's mark" }],
    finds: [
      { scene: "a3.mirrors", kind: "bell", name: "Graves's bell", elite: true },
      { scene: "a3.choir", kind: "chant", name: "The choir's hymn", elite: true },
      { scene: "a3.every-death", kind: "candle", name: "The Recorder's candle", elite: true },
      { scene: "a3.man-in-rain", kind: "chalk", name: "Joe Mercer's chalk", elite: false },
      { scene: "a3.lamplighters", kind: "candle", name: "A lamplighter's taper", elite: false },
      { scene: "a3.stop-press", kind: "chant", name: "The Ledger's verse", elite: false },
      { scene: "a3.rats", kind: "candle", name: "The super's candle", elite: false },
      { scene: "a3.coffee", kind: "chalk", name: "Tuesday's chalk", elite: false },
      { scene: "a3.last-car", kind: "bell", name: "The motorman's bell", elite: false },
    ],
  },
  // 2.1. "Two years" of witnessing (1921 and 1922) is a span the type cannot date without `since`, which counts to the
  // story's year; it stays undated in the lines, and its ends are events here.
  chronology: { now: 1931, events: { charter: 1849, "first-flood": 1889, "tom-died": 1921, "ida-borrowed": 1921, "dot-went-on-account": 1921, "witnessed-from": 1921, "witnessed-to": 1922, "dot-read-carbon": 1926, testimony: 1928 } },
  // The story's own limits for a cutscene (the opening paragraph of STORY.md).
  limits: { panelWords: 12, cutsceneWords: 48 },
  // The first game takes every default of method, because they came from its rewrite (DESIGN 6.2).
  method: { "2": { taken: true }, "3": { taken: true }, "4": { taken: true }, "5": { taken: true }, "6": { taken: true }, "7": { taken: true }, "8": { taken: true }, "10": { taken: true }, "11": { taken: true }, "12": { taken: true } },
};
