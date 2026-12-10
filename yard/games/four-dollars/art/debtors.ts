// The Ragman's Debtors as people (top-up 3, 2026-12-05). Story §10 casts each
// Debtor as someone this run met (content boss.ts DEBTOR_FACES: June Lacey,
// Leon Hatch, Fritz Haller, Stanley Kowalczyk) or else "a yard man", and the
// client drew every one on the Mugger's sprite with a face disc, so the vault
// showed three identical red-jacketed men, one of them named June Lacey.
//
// Each figure here is an ordinary person made to stand in front of him, not a
// fighter by trade, painted in three poses (idle, attack, hit) facing
// screen-left as an enemy is. A named Debtor is painted from that person's
// portrait bust, so the figure is the face on its disc; the attack and the hit
// are painted from the figure's own idle, so the three poses are one person.
//
// How many: core never shows a cast name twice among standing enemies
// (engine/encounter.ts castName), so each name needs one figure; the fallback
// repeats, and up to three Debtors stand at once (the Ragman's Open the Ledger
// brings them up to 3, and Sorkin's Vault opens on three), so "a yard man"
// needs three, no two alike. Seven figures: one woman and six men.
//
// The finals write `casts.debtor` into the manifest: cast name to the figures
// that draw it, in the order the screen takes them.
//
// The words build (BUILD-WORDS W7, 2026-12-09) took the Debtors' names off:
// content casts no Debtor now, and the client draws each nameless Debtor as one
// of the "a yard man" figures, the strangers (client resolve.ts castFigure).
// The named figures stay painted; Haller and Stanley still draw those two men
// as the Anchor's Mugger and the school's Pickpocket.

/** A Debtor painted as a person: who it draws, how it looks, how big it stands and what its two own poses do. */
export type DebtorFigure = {
  /** The cast name it draws (once content boss.ts DEBTOR_FACES), or "a yard man", the strangers a nameless Debtor wears. */
  readonly cast: string;
  /** Its row in packet B's Legs and shoes. */
  readonly name: string;
  /** The client's portrait bust (assets/cast.ts) the idle is painted from, so the figure is the face on the Debtor's disc. */
  readonly bust?: string;
  /** Who they are and what they wear, in the colours of the bust where there is one. */
  readonly look: string;
  /** The idle figure's height as a share of the detective's idle (finals.ts HEIGHTS), with the reason. */
  readonly share: number;
  readonly why: string;
  /** What the body does standing where the Ragman put them, facing included. */
  readonly idle: string;
  /** The Debtor's one move, Shove (boss.ts), done badly, facing included. The hit is packet B's. */
  readonly attack: string;
};

/** The poses each Debtor figure is painted in: a minion's (ENEMY_POSES). */
export const DEBTOR_POSES = ["idle", "attack", "hit"] as const;

/** The sentence every Debtor figure's prompt carries, so nothing in it reads as a fighter by trade. */
export const DEBTOR_LINE =
  "This person is no fighter: an ordinary person of the Flats who owes money to a crime boss and has been made to stand in front of him, scared and unwilling. No weapon in the hands, and any fist is raised badly, if at all.";

const FACING = "three-quarter view facing screen-left";

