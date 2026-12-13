# T1 r1 p0 verifier notes

- 2026-12-13: started. Late notes LN209..LN225 read (17 rows). Lane head 282e1a91b. Scratch: yard-trunk-lanes/last-train/scratch/T1/r1/p0/verifier.
- Plan: (1) breaks from the architect's list on a scratch copy; (2) own untagged count; (3) 4.4 names vs belongs; (4) re-measure a sample from an empty cache; (5) re-open a sample of each unit's sources.
- Gate at head: pass, examined 1622 (my run). tags.py --dir: 10 files, 1573 blocks, 1881 citations, 0 listed. lint exit 0, 343 rows.
- FINDING: `belongs.py check ... research.md --section 4.4` exits 1 at head: line 533 holds "Moophisto" (the join wrote its plant's word into 4.4's own text), so cows-11 hits. research.md lines 61-62 and 531-534 say "finds no hit ... exit 0": false at head.
- Breaks (scratch/plants.py, output plants-out.txt): B1 untagged in each of 10 files caught by tags and gate; tail, fake tag, code-span tag caught; row out caught (by unresolved citations); R999 and nosuch caught; host in References caught; cow hell, dup match caught; Q-order-99 caught by grep only (no check).
  PASSED: B3c unknown reader with no research.md (already ask T1-tags-no-map); B4b address in sources.json passes tags and gate; B6c common word "train" as match passes lint.
- Late notes re-read at this append: LN209..LN225, unchanged.
- measure_refs breaks (scratch tree): changed measure.py -> test_recorded_references... FAILS (caught); kind page refused exit 2; family "the town" refused exit 2; no cache refused exit 2; unfetchable Commons title lands in failed (caught by gate's failed count). Script tests 35 OK at head.
- Re-measure from an empty cache, 7 refs (one a family: rain-steam-and-speed, coalbrookdale-by-night, dore-inferno, longhorns, hard-west-2, last-train-home, monster-train), 28 pictures: every value equal, method 6fb7d8d6992a. Repeats.
- Next: own untagged count (independent parser), 4.4 names vs belongs, source re-opens.
- Own untagged count (scratch/count_untagged.py, separate parser): 1573 blocks, same per file as tags.py; 0 untagged outside the contract's caption and bold-headline rules (16 research.md bold headlines carry bullets that are tagged; order.md 216-221 under a tagged caption). look.md uses bare "[counted]" 56 times, defined in its tags paragraph as "measured by measure_refs.py, on the population its table names"; look.md:78 "[read, words mine]" and :7 "[read: the script]" cite no id (method lines).
- look findings 1-7 numbers recomputed from references.json: all match (38 of 49 warm, 35 orange; weird west 71%/L*18; pit 23%/20%/44; engine 56/11%/19 of 25; chroma 6.0-19.1; Dore 72.4; paintings 29.6, photographs 22.4; Bosch brown 27 of 37).
- 4.4 names vs belongs (343 rows): no match-string hit but Moophisto (the join's own words). Gaps to verify: Robert Bloch's "That Hell-Bound Train" (1958) has no row and is not read; "The Hell-Bound Train" is offered as free.
- Late notes re-read: unchanged, 17 rows.
- Sources re-opened (fetches in scratch/fetch): order R7 (StS Focused 5.4%, Infinity 23.4%, Steam API) OK; R39 (Backpack Battles Fatigue, 17 s, "intended to prevent...") OK; R50 (Frostpunk overdrive +4%/h, -2%/h, 95% warning, 100% explodes) OK. genre R1-R4 (51 Powers 14/11/14/12, 30 U 21 R, my parse of the four Fandom lists) OK; R32 Prince $6 -> $8 "how good playing the same card every turn" (Wayback 2024-08-03) OK; R17 VGChartz Cooke quote OK.
- Bloch's "That Hell-Bound Train" (F&SF Sept 1958, Hugo 1959) confirmed on Wikipedia API: in copyright, a Devil's conductor and a train to Hell; no belongs row, not read by underworld; research 4.4 offers "The Hell-Bound Train" as free. FINDING.
- growth 2.1 count (105 of 300 leave: 0/15, 5/76, 52/140, 48/69) reproduced from my fetch of the four lists, their named cards. OK.
- rails: The General PD since 1954 (Wikipedia API) OK; Steam search: last train out of hell 0, hangman express 0, company town 0, cow hell 1 (Cowboy Hell) OK.
- FINDING: frame name "The Devil's Railroad" (research 4.1, 4.4) is the title of a 2000 AD serial (Milligan and Dayglo, Progs 2352-2366, 2023-24; two lovers flee "through hell" on a smuggling route) per Wikipedia search and 2000 AD's pages; no belongs row, no check. Also "Hellbound Train" (Savoy Brown, 1972) and "Hell-Bound Train" (1930 film) are titles near "The Hell-Bound Train".
- underworld R16 (Gutenberg 21300): "the devil himself was the engineer", imp shovelling bones, race list; Cowboy's Dream "great, final sale", "like dogies", "know every brand"; Hell in Texas "lengthened the horns", "devil's own brand": all OK.
- cows R1/R3 OK (2021, 2026); R17 27 million OK. FINDING (worst 1): cows.md:9 "Three games ... have a bovine fight its way out of a slaughterhouse (2021, 2023, 2026)": R2 Steer Madness' short description (the part R2 says was read) names no slaughterhouse; its long description says Bryce "was recently rescued from the slaughterhouse". Rescued, not fought out.
- look D7: Last Train Home first screenshot and Monster Train first screenshot viewed from my cache: rows match. Shell box 1024..1440 (screens.ts NARROW/WIDE) OK.
- house: probe summaries (delve 309/114/2.1 ms/20 6.5%; beast 381/6 plays/381 steps p90 14424/41 10.8%/below 5/150 chance) equal the json; core unions at head: counts 15, conditions 9, ops 37, triggers 17, static 17, events 49 unique (50 arms, "defeated" twice). OK.
- growth R20 Inscryption Starvation OK. Single-word match strings: 67, all specific but "cowmen" (cows-21, an ordinary word for cattlemen, instead ""), "animalism", "multicast" are dictionary words; lint passes a common word (my B6c plant "train"). Minor.
- Frames 4.1 each hold LN210 (read). Sixteen Tons has rows underworld-57/58.
- Late notes re-read: 17 rows, unchanged.
- Plants: refs-short and refs-failed caught by the gate; a hand-edited picture measure passes the 35 tests and the gate (finding 5).
- Filed ask T1-sources-address (harness). Report written: results/T1/r1/p0/verifier.md. Late notes at finish: 17 rows, unchanged.
