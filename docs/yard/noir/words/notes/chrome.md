# chrome writer's notes

Section: chrome (1204 rows, 5556 words built). Outputs under docs/yard/noir/words/sections/: chrome.words.json, chrome.read.md, chrome.pictures.md, chrome.facts.md.

## Progress
- 2026-12-09: started. Read WORDS.md, VOICE.md, voice-decision.md, first-run.new.md, sections/README.md.
- Read all 1204 rows (dump: scratch chrome-dump.txt, made from chrome.keys.json + census.json).
- Decisions so far (the generator holds them all; these are the ones that change names):
  - Enemy plates: Jungle Buzzard > Camp Bully; Mack > Razor Man (his move is Razor); Yard Bull/the yard bull > Railroad Cop/the railroad cop; the gate bull > the gate guard; Nightbird > Decoy (she distracts and whistles); the stoolie > the informer; dicks > detective; dry squad > Prohibition detective; dry agent > Prohibition agent; Flatfoot on the Take > Cop on the Take; Torpedo > Hired Gun; Sandhog > Miner; walking delegate > the union man.
  - Steps: Not a bull > Not a cop anymore (VOICE); Out past the bulls > Out past the railroad cops; Spot the dips > Spot the pickpockets; Off his bindle > Go through his bedroll; Shore the set > Shore up the tunnel; Spot the slips > Find the betting slips; Read the working backwards > Read the chalk ring backwards.
  - Intents: Hod > Bricks; Sinker > Both Fists. People: The envelope's sergeant > Benny Lusk; sandhogs > miners; The Honorable Ambrose Hale > Mayor Hale.
  - Cards: Jimmy > Crowbar; Sneaky Pete > Cheap Wine. Relics: Telephone Slug > Nickel for the Phone; The Float > Head Start; Sleeve Holdout > Inside Pocket; Rosa's Tab > Open Tab (Rosa unmet in Act 1); Little Black Book > Address Book (Dot's book is the story's).
  - The Fence > Shop (first-run.new.md already says "rest, study or shop"); walk the beat > go out; off-duty action > day off; "cracked" > closed; Ida's carbon > Ida's paper; Doc's > The Morgue; Sorkin's > The Pawnshop.
  - Cut: district tags and owners, hazed teasers, case-card tooltips (no case card), RULE n, Build commit, A/B skin letters, "No music files yet", run bar ACT and HARD.
  - Kept by owner's dated wording: AGAIN, FROM THE TOP (BRIEF 5.17); LIGHT/LIVELY (5.16).
  - Fault found in rules text: Shaken tooltip says 25% less; core deals a third less (damage.ts SHAKEN_BPS 6667).
- chrome.words.json written (1204 rows + 2 new: the padlock's two reasons, which core/src/observe.ts:1050/1052 holds and the census missed). Generator: scratch chrome-gen.mjs + chrome-decisions.mjs (key -> [new, why]; unlisted keys keep with their kind's reason). Read-aloud pass done on every changed line.
- Next: chrome.read.md (part 1: the walk's screens at rest, from scratch walk.json made by route.ts; part 2: every other row by screen), then pictures, facts, tally, commit.
- chrome.read.md generated (scratch read-gen.mjs). Second read-aloud pass done; cut 22 tooltip lines that restate their titles.
- Counts (census rule, each string once): 5556 -> 5429 words; 63 cut, 155 changed, 986 kept, 2 added. Route (tally.ts on scratch route-before/after.md): as shown 1957 -> 1865; screens with no words 121 -> 154.
- Next: chrome.pictures.md, chrome.facts.md, commit + push.
- Wrote chrome.pictures.md and chrome.facts.md. Validated chrome.words.json: 1206 entries, every key once, old texts match the keys file, braces balanced.
- Committing the four files and these notes.
