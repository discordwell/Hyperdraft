# gap-chatgpt-quota-budget — working notes

Started 2026-12-02.

## Plan
1. Read existing briefs (art-lessons-local, art-pipeline, llm-players) — done.
2. Mine local Codex rollouts (~/.codex/sessions) for rate_limits readings (plan type, primary/secondary used_percent, credits) around image calls and around long text sessions.
3. Find the SCP May 2026 run sessions (24 sessions, 630 images) and read the weekly meter across them.
4. Web: OpenAI Codex pricing / usage-limit docs, credits rate card (images?), help center.
5. Compute per-image and per-token cost; estimate playtest-run cost; fit check.

## Already known from earlier briefs
- art-lessons-local: 2026-11-22 probe, 6 images, 254,480 input (214,400 cached), 1,918 output; weekly 10% -> 11%; credits unchanged; Pro plan.
- art-pipeline: 37 image calls across 5 openai-provider sessions; mean 30 s/image; subrouter route has no image tool. Quota "not found".
- llm-players: Codex not tested as a player. AgenticSTS ~67 strategic calls/run, ~5k tokens each (estimate).

## Progress log

### 2026-12-02 step 2: local rollouts
- 216 rollouts (~/.codex/sessions 2026/07, 11, 12 + archived 07). May 2026 SCP sessions are GONE (not on disk) -> cannot measure SCP's 630 images against meter.
- Owner account: plan_type "pro", credits balance "62423.9941500000" constant in every reading Jul-Dec (never debited, incl. during images).
- Meter shape: Jul 10 sessions: primary 300 min (5 h) + secondary 10080 (weekly). From Jul 14 on: primary = 10080 (weekly) only, secondary null. Matches pricing page "Pro plans currently have no five-hour limit".
- used_percent is integer-valued (1% resolution).
- 37 image_gen completions total (item_completed Extension kind image_gen.generation), all openai provider. Image calls go through `exec` code-mode tool, not a function_call.
- Probe 2026-11-22T21-47-49 (gpt-6.2-astra): meter 10 at 03:47:58Z ... 10 at 03:51:33Z (after all 6 images) ... 11 at 03:51:43Z. 254,480 in / 214,400 cached / 1,918 out.
- scripts: scratchpad/quota/scan.py, timeline.py -> ev.json (1953 events)

### step 4: web — learn.chatgpt.com/docs/pricing (redirect from developers.openai.com/codex/pricing), fetched 2026-12-02
- Pro "From $100/month", "Plans at $100, $200, or $500 USD per month". "Pro plans currently have no five-hour limit." "Weekly limits may also apply."
- Plus 5h local message estimates: GPT-6.2 Astra 6-50, GPT-6.2 Sol 17-180, GPT-6 Luna 350-3,000 ...
- Credits per 1M (in/cached/out): 6.2 Astra 200/10/1000; 6.2 Sol 50/2.5/250; 6.1 Terra 25/1.25/125; 6 Luna 2.5/0.25/12.5; 5.6 Sol 100/10/500; GPT-Image-2 image 200/50/750, text 125/31.25/250.
- USD: 6.2 Astra $8/$0.40/$40; 6.2 Sol $2/$0.10/$10 per M -> 1 credit = $0.04 (25 credits/$).
- "Image generations use included limits 3-5x faster on average than similar turns without image generation, depending on image quality and size." After included limits, images draw from credits. API key -> API pricing.
- "Credit prices alone don't determine included subscription usage; check your usage dashboard".
- Fast 2x (6.2 Astra/Sol included usage), Ultrafast 6x included (Pro $500 only).
- Voice "uses your existing Codex usage budget at $0.05 per minute" -> budget is $-denominated internally? [I]
- "If you reach your usage limits during an active turn, the agent will be able to continue working on that turn, subject to fair use limits."
- Links to follow: help.openai.com/en/articles/9793128-about-chatgpt-pro-plans, /20001063, /12642688, /20001271

