# Audio: synthesized sound effects and CC0 music

Researched 2026-12-02. Tags: **(S)** sourced, URL inline. **(M)** sourced from my own measurement of the downloaded file with ffmpeg 8.1.1 or Node 25.8.1. **(I)** inferred. **(J)** my judgment. Raw notes: `docs/yard/research/notes/audio.notes.md`.

## Findings

### Synthesis libraries

- **jsfxr 1.4.1** (npm, 2026-05-05) is under the Unlicense. It ports DrPetter's sfxr and has these presets: `pickupCoin`, `laserShoot`, `explosion`, `powerUp`, `hitHurt`, `jump`, `blipSelect`, `synth`, `tone`, `click`, `random`. It runs in Node and the browser, and `sfxr.toWave` exports WAV. https://github.com/chr15m/jsfxr (S)
- sfxr was written for Ludum Dare 10 (December 2007). Its author calls the sounds "largely randomized", fit for people who "don't really care about top quality", and useful as "placeholder sounds". https://www.drpetter.se/project_sfxr.html (S)
- **ZzFX 1.4.0** (npm, 2026-10-01) is under MIT. Its README claims it is "less than 1 kilobyte when compressed" and has "20 controllable parameters". It targets games, prototypes and JS13K. ZzFXM adds music. https://github.com/KilledByAPixel/ZzFX (S) The module runs `new AudioContext` when it is imported, so it throws in Node until `AudioContext` is stubbed. (M) Its noise needs no seed: `buildSamples` computes it from the sample index (`i*i*PI2%2-1`, and `Math.sin(t**3)` for shape 4). `Math.random` drives only the `randomness` pitch jitter and the playback-rate jitter in `ZZFXSound.play`, so a patch with `randomness` 0 renders the same samples on every run. (M, ZzFX.js lines 62, 134, 178, 208 and 256; corrected in verification)
- **Tone.js** (MIT): npm `latest` is 15.1.22 (2025-04-27) and `next` is 15.5.73 (2026-11-20). It has a Transport clock, synths, a Player and a Sampler. The README warns that "Javascript callbacks are not precisely timed". https://github.com/Tonejs/Tone.js (S)
- **node-web-audio-api 2.3.0** (BSD-3-Clause, 2026-11-23) provides `OfflineAudioContext` in Node. I rendered three Web Audio graphs with it. A 0.15 s card swish took 1.0 ms. A 1.2 s revolver shot (a noise crack, a sine thump swept from 120 to 40 Hz, and a feedback delay) took 2.5 ms. A 10 s rain bed (low-passed noise plus 400 droplets) took 152 ms. With `Math.random` replaced by a seeded generator, two full runs produced byte-identical WAVs. (M) Both runs were on one machine (macOS, Node 25.8.1). Identity across operating systems and CPUs was not tested. (I)
- **howler.js 2.2.4** (MIT) has had no npm publish since 2023-09-19. https://github.com/goldfire/howler.js (S)
- **Procedural technique.** The code index for Farnell's *Designing Sound* (MIT Press, 2010) lists 35 Pure Data practicals. Among them: Creaking Door (9), Fire (11), Pouring (14), Rain (15), Thunder (17), Wind (18), Switches (19), Clocks (20), Footsteps (26), Guns (30) and Explosions (31). https://mitp-content-server.mit.edu/books/content/sectbyfn/books_pres_0/8375/designing_sound.zip/index.html (S) The door model sends stick-slip friction pulses into band-pass filters at 62.5, 125, 250, 395, 560 and 790 Hz, followed by delay resonators. Source: practical09.html at the same address. (S)

### Music and ambience sources

