# Notes: dual-use cards and two-front encounters

Started 2026-12-02. Brief target: docs/yard/research/dual-use-systems.md (1500-2500 words).

## Plan
1. Arkham Horror LCG: commit icons, wild, act/agenda, clues, enemies (Rules Reference)
2. Marvel Champions: resources, scheme/threat, acceleration
3. LOTR LCG: questing willpower vs combat (exhaust tension)
4. Griftlands: two decks, dev rationale
5. Gloomhaven: top/bottom, cards as clock
6. Fights in Tight Spaces: objectives
7. Race for the Galaxy / San Juan pay-with-cards; Flesh and Blood pitch; Mage Knight sideways; Netrunner hand-as-health
8. Non-damage win tracks: Signs of the Sojourner, Elder Sign / One Deck Dungeon (ordered symbol tasks), Balatro
9. Detective design: Three Clue Rule / GUMSHOE (no hard gate)

## Progress log

### Arkham Horror LCG (source: arkhamdb.com/rules = Rules Reference replica)
- ST.2: testing investigator may commit any number of cards with an appropriate skill icon from hand; other investigators at the same location may commit ONE card each. Appropriate = matches tested skill or wild. +1 skill value per appropriate icon (rulepop / forum confirm per-icon). Non-matching icons on a committed card give nothing.
- ST.8: discard all cards committed to the test. (Committed = spent, goes to discard.)
- Act advances when investigators as a group spend requisite clues (flat or per-investigator value), during any investigator's turn, free player ability.
- Agenda advances when doom in play >= threshold (flat or per investigator). Mythos 1.2: 1 doom placed on agenda each round. 1.4: each investigator draws 1 encounter card.
- Investigate = intellect test vs location shroud; success discovers 1 clue.
- Upkeep: draw 1, gain 1 resource; hand size 8.
- Chaos bag token modifies skill value; auto-fail token sets skill to 0.
- FFG note: wild icon matches other skills only during skill tests.

### Marvel Champions (source: rulespal.com/marvel-champions/reference)
- Cost paid by discarding cards from hand; each icon = 1 resource of its type (physical/mental/energy); wild icon = any. Excess resources lost (no banking).
- End of player phase: may discard any number, must discard to hand size, then draw up to hand size. => whole-hand refresh each round.
- Villain phase step 1: place threat = main scheme acceleration field (+1 per acceleration icon/token). Step 2: villain activates once per player: attacks if hero form, schemes if alter-ego. Step 3: each player dealt 1 encounter card.
- Main scheme threshold completes stage; villain completing final stage = villain wins. Excess threat does not carry over.
- Thwart removes threat = THW. Crisis icon: threat cannot be removed from main scheme. Side schemes enter with starting threat.
- Win: defeat final villain stage. => scheme is a LOSS timer, not the win track.
- Encounter deck exhausted -> infinite acceleration tokens.
- Boger essay (jboger.substack.com/p/marvelchamp): discard-to-pay eases dead cards ("what you can't play now can always be discarded in favour of others"); "pick his poison" two problems at once.
- Caleb Grace (comicbook.com 2019): thwarting prevents villain winning; attack brings players closer to winning.

