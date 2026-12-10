# T1 r1 p0 unit-4-licence: notes

- Started. Read worker.md, the brief, the architect's report (unit 4 `licence`). Lane: words, yard-trunk-lanes/words.
- Late notes read at start: LN6 to LN12. No asks file yet.
- Paths: docs/yard/beast/research/licence.md, entries/**, belongs/licence.json. Report run/results/T1/r1/p0/unit-4-licence.md.
- Read (2026-12-10, page): SCP Wiki licensing-guide (by DrClef), image-use-policy (by TroyL). Guide: attribute work+author+link;
  release derived work under CC BY-SA 3.0 ("MUST"); GPLv3 named compatible; 173's former image (Izumi Kato, Untitled 2004)
  non-commercial permission only, removed. Image policy: allowed CC BY/BY-SA 2.0-3.0, PD, CC0; EN allows 4.0 images.
- Routes that work: page HTML (licence box: "Cite this page as ... by X"; image blocks Filename/Author/License/Source Link);
  ajax-module-connector history/PageRevisionListModule (file uploads/deletes, comments); files/PageFilesModule (current files);
  list/ListPagesModule (rating order, tags, created_by); Crom GraphQL (attributions, rating).
- 173 history: SCP-173.jpg uploaded 2008, deleted 2022-02-14; scp-173-4-1-09.jpg uploaded 2009, deleted 2019.
- Not found yet: wiki trademark page (search redirects to Crom search, JS). Wikipedia API 429 at first try.
- Wiki package: no credits or licence page, no footer. Client Credits drawer: fonts line + music/ambience list.
- House SCP game: 11 real entry numbers with its own invented titles; no credit or licence anywhere in tree (git grep).
- Late notes re-read: LN6-LN12, unchanged.
- Read: SCP Wiki "Statement On V/H/S SCP Foundation Film" (2026-09-11, updated 10-16): derived works "under CC BY-SA 3.0 or later",
  no DRM, a work with no existing anomaly is still derived. Differs from licensing guide ("MUST 3.0"). Fork for owner.
- Read: CC BY-SA 3.0 Unported legal code 4(a)-(c): URI with every copy, no DRM, adaptation under this or later version with same
  elements, credit (author, title, URI, credit line), as prominent as other contributors' credits, no implied endorsement.
- Read: Wikipedia "SCP Foundation" (plain page; API 429): Duksin RU trademark 2019, FAS Nov 2021, appeal Apr 2022, cancelled Oct 2022;
  173 image history (Kato, photo by Keisuke Yamamoto; removed Feb 2022). Commons emblem: far2 original, Aelanna hi-res, CC BY-SA 3.0.
- USPTO tmsearch API: 405 on POST. Browser try pending (L55).
- Writing entries/entries.py now. Decision: game licence constant = CC BY-SA 3.0; BY-SA 4.0 pictures "not free" under it.
- entries.py written (fetch/build/add/check/top), test_entries.py 19 tests pass (3 data tests skip until built).
- Trial build fixed: licence normaliser stripped the version dot; box file names URL-encoded; copyright/permission -> not free.
- Seed: 101 pages = house 11 + best-known 15 + top 30 (ListPages, +scp -joke -explained, rating desc, 2026-12-10; 18 new)
  + groups-of-interest hub + 51 group hubs from its main list + 5 Foundation guides. scp-231 seed not used (judged, LN12 (4)).
- LIKENESS: 173 (Kato), 1981 (real person), 3008 (real retailer). KNOWN_PICTURES: 173's two deleted files.
- USPTO: tmsearch backend endpoint works (API). "SCP FOUNDATION": 4 records (3 FoundationMedia abandoned; Foshan clothing
  IC 025 registered 2023-02-14). "SCP" phrase: 186 records, 11 with game/toy/fiction goods: DR. SCP and THE SCP EXPERIENCE
  (Internet Money LLC, IC 041, registered 2021-12-07, 2023-07-25), V/H/SCP (Image Nation US Feeder, filed 2026-07-22).
- CC compatible licences page: BY-SA 3.0 adaptations -> BY-SA 3.0 or later; no non-CC licence compatible with 3.0;
  GPLv3 one-way compatible with BY-SA 4.0 (2015-10-08).
- Full build running in background (slow: revision sources). Late notes re-read: LN6-LN12.
- Partial derive (49 cached pages): 15 usable, 27 unsettled, 7 not used. 153 pictures "not listed in the licence box"
  are the main cause of unsettled. Fixed: "CC BY SA"/"SA-BY" spellings, space-separated file names, "& " in credits.
- groups-of-interest hub: not used (madao-1.png CC BY-SA 4.0, not free under 3.0). Guide: a GoI as a general idea
  needs only the wiki's credit, so the hub's status does not bar a group as an idea.
- licence.md sections 1-5 drafted in scratchpad (licence-head.md). Late notes LN6-LN12 unchanged.
- TMview: API route -> bot challenge; browser (lock taken, released, pane closed): "SCP Foundation" contains, 10 marks:
  US 97441249/98426319/97441277 FoundationMedia ended; US 90880644 + 90819055 (SCPFOUNDATION, cl 25) Foshan clothing registered;
  CN CNIPA 58059819 (cl 21), 57953190 (cl 20), 57924974 (cl 6) filed Jul 2021 registered, applicant not shown in list;
  IN 2273908 SCP FOUNDATION (LABEL) cl 41 filed 2012-01-30 registered, an individual; RU 2017722165 SCP FOUNDATION SECURE
  CONTAIN PROTECT cl 9,16,28,35,41 filed 2017-06-05 shown "Registered" (Wikipedia: cancelled Oct 2022). No EUIPO mark.
- Full build done: 102 entries (SCP-963 added; 1004 and 963 seed not used: deleted by the wiki, staff notice).
  28 usable, 58 unsettled (30 by a picture shown now, 28 by removed pictures only), 16 not used. 1,112 pictures:
  512 free, 586 unknown, 14 not free. Normaliser now parses elements+version; group kind from the group-hub tag;
  UTC date; every host in picture fields replaced by a site name (Data test checks tags.py's host shape).
- licence.md written; tags.py: 0 listed. belongs/licence.json 33 rows; lint passes (dropped ikea, dr bright,
  jack bright: genre holds them). Tests: 21 pass; 4 hand mutations each turn the suite red.
- Asks filed: T1-credits (graphics), T1-notice (harness). Report written: results/T1/r1/p0/unit-4-licence.md.
- Late notes re-read before finishing: LN6-LN12, no new rows.
