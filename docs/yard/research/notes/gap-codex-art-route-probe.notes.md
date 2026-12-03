# gap-codex-art-route-probe notes

Started 2026-12-02. Local read only, no web, no new Codex generations.

## Progress
- Read worker.md, BRIEF.md, art-lessons-local.md, art-pipeline.md.
- Codex sessions on disk: 7 on 2026-11-22, 3 on 2026-12-02 (latest 16:20). generated_images has 5 session dirs. No session newer than the art-pipeline probe -> no transparent_background:true call exists yet (to confirm by grep).
- 187 session files in ~/.codex/sessions (2026-11-19..12-02). 180 on provider openai, all declare image_gen__imagegen; 7 on subrouter, none declare it. (Broader than art-pipeline's 5 vs 5.)
- grep: 0 calls anywhere with transparent_background true. Only 5 sessions actually call imagegen (11-22 x4, 12-02 x1). All gens have transparentBackground False, failure None.
- 0 user messages with input_image in any of 187 sessions -> `codex exec -i` never used. 7 archived .zst sessions from 2026-07 (check).
- NEW: referenced_image_paths WAS used on 11-22: "key" session (01a20665-e263) and "islands" session (01a2066d) incl. two explicit edits ("Edit only the first image..." island-y2k, videostore retouch). art briefs missed this.
- NEW: roam session (01a20684), the one art-lessons-local calls strongest consistency, passed ONLY text to imagegen: {prompt: common+scene, transparent_background:false}. No referenced_image_paths, no num_last_images_to_include. view_image only showed refs to the Codex LLM. Tool declaration: "Omit both ... when generating a brand new image"; num_last_images only for images with no local path. So roam consistency may be text-only. Prompt described figures in detail.
- Tool decl text: referenced_image_paths framed as for edits of target images; "If you have not seen a local image yet, use view_image to inspect it before editing."
- MEASURED: islands edit calls via referenced_image_paths. Output 66c8c6d5 vs source f8708766: r=0.993, MAD 3.8 levels (96x54 gray). 50ed0bac vs 8cb4eef1: r=0.988, MAD 4.5. Median r vs the other images in session: 0.334 / 0.346. => referenced_image_paths delivers pixels to the image tool on the openai route.
- roam (text-only to tool) vs ref-visitors: figures match in gross shape; details not in text drift (pirate hat brown->black; wizard hat many stars->one star; headphones silver band lost). Consistent with tool NOT seeing view_image refs. Judgment, not controlled.
- C2PA in all 37 Codex PNGs: softwareAgent "ChatGPT", version "gpt-image" (no number); IHDR colour type 2 (RGB); chunks IHDR,caBX,IDAT,IEND; no tRNS. Exact image model not recorded.
- remove_chroma_key.py: global per-pixel key (Chebyshev dist), NOT flood fill. Default key #00ff00 tol 12. soft-matte "dominance" logic assumes saturated key; spill channels need value>=128. Ran logic in memory on 12-02 noir probe, key (196,196,195): hard tol12 -> 72.14% transparent, 0 partial; soft-matte -> 49.3% of figure px (cream, mean lum 222) drop below alpha 128. => never soft-matte on a neutral key.
- Probe flood fill: tol 6 -> 38 specks; tol 12 -> 1 component, 11 enclosed key px (6 regions, max 4px); tol 24 -> 1 comp, 24 px; tol 48 -> 4505 enclosed px in 2505 regions. Figure 47% black (lum<60). Edge: ring1 mean lum 127 (53% mid), ring2 85% dark, rings 3-6 >92% dark => 1px fringe, outline ~6px at 1024x1536.
- CC raws (~/Projects/clawed-command/tools/asset_pipeline/raw): 208 PNGs with intact C2PA naming GPT-4o + ChatGPT. 126 RGBA real alpha (median 81.4% fully transparent, partial-alpha 3.6-15.8% median 6.8%), 82 RGB. Units: idle 54 RGBA/24 RGB; walk 30/30; attack 33/27. Mouser (black cat) idle raws RGBA, partial alpha within 1-2 px of core (0.0% of image >3px out), mean partial lum 20 -> clean dark-subject matte. Mouser and Chonk walk/attack raws RGB and degenerate: blurry blobs, drawn checkerboard, boxed frames. => CC dark failure = sheet GENERATION failure, not matte.
- 28 of 37 logged generations passed referenced_image_paths (key 5 of 6, islands 23 of 23); 9 did not (probe 1, key first 1, roam 6, 12-02 1).
- Islands new-scene outputs vs 3 refs: max r 0.16-0.34, median 0.20 -> new compositions; edits r 0.99 -> prompt wording picks edit vs reference.
- ref-visitors ("plain pale background"): border 100% within 3 levels of (240,242,253); flood tol12 -> 45 fg comps (8 figures + fragments from floor reflections).
- codex exec --help: "-i, --image <FILE>... Optional image(s) to attach to the initial prompt".
- memory note reference_codex_image_gen_route.md asserts -i "accepts reference images"; no run proves -i images reach image_gen.
- Archived 7 July sessions: provider openai, no transparent_background calls.
- SCP art-runs in main checkout: no record of referenced_image_paths / view_image / transparent.
- NEXT: write brief.
- Brief written; fixed F3 prompt scope, F9 mouser edge counts (92%/94% within 2px; 92/57 px >3px), R1 count.
