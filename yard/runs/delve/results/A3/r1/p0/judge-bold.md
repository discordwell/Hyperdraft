# A3 r1 p0: judge-bold

Lens: bold. What could go off, and what is capped for no reason. I judged the three drafts through this lens only.
Lane read: `yard-trunk-lanes/gameplay` at `f364e58e6`, clean. I changed no file in the lane. Notes are in
`run/notes/A3-r1p0-judge-bold.md`. I ran no measure. The pools I judge are not built yet, and the gate runs
`discover:routes` on the pool once it is built (Decisions, 4). Each reading below comes from the lane's code, from
`run/lab/strength.md`, or from the last routes reading (`run/results/T3/r6/p0/revise.md`). Hand arithmetic is marked as
such.

## 1. Ranking

| Rank | Draft | Why, through this lens |
|---|---|---|
| 1 | draft-1 | It has the highest ceiling. Six routes with separate partners, and the most channels that compound: Cracks never fall and Feather and Plug doubles them; Mirror Stone doubles a count that a rise reads; Capstone gives every laid card a tier for each Cairn; Light the Room multiplies other roads' hits; Deep Echo, Double Shift, Echo Stone, Hone's kept tiers. It replaces the flat numbers with M. It carries three self-starters (2.2). Each is fixed by one edit. |
| 2 | draft-2 | Its routes are arranged almost everywhere. It has whole-course repeats (Long Shift, Twice Over), Guide Stone, Edge on Edge and Cast the Light. It drops Temper's wait (L46), and with 3-of-5 seeds and the offer lean (L54, L56) its routes can actually come together. Its DoT decays and its statuses use core's factors, so its compounding is lower than draft-1's. It carries one self-starter (Lens Stone) and one pool-fed risk (seven Cairn kinds). |
| 3 | draft-codex | It is capped in many spellings. Flat numbers sit where peers scale. About twenty keepsakes fire once a fight. Narrow conditions are everywhere (L124 asks for none). It keeps Temper's wait and removes the Chisel's tier. Its DoT route cannot carry Act 3 (B9). It does four bold things worth taking: the eight-block cap goes, the distinct-reward draw, Bellows Chain and Staggered Stones. |

## 2. The pool as built, through this lens

### 2.1 Caps, in any spelling, with the card each sits on

| Cap | Where | Sits on | Job, and verdict |
|---|---|---|---|
| The course holds at most 8 blocks | tuning `cap: 8`; work.ts L436 clips a prop's gain | Set a Prop; every road's count of things standing | The job is the screen (eight faces at 1024 wide). It caps the plan's first growth system: in the Old Country (6 blocks) two props reach it, and every later prop is dead. **Lift it (B8).** |
| A flat `per` that reads no tier | work.ts `hitPer`: `count * op.per`; `oreHits`: `op.per * got`; False Dawn `s(0, 10)` | Burst the Vein (1 an ore), Light the Room (5 a Shine), Struck Lode (3 and 3), False Dawn (10) | The forge raises none of these. The run grows at the forge (LN95: 16.55 raises a run). **Size by M (B9). Struck Lode stays (LN80).** |
| Temper's wait | tuning `temperSet: "fewer"`; standing.ts `temperTiers` uses k−1 in the Work it is set | Temper | This is a second price on top of the block the drafts give it, and LN74 allows a first-Work kill. **Drop it (B1).** |
| Two do not add up | work.ts `foldNow` (largest Fold), `edgeTiers` (largest Temper) | Raise the Fold, Temper | The count is the kind, not copies, and LN75 allows that. **Keep it as the default. A keepsake lifts it for a player who finds one (B11).** |
| The Fold counts from the second wall | `foldMend from: 2` | Raise the Fold | This is an arranged threshold, not a cap. Keep. |
| Struck Lode: 1 loose ore a Work | `loose n: 1` | Struck Lode | The verdict LN80 keeps it. |
| One Work wakes one arrival | noise `owed = max(owed, level)` | the noise | It caps the risk's cost, not the player's power. Keep. |
| Temper's leaf term counts at most 2 edges a Work | value.ts `EDGES_A_WORK = 2` (and `WORKED_A_ROW = 3`) | Temper (in the player, not the rules) | The measuring player prices a row of four worked edges as two, so it will not build the smith's height. Under LN90 a measure from that player is not trusted. **Raise it (B7).** |

### 2.2 Scalers and the routes measure

