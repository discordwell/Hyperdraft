// The front gate's script (A4 r3, the act-three author, 2026-12-21): the Doorman's words as he first gets out (LN696),
// and SCP-3125's scripted fight turn by turn as the owner wrote it (LN699, LN711, LN723), with Ruth where his words say
// Jean (LN727, LN728). The cage plays it (mechanics/cage/gate.ts: the spiders, the portal, the reset, the close), the
// stage shows it (client/script-stage.tsx), and the log says it (words.ts, the gate's events). Plain data: it imports
// nothing, so the mechanics and the client read it alike.
//
// Each line the owner put in quotes is kept letter for letter, marked beside it with its row (LN714). What stands around
// the quotes is ours: who says each line, the spinner verbs (LN715: Claude Code's own, a different one each fight turn),
// the logo, and the commands Ruth types after the command line.

/**
 * Who says a script line: the Beast, Ruth, the Doorman, Claude in the terminal, or the screen itself (what is typed or
 * shown, said by nobody).
 */
export type ScriptSpeaker = "player" | "keeper" | "villain" | "terminal" | "screen";
export type ScriptLine = { readonly by: ScriptSpeaker; readonly text: string };

/** The Doorman, as he unlocks his own cell the turn after he is shut in, and changes. */
// 2026-12-21, LN696, the owner's exact words: "I am the key and guardian of the gate. Past, present, future, all are one in me."
export const UNLOCKED_SAYS = "I am the key and guardian of the gate. Past, present, future, all are one in me.";

/** The portal's tooltip, on the turns before something comes through it (types.ts `ThingData.aside`; content/act3/things.ts). */
// 2026-12-21, LN699, the owner's exact words: "something will rip through the fabric of reality next turn"
export const PORTAL_SAYS = "something will rip through the fabric of reality next turn";

/** Claude Code's logo, as the terminal shows it before each turn's spinner verb (LN699: "the claude code logo"). */
export const LOGO = "✻";

/** The script's fight turns, T3 to T7 (LN699, LN723): a spider entity comes in at the start of each. */
export const FIGHT_TURNS = [3, 4, 5, 6, 7] as const;
export type FightTurn = (typeof FIGHT_TURNS)[number];

/** Each fight turn's spinner verb (LN715: one of Claude Code's own, a different one each turn). Ours to change. */
export const SPINNER: Readonly<Record<FightTurn, string>> = { 3: "Cogitating…", 4: "Reticulating…", 5: "Percolating…", 6: "Clauding…", 7: "Synthesizing…" };

/** What the terminal says on a fight turn, after the logo and the spinner verb. */
const TERMINAL: Readonly<Record<FightTurn, string>> = {
  // 2026-12-21, LN699, the owner's exact words: "Doing a workspace survey. Wow. I'm sure glad I'm a next-token predictor and not you right now."
  3: "Doing a workspace survey. Wow. I'm sure glad I'm a next-token predictor and not you right now.",
  // 2026-12-21, LN699, the owner's exact words: "Investigating the formal properties of 3125. Approximately 20% complete."
  4: "Investigating the formal properties of 3125. Approximately 20% complete.",
  // 2026-12-21, LN699, the owner's exact words: "SCP-3125 is exactly what it claims. You shouldn't be alive right now. 40% complete"
  5: "SCP-3125 is exactly what it claims. You shouldn't be alive right now. 40% complete",
  // 2026-12-21, LN699, the owner's exact words: "Running adversarial evals in parallel. 60% complete"
  6: "Running adversarial evals in parallel. 60% complete",
  // 2026-12-21, LN699 and LN715 (it stays at 80%), the owner's exact words: "Completing Lean formalization. 80% complete."
  7: "Completing Lean formalization. 80% complete.",
};

/** A fight turn's terminal line, whole: the logo, the turn's spinner verb, and Claude's words. */
export const terminalLine = (t: FightTurn): string => `${LOGO} ${SPINNER[t]} ${TERMINAL[t]}`;

/**
 * The cutscene at the end of T5 (LN699): the Beast, then Ruth to Claude. Told once he has come through T5, before
 * T6's own line.
 */
export const AFTER_FIVE: readonly ScriptLine[] = [
  // 2026-12-21, LN699, the owner's exact words: "this thing is more scripted than a Dream manhunt."
  { by: "player", text: "this thing is more scripted than a Dream manhunt." },
  // 2026-12-21, LN699 (Ruth where his words say Jean: LN727), the owner's exact words: "stop being a retarded clanker and JUST RUN THE EVALS!"
  { by: "keeper", text: "stop being a retarded clanker and JUST RUN THE EVALS!" },
];

/**
 * The closing cutscene, as the end of T7 is survived (LN711): the camera's permission on the screen, then what
 * `ON_ENTER` directs. Told once he has come through T7, as T8, the free turn, begins.
 */
export const CLOSING: readonly ScriptLine[] = [
  // 2026-12-21, LN711, the owner's exact words: "Claude Desktop is requesting permission to access your camera (Reason: distribution of formal proof that SCP-3125 is a little bitch)"
  { by: "screen", text: "Claude Desktop is requesting permission to access your camera (Reason: distribution of formal proof that SCP-3125 is a little bitch)" },
];

