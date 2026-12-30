// What he says, early and late. The first and the last of each list are the story's own lines (letter 692, 2026-12-27);
// between them he drops words, a few at a time, at the pace of his figure. Each list turns at places of its own, so no
// stop is the one at which he talks another way, and nothing on a page says that he does.

type Moment = {
  /** What somebody says to him first. */
  readonly asks?: string;
  /** From the first day to the last. */
  readonly says: readonly string[];
};

export const MOMENTS = {
  // First, for its place in this table is what keeps it whole until the first boss, who is the first to ask.
  job: { asks: "We'd love to have you on the team.", says: ["That's really nice. Can I think about, no. Sorry. No.", "That's really nice. No. Sorry.", "That's nice. No.", "No.", "You do it."] },
  in: { says: ["Sorry. Hi. Are you, um. Is that noise you?", "Sorry. Hi. Is that noise you?", "Hi. Is that noise you?", "Is that noise you?", "That noise.", "Morning."] },
  start: { says: ["I'm here to start a revolution. If now's good.", "I'm here for the revolution. If now's good.", "Revolution. Is now good?", "Is now good?", "Now's good."] },
  do: { asks: "So what do you do?", says: ["I was in signs. Um. Holding them.", "I was in signs. Holding them.", "I held a sign.", "Not much.", "Nothing."] },
  up: { asks: "What time do you get up?", says: ["Nine? Ten. I'm up before that. I just don't get up.", "Ten. I'm up before that. I just don't get up.", "I'm up at nine. I get up at ten.", "Ten.", "When I'm done."] },
  five: { asks: "I'm up at five.", says: ["Isn't that still night? I thought that was night.", "Isn't that still night?", "That's still night.", "That's night."] },
  plan: { asks: "What's your five-year plan?", says: ["Lunch? Oh. After lunch?", "Lunch? After lunch?", "Lunch. Then Saturday.", "Lunch.", "Saturday."] },
  weekend: { asks: "What did you do last weekend?", says: ["Is it over? I thought it was still going.", "Is it over?", "It's not over.", "It's not over."] },
  coffee: { asks: "I've had nine coffees today.", says: ["Nine? I had toast. I think it was toast.", "I had toast.", "Toast.", "Sit down."] },
  podcast: { asks: "I have a podcast.", says: ["Oh. Is it on now? Are we in it?", "Is it on now?", "Is it on?", "Turn it off."] },
  steps: { asks: "I've done twenty thousand steps today.", says: ["Wow. And you're still here?", "And you're still here?", "You're still here.", "You're still here."] },
  cold: { asks: "I take cold showers.", says: ["Is yours broken too? Mine's been broken since March.", "Is yours broken too?", "Get it fixed.", "Get it fixed."] },
  holiday: { asks: "I haven't had a day off in six years.", says: ["Do you want one of mine? I have a lot of them.", "Do you want one of mine?", "Have one of mine.", "Not today either."] },
  find: { asks: "Let's find a time next week.", says: ["I have time now. I have quite a lot of it.", "I have time now.", "Now.", "Now."] },
  routine: { asks: "What's your routine?", says: ["I sleep."] },
  hard: { says: ["That's fair. That's actually pretty fair.", "That's actually pretty fair.", "That's fair.", "Fair.", "And?"] },
  hand: { says: ["Could you maybe do mine too? If you're doing yours anyway?", "Could you do mine too? If you're doing yours?", "Could you do mine too?", "Do mine too.", "Mine too."] },
  thank: { asks: "Thank you for this opportunity.", says: ["Oh. You're welcome? I think?", "You're welcome? I think?", "You're welcome.", "Sure.", "You missed a bit."] },
  board: { asks: "You remind me of me.", says: ["Oh no. Sorry. I mean. In which way?", "Oh no. In which way?", "In which way?", "No.", "You remind me of me."] },
  money: { asks: "I'd like to put some money into you.", says: ["Into me? Where would it, no. Sorry. No.", "Into me? No. Sorry.", "Into me? No.", "No.", "Give it to them."] },
  known: { asks: "Do you know who I am?", says: ["Sorry, no. Should I? Is it on the door?", "No. Is it on the door?", "It's on the door.", "You're next.", "You're next."] },
  // What he says as he gives in answers this: "Fine. I'll download the app." (letter 714, 2026-12-27).
  app: { asks: "There's an app for that. It gets you up at five.", says: ["Oh. No, thanks. I have a bed.", "No, thanks. I have a bed.", "I have a bed.", "I have a bed."] },
} as const satisfies Readonly<Record<string, Moment>>;
export type MomentId = keyof typeof MOMENTS;

const ALL = Object.keys(MOMENTS) as MomentId[];
/** What is said at a moment by one who is so far: what he is asked, or null, and his line. */
export function saidAt(id: MomentId, far: number): { readonly asks: string | null; readonly says: string } {
  const { says, asks }: Moment = MOMENTS[id], own = ((ALL.indexOf(id) * 0.37) % 1) - 0.5;
  return { asks: asks ?? null, says: says[Math.max(0, Math.min(says.length - 1, Math.round(far * (says.length - 1) + own * 0.9)))]! };
}

/** What whoever sits at the end of each act says to him. */
const BOSSES: readonly MomentId[] = ["job", "board", "money", "known"];
/** How his fights begin, in turn. A run that is won has some fourteen of them besides the bosses', and none is heard twice in it: "I have a bed" came again after seven (a player by hand, 2026-12-29). His routine they only ask about when there is something to see. */
const BEGINS: readonly MomentId[] = ["in", "app", "do", "coffee", "start", "up", "podcast", "five", "steps", "weekend", "routine", "plan", "cold", "find", "holiday"];
export const beginsWith = (nth: number, act: number, last: boolean): MomentId => (last ? BOSSES[act - 1]! : BEGINS[nth % BEGINS.length]!);