### help.openai.com/en/articles/9793128 (About ChatGPT Pro tiers), "Updated: yesterday" as of 2026-12-02
- "Pro 100 and Pro 500 now include twice their previous Work and Codex allowance. On Pro 200, only the lower allowance doubled. New subscriptions include the updated allowance, and existing subscribers receive it automatically without waiting for renewal."
- "The reduction announced in our September 29 email is canceled."
- "Plus usage is unchanged." "A larger allowance does not guarantee twice as many completed tasks."
- Fast mode 2.5x allowance rate (this article) vs 2x for 6.2 models (pricing page).
- No numeric caps; example "80 units / 60 units" is illustrative only.
- -> Nov measurements may be on the pre-doubling allowance. Owner tier (100/200/500) unknown: rollouts only say plan_type "pro".

### help.openai.com/en/articles/12642688 (credits, personal plans)
- Included usage first, then credits. Codex, Work, Word, Excel, PowerPoint share the same agentic allowance on Plus/Pro.
- "If you continue using ChatGPT Work or Codex after your included allowance is exhausted, available credits can be used automatically."
- Credit balance can go negative with concurrent tasks.

### Local tick analysis (ticks.py), owner window 2026-11-19T08:44Z -> 2026-11-26T08:44Z
- Rate-card credits (logged usage) at each 1% tick: 0->1 157; 1->2 366; 2->3 286; 3->4 328; 4->5 332; 5->6 353; 6->7 283; 7->8 317; 8->9 193 (2.3 days, sparse); 9->10 90; 10->11 55 + 36 images.
- Ticks 1->8 on Nov 19 (12 h dense local work): 2264.7 credits / 7 = ~323 credits per 1% -> weekly ~32,000 credit-equivalents (~$1,300 at $0.04) PRE-doubling. Lower bound on 1% size if unlogged usage existed.
- 9->10 crossing happened during a 22 h gap with NO logged owner usage (last 9.0 at 11-22T05:31:50Z, next reading 10.0 at 11-23T03:13:53Z, before the first image). => some unlogged usage on the account (web/Work/other device) or meter lag.
- All 36 Nov-22 images (sessions 21-13-45: 1, 21-14-30: 6, 21-22-22: 23, 21-47-49: 6) happened inside the single 10->11 step, plus ~55 credits of text. => 36 images + text <= ~1% of the pre-doubling week => <= ~0.028% per image (<= 0.033% if only the first 30 count). Upper bound only; no lower bound from meter.
- Effort "ultra" in turn_context = reasoning effort, not Ultrafast speed; service_tier "default".

### July cross-check (old regime: Pro had 5 h + weekly; GPT-5.6 Sol rate 100/10/500 assumed)
- Jul 11 window: weekly 1->2 = 370 credits, 2->3 = 352 credits; 5 h meter ~56 credits per 1%. Weekly/5h ~6.5x. Weekly 1% ~350 credits, close to Nov's ~323. (Rate card for 5.6 Sol in July unverified.)

### developers.openai.com/api/docs/guides/image-generation (curl, 2026-12-02)
- GPT-Image-2 historical output costs per image: Low $0.006 (1024x1024) / $0.005 (1024x1536, 1536x1024); Medium $0.053 / $0.041 / $0.041; High $0.211 / $0.165 / $0.165.
- gpt-image-2 "always processes image inputs at high fidelity" -> reference images raise input tokens.
- GPT-Image-2.5/2.6: $30/M image output tokens; $8/M image input; $5/M text input. Codex rate card GPT-Image-2 image output 750 credits/M = $30/M at $0.04/credit -> consistent.
- Partial images +100 output tokens each.
- => High landscape 0.165/30e-6 = 5,500 tokens = 4.1 credits; high square 7,033 tokens = 5.3 credits; medium landscape ~1.0 credit. [I]
- Codex image tool has no quality arg (art-pipeline) -> quality "auto"; unknown which tier it lands on.
- Nov-22 image sessions: text orchestration ~55 credits for 36 images (Astra) -> ~1.5 credits/img.
- Meter bound: 36 images <= 323 - 55 = 268 credit-eq -> <= 7.4 per image. Rate-card estimate 4-7 (+orchestration). Consistent. [I]