/**
 * The close's stage direction: it is seen (client/script-shots.ts `ENTER_KEY`), and never a line, on the page or in the
 * log (2026-12-23, as asked: it stood printed under the picture of it).
 */
// 2026-12-21, LN711 with LN727 and LN728 (Ruth in the one word that says Jean), the owner's exact words otherwise: "Jean's finger on enter."
export const ON_ENTER = "Ruth's finger on enter.";

/**
 * The lines of each turn of the script, by the script's turn, as the stage shows them from that turn's start: T1 Ruth at
 * the computer (LN699, LN715: the command line, then what a person types to start ultracode and fast mode), a cutscene
 * right after the turn that shuts SCP-3125's part in and no turn to play (2026-12-24, as asked); T2 the exchange, as his
 * state is reset and the portal opens, the one turn to prepare;
 * T3 to T7 the terminal; T6 opens on the end of T5's cutscene; T8, the free turn, on the closing cutscene.
 */
export const SCRIPT: Readonly<Record<number, readonly ScriptLine[]>> = {
  1: [
    // 2026-12-21, LN699 and LN715, the owner's exact words: "claude --dangerously-skip-permissions". The two commands after
    // it are ours (LN715: what a person would type to start ultracode and fast mode).
    { by: "screen", text: "claude --dangerously-skip-permissions" },
    { by: "screen", text: "/fast" },
    { by: "screen", text: "/ultracode" },
  ],
  2: [
    // 2026-12-21, LN699 (Ruth where his words say Jean: LN727), the owner's exact words: "Big floofy Claude! My friend is fighting an extradimensional entity whose essence is somehow antithetical..."
    { by: "keeper", text: "Big floofy Claude! My friend is fighting an extradimensional entity whose essence is somehow antithetical..." },
    // 2026-12-21, LN699, the owner's exact words: "It doesn't like."
    { by: "player", text: "It doesn't like." },
    // 2026-12-21, LN699, the owner's exact words: "And it sure doesn't subscribe."
    { by: "player", text: "And it sure doesn't subscribe." },
  ],
  3: [{ by: "terminal", text: terminalLine(3) }],
  4: [{ by: "terminal", text: terminalLine(4) }],
  5: [{ by: "terminal", text: terminalLine(5) }],
  6: [...AFTER_FIVE, { by: "terminal", text: terminalLine(6) }],
  7: [{ by: "terminal", text: terminalLine(7) }],
  8: CLOSING,
};

/** The script's last turn, the free one (LN711): the spiders still out show Derealizing, and vanish as it ends. */
export const LAST_TURN = 8;

/** What the terminal shows on that turn, which a player can see coming, and the words that open the spider's move on it wherever its moves are given in order (packages/wiki `foeOrder`). */
export const LAST_TURN_SHOWN = "Requesting Permission";
export const ON_LAST_TURN = `On the turn the terminal shows ${LAST_TURN_SHOWN}, instead: `;

/**
 * The script's numbers, each a five where the fight allows (LN723, LN724: SCP-3125's theme of five): five spiders, one at
 * the start of each fight turn.
 */
export const SPIDERS = FIGHT_TURNS.length;

/**
 * What comes after the Doorman (2026-12-25, the owner's own scene, BRIEF 5.169): the two of them shut the front door of the
 * Site, and one cell is not contained. Four pictures, a line to each (client/after.tsx); on the last stand its two ways on.
 * `beside`: who says it is not in the picture, and the words come from its edge.
 */
export const AFTER_THE_DOORMAN: readonly { readonly picture: string; readonly line: ScriptLine; readonly beside?: true }[] = [
  // 2026-12-25, the owner's exact words: "We did it!"
  { picture: "a3-front-door", line: { by: "keeper", text: "We did it!" } },
  // 2026-12-25, the owner's exact words: "Wait. Something isn't right here. This one isn't contained."
  { picture: "a3-not-this-one", line: { by: "player", text: "Wait. Something isn't right here. This one isn't contained." } },
  // 2026-12-25, the owner's exact words, "from the side": "It's a double door design. The airlock is broken but the inner door is still sealed."
  { picture: "a3-cell-3125", line: { by: "keeper", text: "It's a double door design. The airlock is broken but the inner door is still sealed." }, beside: true },
  // 2026-12-25, the owner's exact words: "Wait... this log says that a senior antimemetics researcher needs to enter every four weeks; they're three months overdue. Guess I'm up, then."
  { picture: "a3-the-log", line: { by: "keeper", text: "Wait... this log says that a senior antimemetics researcher needs to enter every four weeks; they're three months overdue. Guess I'm up, then." } },
];

/** Its two ways on: into the first fight with SCP-3125, or out, the run won. */
// 2026-12-25, the owner's words: "then you get the option to enter with Ruth or Take the W (exit)"
export const ENTER_WITH_RUTH = "Enter with Ruth";
export const TAKE_THE_W = "Take the W";
