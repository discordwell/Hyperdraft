# What images and Codex runs cost on the owner's ChatGPT plan

Research brief for HYPERDRAFT YARD, 2026-12-02. Tags: **[S]** sourced (URL, local file or live endpoint named inline), **[I]** inferred from sourced numbers, **[J]** my judgment. "Credit-eq" means usage priced at OpenAI's published Codex credit rates. Working notes: `docs/yard/research/notes/gap-chatgpt-quota-budget.notes.md`. The notes hold the ledger method and its raw numbers.

**Answer.**

- [I] One Codex image costs about 4.3 to 4.8 credit-eq for the image (3.9 to 5.7 allowing for calibration error), plus 0.3 to 1.6 for the agent turns that request it. That is about 0.014% to 0.020% of the owner's weekly allowance (0.013% to 0.023% with calibration error), and no more than 0.028%.
- [I] 1,000 images cost about 14% to 20% of one week (13% to 23% with calibration error), and no more than 28%.
- [I] One Codex playtest run costs an estimated 0.5% to 1.2% of a week on GPT-6.2 Sol, and 2% to 5% on GPT-6.2 Astra. Nobody has measured one yet.
- [I] The combined demand fits only when Codex plays on Sol, or when the runs are spread over two or more weekly windows. Art is a small share of the weekly allowance. The Codex playtest runs are what fill it.

## Findings

### F1. The plan and its meter

- [S] The account is ChatGPT **Pro 200**. Its rollouts and live usage endpoint report `plan_type: "pro"`, and Codex source code displays that code as "Pro 200" (`~/.paradev/worktrees/basilica/research-optimal-effort-8ee8435c/research/gap-2.md`, run 2026-11-19).
- [S] Pro has one 7-day window and no 5-hour window. OpenAI's pricing page says "Pro plans currently have no five-hour limit" (https://learn.chatgpt.com/docs/pricing). Every owner rollout from 2026-07-14 on carries only a 10,080-minute window (`~/.codex/sessions/2026/{07,11,12}`).
- [S] Rollouts report the meter only as a whole number. It rounds rather than floors (gap-1.md in the same folder).
- [S] The live `wham/usage/plan_limit_history?days=30` endpoint reports each week to 0.01%. Its model, surface and thread-source breakdowns come as a daily snapshot. I read it on 2026-12-02 with the local Codex login, read-only.

### F2. The size of one week