### FOUND prior local research: ~/.paradev/worktrees/basilica/research-optimal-effort-8ee8435c/research/gap-1.md, gap-2.md (run 2026-11-19)
- Tier = **Pro 200** (plan_type "pro" -> "Pro 200" in codex-rs tui/src/subscription.rs; wham/usage live; id token). Subscription active until 2026-12-12.
- gap-1: controlled uncached probes; weekly meter linear in credit-table credits: **322.5 credit-eq per 1%**, residuals +/-4.7; weekly ~32,250 credit-eq ~ $1,290 API-eq (25 credits/$). Meter ROUNDS (ticks at k+0.5). No effort premium (max, ultra); cached = 1/20; Astra = 4x Sol; no Sol long-context surcharge. My independent tick fit (323) matches — same data window.
- gap-2: plan_limit_history (chatgpt.com/backend-api/wham/usage/plan_limit_history?days=7|30) gives used_basis_points (0.01%) per weekly period, breakdown by model, surface, thread_source, turn_trigger; daily snapshot (data_as_of 00:00Z).
- Owner's past weeks: 10-28->11-04 **100% (limit hit)**, GPT-6 Astra 88.5 pts, exec surface 99%; 11-04->11-11 41.8%; 11-11->11-18 0.38%.
- Extra headroom: 62,424 purchased credits (~$2,497); **3 rate-limit reset credits** (available_count 3, applicable_available_count 0) matching Codex Radar's Nov reset-card issuances.
- Pro tiers help article read ~11-15 (before 11-19 measurement) already said lower Pro 200 allowance doubled -> 32,250 is the post-doubling Pro 200 figure. Today's article (updated ~12-01) same text.
- Codex Radar (third-party, self-reported, n=23 Pro 200 accounts, 11-19): weighted median $994/week API-eq (p10 $520, p90 $1,565).

### LIVE plan_limit_history?days=30 (read-only GET with local Codex login, 2026-12-02; saved scratchpad/quota/plan_history_30.json; data_as_of 2026-12-02T00:00Z)
- Window 11-19T08:44Z -> 11-26T08:44Z: used 1220.36 bp (12.2%). Model rows: gpt-6.2-astra 656.03, gpt-6.2-sol 255.46, gpt-5.6-sol 245.60, gpt-6.1-sol 63.06, gpt-6-luna 0.21, gpt-5.6-luna 0.005. **No image-model row** -> image usage is attributed to the calling model (inferred). Surface: exec 912.86, github 306.71, cli 0.58, desktop 0.21. thread_source: user 894.62, unknown 306.71 (= github), subagent 18.81.
- **GitHub surface (Codex PR reviews on gpt-5.6-sol/6.1-sol) = 3.07% of that week, and 2.01% of the current week** -> this is the "unlogged" usage that moved the meter 9->10 in the gap. Counts against the same weekly pool on this account.
- Window 11-26 -> 12-03 (current-ish, data to 12-02 00:00Z): 202.65 bp, 201.0 of it github.
- Window 11-04 -> 11-11: 4182.9 bp (41.8%), gpt-6-astra 3878.6. Window 10-28 -> 11-04: 10000 bp (100%, limit hit), exec 99%.
- wham/usage now: used_percent 0, reset_at 1796791539 (2026-12-09T04:45:39Z), credits 62423.99, **rate_limit_reset_credits available_count 2** (was 3 on 11-19), applicable 0.

