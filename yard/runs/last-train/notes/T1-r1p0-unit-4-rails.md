# T1 r1 p0, unit-4-rails: notes

- 2026-12-13: started. Late notes read: LN209 to LN225, nothing after. Lane head 97191afda. Unit `rails`; paths
  docs/yard/last-train/research/rails.md and belongs/rails.json. Scratch: yard-trunk-lanes/last-train/scratch/T1/r1/p0/unit-4-rails.
- Plan: fetch by script into scratch cache (Wikipedia API extracts in batches, Fandom api.php wikitext, Steam appdetails
  and storesearch, BGG XML, Open Library); then write D4t, D4, D4w, D4b, damned, owner's names, copy checks, frames,
  questions; belongs rows; tags.py and lint.
- Fetched (scratch cache): Steam appdetails for 8 games; Fandom/wiki.gg pages (FTL teleporter, systems, hazards,
  flagship; ITB environments, Vek; Snap locations; Cobalt Core parts; RDR train robbery; Skies combat; StS Looter,
  Collector, Automaton). Wikipedia 429s under load: retrying with backoff. MusicBrainz 503 (rate limit).
- Owner's names so far: "Last Train Out of Hell" and "Hangman Express": no hit in Wikipedia search, Wikidata, Open
  Library, Steam storesearch (MusicBrainz 0 for the first). "Company Town": a common noun plus several titles (Ashby
  2016 novel, 2016 documentary, Hardy Green 2010 book, a TV pilot). Near: Steam "Hell Express" 3564490, "Last Train
  Outta' Wormtown" 2318480.
- Late notes re-read: unchanged (LN209 to LN225).
- Read all Wikipedia pages but Mortal Engines (wrong title; refetching "Mortal Engines") and The Polar Express film.
  Key finds: The General (1926, US PD since 1954): raiders disconnect their trailing car, drop ties; LTH: Red Army
  strikes an idle train; StS Bronze Orb returns a stolen card on death, Looter returns gold if killed before Escape;
  FTL fleet shown one jump ahead; Hell on Wheels = the mobile camp following the railhead. Snap wiki list: 89 rows,
  31 name a turn. Now drafting rails.md.
- Wrote docs/yard/last-train/research/rails.md (sections 1 to 11, Not reached, References R1 to R63) and
  belongs/rails.json (73 rows, made by scratch make_belongs.py). tags.py: 0 listed (116+ blocks). Lint alone and on
  the real folder: exit 0. Late notes re-read: unchanged, LN209 to LN225. No open asks to words; none filed.
- Next: report at run/results/T1/r1/p0/unit-4-rails.md.