- **On the pool as built** (the last reading, T3 r6, tool seed 1, before LN109's starter): Drive Home is pool-fed (16 of
  96 filler hands start it). The Fold is arranged (1 of 24). Temper reads dead, because the tool reads every card at
  stone (ask `T3-routes-tier`, open). Light the Room and Struck Lode are stated as `turns` in scales.ts: their own number
  rises each Work by itself, which is self-starting by kind. No reading exists at `f364e58e6`.
  - The count the player should arrange instead: Drive Home keeps its Cairns (right as built; keep the Cairn kinds' share
    of the pool low, B10 and 4.2). Light the Room counts the other lights, from the second (B3). Struck Lode stays as
    built (LN80): it is an ore source, not a route.
- **Archetypes with no arranged route, as built:** lamplight and lode. Their scalers grow by themselves, and Burst the
  Vein's ore count is fed by the starter's own diggers in Act 1.
- **With nothing arranged** (`run/lab/strength.md`, in the starter as dealt): Light the Room +15.5, then Cairn +12.9
  (1.2 times; no carry). This matters below, because Cairn lifts only the cards to its right and holds a block.

## 3. The build list: exact edits that make the pool go off

Each item is one edit. Each gives a cost, a theory (LN86) and a test. Every measure follows `pnpm sim:fit` on dev
seeds (LN166 (1)). A card worth its partner is measured as a pair (LN166 (2)). The measuring player is used where the
bill allows (LN166 (4)).

- **B1. Temper.** `beside` goes: it stands on its block for the fight. It lifts only the edges to its right, with k the
  worked edges to its right (LN147, LN149). `temperSet: "whole"`: the wait goes (draft-2 L46). `temperPer` stays 2 in the
  first arm, and 1 is the second arm, measured side by side.
  - Cost: a block for the fight, the Cairn's price (LN147).
  - Theory: the fault was a large lift for no place (LN139; LN166 (3): taken 343 of 343, +73 health an act). The block is
    the price the owner named. Halving as well averages the payoff down (P1).
  - Test: take rate and health an act over a skip, beside the Cairn's. Keep 2 unless the measuring player still takes
    Temper on every offer with the block paid. Then 1.
