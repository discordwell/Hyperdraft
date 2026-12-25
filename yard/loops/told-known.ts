// What the page and the interface tell in other words, for `told.ts`: pairs that no count of words can match, each with
// its reason, so that the next run does not name them again. A pair is met only where the other side says its part: with
// `by` taken out of the text, the sentence is a gap again. A number caught in brackets by both has to be the same one, by its name where it has one and by its place where not.
// The game's own words for health, gold, a relic and energy are put into these four before a row is asked (`inPlainWords`),
// so that a game may rename them and no row has to be changed (2026-12-25: Santa Claude's minutes became health in an evening).
// Kept short: a fact that the interface lacks is told to whoever makes it, and is not written down here.

export type Known = { readonly says: RegExp; /** What the other side says for it; null: rightly not told there. */ readonly by: RegExp | null; readonly why: string };
export type Pairs = { /** Sentences of the page. */ readonly page: readonly Known[]; /** Parts of the text. */ readonly text: readonly Known[] };

/** In every game on the shell. */
const ALL: Pairs = {
  page: [
    { says: /^Taken off a hit before health\.$/, by: /Block: Stops that much of a hit/, why: "what Block does, on the shell's plate" },
    { says: /^Falls$/, by: /falls: nothing is left|is defeated|is beaten/i, why: "a foe that a card held over it would finish" },
    { says: /^[\u2212-](\d+) falls$/, by: /is hit for (\d+)\b.*\bhad left/, why: "a blow that finishes it" },
    { says: /^Next, nothing\.$/, by: /does nothing/, why: "a foe that means to do nothing" },
    { says: /^(?:Press|Drag|Scroll|Point|Right-click|Right click|Back to)\b[^:]*$/, by: null, why: "how a thing on the page is taken hold of" },
    { says: /^Click it to see its cards\.$/, by: null, why: "how a pile is opened" },
    { says: /^It's shuffled into a new draw pile when that runs out\.$/, by: null, why: "what a discard pile is" },
    { says: /^Right click a card: its words are explained/, by: null, why: "the same, as a hint" },
    { says: /^In no order\.$/, by: /\(\d+ unseen\)/, why: "the draw pile hides its order" },
    { says: /^You went another way\.$/, by: /\(passed\)/, why: "a place gone by" },
    { says: /^undo$/i, by: null, why: "nothing done is taken back at the interface: `try` says it beforehand" },
    { says: /^Done\.$/, by: /\(taken\)/, why: "a place one has been at" },
  ],
  text: [
    { says: /^finish the choice on the screen first$/, by: null, why: "the page lets nothing else be pressed" },
    { says: /^deck \d+$/, by: null, why: "it stands on the deck in the corner, with the frame" },
    { says: /^\d+ unseen$/, by: null, why: "the page says that the pile has no order it tells" },
    { says: /^common$/, by: null, why: "the page marks the rarer ones alone" },
    { says: /^[^:]+:$/, by: null, why: "a heading of the text" },
    { says: /\bscry\b|^each by its name and number$|^front first$|^separated by commas$|^"Jab "$/, by: null, why: "how the interface is answered" },
    { says: /^it needs a target$|^finish the \w+ first$|does nothing now: /, by: null, why: "why an act is not open, and a move that will not be: the page shows neither press nor move" },
    { says: /^[A-Z]\w+ ends by itself after the last one$|^"go back and choose again"/, by: null, why: "how the interface goes on" },
    { says: /^(?:The run is (?:won|lost)\.|sold|or pay to remove one|or make 1 card better\.?)$/, by: null, why: "a word of the text for what the page draws" },
    { says: /\bsession (?:forecast|try)\b|^To lay several cards|^counted from 1|^Ahead$/, by: null, why: "how the interface is asked" },
    { says: /^day \d+$/, by: null, why: "a day is a stop, and the map shows where one is" },
    { says: /^[A-Z][\w' -]*? \d+[a-z]$|^\d+[a-z]$/, by: null, why: "a place of the map by its number" },
    { says: /^(?:enemy )?intents? (?:is |are )?hidden$|^and what the hidden intents bring$/, by: null, why: "the page says over the foe that its next move is hidden" },
    { says: /^[A-Z][\w' ]+: Get [^:]+\.$/, by: null, why: "the thing one gets, by its name and its picture at the answer" },
    { says: /^[A-Z]\w+ 0$/, by: null, why: "a count that stands at 0 is not drawn" },
    { says: /^Clear the room and the fight is won\.$|^beat the \d+ standing to win the fight\.$/, by: null, why: "the page shows who stands, and that is all there is to win" },
  ],
};

const GAMES: Readonly<Record<string, Pairs>> = {
  beast: {
    page: [
      { says: /^\d+ gold: \d+$/, by: /gold \d+/, why: "the purse, while what a cage pays is counted into it" },
      { says: /^Spend it at a shop\.$/, by: /^ *gold: /, why: "the word gold" },
      { says: /^(?:REC|Recording|Your camera(?: runs while you fight\.)?|It changes nothing\.|It does nothing in the fight\.)$/, by: null, why: "the light of a camera that does nothing" },
      { says: /^(?:You|Watching|Likes|Subscribed): \d+$/, by: null, why: "how many watch him, for show" },
      { says: /^Hype: (?<n>\d+)$/, by: /^ *Hype: (?<n>\d+)/, why: "the line of the Hype" },
      { says: /^Every card is free$|^You can play your whole hand, every turn\.$|FREE TO PLAY$/, by: /a card costs nothing to play/, why: "the head of the hand" },
      { says: /^Once it has done its job, everything (?:else )?not shut in takes \d+ Fright/, by: /^ *Loud: /, why: "the word Loud, and the number on the card" },
      { says: /^(?:It is never offered|Every run starts with it|Offered most often of all cards|Common)\.?$/, by: null, why: "how often a card is offered, on its page" },
      { says: /^(?:SCP-[\d-]+|D-\d+|[A-Z][\w ]+), [A-Z][\w' -]+$/, by: null, why: "the second name of a thing" },
      { says: /^The run has 3 acts/, by: null, why: "what the map shows" },
      { says: /^Then they hit you for (\d+)\.$|^They hit you for (\d+)\.$/, by: /you lose (\d+) health/, why: "what trying to end the turn says" },
      { says: /^\d+ left$/, by: /Fright|\bpush|\bbars?\b|Block/, why: "what the cage pushes and holds after a card, added up: trying says each step" },
      { says: /^Push in your cage: 0$/, by: /^Cage: empty/, why: "the line of the cage" },
      { says: /^In your cage (?:it|he|she) pushes on the bars with (?<n>\d+): |^(?:It|He|She) pushes on the bars with (?<m>\d+): /, by: /in the cage(?: it would push|, pushing) (?<n>\d+)|, pushing (?<m>\d+)/, why: "the push it has; what it is made up of is on the page alone" },
      { says: /^(?:It|He|She)'s in your cage now\.$|^(?:Its|His|Her) numbers stay here/, by: /^Cage: /, why: "who is in the cage" },
      { says: /^(?:It|He|She)'s shut in a cell for the rest of the fight\.$|^Caught\.$/, by: /is shut in\.|Shut in this fight/, why: "who is shut in" },
      { says: /^Each point past that adds one to (?:its|his|her) push\.$/, by: /^ *extra push: /, why: "the word extra push" },
      { says: /^If it doesn't, you lose (\d+) health /, by: /a forfeit of (\d+) health/, why: "the line of the dare" },
      { says: /^You lose (\d+) health, and the door shuts on /, by: /hold the door \(take (\d+)\)/, why: "the line of the turn's end" },
      { says: /^(?:Holding the door|Shutting the door|Ending the turn) takes (\d+) health$/, by: /\(take (\d+)\)|you lose (\d+) health|you take (\d+)\./, why: "the same" },
    ],
    text: [],
  },
  delve: {
    page: [
      { says: /^When your next turn starts$/, by: /\bare left\b/, why: "the name of the number that says what is left of your health" },
      { says: /^(?:No hit you can see comes at you|None of the foes' hits gets through to you)\.$/, by: /you lose no health/, why: "what trying to end the turn says" },
      { says: /^The foes' hits take (\d+)\.$/, by: /you lose (\d+) health/, why: "the same" },
      { says: /^The foes' hits take \d+, more than you have\.$/, by: /the run is lost/, why: "the same with nothing left" },
      { says: /^Once the cards activate(?:: .*)?$|^\d+ health left(?:, and \d+ Guard)?\.$|^(?:Then the foes' hits|It falls before the foes act)\b.*$|^.+ (?:has|stands again with) \d+ health\.$|^In this Work it hits for \d+/, by: /^(?:Block \d|Beside the blocks): .+ activates/, why: "the page adds up what the Work leaves; trying it says each step with its number" },
      { says: /^Its Cracks take (?:\d+ more|the last \d+)/, by: /\bCracks\b/, why: "the word says what Cracks do as a turn starts" },
      { says: /^This Work raises it to level (\d+)\.$/, by: /activates, \d+ levels? higher, at level (\d+)/, why: "what trying says of it" },
      { says: /^(?:.+ )?Wall \d+,? \+\d+ each turn\.$/, by: /\bWall \d+, \+\d+ each turn\.|\bactivates, \d+ levels? higher/, why: "on its block a card has the numbers of the level this Work gives it; the text has those of its own level, and trying says the level" },
      { says: /^.+: (?<n>\d+) health$/, by: /\bhealth (?<n>\d+)\b/, why: "a wall on its block" },
      { says: /^A hit that gets past your Guard strikes it before it reaches you\.$/, by: /^ *wall: /, why: "the word wall" },
      { says: /^(?:\d+|one|1) lights? (?:is|are) lit, so every foe is lit\.$|^Lights lit$/, by: /Every foe is lit\.|\blit\b/, why: "what the lights are counted for" },
      { says: /^(?:\d+ [\w-]+ ore )?This fight has given (\d+) more so far, yours when you win\.$/, by: /\b(\d+) dug this fight/, why: "the seam's line" },
      { says: /^What you dig is yours when you win\.$/, by: /yours when the fight is won/, why: "the seam's line" },
      { says: /^0 [\w-]+ ore$/, by: null, why: "an ore one has none of is not listed" },
      { says: /^You're (\d+) rows? down\.$/, by: /^Act \d, day (\d+)/, why: "a day is a row" },
      { says: /^Spend it at a stall on cards and relics|^Some events cost gold too\.$/, by: /^ *gold: /, why: "the word gold" },
      { says: /^Everything on the blocks activates, block by block from the left\.$/, by: /^ *Work: Your turn's act/, why: "the word Work" },
      { says: /^(?:\d+|One|one) (?:other )?walls? stands?\b.*: each card you lay just left of a wall heals it \d+; just right, that wall hits for \d+\.$/, by: /^ *Cards beside walls: /, why: "the word; how much, the wall's own number, stands on the wall's card" },
      { says: /^An empty hollow$|^What slept here is up\.$|^No more noise wakes anything in this fight\.$/, by: /Nothing is left here to wake/, why: "the line of the noise" },
      { says: /^It is (?:not )?the middle card, so it hits/, by: /Rocking Stone/, why: "whether it stands in the middle is seen from the blocks" },
      { says: /^A (?:Pick|Mattock|[A-Z]\w+)(?: or a \w+)? laid here digs (?:ore|it) instead of hitting/, by: /^ *Digs: Laid on the last block/, why: "the word Digs" },
      { says: /^Passes walls$/, by: /reaches past your walls/, why: "the name of a sign over a foe" },
      { says: /^Level \d\.$/, by: null, why: "each plus after a card's name is a level" },
      { says: /^It stands here for the fight(?: and activates every turn)?\.$/, by: /^ *Stands: /, why: "the word Stands" },
      { says: /^It stands beside the blocks/, by: /^ *Beside the blocks: /, why: "the line of what stands there" },
      { says: /^(?:You're|The boss is) \d+ rows down\.$/, by: /^Map \(\d+ rows/, why: "the map's own line" },
      { says: /^It has waited here for you, .*down to (?<at>\d+) health, with (?<n>\d+) health/, by: /\((?<n>\d+) health[^)]*\) has waited here for you\..*down to (?<at>\d+) health/, why: "the text's own line at the head of the fight" },
      { says: /^The swing makes 1 noise\.$|^The way up makes \d+ noise|^\d+ loose stones? falls? on you|^A loose stone falls on you/, by: /\(\d noise/, why: "the answer that digs there" },
      { says: /^Click it to /, by: null, why: "how a thing on the page is taken hold of" },
      { says: /^[A-Z][\w' ]+(?: x\d)?(?:, [A-Z][\w' ]+(?: x\d)?)+$/, by: null, why: "whom one met, on the page after the end" },
      { says: /^It cost you (?:no|\d+) health\.$|^It gave you \d+ health back\.$/, by: null, why: "the same" },
      { says: /^Raise .+ to level \d: [123]$/, by: /Raise .+ to level \d/, why: "the level it has now, on its picture" },
    ],
    text: [
      { says: /^\d+ free$|^health \d+$|^\d+ [A-Z].*$/, by: null, why: "a block and what stands on it: the page draws the row" },
      { says: /^\d+[a-c]$/, by: null, why: "a place of the map" },
      { says: /^\| /, by: null, why: "a list's own line" },
      { says: /^(?:but|and|picks at random from|then|this turn)?\s?[\w' -]+(?:: \d+ damage\b(?!.*\b0 times).*|\s\d+(?:x\d+)?| instead)$/, by: null, why: "a move that is to come: the page draws them all, a sign and a number each" },
      { says: /numbers grow with its level|^but .+ do not\.$|^.+'s do not\.$/, by: null, why: "seen on the card's own page: its number is the same at every level" },
      { says: /^\d+ of it blown up$|^until the rest are down\.$|^activated \d+ times$/, by: null, why: "a count the page draws" },
    ],
  },
  santa: {
    page: [
      { says: /^It uses (\d+), and you have nothing left until the reset\.$/, by: /it costs (\d+) energy(?: to hit)? and you have 0/, why: "a card there is not enough energy for" },
      { says: /^It uses (\d+), and you have (\d+) left until the reset\.$/, by: /it costs (\d+) energy(?: to hit)? and you have (\d+)/, why: "the same with something left" },
      { says: /^(\d+) health back at most, or improve 1 card\.$/, by: /heal (\d+) at most, or make 1 card better/, why: "a time border" },
      { says: /^Only one way leads on from here, to /, by: /\d[a-z] [^|>]*> \d+[a-z]\b/, why: "the map's own lines have the ways" },
      { says: /^(?:KEEP A CARD|KEEP THEM)$/, by: /\d+\. Keep /, why: "the answers say what is asked" },
      { says: /^Take none$/, by: /\d+\. (?:leave|skip)/, why: "the answer that takes nothing" },
      { says: /^.+ costs 1$/, by: /^ *Haiku: /, why: "the page draws what it costs, with an antler for the first two that Haiku carries; the text has the nought" },
      { says: /^(?:Hit|Arrives)$/, by: /intends|does nothing/, why: "the name of a sign over a foe, for what the text has in words" },
      { says: /^End the turn now and it is morning\.$/, by: /the run is lost/, why: "no health left" },
      { says: /^Nobody came by here\.$/, by: /\(passed\)/, why: "a house gone by" },
      { says: /^You get (\d) energy for each developer you left a present tonight\.$/, by: /You get (\d) energy for each developer/, why: "the hand has the sum, the deck the words" },
      { says: /^Use all .+: (\d+) damage to every foe for each 1\.$/, by: /Use all .+: (\d+) damage to every foe for each 1/, why: "the same" },
      { says: /^At 0 it is dawn/, by: /^ *health: /, why: "the word health" },
      { says: /^(?:The machines on the way|Vending machines) take nothing else\.$/, by: /spend gold|^ *gold: |gold \d+/, why: "what a machine asks for is in its prices" },
      { says: /^Played and spent cards\.$/, by: /\bDiscard: \d/, why: "the pile" },
      { says: /^Its door is shut$/, by: /Small door/, why: "the foe's own line has the door" },
      { says: /^Put in how much\? (\d+) of (\d+) are in$/, by: /(\d+) of (\d+) are in/, why: "the card's own line" },
      { says: /^(?:It took one already|The flap is shut)\.$/, by: /done this visit/, why: "a card taken out at this machine" },
      { says: /^\d+ gold left$/, by: null, why: "what is left after the price, worked out" },
      { says: /^It works for the rest of the night\.$/, by: /^ *relic: /, why: "the word relic" },
      { says: /^Put a card in: (\d+) gold$|^Takes gold only$/, by: /Remove a card, one a visit: (\d+)|remove one/, why: "the machine that takes a card out" },
      { says: /^Who pulls (?:as well|tonight)\?$/, by: null, why: "a heading over the reindeer" },
      { says: /^Next, nothing\.$/, by: /intends Hesitate/, why: "the name of a turn in which it does nothing" },
    ],
    text: [
      { says: /^Ahead$/, by: null, why: "a heading of the text" },
      { says: /^intends Hesitate$/, by: null, why: "a turn in which it does nothing: \"Next, nothing\"" },
      { says: /^sold$|^done this visit$/, by: null, why: "a sold thing is gone from the page's machine" },
      { says: /^heal \d+ at most$|^or make 1 card better$/, by: null, why: "a time border: \"21 health back at most, or improve 1 card\"" },
    ],
  },
  "last-train": {
    page: [
      { says: /^Spent at (?:a|the) shop(?: between fights)?\.$/, by: /^ *gold: /, why: "the word gold" },
      { says: /^(?:Each of its hits deals that much more|It's added to each hit)\.$/, by: /^ *Strength: /, why: "the word Strength" },
      { says: /^(?:What each carriage does if it activates now|What your Block and your carriages take of each hit|Pull it to a notch|The lever$)/, by: null, why: "how the page is asked for the numbers on the train, and how the lever is pulled" },
      { says: /^(?:WIDE OPEN|ROLLING|HIGHBALL)$/, by: null, why: "the word painted at the lever" },
      { says: /^Wide open: (?<n>\d+) energy(?:: \d+)?$/, by: /^ *Wide open: .*It costs (?<n>\d+) energy/, why: "the word Wide open" },
      { says: /^Highball: (?<n>\d+) energy(?:: \d+)?$/, by: /^ *Highball: .*for (?<n>\d+) energy/, why: "the word Highball" },
      { says: /^Your whole train activates once more, before the foes act/, by: /^ *Highball: /, why: "the same" },
      { says: /^Day (?<d>\d+) of \d+(?:, .*)?$/, by: /^Act \d, day (?<d>\d+)/, why: "the text's first line" },
      { says: /^One day a stop\.$/, by: null, why: "how the days are counted" },
      { says: /^The end of the line is day (\d+)\.$/, by: /\bthe last fight is row (\d+)/, why: "a row is a day" },
      { says: /^Today: (.+)\.$/, by: /^(.+), turn \d+$/, why: "the fight's name" },
      { says: /^(.+): it gains (\d+) Strength\.$/, by: /intends (?:the )?([^:]+): .*\bgains (\d+) Strength/, why: "the move's own line" },
      { says: /^([^:]+): (\d+) damage\.$/, by: /intends (?:the )?([^:]+): (?:.*\D)?(\d+)(?: damage\b|$)/, why: "the same" },
      { says: /^([^:]+): (\d+) hits of (\d+)\.$/, by: /intends (?:the )?([^:]+): (\d+) damage (?:twice|\d times)/, why: "the same" },
      { says: /^Double or Nothing: /, by: /intends Double or Nothing: bets (\d+)\. .*; (?:deal|have) less, and she hits you for \1/, why: "her bet; what she bets next is a sentence of its own" },
      { says: /^(?:Your train can't reach .+ while .+ stands? in the way|In the way)\.?$/, by: /stands in the way: your carriages hit it before any other foe/, why: "the foe's own note" },
      { says: /^(?:Your carriages hit this one first|Unless you set it, it goes to the foe with the least health\.)$/, by: /^ *sight: /, why: "the word sight" },
      { says: /^The carriage takes up to (\d+) of it, and you take the rest\.$/, by: /\b(\d+) taken by your carriage/, why: "what trying to end the turn says" },
      { says: /^(?:It|He|She) falls before (?:it|he|she) can act\.$/, by: /\bfalls: nothing is left of it/, why: "the same" },
      { says: /^He hits (\d+) harder for each card you keep\.$/, by: /He hits (\d+) harder for each/, why: "his own note" },
      { says: /^Every carriage activates twice now and twice next turn\.$|^Then it burns up for \d+ damage to every foe, and its card comes back to your hand\.$/, by: /^ *alight: /, why: "the word alight" },
      { says: /^\d+ cards? back in your hand/, by: /^Your hand holds \d+ cards/, why: "cards that come back, counted against the hand's limit" },
      { says: /^Your hand holds (\d+) at most\.$/, by: /^Your hand holds (\d+) cards at most/, why: "the text's line under the hand" },
      { says: /^You see what it is when you (?:get there|reach it)/, by: /^ *Unknown: /, why: "the word Unknown" },
      { says: /^Played now it does nothing\.$/, by: /Nothing would change/, why: "what trying it says" },
      { says: /^The map marks this fight /, by: null, why: "how a kind of fight is drawn on the map" },
      { says: /^(?:On to the next picture|Every model is an improvement on the last|CowTrans heelers!)\.?$/, by: null, why: "a sign painted in the picture, or how it is turned over" },
      { says: /^Pick one to see what she pays\.$/, by: null, why: "each card's price is in the text" },
      { says: /^Take (?:none of the three|no relic), and go on\.$/, by: /\d+\. (?:leave|skip|go on)/i, why: "the answer that takes nothing" },
      { says: /^(?:It joins|It goes into) your deck\.$/, by: /\d+\. (?:Take|Buy) /i, why: "what taking a card does" },
    ],
    text: [
      { says: /^(?:azure|bone|lemon|jade|pink)$/, by: null, why: "a card's colour is seen" },
      { says: /^\[?\w+ \d+[a-c]$/, by: null, why: "a place of the map" },
    ],
  },
  mothlight: {
    page: [
      { says: /^.+ \(burn .+\)$/, by: /\(burn a card\)/, why: "one line for each card there; the text has one line and the cards' numbers" },
      { says: /^Not in the order you draw them\.$/, by: /\(\d+ unseen\)/, why: "the draw pile hides its order" },
    ],
    text: [
      { says: /^and a better prize: a relic\.$/, by: null, why: "the map says of each hard fight what it brings: \"3 to 4 buttons, a relic and a card\"" },
      { says: /^It buys your lantern's light\.$/, by: null, why: "an offer of the shop's own" },
      { says: /^and the card counts what went\.$/, by: null, why: "the card says \"for each\"" },
      { says: /^Choose a lantern for the crossing\.$/, by: null, why: "the heading over three lanterns" },
    ],
  },
  moult: {
    page: [
      { says: /^What goes over (\d+) is lost\.$/, by: /^Shell \d+ of (\d+)/, why: "what her shell holds" },
      { says: /^(?<shed>\d+) Shell off(?:, last turn's \d+ doubled)?: (?<might>\d+) Might, \d+ for every \d+\.$/, by: /^A moult now: (?<might>\d+) Might for (?<shed>\d+) Shell/, why: "what a moult gives now; the word has the rate and the doubling" },
      { says: /^No Shell on\.$/, by: /^You: .*\bShell 0\b/, why: "nothing to shed" },
      { says: /smells? it\.$/, by: /will smell it/, why: "who smells a moult, a count in its line" },
      { says: /^If you end the turn now you wake with \d+\.$/, by: null, why: "`try \"end turn\"` says what each blow takes off the Shell" },
      { says: /^If you end the turn now you have (\d+)\.$/, by: /you lose (?:no|\d+) health, and (\d+) are left/, why: "what is left of her health" },
      { says: /^If you end the turn now you die\.$/, by: /the run is lost/, why: "the same with none left" },
      { says: /^Stop \d+$/, by: /^Act \d+, day \d+/, why: "the leaf's number, counted over all acts" },
      { says: /^Dame Gunnora Tull$/, by: null, why: "her own name" },
      { says: /^(?:Health \d+ of \d+|\d+ gold): \d+$/, by: null, why: "what the last act gave, drawn for a moment: its own answer tells it" },
      { says: /^(?:Look through your deck and pick one|Looking is free|Pick a card first)\.$/, by: null, why: "how a card is chosen on the page" },
      { says: /^You can play (\d+) more cards this turn\.$|^You can play one more card this turn\.$|^Cards this turn$/, by: /^Plays this turn: \d+ of \d+/, why: "the last cards of a turn" },
      { says: /^Limbs (\d) of \1$/, by: null, why: "a limb lost is told when one is" },
      { says: /^Limbs \d of \d$/, by: /\d limbs? lost/, why: "the same number from the other end" },
      { says: /^(?:Costs nothing|Used once|A jar is used once, on your turn, and costs nothing)\.$/, by: /^Owes you one \(once: ask any time on your turn, for nothing/, why: "a jar" },
      { says: /^[A-Z][\w ]+, \w+ stops? on, leads to /, by: /\d+[a-z] [^|>]*> \d+[a-z]\b/, why: "the map's own lines have the ways" },
      { says: /^\d+ (?:attacks?|skills?|habits?)(?: \d+ (?:attacks?|skills?|habits?))*$/, by: /^Deck \(/, why: "how many of a kind, over a list that the text gives whole" },
      { says: /^Upgraded$/, by: /\+ \(/, why: "a plus after its name" },
    ],
    text: [
      { says: /^\d+ will smell it$/, by: null, why: "the page names them" },
      { says: /^on the nail\b.*|.*\bhangs on the nail\b.*/, by: null, why: "the Shell that hangs on the nail is a picture on the page" },
    ],
  },
};

export const knownOf = (id: string): Pairs => ({ page: [...ALL.page, ...(GAMES[id]?.page ?? [])], text: [...ALL.text, ...(GAMES[id]?.text ?? [])] });

/** Whether one of these pairs is this sentence, and the other side says its part. */
export function toldSo(sentence: string, other: string, pairs: readonly Known[]): boolean {
  return pairs.some((k) => {
    const said = k.says.exec(sentence);
    if (said === null) return false;
    if (k.by === null) return true;
    // Those of a name have to be the same in both, and the rest one after the other.
    const named = said.groups;
    if (named !== undefined) return [...other.matchAll(new RegExp(k.by.source, `${k.by.flags.replace(/[gm]/g, "")}gm`))].some((m) => Object.entries(named).every(([n, v]) => v === undefined || m.groups?.[n] === undefined || m.groups[n] === v));
    const numbers = said.slice(1);
    return [...other.matchAll(new RegExp(k.by.source, `${k.by.flags.replace(/[gm]/g, "")}gm`))].some((m) => numbers.every((n, i) => m[i + 1] === undefined || m[i + 1] === n));
  });
}