- [S] An earlier lane timed meter ticks during controlled, uncacheable `codex exec` probes on 2026-11-19. It found the meter "moved in a straight line with credit-table credits": **322.5 credit-eq per 1%**, so a Pro 200 week is about **32,250 credit-eq**, about $1,290 at API prices. It found no premium for `max` or `ultra` effort, and it did not test `xhigh`, `medium` or `low` directly. It found no long-context surcharge on 6.2 Sol, and did not test Astra above 272K input. Cached input counted at 1/20 of uncached, and Astra at 4× Sol (gap-1.md).
- [S] I refit the same window from all 216 local rollouts and got 323 credit-eq per tick across ticks 1 to 8, pricing each rollout's `token_count` deltas at the credit rates below.
- [S] Credit rates per million tokens (uncached input / cached input / output): GPT-6.2 Astra 200 / 10 / 1,000, GPT-6.2 Sol 50 / 2.5 / 250, and GPT-Image-2 image tokens 200 / 50 / 750 (https://learn.chatgpt.com/docs/pricing).
- [I] One credit is $0.04: the same page prices USD billing for Astra at $8 per million input tokens against 200 credits, and the API price list agrees (https://developers.openai.com/api/docs/pricing).
- [S] The Pro tiers help article says the lower Pro 200 allowance "has doubled to match" the higher one, and "Plus usage is unchanged" (https://help.openai.com/en/articles/9793128). The earlier lane read the same text on 2026-11-19, in a version dated about 2026-11-15, before its measurement that day.
- [I] The 32,250 figure therefore already includes that change. **Unverified:** no source dates the change on this account. The article was edited again about 2026-12-01 with the same allowance text, and the 6.2 Sol cross-check in F3 confirms the figure only through 2026-11-26.
- [S] A third-party tracker of 23 self-reported Pro 200 accounts gave a median of $994 per week, with p10 $520 and p90 $1,565 on 2026-11-19 (Codex Radar, https://codexradar.com/en/, cited in gap-2.md; not re-read, because the page did not show the estimate on 2026-12-02). The owner's figure falls inside that range.

### F3. What one image costs

- [S] Image generation "counts toward the same general usage limits as local messages and cloud chats". Image turns "use included limits 3-5x faster on average than similar turns without image generation, depending on image quality and size". Once the included limits run out, images draw from credits (https://learn.chatgpt.com/docs/pricing).
- [S] The 2026-11-19→26 week used **1,220.36 basis points**. The model breakdown lists only text models: GPT-6.2 Astra 656.03, GPT-6.2 Sol 255.46, GPT-5.6 Sol 245.60 and GPT-6.1 Sol 63.06. It has no image row (plan history, F1).
- [S] My ledger of owner rollouts for that week priced the logged tokens at 816.7 credits for Sol and 1,943.8 for Astra. All 36 images that week came from four Astra sessions on 2026-11-23 between 03:14 and 03:51Z (`~/.codex/sessions/2026/11/22/`).
- [I] At 3.225 credit-eq per basis point:
  - **Sol:** the meter charged 823.9 credit-eq. The ledger is 99.1% of that, which checks the method.
  - **Astra:** the meter charged 2,115.7 credit-eq, which is 172 more than the logged text tokens.
  - **Per image:** if that surplus is the 36 images, each image cost about **4.3 to 4.8 credit-eq**. Allowing ±1.5% on the calibration widens this to 3.9 to 5.7. That the surplus is the images is an unverified assumption (see Risks).
- [S] For comparison, a high-quality landscape GPT-Image-2 image costs $0.165 at the API (https://developers.openai.com/api/docs/guides/image-generation). The page heads that table "Historical output costs". The Codex tool's 1672×941 output is not one of its sizes, but it has about the same pixel count as 1536×1024.
- [I] At 750 credits per million image output tokens, that is about 5,500 tokens, or 4.1 credits. The measured cost matches high quality at about API rates.
- [S] An independent upper bound comes from the meter. All 36 images, plus about 55 to 57 credits of text turns, fell between a 10% reading and the switch to 11%. The 10% reading was logged before the first image, and the 11% reading came 29 s after the last one (`~/.codex/sessions/2026/11/22/`). The other 2 to 4 of the sessions' 58.8 text credits came at the 10% reading or after the 11% one.
- [I] The meter rounds, so the 10% reading means at least 9.5%, and the switch to 11% marks 10.5%. At most 1% was used in between. So each image cost at most (322.5 − 55) / 36 ≈ **7.4 credit-eq**, or 0.023% of a week.
- [S] The text turns that drive the image tool added 5.0, 16.8, 24.9 and 12.1 credits to the four Astra sessions. That is 1.6 credits per image overall, and 1.1 in the session that made 23 images. A one-image Sol session on 2026-12-02 cost 1.5 credits (rollouts). [I] The low end of 0.3 assumes batching like the 23-image session, on Sol at a quarter of Astra's rate. No such session has been measured.
- [S] The tool has no size or quality argument. 33 of the 37 logged images came back at 1672×941 (art-pipeline.md; `~/.codex/generated_images/`).

### F4. What else draws on the same week

- [S] GitHub pull-request reviews by Codex took **306.71 bp** (3.1%) of the 11-19 week and 201 bp (2.0%) of the week that began 2026-11-26, with data to 2026-12-02 00:00Z. That is almost all of the latter week's usage (plan history).
- [S] A reset ended the 11-26 week early. The live `wham/usage` read at 2026-12-03T00:01Z shows 0% used in a window that resets 2026-12-09T04:45Z. So a new window began about 2026-12-02T04:45Z, a day before the scheduled 2026-12-03T08:44Z, and rollouts from 2026-12-02 carry the same reset time. Codex Radar (third-party, https://codexradar.com/en/) shows notices of an OpenAI-wide reset around 2026-12-01 to 12-02 and another announced for 2026-12-03. What triggered this account's reset is unverified.
- [S] OpenAI's pricing page says "Code Review usage applies only when Codex runs reviews through GitHub", while reviews run locally or outside GitHub "count toward your general usage limits" (https://learn.chatgpt.com/docs/pricing). That suggests GitHub reviews have their own bucket. This account's plan history books them in the main weekly total anyway, and its live `wham/usage` response has `code_review_rate_limit: null`.
- [I] These reviews explain why the meter ticked from 9% to 10% during a 22-hour gap with no local sessions.
- [S] Unattended fan-out has hit the limit before:
  - 2026-10-28→11-04: **100.00%**. 99% of it came through the `exec` surface, and GPT-6 Astra used 8,852 bp.
  - 2026-11-04→11-11: 41.8%.
  - 2026-11-11→11-18: 0.38%.
- [S] Fast mode charges included usage at 2× for GPT-6.2 models. Ultrafast charges 6× (https://learn.chatgpt.com/docs/pricing).

### F5. Headroom beyond one week

- [S] The account holds **62,423.99 purchased credits**. That balance has not moved in any rollout reading from November or December. The account also has **2 banked rate-limit resets** (`rate_limit_reset_credits.available_count: 2`; it was 3 on 2026-11-19 per gap-2.md) (live `wham/usage`). Its `applicable_available_count` is 0, and nothing I read says what makes a banked reset applicable. Why the count fell from 3 to 2 is unverified. Help 12642688 says "the reset permission controls the use of banked resets".
- [S] Included usage is spent first. After that, "available credits can be used automatically". A saved instruction such as "ask me before using credits" "does not add a billing approval step" (https://help.openai.com/en/articles/12642688).
- [S] A banked reset "is stored on your account for later use". A paid reset "pulls your normal weekly allowance forward rather than adding a separate usage entitlement" (https://help.openai.com/en/articles/20001507).
- [S] At the limit, "the agent will be able to continue working on that turn, subject to fair use limits" (https://learn.chatgpt.com/docs/pricing).
- [S] The login token shows the subscription active until 2026-12-12 (gap-2.md).

### F6. What one Codex playtest run costs

- [S] Nobody has tested Codex as a player for YARD (llm-players.md).
- [S] SpireBench lists API cost per Slay the Spire run at maximum effort: GPT-6 Astra $33.09 and GPT-5.6 Sol $8.39 (https://arxiv.org/html/2610.12596v2, Table 1). Those runs stop early at Ascension 20. Answering with one action per response cost 23% more. Keeping one conversation for the whole run cost 22% more per floor.
- [I] GPT-6 Astra's API price ($10 / $1 / $50 per million) is exactly 25 times its credit rate (250 / 25 / 1,250), so its run comes to 827 credit-eq (2.6% of a week), or about 660 at GPT-6.2 Astra rates.
- [I] GPT-5.6 Sol is not priced at 25 credits per dollar. Its API price is $5 / $0.50 / $30 against 100 / 10 / 500 credits, which is 16.7 to 20 credits per dollar (https://developers.openai.com/api/docs/pricing; https://learn.chatgpt.com/docs/pricing). At today's list price its run comes to about 140 to 170 credit-eq (0.43% to 0.52%), not 210. GPT-6.2 Sol's credit rate is half of GPT-5.6 Sol's (a quarter for cached input), so the same tokens would cost half that or less on 6.2 Sol.
- [S] Every Codex request carries a fixed prefix of about 22k tokens. The first request of a session got only 7.3k of it from cache in the 2026-11-22 image sessions and the 2026-12-02 session, and 14.6k in the 2026-11-19 sessions.
- [S] A real Astra@high agent session ran 73 requests, with context up to 165k tokens, for 173.6 credits, or 2.4 per request (`rollout-2026-11-21T23-07-07`). Arena and design sessions with Astra@high on 2026-11-19 cost 53 to 74 credits for 27 to 42 requests.
- [I] Assume one Codex session per act and about 80 requests per act. Turns are batched and the mean context is about 85k tokens. Each request then costs about 0.6 credit-eq on Sol or 2.4 on Astra.
  - **Sol:** a three-act run costs about 150 to 400 credit-eq, or **0.5% to 1.2% of a week**. The higher figure allows for heavy reasoning output.
  - **Astra:** about 600 to 1,600 credit-eq, or **2% to 5%**.
  - The SpireBench Astra figure (about 660 at 6.2 Astra rates) falls inside the Astra range. The SpireBench Sol figure falls below the Sol range once priced at 6.2 Sol rates, so the Sol range is probably high. That error is the safe one for budgeting.

## What this means for YARD

The weekly figures below assume about 6 credit-eq per image, 300 per Sol run, 1,100 per Astra run, 150 per UI session and 1,000 a week for GitHub reviews.

| Demand | Credit-eq | Share of one Pro 200 week |
|---|---|---|
| 1,000 images (F3) | ~6,000 | ~19% (worst case ~28%) |
| 50 Codex runs on Sol (F6) | ~15,000 | ~47% |
| 50 Codex runs on Astra (F6) | ~55,000 | ~170% |
| 30 UI sessions, Astra@high (F6) | ~4,500 | ~14% |
| GitHub reviews (F4) | ~1,000 | ~3% |

1. **Art fits easily. Schedule it as one block.** (F3, art-lessons-local F5) [I] 1,000 images use about a fifth of one week. At SCP's rate of about 100 images an hour from 6 workers, that is about 10 hours. Art can run beside balance work in phase 4 and 5 without rationing. [J] Spend images on retries rather than saving them, but count the retries. [I] At about 6 credit-eq per image, a 2.5× regeneration budget on 1,000 finished images is about 2,500 generations, or about 47% of one week. That does not fit in the same week as 50 Sol runs (recommendation 3). Run the art block in a week with fewer Codex runs, or split it over two weeks. Each extra 1,000 images, for a larger card and artifact pool, adds about 19% of a week.
2. **Codex plays on GPT-6.2 Sol, not Astra.** (F2, F6) [I] Astra costs 4× per token, which makes it the one choice that breaks the budget. [J] Codex's job in Tier 2 is the independent second opinion. That needs a different model family, not the strongest model; Opus and Fable already fill the strong-model roles.
3. **Budget Codex runs by the week.** (F6) [I] About 50 Sol runs fit in one week alongside 1,000 images, UI work and reviews, at about 82% in total. A 100-run measurement (±8.5 points at a 25% win rate, from llm-players.md) needs about one full week on its own. [J] Run Codex at 20 to 40 runs per checkpoint, and keep 100-run sweeps for the Claude tiers.
4. **Shape the Codex harness for cost as well as validity.** (F6) [J] Use one `codex exec` session per act, with batched turns and typed observations, at Standard speed. Never use Fast or Ultrafast (F4). Never start a new process for each decision, because the 22k-token prefix is charged mostly uncached each time. No surcharge was found for `max` or `ultra`, and none is expected for the other effort labels (F2), so pick effort on quality and on the tokens it uses.
5. **The harness meters itself.** (F1, F4, F5) [J] Every Codex job parses `rate_limits.primary.used_percent` from its rollout's `token_count` events. A scheduler pauses new Codex jobs at a threshold the owner sets; I propose 85%. Without it, F5 shows the overflow drains purchased credits silently. A daily job reads `plan_limit_history` into a ledger by basis point, so later games budget from measured numbers.
6. **Measure before phase 5 instead of trusting F3 and F6.** (F1, F3, F6) [J]
   - Run a 50-image calibration on Sol and 3 pilot Codex runs, on a day with nothing else running.
   - Read the plan history snapshot from before and after that day, and subtract. It resolves 0.01%, but it reports only weekly totals as of 00:00Z each day.
   - Turn the GitHub review integration off for that day, or subtract its row.
   - This costs about 3% to 4% of a week, and it turns every number here into a measured one.
7. **Use the reserves on purpose.** (F5) [I] The 62,424 credits are worth about 1.9 Pro 200 weeks. Each banked reset can bring about one week forward if it works like a paid reset, but with `applicable_available_count: 0` it may not be usable on demand. [J] Plan phase 4 and 5 on weekly allowance alone. Treat credits and resets as an overflow that the owner approves.
8. **Keep the subscription current, and move Codex runs off the owner's login if another account allows.** (F5, art-pipeline F1) [S] The image tool appears only on the direct `openai` route, the owner's own login. The subscription runs to 2026-12-12. [S] Rollouts from 2026-11-22 and 2026-11-29 show at least one other Pro account behind the subrouter route, with its own weekly window and no image tool. [S] The subrouter route also served the owner's own account on 2026-12-02: two subrouter rollouts carry the owner's 62,423.99 balance and reset time, and neither declares the image tool. So the tool follows the route, not the account. [J] If the other account is the owner's to use, Codex playtest runs can go there, and the owner's own week stays for images and UI work. Pin that account explicitly, because routing through subrouter alone can still land on the owner's week.

## Risks and unknowns

- [I] **Image cost rests on one day: 36 images, all from Astra sessions.** It is a surplus inferred under the assumption that image usage is booked to the model that calls the tool. The plan history has no image row to confirm that. The tick bound of 7.4 credit-eq per image does not depend on that assumption.
- **Quality and size are not under our control.** [S] OpenAI says image cost depends on "image quality and size". The tool takes no quality or size argument. [I] If the tool picks a larger size or `high` on square images (about 5.3 credits) more often, costs drift up. Transparent-background requests and reference images were not measured. gpt-image-2 reads input images at high fidelity, which adds input tokens.
- [I] **The Codex run cost is a model, not a measurement.** It could be off by 2× either way. The longer a run gets, and the more reasoning it uses, the higher the cost.
- [S] **OpenAI changes allowances.** It announced a reduction to Pro 200 on September 29 and then cancelled it. Weights could also change. gap-1 measured one account on one day (2026-11-19).
- [S] **The meter has blind spots.** Rollout readings are whole percents, and the plan history updates once a day. Neither attributes usage to a single session in real time.
- [S] **I could not confirm** why GitHub reviews land in the main weekly total when the pricing page describes a Code Review usage of their own, what exactly a banked reset restores, who owns the subrouter's other Pro account, when the Pro 200 allowance change reached this account, or what reset the week early on 2026-12-02.
- [S] **Resets come often.** OpenAI-wide resets (Codex Radar counted 12 in October 2026, per gap-2.md, plus the ones around 2026-12-02 and 12-03 in F4) add headroom that cannot be planned on.
- [S] **The SCP run's own logs are gone.** Its May 2026 Codex sessions are not on disk, so its 630 images cannot be checked against the meter.

## Verification

Checked 2026-12-02 by a second agent. I reopened each cited web page. I checked the live-endpoint numbers against the raw responses the author saved in the session scratchpad (`quota/plan_history_30.json` and `quota/wham_usage.json`, written 2026-12-03T00:01Z by a read-only GET), not a fresh call. Their reset time and credit balance match the 2026-12-02 rollouts. I reran the author's ledger scripts (`permodel.py`, `ticks.py`) over `~/.codex/sessions` and recomputed every derived number.

| # | Claim | What I checked | Outcome |
|---|---|---|---|
| 1 | Pro 200, weekly window only, 322.5 credit-eq per 1%, cached 1/20, Astra 4× Sol, no effort premium | gap-1.md, gap-2.md; openai/codex `subscription.rs` at 65d69f25 (`PlanType::Pro` → "Pro 200"); login token claim `pro`; pricing page; Nov and Dec rollouts (10,080-minute window only; from 2026-07-14 on); live `secondary_window: null`; `ticks.py` refit gives (2,421.5 − 156.8) / 7 = 323.5 | **Confirmed**, with one narrowing: gap-1 found no premium for `max` and `ultra` only, and no long-context surcharge on 6.2 Sol only. F2 and recommendation 4 now say so. |
| 2 | Astra 656.03 bp, 172 credit-eq surplus, Sol 99.1%, 4.3 to 4.8 per image (3.9 to 5.7) | Raw plan history; `permodel.py` rerun gives Sol 816.7 and Astra 1,943.8 credits and 36 images in four Astra sessions. 255.46 × 3.225 = 823.9 (99.1%); 656.03 × 3.225 = 2,115.7; the ±1.5% band gives 3.9 to 5.7. The 12 subagent rollouts (about 65 credits, against 18.81 bp on the meter) are in the ledger, so they do not explain the surplus. | **Confirmed** as arithmetic. That the surplus is the images stays an **unverified** inference, because the plan history has no image row. |
| 3 | 36 images plus 58.8 text credits in one 10→11 tick, at most 7.3 per image | Rollout `token_count` readings: 10% at 03:13:53.8Z before the first image at 03:14:11Z, last image 03:51:14.5Z, 11% at 03:51:43.0Z (29 s later). Session text totals are 5.0, 16.8, 24.9 and 12.1 = 58.8. | **Corrected.** Only about 55 to 57 of the 58.8 credits fall inside the bracket, so the bound is about 7.4 per image (still 0.023%). The bracket is a reading of at least 9.5% to the 10.5% switch, not two ticks. The total cap of 0.028% per image is unchanged. |
| 4 | Images share the limits, run 3-5× faster, draw credits after; GPT-Image-2 output 750 credits per M; high landscape $0.165, about 4.1 credits | learn.chatgpt.com/docs/pricing; the image-generation guide ("Historical output costs": High 1536×1024 $0.165; output $30 per M) | **Confirmed.** I added that the table is labelled historical and that 1672×941 is not an API size. |
| 5 | SpireBench $33.09 and $8.39 per run, 827 and 210 credit-eq; Astra@high session 2.4 credits per request | arXiv 2610.12596v2 Table 1 (GPT-6 Astra max $33.09, GPT-5.6 Sol max $8.39; +23% and +22% quotes); API price list; rollout `2026-11-21T23-07-07` (73 distinct requests, 173.6 credits, max input 165,562) | **Partly corrected.** $33.09 → 827 holds. GPT-5.6 Sol's API price ($5 / $0.50 / $30) is not 25× its credit rate (100 / 10 / 500), so $8.39 is about 140 to 170 credit-eq, not 210. Priced at 6.2 Sol rates, the Sol run falls below the brief's Sol range, so "the SpireBench figures fall inside these ranges" now holds for Astra only. The 2.4 per request is confirmed. |
| 6 | GitHub reviews 3.1% and 2.0%; 100% week on GPT-6 Astra via exec | Raw plan history: github 306.71 bp and 201.01 bp; 10-28→11-04 used 10,000 bp, exec 9,910.6, GPT-6 Astra 8,851.7 | **Confirmed.** Corrected the label "week ending 2026-12-03": a reset ended that week early. The live meter shows a new window from about 2026-12-02T04:45Z. |
| 7 | Credits used automatically; a saved instruction adds no approval step; 62,423.99 credits; 2 banked resets | Help 12642688 and 20001507 (all quotes present verbatim); raw `wham/usage` (balance 62423.99415, `available_count: 2`, `applicable_available_count: 0`); every owner rollout from Nov and Dec shows the same balance | **Confirmed.** Added `applicable_available_count: 0` and the unexplained fall from 3 to 2. |
| 8 | Lower Pro 200 allowance doubled before 2026-11-19; Plus unchanged | Help 9793128 today ("If you had the lower allowance, it has doubled to match"; "Plus usage is unchanged"; "Updated: yesterday"); gap-2.md quotes the same doubling text from a copy dated about 2026-11-15 | **Text confirmed.** That the change had reached this account by 2026-11-19 is **unverified**, because the article gives no effective date. The Sol cross-check supports 32,250 through 2026-11-26 only. |

Other checks:

- **Answer bullets corrected.** "4 to 6 credit-eq" did not match the stated 0.014% to 0.020%. That range comes from 4.3 to 4.8 plus 0.3 to 1.6. Both now carry the calibration band. The 0.3 low end is an unmeasured inference.
- **Recommendation 1 adjusted.** A 2.5× regeneration budget on 1,000 images is about 47% of a week, so it does not fit beside 50 Sol runs in one week.
- **Recommendation 8 adjusted.** On 2026-12-02 the subrouter route served the owner's own account (the same balance and reset time) without the image tool. So the tool follows the route, and routing alone does not keep runs off the owner's week.
- **Confirmed as written:** 33 of 37 images at 1672×941 (`sips` on `~/.codex/generated_images`); the tool has no size or quality argument (art-pipeline.md, from the tool declaration); the 22k prefix and the 7.3k first-request cache in the cited sessions (14.6k in the 2026-11-19 sessions, now noted); the 2026-11-19 Astra@high sessions at 27 to 42 requests for 53.5 to 73.8 credits; the 1.5-credit one-image Sol session on 2026-12-02; the other subrouter Pro account with balance 0 and its own window (resets 2026-11-23T18:24Z and 11-30T18:25Z); subscription active until 2026-12-12T13:57:43Z (login token claim); Fast 2× and Ultrafast 6× included usage for 6.2; the "fair use" quote; the September 29 cancellation; all table and recommendation arithmetic (82% total, ±8.5 points at n = 100, 1.9 weeks of credits); SCP's rate of about 99 images an hour (art-lessons-local.md).
- **Cross-check:** at about 4.5 credit-eq per image and 1.6 of Astra orchestration, an image turn costs about 3.8 times the orchestration alone. That fits OpenAI's "3-5x faster".
- **Unverifiable:** the image attribution in F3, the date the allowance change reached this account, Codex Radar's live estimates, what a banked reset restores and what made the week reset early, GPT-5.6 Sol's list price in September 2026 when SpireBench ran (today's is used), and the F6 run-cost model, which nobody has measured.

**Verdict: corrected.** The main conclusions stand. Art takes about a fifth of a week per 1,000 images, Codex runs dominate the budget, and Sol rather than Astra is what makes the plan fit. The corrections tighten numbers and caveats, and none of them reverses a recommendation.