- **OpenGameArt (OGA)**: each listing below carries the CC0 licence field. I read that field from the page HTML. To check my parser, I ran it on two pages known to be CC-BY 3.0 ("Coffee Black" and "Noire Crime Time"), and it reported CC-BY 3.0 for both. (M) The CC0 list: Moil by Ruskerdax, Drunken Saloon by iamoneabe, Investigation by Umplix, Once In a While, Passenger and Stay Around by Pro Sensory (one of whose pages says "all my music is public domain"), Chills and Haunted Mansion by Holizna, Spy Loop by wipics, four Tsorthan Grove drone sets, Ambient Horror Track 01 by CleytonKauffman, and Eerie Title Theme by Technodono. Links are in the shortlist. (S)
- **Loudness varies widely, and some files carry silence.** Across 12 downloaded CC0 tracks, integrated loudness ran from −10.9 LUFS (Stay Around) to −27.8 LUFS (Drunken Saloon), a spread of 16.9 LU. Six of the twelve have a true peak above 0 dBTP. (M) Spy Loop ends in 1.47 s of silence. Moil opens with 1.75 s of silence. (M) The two Tsorthan Grove `_loop.flac` files (Dark Ambient Drone, and Light Through a Pale Window from Background Drones Vol 1) wrap cleanly. On the complete files, the jump from the last sample to the first is 0.0019 and 0.0034, which is below each file's 99th-percentile step between samples (0.0079 and 0.0084). Drunken Saloon also wraps cleanly. (M) *Corrected in verification:* an earlier draft reported wrap jumps of 0.038 and 0.106, "so the wrap probably clicks". Those figures came from truncated downloads. The files held 17.7 MB of 32.1 MB and 18.3 MB of 21.8 MB, and ffmpeg reported decode errors. The measured "wrap" was the point where the download stopped.
- **Freesound CC0 ambience.** I checked each page for the CC0 1.0 link and the duration:
  - Dharamshala Rain, 1276 s. https://freesound.org/people/AugustSandberg/sounds/508527/
  - Thunderstorm_CT, 94 s. https://freesound.org/people/pepperd/sounds/393529/
  - Ambience_Bar_No_Music, 41 s. https://freesound.org/people/Dokuta_Gerovv/sounds/661686/
  - vinyl record groove loop, 164 s. https://freesound.org/people/jupiterr/sounds/705990/
  - Dark Analog Drone, 514 s. https://freesound.org/people/Nielsvdb/sounds/658648/

  Every entry is (S). One CC0 bar ambience is recorded "With Music" (sound 729329) (S), and the recordist cannot waive rights in that music. (I)