### LOTR LCG (source: Core Set Rules Reference v1.0c, FFG PDF rehosted at gamers-hq.de/media/pdf/14/87/bf/mec101_core_set_rules_reference_v10c-compressed.pdf)
- 3.2 Commit: exhaust characters to commit (so they cannot later defend/attack while exhausted; they don't ready at end of step).
- 3.3 Staging: encounter deck reveals ONE card per player AFTER commit. => commit under uncertainty.
- 3.4 Resolution: total willpower vs total threat in staging area. Excess -> progress tokens on quest (active location absorbs first). Deficit -> each player raises threat dial by difference. Tie -> nothing.
- 7.3 Refresh: each player +1 threat every round. Threat 50 = elimination.
- => the dual-use is on characters (quest OR fight), plus a creeping clock (+1/round) and a failure penalty that feeds the clock.

### Griftlands (search results; secondary)
- Two bespoke decks (battle / negotiation) with identical turn structure; reviewers: two decks can be overcomplicated; committing to negotiation punishes in unavoidable combats (pcgamer review). No Klei rationale found yet.
- Griftlands primary rationale: NOT FOUND. Klei forum thread "the game is too biased towards negotiations" (topic 109066) returns 403. Uppercut piece: Forbes - negotiating should matter as much as combat (secondary, via search). Implacableness essay: systems "serve it dependably", criticism is flavour not balance.
- Negotiation rules (gameskinny guide, secondary): core argument resolve = negotiation HP; composure = block; arguments absorb attacks first.

### Gloomhaven (rulespal.com/gloomhaven/rulebook)
- Choose 2 cards, top action of one + bottom of other; leading card sets initiative. Any card can be used as default Attack 2 (top) / Move 2 (bottom), then always discarded. => universal fallback = wildcard-of-low-value.
- Played -> discard; lost icon -> lost pile; active -> active area.
- Short rest: shuffle discard, random card lost. Long rest: initiative 99, choose card to lose, Heal 2, refresh items. Needs >=2 cards in discard.
- Exhausted if HP < 1 or can't play two cards and can't rest.
- Damage may be negated by losing 1 card from hand or 2 from discard. => cards double as HP.
- Giant Brain (giantbrain.co.uk/2022/03/09/gloomhaven-in-focus): time "an emergent property of the decks"; "constantly ticking clock puts pressure on every move". CMU ETC press paper: cards as gameplay timer.

### Flesh and Blood (rules.fabtcg.com/en/cr/04-game-structure/; tcgstacked card pages)
- 4.4.3c: pitch zone cards go to BOTTOM of deck in any order (order hidden). 4.4.3e: lose all resource points at end of turn. 4.4.3f: draw up to intellect.
- Head Jab (Red) WTR098: cost 0, pitch 1, power 3, def 2. Head Jab (Blue) WTR100: cost 0, pitch 3, power 1, def 2. => pitch + power constant (4); red/yellow/blue cycle trades effect for pitch.
- Fan design blog (plasmamainlinedesign): "each additional point of pitch lowering the attack value by 1"; pitch cards held across turns = effective intellect penalty.

### Race for the Galaxy (rulespal.com/race-for-the-galaxy/rulebook)
- "Game cards have three uses": tableau card, one wealth (discard face down to pay), or a good.
- Development cost: discard that many cards face down. Hand limit 10 at round end. Explore: draw 2 keep 1.

### Lost Ruins of Arnak (rulespal.com/lost-ruins-of-arnak/rulebook)
- "A card in hand can either be spent for its travel value or played for its effect. Not both."
- Travel hierarchy: plane pays anything; any travel pays boot; car and boat can't pay each other. "You can always pay a cost by spending a higher travel value."
- Excess travel wasted, no carry over. 2 coins = plane (any icon). Fear cards (junk) carry a boot.
- Played cards stay in play area for round; then shuffled to BOTTOM of deck. Starting deck 6 cards (2 funding, 2 exploration, 2 fear).

### Mage Knight (rulespal.com/mage-knight/rulebook, summary)
- Any non-Wound card sideways = Move 1 / Influence 1 / Attack 1 / Block 1 (not ranged/siege/elemental). Wounds go to hand, can't be played/discarded; Wounds filling hand to limit = knocked out.

### Elder Sign (rulespal.com/elder-sign/rulebook) -- closest structural analog to ordered symbol steps
- Tasks any order unless card has order arrow: "must complete the tasks in order from top to bottom."
- "A player can complete only one task per roll". Investigation symbol needs investigation results >= number shown.
- Failed roll: discard one die of choice, reroll the rest (attrition). If last die discarded -> fail adventure, suffer penalties.
- Focus: after a failed roll, set one die aside for later. Assist: another player on same card.
- Terror effects resolve on failed roll before discarding. Clock advances 3 hours/turn; midnight -> mythos card. Doom track -> Ancient One awakens.
- Yellow die: 4-investigation side replaces terror. Red die: wildcard side (any: 4 inv, lore, peril, terror).
- Monster markers placed on monster tasks ADD tasks that must be completed.

### Signs of the Sojourner (gamedeveloper.com interview with Kattan-Wright; saturshot substack)
- Matching edge symbols with the previous card = successful interaction; mismatch stalls.
- Fatigue cards: no symbols, force mismatch on your turn and the next; gained on long journeys; playable only when hand full.
- Designer: "you aren't winning or losing conversations"; "lack of perfect control over what cards you might draw" mirrors emotional state; cut idea: outcomes influenced by which symbols were most played. Avoid "re-skinned combat system".

### Fights in Tight Spaces (bigbossbattle guide, secondary)
- Room rewards tied to bonus objectives: "picking up briefcases to protecting innocents to taking limited damage". Hover shows rewards.
- PC Gamer review (search snippet only; page truncated): bonus objectives "become far too difficult as the game progresses". COULD NOT READ review body.
- Momentum = per-turn play resource; Combo drops on movement.
- Trials of Fire: dev interview 403; could not verify burn-for-willpower rule.

### OWN DATA ANALYSIS (computed 2026-12-02; scripts in session scratchpad icons.py / faction.py)
Sources: https://arkhamdb.com/api/public/cards/?encounter=0 ; https://marvelcdb.com/api/public/cards/
Arkham player cards (asset/event/skill, no weaknesses, dedup by name+xp+type+text): n=1515
- mean 1.68 icons/card; dist 0:159 (10.5%), 1:499, 2:588, 3:219, 4:45, 5:3, 6:2
- assets mean 1.53, events 1.88, skill cards 1.83
- icons vs cost (asset+event): flat ~1.6-1.9 at every cost 0..5+ => icons NOT priced against cost
- icons vs xp: xp0 1.51, xp1 1.32, xp2 1.88, xp3+ 2.06 (upgraded cards carry slightly more)
- 24.6% of cards carry >=1 wild icon; wild = 469 of 2539 icons (18.5%)
- per faction: home skill share seeker 43% int, guardian 37% combat, mystic 38% will, rogue 36% agi; survivor flat (max 25% agi); neutral 39% wild
Marvel player cards (ally/event/support/upgrade/resource/player side scheme, dedup): n=1554
- 1511 (97.2%) have exactly 1 resource icon; 19 have 0; 21 have 2; 3 have 3
- dedicated resource cards (n=49): 28 give 1, 16 give 2, 3 give 3 (but often with conditions)
- icons flat vs cost (all ~1.00)
- 11.5% of cards carry a wild resource; wild = 187 of 1562 icons (12%)

### OWN DATA: timers and tracks (scripts timers.py / timers2.py; arkhamdb ?encounter=1, marvelcdb ?encounter=1)
Arkham, 119 scenarios with both agendas and acts:
- agenda cards/scenario median 3 (mean 2.71); act cards/scenario median 3 (mean 2.89)
- agenda doom threshold median 6 (mean 6.58); total doom/scenario median 17 => with 1 doom/round baseline, <=6 rounds per agenda, <=17 rounds per scenario (extra doom from cards shortens)
- act cards: only 98 of 344 (28%) carry a positive clue cost (median 2 per investigator, dist 1:11 2:47 3:32 4:5 5:2 8:1); 241 (70%) have no clue value = objective-based advance (defeat X, reach Y, etc.); 5 zero
- caveat: dump includes Return-to / side stories; "none" may include special printed values.
Marvel, 188 main-scheme stages with acceleration > 0:
- acceleration 1 on 170 stages, 2 on 18
- solo rounds from base threat to threshold by acceleration alone: median 7 (mean 6.96); villain schemes + treacheries shorten it.

### Griftlands (vice.com review)
- "Losing in battle means the climb is over"; negotiation loss not run-ending (asymmetric stakes). Negotiation before battle can weaken opponents; murder or mercy at panic threshold. Consequences: clients hate you.

### Mage Knight AP (opinionatedgamers.com/2012/04/25/mage-knight-review/)
- "The number of decisions each turn is huge given your hand size" (Dale Yu); first 3p game almost 5 hours; "10 minutes trying to completely optimize my turn".

### Three Clue Rule (thealexandrian.net/wordpress/1118/roleplaying-games/three-clue-rule)
- "For any conclusion you want the PCs to make, include at least three clues." Players "will probably miss the first; ignore the second; and misinterpret the third". Permissive clue-finding.

### Ace Detective (toccuma.itch.io/acedetective) - noir roguelike deckbuilder demo, 2 win paths (knockout or Sleuth Cards); player asks whether paths differ in reward. No rules detail.

## Next: Monte Carlo symbol-screw sim, then write brief.

### OWN SIM: symbol screw (scratchpad screw.py / screw3.py)
Model: 20-card deck, 1 symbol per card, 5 types, hand 5, step must be paid within one turn.
- even 4/type: single-type step k=1 72%, k=2 25%, k=3 3%; two-type step k=1 95%, k=2 69%, k=3 30%
- 25% wild cards (3/type + 5 wild): single-type k=2 70%, k=3 30%; two-type k=2 90%, k=3 61%
- themed 40% boot: off-type single k=2 14%; two off-types k=2 48%
- 2:1 any-substitution: k<=2 always payable (100%), mean 3.03 cards spent single-type k=2. 3:1: single-type k=2 72% at 3.30 cards; two-type k=2 95% at 2.54 cards; single-type k=3 25%.
Status: research done; writing brief.
- 2026-12-02: brief written to docs/yard/research/dual-use-systems.md (~2500 words). Act spot-check: 8 no-clue acts -> mostly Objective text, some spend clues via abilities.