- **B2. Drive Home.** `hitStanding` fires its 1 + rise(c) as separate hits of M. Each hit lands on the front foe as it
  stands, so a hit that fells moves the rest on.
  - Cost: each hit by a laid card draws a snap from a foe that snaps (rule `course.snaps`).
  - Theory: as built it is one strike of (1 + rise(c)) × M (work.ts `hitStanding` → `strike(…, times * each)`). Its
    overkill is lost (LN51: about 70% of the owner's damage with overkill, 44 to 63% of health taken). Every per-hit
    partner the drafts give the cairn road adds once, not once a hit: Heft (draft-1 L70, draft-2 L67), Lean on the Stones
    and Get a Grip (draft-2 L152 to L153), Sure Hand (codex L260). Late, with a full room of arrivals, Drive Home becomes
    a choice between one foe and the room, beside Cairnfall or Landslide. That is a second thing to decide (LN144), and
    its total on one foe does not grow.
  - Test: the share of Act 3 Works where Drive Home fells two or more foes; Heft's worth in the cairn deck, paired.
- **B3. Light the Room** (draft-1's shape, L183). It stands on its block (no `beside`). Its count is the other lights
  from the second (`from: 2`, as the Fold counts walls).
  - Cost: its block, and a block a Work for each light.
  - Theory: as written, the starter's Lampstone gives L = 1 (draft-1 L377 says so). Any light standing lights every foe
    (work.ts `lit`), and the first hand deals the Lampstone. So the card lifts every hit of the starter a tier (stone M 5
    to 8; a Mattock 12 to 18) from the Work it is set, and holds no place. That is Temper's fault again (LN139), and a
    carry with nothing arranged (LN70): Cairn does less and holds a block, and it already reads +12.9. With Glass Lens
    (L337) it is 3 tiers (a Pick 5 to 24). After the edit it does nothing alone and gives rise(L−1) at height.
  - Test: `discover:strength` in the starter as dealt; the cairn road with Waymark and Light the Room in whole runs (ask
    `T5-lightroom-want`).
- **B4. Lens Stone** (draft-2 L200). It gives a tier for each light standing past the first, not a flat tier.
  - Theory: on the meadow the front foe is always lit (work.ts `litFoe`), and the Lampstone lights every foe. As written,
    it is a block that lifts every hit a tier, left of it as well as right, with nothing arranged: more than a Cairn
    (draft-2 L583 flags it). If B3 is taken, the two are one shape: keep B3.
- **B5. Lamp in the Eyes** (draft-1 L188). `hitIf(front, lit, 3M, else M)` becomes `hitPer(front, lights, M)`: M for each
  light set this fight.
  - Theory: "lit" is met for free (as in B4). As written it is a common, one wide, that hits 3M with nothing arranged,
    against a Pick's M. A count turns a free condition into an arranged one (B5.24).
- **B6. Cracks' standing appliers** (draft-1 L226, L227). Quarryman's Bar gives "Cracks M on each foe an edge to its
  right strikes this Work". Brittle Ground cracks a foe once for "each hit a card to its right lands".
  - Theory: Cracks never fall (L67). A thing that adds Cracks at every Work with nothing arranged grows each Work by
    itself, the `turns` fault scales.ts names. By hand, Quarryman's Bar beside the starter puts 5t Cracks on the front
    foe by Work t at stone. That is about 40 a turn in turns 7 to 9 against the base's turns 1 to 3: over the 2.5 growth
    line. The edit gives each a place and a position to arrange, as Temper and the Cairn have.
  - Keep Cracks never falling. Keep Feather and Plug's doubling (draft-1 L231). If it breaks the game, the lever is its
    ring (3, then more), not an add (draft-1 L657 to L658; P1).
- **B7. The measure and the player see every new count.** Each count the kept pool adds (lights, Cracks or Crumble on a
  foe, marks, footings, a Cairn that counts two) gets a `course:` word in `mechanics/course/scales.ts`. Each standing
  thing that grows its own number is stated as `turns`. Each count also gets a leaf term in `value.ts`, beside
  `DRIVE_TERM`, `FOLD_TERM` and `TEMPER_TERM`. `EDGES_A_WORK` 2 becomes the course's length.
  - Theory: a card with no `scales` word is listed unread (routes.ts L84), so `bold.routes` cannot count its route. A
    count with no leaf term is never arranged by the player (LN90). Draft-1's quarry, every draft's lamplight, and
    codex's footings and flashes are invisible to both until then.
- **B8. The eight-block cap leaves the rules** (codex L100). A prop, Surveyor's Chain (draft-1 L348: drop "up to the
  eight"), Prop Beam (draft-2 L339) and Stone Annex (codex L319) add blocks past eight. Drawing more than eight faces is
  the shell's job: an ask to `harness` when the synthesis takes this.
  - Theory: the course's length is the plan's first growth system, and a screen limit is not a rule (B5.24).
- **B9. Size by M wherever a peer scales.** Burst the Vein `per: M` (draft-1 L200; draft-2 L50 has M/2). False Dawn
  2M. Every status a card puts on is sized by M.
  - Codex's flat numbers become M: Light the Room "3 a flash" (L208), Burst "2" (L224), False Dawn "10" (L202),
    Dustfall "twice the loose ore" (L231), Wash the Ore "2 an ore" (L228), Salt the Chippings "2 an ore" (L232), Stone
    Rake "3" (L219), and its flat status stacks.
  - Theory: `hitPer` and `oreHits` read no tier (2.1). With flat numbers the forge never touches codex's Stonebite route.
    Its own example tops out at 8 to 12 stacks a Dustfall (L350), against an Act 3 room of hundreds of health, so the
    DoT cannot carry a build (L122). Struck Lode stays (LN80).
- **B10. Every road's scaler can be found.** The first morning lays out three of the five scalers, drawn by the run's
  key. Each fight's offer holds one card of the seed's road (draft-2 L54, L56).
  - Theory: a route whose scaler is a rare in a pool of about 95 rarely comes together, and a route that never comes
    together never goes off or fires (P6). Under draft-1, the lamplight, lode and quarry scalers come only from offers
    (L183, L200, L210, L231).
- **B11. One keepsake for each road lifts its copy rule or threshold, with a price (L21, P1).** Two Folds add up and
  each rings twice (draft-1 L352, Mason's Plumb). Light the Room counts from the first (draft-2 L333, Hanging Hook).
  Every Pick counts as worked (draft-2 L332, Keld's Stamp). A player who finds one goes all in.
- **B12. Codex's distinct-reward draw** (L100): one card more each turn for every four different found cards in the
  deck. LN77 asks for a means that lessens a larger deck's cost. This one pays the deck that takes partners for two
  roads.
- **B13. Once a fight on a scaling source becomes every time, or the keepsake is cut** (codex L273 to L324): Steady
  Grip and Split Handle (Sure Hand), Corner Square (footing), Glazier's Cloth and Marl's Riddle (flashes), Blue Glass
  Bead (Stonebite), Three Pegs and Chalk Pouch (tier), Keld's Rag (mend), Slate Weight (wall health), Recessed Shelf
  (the first Cairn), Undersill (the first two walls). Once-a-fight softeners of a cost may stay: Tin Hood, Wool Wrap,
  Grey Oil, Burlap Underlay.
- **B14. The Chisel keeps `tier(next, 1)`** (codex L86 removes it). It is the starter's one lift by position, and it
  teaches the first minute.
- **B15. Drive Home counts every Cairn standing, as built.** Codex's "to its left" (L114, L136) is a narrow condition,
  so drop it. Footings (Set the Foot, L129) may add to the count, as a lever the player arranges.

## 4. What each draft carries through this lens

### 4.1 Self-starting or carrying with nothing arranged (by reading; none measured)

| Draft | Card (line) | Why | Edit |
|---|---|---|---|
| draft-1 | Light the Room (L183, L377) | The starter's Lampstone gives L = 1: a tier on every hit; holds no block | B3 |
| draft-1 | Lamp in the Eyes (L188) | "lit" is free: 3M for one block, a common | B5 |
| draft-1 | Quarryman's Bar, Brittle Ground (L226, L227) | Never-falling Cracks added at every Work or every hit: grows by itself | B6 |
| draft-1 | Deep Echo, Bell Pit (L210, L211) | Read the fight's marks, which a spike's ring raises at every Work: they ride every spike deck. Watch only: noise is the risk the player chooses (B1.4-risk-relics) | read in `discover:routes` |
| draft-2 | Lens Stone (L200) | A tier on every lit hit, and every foe is lit | B4 |
| draft-2 | Guide Stone (L146) | A standing Swing Through that also counts as a Cairn: watch `bold.far-stronger` (Cairn reads +12.9) | read in the starter as dealt |
| draft-2 | Seven Cairn kinds in 98 cards (L140 to L153), eight wall feeders (L160 to L171) | A random hand of three holds a Cairn kind about 1 time in 5: Drive Home and the Fold risk reading pool-fed (`bold.spike-proved` 0.2) | `discover:routes` seeds 1 to 12 (LN63); cut kinds first if it fails |
| codex | Struck Lode kept with `grows 1` (L230) | `turns`, as built; kept by LN80 | none |

### 4.2 Capped for no reason

| Draft | Cap (line) | Edit |
|---|---|---|
| draft-1 | Eight blocks kept (L450); Surveyor's Chain "up to the eight" (L348) | B8 |
| draft-1 | Temper halved as well as given a block (L165, L635); `temperSet` left as built | B1 |
| draft-1 | Set a Prop given a ring (L240): a card already under the median (−1.9 with nothing arranged) | Price it only once B8 lands and it reads strong |
| draft-2 | Eight blocks kept (L382 to L387); Temper halved (L46) | B8, B1 |
| draft-2 | Crumble falls one a tick (L68) | Keep. Draft-1's Cracks is the bolder DoT; take one. |
| codex | Temper's wait kept: "its setting Work uses tri(k−1)" (L115) | B1 |
| codex | Flat numbers (L202, L208, L219, L224, L228, L231, L232; flat status stacks) | B9 |
| codex | About twenty keepsakes fire once a fight or once an encounter (L273 to L324) | B13 |
| codex | Narrow conditions on most commons: "if touching", "if the preceding structure is a Cairn", "if laid just right of a move" (L129 to L144, L177) | Cut the condition, or make it a count |
| codex | Chisel loses its tier (L86) | B14 |

## 5. Take and drop, by draft

**draft-1 (rank 1).**
- Take:
  - Cracks never fall, with Feather and Plug's doubling and Split the Stone's tick now (L67, L75 to L78, L228, L231).
  - Capstone (L127), Landslide (L130), Counting Stones (L132), Leaning Stack's fall as its cost (L124), Lay a Stone (L126).
  - Rampart counting two walls (L149), Buttress (L150), Raise a Course (L154), Throw the Coping (L156).
  - Hone kept for the fight (L167), Keld's Mark with its rings (L174), Mirror Stone (L186).
  - Light the Room as a multiplier of other roads' hits (L183, with B3).
  - Double Shift with its noise (L241), Tinker's Kit (L242), Cave-In (L258).
  - The L21 rares (L333 to L342), Echo Stone (L341), Night's Bargain (L354), Mason's Plumb (L352).
  - The flat numbers removed (L456).
- Drop or change:
  - Light the Room's L from the first light, and `beside` (B3). Lamp in the Eyes' free condition (B5). The standing
    Cracks appliers (B6).
  - "up to the eight" (L348).
  - The halving of Temper before it is measured (L165, B1).
  - The fallback to an add for Feather and Plug (L657 to L658).
  - The Heft row's claim that Drive Home hits more than once (L70), true only with B2.

**draft-2 (rank 2).**
- Take:
  - Temper's wait gone (L46).
  - Light the Room counting from the second other light (L47; the threshold, beside B3's multiplier).
  - Hone reading worked edges (L49).
  - 3-of-5 seeds and the offer lean (L54, L56; B10).
  - Cairnfall (L148), Capstone counting two (L144), Guide Stone (L146), Read the Stones (L151).
  - Edge on Edge (L187), Keld's Heirloom (L189).
  - Daybreak (L205), Cast the Light (L206), Wake the Lights (L207), Bring the Seam Down (L216).
  - Twice Over or Long Shift (L237, L238; take Long Shift, which is a second Work).
  - Keld's Stamp, Hanging Hook, Shepherd's Crook or Mason's Plumb (L332, L333, L337).
  - Double Hook (L340).
  - The rule "nothing is once a fight on a scaling source" (L383).
- Drop or change:
  - Lens Stone's flat tier (B4).
  - The halving of Temper before it is measured (L46, B1).
  - The count of Cairn and wall kinds, if routes reads them pool-fed (4.1).
  - Heft's Drive Home claim (L67), true only with B2.

**draft-codex (rank 3).**
- Take:
  - No eight-block cap (L100; B8) and the distinct-reward draw (L100; B12).
  - Staggered Stones (L161), Leave a Gap (L144), Spring the Lintel (L165).
  - Stone Annex (L319), Bellows Chain (L320), Dovetail Gauge (L310).
  - Footings as a count lever (L114, L129), without "to its left".
- Drop or change:
  - Temper's wait (L115).
  - Every flat number (B9).
  - The once-a-fight keepsakes on scaling sources (B13).
  - The narrow conditions (4.2).
  - The Chisel's lost tier (L86).
  - Light the Room at 3 a flash (L208).

## 6. Decisions

| What | The alternative | Evidence | How to overrule |
|---|---|---|---|
| draft-1 ranks over draft-2 | draft-2 first, for fewer faults | The lens ranks by what could go off. Draft-1's three faults each close with one edit (B3, B5, B6). Draft-2's lower ceiling (a decaying DoT, core factors) does not. | Swap ranks 1 and 2 |
| Temper: block first, `temperPer` 2 against 1 as two arms | Both drafts halve and add the block at once | LN138 says "comes down **or** pays a cost"; P1; tune down from strong. Draft-2's hand arithmetic (238 against the cairn road's 122 at per 2 with the block) is unmeasured. | Build per 1 alone |
| Drive Home fires separate hits (B2) | Leave one strike and drop the drafts' per-hit claims | work.ts `hitStanding`; LN51's overkill; LN144 | Drop B2; take out Heft's Drive Home rows |
| No measure run | Run `pnpm discover:routes --game delve` on the built pool | The pools judged are unbuilt. The built pool is replaced by this stage. The gate runs routes on the pool built. The machine's load was 24 at my read. | Run it in the lane and read it beside 2.2 |
| No ask filed (eight faces, scales and leaf terms) | File each now | Each is needed only if the synthesis takes the item. A judge's ask would ask for a pool not built (draft-2 L570 made the same call). | File them from this report's B7 and B8 |
| The four asks the stage must close are left open | Answer them from a draft | A judge answers none: the synthesis and the stage's end close them with what is built | Answer them with `pnpm yard ask --answer` |

## 7. Done and open

**Done.** I ranked the three drafts through the bold lens. I listed the built pool's caps with the card each sits on,
its scaler readings and its archetypes with no arranged route. I wrote fifteen exact edits (B1 to B15), each with its
cost, theory and test. I took or dropped by line in every draft.

**Open, worst first.**
1. Every self-starter in 4.1 is a reading, not a measure. `bold.spike-proved` and `bold.far-stronger` read them once
   the pool is built.
2. Temper's size after the block: per 2 against per 1, unmeasured (B1).
3. The smith's route cannot be read at the tiers a run reaches (ask `T3-routes-tier`): `bold.routes` reads Temper dead
   until it is answered.
4. Drive Home and the Fold may read pool-fed under draft-2's count of kinds (4.1). Read them on seeds 1 to 12 (LN63).
5. The asks `T5-pool-copies`, `T5-first-minute`, `T5-lightroom-want` and `T5-p34-kind` stay open for the synthesis.