- **Kenney packs, all CC0**: Casino Audio (50 files tagged card, dice and chip; https://kenney.nl/assets/casino-audio), Interface Sounds (100), Impact Sounds (130), and RPG Audio (50, tagged footstep and weapon). (S)
- **Public domain recordings.** US law protects recordings published from 1923 to 1946 for 100 years. https://www.copyright.gov/music-modernization/pre1972-soundrecordings/ (S) On 1 January 2026, works from 1930 and recordings from 1925 entered the US public domain. Recordings from 1930 that are not in films reach the US public domain in 2031. Compositions and recordings carry separate rights, and life+70 countries apply other terms. The same page notes one exception: sound in a film is not a "sound recording" in the statute, so it shares the film's 95-year term. The 1930 recordings in the film *King of Jazz* entered the US public domain in 2026. https://cspd.law.duke.edu/publicdomainday/2026/ (S) So no 1930s record (a disc released on its own) is public domain in the US yet. Soundtracks of 1930 films are the one 1930s source that is. (I) *Corrected in verification:* an earlier draft said no 1930s recording at all was public domain.
- Wikimedia Commons has 742 files in "PD US record expired". (M, through the API) Their provenance is uneven. The Bessie Smith and Louis Armstrong "St. Louis Blues" (1925) gives its credit as "Mp3 I found". King Oliver's "Krooked Blues" comes from YouTube and is flagged "License review needed". (S, Commons metadata) W. C. Handy died in 1958, so his composition is still protected in life+70 countries until the end of 2028. (I, from https://en.wikipedia.org/wiki/W._C._Handy)
- **A trap in the metadata.** For Commons' "Satie - Gnossienne 1.ogg", the API reports "Public domain". The page's wikitext licenses only the composition as `pd-old`. The performance is `cc-by-sa-3.0|GFDL`, which requires share-alike and attribution. (S, https://commons.wikimedia.org/wiki/File:Satie_-_Gnossienne_1.ogg) By contrast, "Gymnopedie No. 1..ogg" by Teknopazzo is `cc-zero`, and Satie died in 1925. It runs 204.8 s at only 22.05 kHz. (S, M)
- **Sources that are not CC0:**
  - Incompetech's free tier "requires that you credit the music", and a paid licence removes that. https://incompetech.com/music/royalty-free/licenses/ (S)
  - The Pixabay Content License is not CC0. It forbids redistributing content standalone "in substantially the same form". https://pixabay.com/service/license-summary/ (S)
  - HoliznaPATREON's "Orphaned Media" on the Free Music Archive is CC BY-NC-ND 4.0, though a CC0 album of the same name exists on HoliznaCC0 and "samples old forgotten songs in the public domain". https://freemusicarchive.org/music/holiznapatreon/orphaned-media-1 (S)
  - FreePD's homepage now says "The hosting and maintenance of the site have ceased". https://freepd.com/ (S)
  - I could not open Musopen's licence page (HTTP 403).

### Browser audio practice

- **Autoplay.** An `AudioContext` created before a user gesture starts "suspended", and the page must call `resume()` after the user interacts. https://developer.chrome.com/blog/autoplay (S) `navigator.getAutoplayPolicy("audiocontext")` reports the policy. https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay (S)
- **Timing.** JavaScript timers "can easily be skewed by tens of milliseconds or more". The recommended pattern runs a 25 ms scheduler that books events 100 ms ahead on `audioContext.currentTime`. https://web.dev/articles/audio-scheduling (S)
- **Gapless loops.** In the Web Audio repository's GitHub Discussions, a participant (tgrajewski, 2023-01-04) wrote that "MP3 files are not generally gapless" and called Opus "truly gapless". The spec maintainer (padenot) replied that the gap is a bug in the browser's decoder, with "no general solution to make it work with all codecs". https://github.com/WebAudio/web-audio-api/discussions/2505 (S) The Opus claim is one participant's view, not a W3C statement, so loop seams need testing in each target browser. (I) *Corrected in verification:* an earlier draft attributed the quotes to "a W3C thread".
- **Formats.** caniuse marks iOS Safari 18.4 and later as full Opus support. Desktop Safari 18.4 and later is marked partial, because it requires macOS 15.4 or later. Safari 17.5 to 18.3 plays Opus in a WebM container (all bitrates). 17.4 had WebM with a known regression, and 11 to 17.3 played it only in CAF. Global Opus support is 93.32% full and 4.07% partial (caniuse data, 2026-11-28). https://caniuse.com/opus (S) *Corrected in verification:* an earlier draft called desktop Safari 18.4 full support.
- **Buffers.** MDN says an `AudioBuffer` holds non-interleaved 32-bit float PCM, "typically less than 45 s", and longer audio should use `MediaElementAudioSourceNode`. https://developer.mozilla.org/en-US/docs/Web/API/AudioBuffer (S) A decoded 3-minute stereo track at 48 kHz takes 69 MB. (I, arithmetic)
- **Ducking.** `setTargetAtTime` reaches 95% of the target after three time constants. https://developer.mozilla.org/en-US/docs/Web/API/AudioParam/setTargetAtTime (S)
- **Layering.** Vertical layering plays "multiple independent audio files simultaneously" "in perfect synchronization". The layers are "not always meant to play simultaneously". Horizontal resequencing breaks a composition into segments. https://www.gamedeveloper.com/game-platforms/pure-vertical-layering-for-game-music-composers-from-spyder-to-sackboy-gdc-2021- (S)
- **Loudness targets.** Typical game loudness is "−24±2 LKFS for game consoles and −18±2 LKFS for portable game devices" (Sony ASWG-R001 v1.10, cited by the ITU). https://www.itu.int/dms_pub/itu-r/opb/rep/R-REP-BS.2434-2018-PDF-E.pdf (S) Momentary loudness uses a 0.4 s window, and integrated loudness gates on 400 ms blocks. https://tech.ebu.ch/docs/tech/tech3341.pdf (S) ffmpeg reports −70 LUFS integrated for my 0.15 s swish, so integrated loudness cannot normalize short sound effects. My revolver render peaked at +4.8 dBFS in float. The test's 16-bit WAV writer hard-clipped it to 0 dBFS, and the clipped file reads +0.7 dBTP. (M) *Corrected in verification:* an earlier draft gave +0.7 dBFS as the peak, which was the true peak of the clipped file. ffmpeg's `loudnorm` filter defaults to I=−24, LRA=7, TP=−2. (M, `ffmpeg -h filter=loudnorm`)
- **iOS mute switch.** A WebKit engineer wrote on 2024-09-25 that the default session type is `ambient`, "so audio will be muted if the phone is muted". Since iOS 17, `navigator.audioSession.type = "playback"` changes that. https://bugs.webkit.org/show_bug.cgi?id=237322 (S) MDN marks the API experimental and not Baseline. https://developer.mozilla.org/en-US/docs/Web/API/AudioSession/type (S)

## What this means for YARD

**1. Sound list and how to make each sound.** Render every synthesized sound at build time with `OfflineAudioContext` from a seeded patch, because that is fast and reproducible (J, from the node-web-audio-api finding). Normalize or limit each render in float before writing integer PCM. The test writer silently hard-clipped a +4.8 dBFS revolver (M). Ship the rendered files rather than synthesizing live on phones. Shipping files also means players never depend on synthesis output matching across platforms, which was not tested. (J)

| Group | Sounds | Method |
|---|---|---|
| Interface | hover, click, confirm, cancel, error, tooltip | ZzFX or jsfxr `click` and `blipSelect`, filtered toward a muted tone (J) |
| Cards | draw, play, discard, exhaust, shuffle, scry reorder | Band-passed noise swishes with a falling cutoff (M). The shuffle is a burst of 20 to 40 swish grains. (J) |
| Symbols | each of the 5 symbols, a symbol spent, case step done, case cracked | Each symbol gets a pitched motif. The case crack is a short sting. Built with Tone.js synths (J) |
| Combat | punch, hit taken, block gained, block broken, gunshot, enemy death | Noise and sine-thump patches (M). For guns, see Farnell practical 30 (S) |
| Drink | pour, glass clink, drunk-threshold warning | Clink: additive partials. Pour: Farnell practical 14 (S). The warning detunes the music bus (J) |
| World | footsteps, door, typewriter for lead text, coins, map travel | Footsteps: Farnell 26. Door: Farnell 9 (S). Coins: jsfxr `pickupCoin`, de-chiptuned (J) |
| Ambience | rain, thunder, bar room, room tone, record crackle | Freesound CC0 recordings (S). Rain can also be synthesized (M) |

sfxr's author pitches it at people who "don't really care about top quality", or "just as placeholder sounds". ZzFX's README lists "placeholder sound effects" as a use (S). So sfxr and ZzFX cover interface, coin and stinger sounds, and foley needs Farnell-style physical models. (J) Shuffles, pours and typewriters are the hardest to make convincing. Kenney's CC0 packs are a fallback that is recorded rather than synthesized, which is the owner's call. (J)

**2. Music and ambience shortlist.** Every track is CC0, except #12, which is public domain on US grounds.

| # | Track | Licence evidence | Use |
|---|---|---|---|
| 1 | Moil, Ruskerdax: https://opengameart.org/content/moil | OGA CC0 | Act 1 investigation. Trim the 1.75 s lead (M) |
| 2 | Drunken Saloon, iamoneabe: https://opengameart.org/content/drunken-saloon | OGA CC0 | Speakeasy and shop. Clean loop, raise about 10 dB (M) |
| 3 | Investigation, Umplix: https://opengameart.org/content/investigation-0 | OGA CC0, ships loop and tail versions | Investigation-heavy encounters |
| 4 | Once In a While, Pro Sensory: https://opengameart.org/content/once-in-a-while | OGA CC0 | Title screen |
| 5 | Stay Around, Pro Sensory: https://opengameart.org/content/stay-around | OGA CC0 | Lead selection |
| 6 | Passenger, Pro Sensory: https://opengameart.org/content/passenger | OGA CC0 | Act 2 mob |
| 7 | Spy Loop, wipics: https://opengameart.org/content/spy-loop | OGA CC0 | Stakeout tension. Cut the 1.47 s tail (M) |
| 8 | Ambient Horror Track 01: https://opengameart.org/content/ambient-horror-track-01 | OGA CC0, "Loops seamlessly: Yes", 0:48 (the uploader's claim; the file was not downloaded or measured, so the seam is **unverified**) | Act 3 tension |
| 9 | When the Shadows Gather, Tsorthan Grove: https://opengameart.org/content/when-the-shadows-gather | OGA CC0 | Act 3 elites and bosses |
| 10 | Dark Ambient Drone, Tsorthan Grove: https://opengameart.org/content/dark-ambient-drone | OGA CC0 | Occult drone bed. Use `dark_ambient_drone_loop.flac`; its seam measured clean on the complete file (M) |
| 11 | Gymnopédie No. 1, Teknopazzo: https://commons.wikimedia.org/wiki/File:Gymnopedie_No._1..ogg | `cc-zero`, Satie d. 1925 | The occult society's salon |
| 12 | Limehouse Blues, Arthur Lange (1924): https://commons.wikimedia.org/wiki/File:Limehouse_Blues_-_Arthur_Lange_and_his_Orchestra_(1924).mp3 | PD US record expired. Composer Philip Braham d. 1934 (https://en.wikipedia.org/wiki/Philip_Braham). Lyricist Douglas Furber d. 1961, so the words stay protected in life+70 countries through 2031 (https://en.wikipedia.org/wiki/Douglas_Furber) (S, I) | A gramophone playing in the scene. Source is YouTube, so a weak link (S). Check for a vocal chorus, since the lyrics carry the later term (J) |
| 13 | Dharamshala Rain (Freesound 508527) | CC0 | Rain bed |
| 14 | Ambience_Bar_No_Music (Freesound 661686) | CC0 | Bar bed |

Holizna's CC0 "Chills" is tagged both "noir" and "lofi beats". The beats are anachronistic, so keep it in reserve. (J)

**3. Audio engine design.** (J unless tagged)
- Buses: master, then music, ambience, sfx and ui, each with a user volume. A limiter on master, because synthesized hits overshoot (M).
- Unlock: create the context on the first title-screen click and call `resume()` there (S).
- Music: long tracks play through `MediaElementAudioSourceNode` and crossfade between scenes, which is horizontal switching. This avoids 69 MB decoded buffers (I). Loops under 45 s use `AudioBuffer` with `loopStart` and `loopEnd` (S).
- Adaptive layer: found CC0 tracks are stereo mixes with no stems, so true vertical layering is impossible with them (I). Intensity comes instead from a drone bed under the music, a Tone.js layer that plays the symbol motifs in the track's key and tempo (recorded in the manifest), and a low-pass filter on the music bus that opens as the case clock advances.
- Ducking: case stings and boss intents pull the music down 6 to 9 dB with `setTargetAtTime`, with a time constant of about 30 ms down and 300 ms back (S for the curve, J for the values).
- Scheduling: cues go on the audio clock with a 100 ms lookahead (S). The deterministic core emits events, and the audio layer maps each event type to a cue. Audio never feeds back into game state.
- Formats: Opus in WebM first and AAC in `.m4a` as the fallback, chosen at runtime with `canPlayType` rather than by browser version. Per caniuse, WebM Opus covers Safari from 17.5, so the fallback mainly serves Safari before 17.5. No MP3 for loops, and test each loop's seam in each target browser, because the maintainer says there is no general fix for decoder gaps (S, I).
- Loudness: music and ambience at −18 LUFS integrated with a −1 dBTP ceiling, the portable target (S). The −24 console figure is too quiet for laptop speakers (J). Sound effects are normalized by peak and maximum momentary loudness (M, S).
- iOS: keep the ambient session, so the mute switch silences the game as it does native games. Offer a setting that switches to `playback` (S, J).

**4. Harness.** (J)
- An audio manifest generated from the content data, with one row per cue: event type, patch or file, licence, evidence URL, date checked, and the composer's death year for public domain music.
- Build checks on every file: the licence read from the page itself (never from API summary fields, given the Satie trap), file integrity, seam jump, leading and trailing silence, loudness and true peak. For file integrity, the byte count must equal the length the source page declares, and the file must decode with no errors. The licence, silence, loudness and true-peak checks each caught a real problem in this sample. The seam check caught none once the files were complete. The integrity check would have caught the two truncated downloads that produced a false seam finding (M).
- Sound patches live as seeded code, so a new game gets its sounds by writing patches that render identically on the build machine. Whether they also match across platforms is untested (I).

## Risks and unknowns

- I did not listen to anything. Fit and quality judgments rest on tags, descriptions and measurements, so a listening pass must confirm the shortlist. (J)
- CC0 on OGA and Freesound is the uploader's own claim, and nobody verifies it. Investigation was "Made with Apple Loops on Logic Pro". Apple's terms allow loops inside your own compositions, but I did not read those terms. (S for the quote, I for the rest)
- Sample-based CC0 tracks such as Holizna's carry over whatever status their samples have, and that status is unverified. (I)
- Commons marks these recordings public domain on US grounds. Each needs the composer's death year checked for life+70 countries and a better source than YouTube. Commons summary metadata can misstate the licence of the performance. (S)
- Synthesis may sound cheap for the door, the pour, the shuffle and the typewriter. A blind A/B test against Kenney's files should settle it before the full sound set is built. (J)
- Players on Safari before 17.5 need the AAC fallback for WebM Opus. Desktop Safari 18.4 and later counts as only partial support in caniuse, because it requires macOS 15.4 or later. AudioSession is experimental. (S)
- I could not find:
  - a primary copy of ASWG-R001
  - Musopen's licence page (HTTP 403)
  - Slay the Spire's sound-key list, to benchmark the sound inventory
  - any CC0 noir jazz shipped with stems
  - a public domain recording from the 1930s. No 1930s record is public domain in the US yet. Soundtracks of 1930 films, such as *King of Jazz*, entered with their films in 2026, but I did not search them for usable tracks (S, I)

## Verification

A second agent checked this brief on 2026-12-02. It reopened every cited source, re-parsed every OGA page, re-downloaded the two FLAC loops, and re-ran the measurements and the synthesis test. The working files are in the session scratchpad under `vaudio/`.

**Confirmed**
- US recording terms. The Copyright Office gives 95 + 5 years for recordings published 1923 to 1946. Duke's 2026 page names 1930 works and 1925 recordings, says non-film 1930 recordings arrive in 2031, and lists the 1925 St. Louis Blues.
- OGA licences. An independent parser read CC0 from the licence field of Moil, Drunken Saloon, Investigation, Once In a While, Passenger, Stay Around, Spy Loop, Ambient Horror Track 01, When the Shadows Gather, Dark Ambient Drone, Chills, Haunted Mansion, Eerie Title Theme, and Background Drones Vol 1 and Vol 2. It read CC-BY 3.0 for Coffee Black and Noire Crime Time. Authors, dates and quoted page text match.
- Loudness. Ten of the twelve files match their OGA byte lengths exactly. With the two FLACs re-downloaded whole, ebur128 gives the same −10.9 to −27.8 LUFS range (16.9 LU) and six true peaks above 0 dBTP. Spy Loop's 1.47 s tail, Moil's 1.75 s lead and Drunken Saloon's clean wrap also reproduce.
- The Gnossienne 1 trap. The API says `Public domain`, while the wikitext has `{{pd-old}}` for the composition and `{{self|cc-by-sa-3.0|GFDL}}` for the performance. Gymnopedie No. 1 is `{{cc-zero}}`, 204.8 s, 22.05 kHz mono. The category holds 742 files. The St. Louis Blues and Krooked Blues provenance and the Limehouse Blues YouTube source all match. Handy (d. 1958), Braham (d. 1934) and Satie (d. 1925) check out.
- The node-web-audio-api renders. A fresh install of the same versions rendered in about 0.2 to 0.8 ms, 2 ms and 134 to 148 ms. Seeded renders hashed identically across separate runs. ZzFX 1.4.0 runs `new AudioContext` at import.
- Library facts. The npm versions, dates and licences are right for jsfxr, ZzFX, Tone.js, howler and node-web-audio-api. The README quotes for ZzFX, Tone.js and jsfxr match.
- The sfxr and Farnell sources. The sfxr page quotes match. Farnell's index lists 35 practicals with the cited numbers, and practical 9 uses band-pass filters at 62.5, 125, 250, 395, 560 and 790 Hz. The book is MIT Press, 2010.
- Loudness standards. ITU-R BS.2434-0 quotes "−24±2 LKFS for game consoles and −18±2 LKFS for portable game devices" and cites ASWG-R001 v1.10. EBU Tech 3341 (Nov 2023) gives the 0.4 s momentary window and 400 ms gating blocks with 75% overlap. ffmpeg's `loudnorm` defaults are I=−24, LRA=7 and TP=−2.
- Browser and licence pages. The caniuse usage figures (93.32% full and 4.07% partial) match, as do MDN's AudioBuffer text ("typically less than 45 s") and the 69 MB arithmetic. The Chrome autoplay, web.dev scheduling, setTargetAtTime, Game Developer, WebKit bug 237322 (comment 6, 2024-09-25) and MDN AudioSession quotes match. So do the Freesound licences and durations, Kenney's counts and CC0, and the Pixabay, Incompetech, FMA Holizna and FreePD quotes.

**Corrected**
- **The loop-seam click finding was false.** The two `_loop.flac` files measured earlier were truncated downloads (17.7 of 32.1 MB and 18.3 of 21.8 MB), and both raised decode errors. On the complete files, the wrap jumps are 0.0019 and 0.0034, below the 99th-percentile steps of 0.0079 and 0.0084. Shortlist #10 no longer says to repair the seam. The harness section now adds a file-integrity check and no longer claims that every check caught a real problem.
- **ZzFX noise does not use `Math.random`.** The noise is a function of the sample index. Only the `randomness` jitter calls `Math.random`.
- **Revolver peak.** The raw render peaked at +4.8 dBFS. The +0.7 figure was the true peak of a file the test's WAV writer had already clipped. Section 1 now asks for normalization in float before writing PCM.
- **1930s recordings.** Sound in 1930 films entered the US public domain with the films (Duke's *King of Jazz* example). Only stand-alone 1930s records are still protected.
- **Gapless attribution.** The "truly gapless" quote is one participant's comment. The spec maintainer in the same discussion says the gap is a decoder bug with no general fix.
- **Safari Opus.** caniuse marks desktop Safari 18.4 and later as partial (requires macOS 15.4) and iOS 18.4 and later as full. WebM Opus plays from Safari 17.5. The formats recommendation now picks the format with `canPlayType` and puts the fallback boundary at 17.5.
- **Wording.** The sfxr wording now quotes the author more exactly. The cross-platform identity of seeded renders is marked untested, and the Limehouse Blues row adds the lyricist's death year (Furber, 1961).

**Unverified**
- Ambient Horror Track 01's "Loops seamlessly: Yes" is the uploader's claim. Its file was not measured.
- Cross-platform byte identity of the seeded renders was not tested.
- The primary ASWG-R001 document was not found, and Musopen's FAQ still returns HTTP 403.
- Whether Safari 18.4 on macOS before 15.4 still plays WebM Opus is not stated by caniuse. The runtime `canPlayType` check covers this case.
