import { wikiHolds } from "./holds.ts";

/** What somebody new types on his first evening (a stranger's list, 2026-12-24: 20 of 63 opened on another question's answer), by the question or the entry he wants. */
const asked = {
  "block-next": ["can I keep block", "does block carry over to next turn"], "boss-how": ["how do I beat a boss"], "boss-when": ["when does the boss come"], "case-end": ["how do I end a case"], "c:hangover": ["what is a hangover"],
  "cold-ignore": ["can I skip a lead"], "draw-many": ["do cards stay in my hand", "how many cards do I draw"], "energy-save": ["can I save energy"], "first-do": ["what do I do first"],
  "first-turn": ["do they attack on turn 1"], "fist-what": ["what is the fist"], "getup-why": ["why did he get up again"], "hard-what": ["what changes on hard"], "hp-back": ["how do I heal"],
  "intent-more": ["why did I lose more health than it said"], "justin-arrow": ["why is his number gray"], "lead-dots": ["what does the number on the calendar mean"],
  "sour-look": ["what does the yellow plant mean"], "lose-keep": ["do I lose my deck when I die", "what happens when I die"], "money-how": ["how do I get money"], "need-everyone": ["do I have to kill everyone"],
  "paired-chain": ["what is the chain"], "play-cant": ["why can't I play this card"], "play-or-spend": ["what is the difference between play and spend"],
  "remove-how": ["how do I get rid of a bad card", "how do I remove a card"], "run-long": ["how long is a run"], "save-run": ["is my game saved"], "shop-sell": ["can I sell cards"],
  snowflake: ["what does the snowflake mean"], "spend-gone": ["is my card gone when I spend it", "do I get the card back after I spend it"], "spend-how": ["how do I use a card's symbols"], "spend-two": ["why can't I spend more than 2 cards"],
  "step-slash": ["what is the slash on a step"], "step-why-not": ["why didn't my card fill the step"], "stop-attack": ["how do I stop him hitting me"], "t:bleeding": ["what is bleeding"],
  "t:both": ["what does Both mean"], "t:drunk": ["what is drunk"], "t:exhaust": ["what does exhaust mean"], "t:exposed": ["what does exposed do"], "t:favor": ["what is a favor"],
  "t:fill": ["what does Fill mean"], "t:grit": ["what is grit"], "t:habit": ["what is a habit"], "t:hunch": ["what is hunch"], "t:incoming": ["what is the broken heart"],
  "t:off-duty": ["what is a day off"], "t:optional-step": ["what is the optional step"], "t:paired": ["what does paired mean"], "t:relic": ["what is a relic"], "t:rival": ["what is the red track"],
  "t:scry": ["what is scry"], "t:shaken": ["what does shaken do"], "t:undo": ["how do I undo"], "t:wild": ["what is a wild"], "undo-why": ["why can't I undo"],
  "upgrade-how": ["how do I upgrade a card"], "wave-when": ["more enemies are coming"], "win-how": ["how do I win"],
  "any-on-him": ["he has 264 health do I have to kill him"], "s:boss": ["what do I get for beating the boss"], "s:rest": ["how do I rest"], "s:shop": ["where is the shop"],
  "t:card-reward": ["should I skip a card"], "t:elite": ["what is a hard case"], "t:energy": ["what do the numbers on the cards do", "how many cards can I play per turn", "how do I get more energy"],
  "t:enemy-turn": ["what happens when I end my turn"], "t:lead": ["what does the lips picture on a lead mean"], "t:rewrite": ["why did the last step suddenly want 6 instead of 4"],
  "t:step": ["what are the steps at the top"],
} as const;

/** What somebody types who sees a drawing and does not know its name (games/four-dollars/wiki/looks.ts), by where he wants to come out. */
const looks = {
  "t:grit": ["muscles", "strong man"], "t:exposed": ["bullseye", "arrow and target"], "t:shaken": ["scared face"], "t:drunk": ["spiral"], "t:hesitate": ["pause"], "t:flee": ["running man"], "t:relic": ["medal"], "t:paired": ["chain"],
  "/words?sign=hatchet-hatchet": ["axe"], "/words?sign=reach-reach": ["branches"], "/words?sign=a-cuff-cuff": ["handcuffs"], "/words?sign=counts-twice-tomorrow-moon": ["half a moon"], "/words?sign=the-map-tab-map": ["folded map"],
  "e:lester": ["steering wheel"], "e:diver": ["diving helmet"], "e:halfhand_rusk": ["dynamite"], "e:cyril_voss": ["ear"], "r:a_hard_man": ["hat on an anvil"], "r:gold_tooth": ["gold scales"], "r:hair_of_the_dog": ["red drink with celery"], "r:duchess": ["big brown dog"],
} as const;

wikiHolds("four-dollars", [], { plain: true, asked: { ...asked, ...looks } });