export const DEBTOR_FIGURES: Readonly<Record<string, DebtorFigure>> = {
  debtor_june: {
    cast: "June Lacey",
    name: "The Debtor June Lacey",
    bust: "june",
    look: "June Lacey, a young woman of the Flats, an adult. She is the young woman of her portrait: a dark brown waved bob under a deep teal felt cloche hat, red lipstick, a thin royal-blue wool coat buttoned to the throat with its collar turned up, a cream silk scarf knotted at the throat, sheer stockings, plain navy-blue shoes, and a small black handbag.",
    share: 0.93,
    why: "a young woman standing, a little shorter than the tall detective",
    idle: `standing stiffly where she has been made to stand, holding her small black handbag up in front of her chest in both hands like a shield, her elbows tucked in and her shoulders drawn up, her chin down and her frightened eyes on screen-left, her feet close together, ${FACING}`,
    attack: `pushing out at someone at screen-left, a clumsy shove with the handbag held flat in both hands in front of her, her arms stiff, her face turned half away and her eyes squeezed shut, her weight barely forward, ${FACING}`,
  },
  debtor_leon: {
    cast: "Leon Hatch",
    name: "The Debtor Leon Hatch",
    bust: "leon",
    look: "Leon Hatch, a flashy street hustler down on his luck, an adult man. He is the man of his portrait: black hair slicked back with one flat white shine, a double-breasted suit of a clear, light slate blue with thin white pinstripes, its jacket hanging open and rumpled, a white shirt, a narrow lemon-yellow tie pulled loose, two-tone white-and-black shoes. His hands are empty: no razor.",
    share: 1,
    why: "a lean man standing, an ordinary adult",
    idle: `standing where he has been made to stand, both empty hands raised open at shoulder height with the palms out toward screen-left, a nervous, ingratiating grin, his shoulders hunched, a man talking his way out of trouble, ${FACING}`,
    attack: `a half-hearted shove at someone at screen-left with one open hand, his other hand still raised open beside his face, leaning back from his own push and wincing, ${FACING}`,
  },
  debtor_haller: {
    cast: "Fritz Haller",
    name: "The Debtor Fritz Haller",
    bust: "haller",
    look: "Fritz Haller, a big dockside man, an adult. He is the man of his portrait, his slate-grey flat cap off: a broad, heavy face, cropped dark hair, a thick neck, a collarless white undershirt with its sleeves rolled to the elbow, red braces, bare forearms, mid-grey trousers and heavy black boots.",
    share: 1.02,
    why: "a big, thick-necked man standing with his head lowered: an ordinary adult's height",
    idle: `standing heavily where he has been made to stand, his slate-grey flat cap pulled off and crushed in both big hands in front of his belt, his head lowered and his eyes on the floor, his jaw set, sullen and ashamed, ${FACING}`,
    attack: `a big, slow, unwilling shove at someone at screen-left with both open hands, the crushed cap still in one of them, his head down, ${FACING}`,
  },
  debtor_stanley: {
    cast: "Stanley Kowalczyk",
    name: "The Debtor Stanley Kowalczyk",
    bust: "stanley",
    look: "Stanley Kowalczyk, a nineteen-year-old bantamweight boxer gone to the bad, an adult. He is the young man of his portrait: slight and wiry, tousled dark hair, a swollen black eye and a split lip, a sleeveless royal-blue boxing singlet, white tape wound round the knuckles of both hands, baggy brown corduroy trousers held up by a belt, and scuffed black shoes.",
    share: 0.92,
    why: "a slight bantamweight of nineteen standing: a little shorter than the tall detective",
    idle: `standing with his fists raised in a boxer's guard, but badly: his elbows out, his chin up, his guard held too high and shaking, his swollen eye half shut, scared, ${FACING}`,
    attack: `a desperate, off-balance shove at someone at screen-left with both forearms, like a boxer's clinch, his head ducked and his eyes shut, ${FACING}`,
  },
  debtor_yard_man_1: {
    cast: "a yard man",
    name: "The first yard man",
    look: "A thin, worn man in his fifties who owes the rag yards money: balding with a fringe of grey hair, grey stubble and hollow cheeks. A collarless shirt of faded green-and-cream stripes with its sleeves rolled to the elbow, black braces, dark brown trousers, worn black boots, and a brown felt hat.",
    share: 0.95,
    why: "a thin man standing hunched: a little shorter than the tall detective",
    idle: `standing hunched where he has been made to stand, his brown felt hat crushed in both hands in front of his chest, his eyes down, his shoulders round, ${FACING}`,
    attack: `a weak shove at someone at screen-left with one hand, the crushed hat held back against his chest in the other, flinching away from his own push, ${FACING}`,
  },
  debtor_yard_man_2: {
    cast: "a yard man",
    name: "The second yard man",
    look: "A short, round-shouldered clerk in his forties who owes the rag yards money: a soft, pale, worried face, round wire spectacles and a thin moustache. A shiny brown tweed suit too small for him, its jacket buttoned tight over his paunch, a white celluloid collar and a thin black tie, a black bowler hat, and black shoes.",
    share: 0.88,
    why: "a short man standing: shorter than the tall detective",
    idle: `standing with his fists raised badly in front of his chest, his elbows tucked in and his thumbs tucked inside his fists, blinking and frightened behind his spectacles, his feet together, ${FACING}`,
    attack: `a clumsy push at someone at screen-left with both fists, his eyes squeezed shut behind his spectacles, his bowler hat tipping forward, ${FACING}`,
  },
  debtor_yard_man_3: {
    cast: "a yard man",
    name: "The third yard man",
    look: "A lanky young man of about twenty who owes the rag yards money: big ears, a long neck and a thin, frightened face, bareheaded, with tousled sandy hair. A threadbare light grey overcoat too short in the sleeves and buttoned wrong, over a collarless white shirt, patched dark brown trousers, and worn black boots.",
    share: 1.03,
    why: "a lanky young man standing: a little taller than an ordinary adult",
    // Top-up 3's look (2026-12-05): "his head turned to glance back over his shoulder" turned his face to screen-right.
    idle: `standing awkwardly where he has been made to stand, his long arms hanging, his hands open and empty at his sides, his shoulders hunched up by his ears, his head ducked toward screen-left and his frightened eyes on screen-left, ${FACING}`,
    attack: `lurching forward to shove someone at screen-left with both long arms out stiff, his hands open, his face screwed up, off balance, ${FACING}`,
  },
};

/** Cast name to the figures that draw it, in DEBTOR_FIGURES' order: the manifest's `casts.debtor` for the figures given. */
export function debtorCasts(ids: readonly string[]): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const [id, f] of Object.entries(DEBTOR_FIGURES)) if (ids.includes(id)) (out[f.cast] ??= []).push(id);
  return out;
}