### Per-image cost from plan history vs local ledger (permodel.py)
- Logged owner credits in window: Sol 816.7, Astra 1943.8 (all 36 images in Astra sessions).
- bp x 3.225 credits/bp: Sol 823.9 (ledger/bp ratio 0.991 -> ledger ~99% complete), Astra 2115.7 -> Astra excess 171.9 credit-eq (155 after the Sol 0.9% correction).
- => ~4.3-4.8 credit-eq per image (3.9-5.7 over the +/-1.5% calibration band) = ~1.3-1.5 bp = 0.013-0.015% of a Pro 200 week, image only.
- Orchestration text in the 4 image sessions: 5.0 + 16.8 + 24.9 + 12.1 = 58.8 credits / 36 = 1.6/img (Astra); 23-image session 1.08/img. Dec 2 single Sol image session 1.5 credits.
- Tick bound independent: (322.5 - 58.8)/36 <= 7.3 per image. Consistent.
- Rate card cross-check: GPT-Image-2 high landscape ~5,500 output tokens x 750/M = 4.1 credits. => images appear to bill at about API-equivalent high quality. [I]
- Sizes of the 37: 33 at 1672x941, 1 each 1024x1536, 1448x1086, 941x1672, 1254x1254.

### Playtest-run cost inputs
- SpireBench arxiv.org/html/2610.12596v2 Table 1 (cost/run, API $): GPT-6 Astra (max) $33.09 ($0.834/floor); GPT-5.6 Sol (max) $8.39 ($0.272/floor); GPT-5.6 Terra $2.91; Opus 5 $60.62. One action per response +23% cost; one conversation per run +22% cost/floor. Runs end early at A20 (Opus mean floor ~32.5).
- API pricing (developers.openai.com/api/docs/pricing, curl 12-02): gpt-6.2-astra $8/$40/$0.40 cached; gpt-6.2-sol $2/$10/$0.10; gpt-6-astra $10/$50/$1.00 -> credits = 25 x $ for all (matches rate card). SpireBench $ -> credits x25: Astra 827 (2.6% wk), 5.6 Sol 210 (0.65%).
- Codex per-request fixed prefix ~22k tokens (probe first request 21,627 in / 7,296 cached; Dec 2 21,993 / 7,296).
- Local Astra@high agent session 2026-11-21T23-07-07: 73 requests, 173.6 credits, 2.4/request, max ctx 165k. Nov 19 arena/design Astra@high sessions: 27-42 requests, 53-74 credits.
- Model: per request ~ ctx*cached + new*uncached + out. Session per act, ~80 req/act, mean ctx ~85k, 3k new, 1k out: Sol 0.6, Astra 2.4 per request -> 240 req run: Sol ~145, Astra ~580; heavier reasoning out -> Sol up to ~400, Astra ~1,600. [I]

### Resets: help.openai.com/en/articles/20001507 (Paid weekly Work and Codex rate limit resets), "Updated: 4 minutes ago" 12-02
- Paid instant reset "restores both 5-hour and weekly usage. It pulls your normal weekly allowance forward rather than adding a separate usage entitlement." New period starts at first request after reset.
- "A banked reset is stored on your account for later use and is separate from this immediate purchase." Owner has 2 banked (available_count 2, applicable 0).
- gap-2: subscription active until 2026-12-12 (id token) -> renewal date inside the YARD schedule.

### Other accounts on subrouter route
- Rollouts 2026-11-22T21-08-28 and 2026-11-29 (subrouter provider) show plan_type pro, credits balance 0, own weekly windows (reset 11-23T18:24Z, 11-30T18:25Z) -> at least one other Pro Codex account behind subrouter; no image tool there. Ownership unknown.

### Done 2026-12-02
- Brief written: docs/yard/research/gap-chatgpt-quota-budget.md (~2,470 words incl. URLs/table).
- Corrected during write-up: pricing page does NOT literally say "separate Code Review usage"; it says "Code Review usage applies only when Codex runs reviews through GitHub" and local reviews "count toward your general usage limits".
- Headline: image ~4-6 credit-eq + 0.3-1.6 orchestration = 0.014-0.020%/image (cap 0.028%); 1,000 images 14-20% (cap 28%) of a Pro 200 week (~32,250 credit-eq). Codex run est. Sol 0.5-1.2%, Astra 2-5%. Runs dominate.
