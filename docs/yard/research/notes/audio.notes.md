# audio research notes (synth SFX + CC0 music)

Started 2026-12-02. Progress log; brief goes to ../audio.md.

## Plan
1. Synth libs: jsfxr/sfxr, ZzFX, Tone.js, Web Audio, offline render (node-web-audio-api / OfflineAudioContext), Howler.js
2. Procedural technique sources (Farnell Designing Sound)
3. CC0/PD music + ambience sources: FreePD, OpenGameArt CC0, FMA CC0 artists, Freesound CC0, Musopen, Wikimedia/PD recordings (US MMA 100-year rule), Kenney CC0 packs; non-CC0 traps (Pixabay, incompetech CC-BY, BBC RemArc, Sonniss)
4. Browser practice: autoplay, gapless loop, ducking, layering, loudness, formats (Opus Safari), iOS mute switch

## Log

### Libraries (npm registry queried 2026-12-02)
- zzfx 1.4.0 MIT, npm published 2026-10-01. README: "Less than 1 kilobyte when compressed", "20 controllable parameters" (micro sig has 21). Uses: games, prototypes, JS13K. ZzFXM music player by Keith Clark. https://github.com/KilledByAPixel/ZzFX
- jsfxr 1.4.1 (npm 2026-05-05), Unlicense (UNLICENSE file; npm license field empty). Port of DrPetter sfxr by Eric Fredricksen, maintained by Chris McCormick. Presets: pickupCoin, laserShoot, explosion, powerUp, hitHurt, jump, blipSelect, synth, tone, click, random. sfxr.toWave -> WAV dataURI, toBuffer 44100. Node + browser. https://github.com/chr15m/jsfxr
- tone 15.1.22 latest (2025-04-27), next 15.5.73 (2026-11-20), MIT. Transport, Loop, Synths (Synth/FM/AM/Noise), Player, Sampler, effects. "Browsers will not play any audio until a user clicks something" -> Tone.start(). "Javascript callbacks are not precisely timed". https://github.com/Tonejs/Tone.js
- howler 2.2.4 MIT (2023-09-19, no release since)
- node-web-audio-api 2.3.0 BSD-3-Clause (2026-11-23)
- standardized-audio-context 25.3.77 MIT (2024-08-31)

### Browser practice
- MDN autoplay: autoplay allowed only if muted, user interacted, allowlisted, or Permissions Policy. Web Audio start() outside input handler subject to autoplay rules. navigator.getAutoplayPolicy("audiocontext"). Firefox media.autoplay.block-webaudio = sticky activation. https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay
- Chrome: AudioContext created before gesture "will be created in the suspended state"; call resume() after interaction; policy since Chrome 66 (Apr 2018) / Chrome 71 Web Audio. https://developer.chrome.com/blog/autoplay
- Gapless: WebAudio discussion #2505: "MP3 files are not generally gapless... try Opus, which is truly gapless" (tgrajewski); padenot (maintainer): decoder-side browser bugs, "no general solution to make it work with all codecs"; iOS lacked Vorbis then. https://github.com/WebAudio/web-audio-api/discussions/2505
- Wikipedia Gapless playback: MP3 has no standard way to record delay/padding. Firefox fixed LAME header parsing in FF83 (bug 1566389).
- caniuse (raw json): Opus Safari 18.4+ supported (desktop needs macOS 15.4); before: 17.5 WebM only, 11 CAF only. iOS 18.4 full. Ogg Vorbis: Safari 18.4 full (17.0 codec but not Ogg container). MP3/AAC universal. Chrome Opus 33+, Firefox 15+.

### Music sources
- FreePD.com homepage now says "The hosting and maintenance of the site have ceased." Describes "free-to-use, Public Domain music downloads". Not a live source.
- OpenGameArt blocks WebFetch (403); fetched with curl + browser UA, parsed license-name field. Parser validated: coffee-black and noire-crime-time read CC-BY 3.0 (search snippets said CC-BY).
- OGA CC0 verified (license-name field = CC0), page date, author:
  - Moil, Ruskerdax, 2023-12-04: "Dark jazz. Slow tempo. Rhodes piano, jazz drums, baritone sax, standup bass." mp3. tags noir/jazz/mystery/detective/night. https://opengameart.org/content/moil
  - Drunken Saloon, iamoneabe, 2022-05-06, "Long loopable jazzy bluesy" mp3. tags noir/detective/blues. https://opengameart.org/content/drunken-saloon
  - Investigation, Umplix, 2022-02-11, "Detective-ish music", loop + trail WAV, "Made with Apple Loops on Logic Pro". https://opengameart.org/content/investigation-0
  - Pro Sensory: Once In a While (2018-04-07, "all my music is public domain"), Passenger (2018-01-03), Stay Around (2018-01-02), Bring It On (2018-04-09), jazz chromatic, jazz (saxaphone), Combined Twins (Clarinet), short jazz, Jazz Slower (wav), Chill Jazz, Public Domain Jazz (file jazz_alex_mcculloch_0.mp3). All CC0, tagged jazz/detective/mystery.
  - Chills, Holizna, 2024-04-11, lofi sax noir pulp; ogg+mp3; "public domain Cc0". https://opengameart.org/content/chills
  - Haunted Mansion (Collection), Holizna, 2024-04-11, CC0 zip, retro horror. 
  - Spy Loop, wipics, 2020-02-02, CC0, spy/stakeout/crime.
  - Bossa Nova, Joth 2016, CC0 but file "8bit Bossa" -> chiptune, poor fit.
  - Tsorthan Grove CC0 drones: Dark Ambient Drone (2023-01-20, flac + loop), Dark Ambient Drone #2 (2023-01-31), Background Drones Vol 1 (2024-11-16, 3 drones each with loop flac), Vol 2 (2025-06-04), Dark Zen (2021-12-24), When the Shadows Gather (2026-09-25, horror drone pulsing, flac+ogg).
  - Ambient Horror Track 01, CleytonKauffman, 2020-06-01, CC0, "Loops seamlessly: Yes. Duration: 0:48", WAV+OGG, strings.
  - Eerie Title Theme, Technodono, 2026-10-28, CC0.
  - The 9th Circle, Joth, CC0 (dubstep/industrial - poor fit).
  - CC-BY 3.0 (NOT CC0): Coffee Black, Noire Crime Time.

### Measurements (ffmpeg 8.1.1 ebur128, own measurement 2026-12-02; files in scratchpad dl_audio)
file | codec/sr | dur s | integrated LUFS | LRA | true peak
- Chills (Holizna) ogg vorbis 320k 44.1k | 174.9 | -11.2 | 2.8 | +0.7 dBTP
- Bring It On (Pro Sensory) mp3 128k | 166.8 | -13.5 | 3.9 | +0.2
- Once In a While mp3 128k | 106.9 | -13.0 | 2.2 | +0.1
- Passenger mp3 128k | 184.9 | -11.6 | 2.0 | +0.5
- Stay Around mp3 128k | 104.7 | -10.9 | 2.0 | +0.7
- Spy Loop mp3 192k | 26.8 | -12.8 | 1.4 | +0.1 ; trailing silence 1473 ms -> not seamless as shipped
- Investigation wav 24-bit | 56.1 | -19.8 | 3.8 | -2.1
- Dark Ambient Drone loop flac 48k | 307.2 | -21.6 | 5.6 | -7.8 ; seam jump 0.038 vs p99 step 0.0076 -> likely click
- Light Through a Pale Window loop flac 48k | 153.6 | -17.1 | 2.0 | -4.7 ; seam jump 0.106 vs p99 0.0097 -> likely click
- Drunken Saloon mp3 320k | 170.7 | -27.8 | 4.3 | -12.7 ; seam jump 0.0021 ~ median step -> clean seam
- Moil mp3 320k | 184.9 | -15.7 | 12.1 | -0.1 ; 1751 ms lead silence -> a track, not a loop
- When the Shadows Gather ogg 192k | 153.6 | -13.8 | 11.8 | -0.3
Spread of integrated loudness: -10.9 to -27.8 = 16.9 LU. 6 of 12 have true peak > 0 dBTP (inter-sample overs).

### Public domain law + PD recordings
- US Copyright Office MMA/Classics Act: pre-1923 recordings ended Dec 31 2021; 1923-1946 recordings = 95 + 5 = 100 years; 1947-1956 = 95+15; rest end Feb 15 2067. https://www.copyright.gov/music-modernization/pre1972-soundrecordings/
- Duke CSPD Public Domain Day 2026: works from 1930 PD Jan 1 2026; recordings from 1925 PD after 100-year term. 1930 *recordings* (non-film) PD in 2031. Compositions vs recordings separate. Life+70 elsewhere (authors d.1955 PD in 2026); EU recording term 70y. Named 1925 recordings: Bessie Smith+Armstrong "St. Louis Blues", Ben Bernie "Sweet Georgia Brown", Whiteman "Fascinating Rhythm", Clarence Williams' Blue Five "Everybody Loves My Baby". https://cspd.law.duke.edu/publicdomainday/2026/
- => A real 1930s noir-era recording is NOT PD in US until 2031-2046. Usable PD recordings are 1925 and earlier (acoustic era, scratchy).
- Wikimedia Commons "Category:PD US record expired": 742 files (queried 2026-12-02). Commons API metadata:
  - Bessie Smith & Armstrong - The St. Louis Blues (1925).mp3: PD, cat "PD US record expired", Credit "Mp3 I found" (weak provenance); composer W.C. Handy d.1958 -> composition protected in life+70 countries through 2028 (own inference from Handy death year - verify).
  - Farewell Blues (1923).mp3: Credit Library of Congress (National Jukebox), cats PD US record expired + PD-old-50-expired; 189.6 s.
  - Limehouse Blues - Arthur Lange Orch (1924).mp3: Credit YouTube; 171.3 s; Cameo 545.
  - King Oliver Krooked Blues (1923).ogg: Credit YouTube, cat "License review needed (audio)".
  - Dippermouth Blues King Oliver (1923).flac: Credit Internet Archive, 143.7 s.
  - Nightmare Blues - Daisy Martin (1921).mp3: Credit i78s.org, David Giovannoni Collection; vocal.
  - Twelfth Street Rag (1921, Imperial Marimba Band).ogg: UCSB cylinder archive, CC-PD-Mark, PD-old-75-expired (Bowman).
- TRAP: Commons "Satie - Gnossienne 1.ogg" (La Pianista, 2010): API LicenseShortName = "Public domain" but wikitext: composition {{pd-old}}, performance {{self|cc-by-sa-3.0|GFDL}} -> share-alike + attribution. Machine-readable licence reflects the composition. Same for Gnossienne 2, 5.
- Commons "Gymnopedie No. 1..ogg" by Teknopazzo: wikitext {{cc-zero}}, 204.8 s, Satie d.1925 -> usable. https://commons.wikimedia.org/wiki/File:Gymnopedie_No._1..ogg
- Musopen: 403 to fetch; Commons-quoted FAQ says "public domain license" but asks not to sell; Musopen Materials copyrighted. Not verified first-hand.
- Pixabay Content License (summary page): not named CC0; no attribution required; forbids Standalone sale/distribution "in substantially the same form"; trademark limits; "only the full Content License is legally binding". https://pixabay.com/service/license-summary/
- Incompetech: free option "Creative Commons", "Requires that you credit the music"; paid Standard License for no attribution. FAQ says CC BY 4.0 (search snippet; some tracks 3.0). https://incompetech.com/music/royalty-free/licenses/

### Freesound CC0 (search filtered license:"Creative Commons 0", each page checked: only publicdomain/zero/1.0 link; data-duration s)
- Rain: Dharamshala Rain (AugustSandberg) /people/AugustSandberg/sounds/508527/ 1276.5 s, inside window at night, Sony PCM-M10; Rain Window Closed (dggrunzweig) 342901, 84.5 s; Thunderstorm_CT.wav (pepperd) 393529, 94.2 s; Thunder Night (lemn8) 320915, 4800 s ("big hit at 9:12"); Rain ZOOM0003 EQ (szegvari) 579840, 35.8 s.
- Bar: Ambience_Bar_No_Music.wav (Dokuta_Gerovv) 661686, 40.8 s. HECKFRICKER "Spacious Bar Ambience With Music" 729329 (159.5 s) - CC0 but contains background music whose rights the recordist cannot waive (own judgment: avoid).
- City night: be_a_hero_not_a_patriot 332783 (270.9 s) etc - contains railway announcements (modern; anachronistic).
- Vinyl: Vinyl Record Crackle Loop (OwlStorm) 371583, 5.1 s; vinyl record groove loop (jupiterr) 705990, 164.1 s; 721188 247.4 s.
- Room tone: JM_AMB_Room Tone 01 (Julien_Matthey) 837886, 93.0 s.
- Radio static: Static Tele or Radio (AnusProductions) 447405, 6.1 s.
- Drone: Dark Analog Drone (Nielsvdb) 658648, 513.6 s; Subharmonic Obsidian Wavetable Drone (bassimat) 864695, 300 s.

### Kenney (kenney.nl, fetched 2026-12-02)
- Casino Audio: CC0, 50 assets, released 2012-10-28, v1.1 2024-07-22, tags foley casino card dice chip. https://kenney.nl/assets/casino-audio
- Interface Sounds: CC0, 100 assets, 2020-02-11, tags interface click button.
- Impact Sounds: CC0, 130 assets, 2019-12-19.
- RPG Audio: CC0, 50 assets, 2014-03-17, tags foley rpg footstep weapon.

### Loudness
- ITU-R BS.2434-0 (10/2018) "Loudness in Internet delivery": "typical loudness level of video game software is −24±2 LKFS for game consoles and −18±2 LKFS for portable game devices", citing Sony ASWG-R001 v1.10. Same report: music streaming -14 LKFS portable, -18 to -20 stationary. https://www.itu.int/dms_pub/itu-r/opb/rep/R-REP-BS.2434-2018-PDF-E.pdf
- ASWG-R001 primary PDF not found; secondary sources give -1 dBTP limit.
- ffmpeg 8.1.1 loudnorm: EBU R128; defaults I=-24, LRA=7, TP=-2; two-pass via measured_* options; linear=true.

### Browser practice 2
- web.dev "Scheduling web audio with precision" (Chris Wilson "tale of two clocks"): JS timers "can easily be skewed by tens of milliseconds or more"; scheduler every 25 ms, 100 ms lookahead on audioContext.currentTime. https://web.dev/articles/audio-scheduling
- MDN setTargetAtTime: exponential; 63.2% after 1 tc, 95% after 3 tc; "set timeConstant to one third of the desired duration". https://developer.mozilla.org/en-US/docs/Web/API/AudioParam/setTargetAtTime
- iOS: Web Audio treated as ambient -> obeys mute switch (WebKit bug 237322 comment); navigator.audioSession.type='playback' overrides; MDN: AudioSession experimental, not Baseline; values auto (default), playback, transient, transient-solo, ambient, play-and-record. https://developer.mozilla.org/en-US/docs/Web/API/AudioSession/type ; https://bugs.webkit.org/show_bug.cgi?id=237322
- Winifred Phillips, Game Developer 2021-10-20: vertical layering = "multiple independent audio files simultaneously" "in perfect synchronization"; layers "not always meant to play simultaneously"; LittleBigPlanet six-layer system; horizontal resequencing fragments composition. https://www.gamedeveloper.com/game-platforms/pure-vertical-layering-for-game-music-composers-from-spyder-to-sackboy-gdc-2021-
  -> inference: CC0 tracks ship as stereo mixes, no stems -> true vertical layering needs generated or self-made stems.

### Procedural technique
- Farnell, Designing Sound (MIT Press 2010) companion code index lists 35 practicals incl. 9 Creaking Door, 11 Fire, 14 Pouring, 15 Rain, 17 Thunder, 18 Wind, 19 Switches, 20 Clocks, 26 Footsteps, 30 Guns, 31 Explosions. Pd code. https://mitp-content-server.mit.edu/books/content/sectbyfn/books_pres_0/8375/designing_sound.zip/index.html
- Practical 9 creaking door: stick-slip friction pulse generator -> "wood" bank of bp~ at 62.5,125,250,395,560,790 Hz + "squarepanel" delay resonators (dfbef). 
- Wikibooks Designing Sound in SuperCollider (CC BY-SA text) ports a subset.

### Own synthesis test (scratchpad synthtest/, node v25.8.1, 2026-12-02)
- jsfxr 1.4.1 sfxr.generate('pickupCoin') + toBuffer -> 9672 samples (0.22 s @44.1k) in Node; toWave returns {data,wav,dataURI,header,...}.
- zzfx 1.4.0: module does `audioContext: new AudioContext` at import (ZzFX.js line 62) -> ReferenceError in Node; works after stubbing globalThis.AudioContext; ZZFX.buildSamples gives raw samples. Uses Math.random for randomness/noise.
- node-web-audio-api 2.3.0 OfflineAudioContext @48k: card swish 0.15 s rendered in 1.0 ms; revolver (noise crack+sine thump 120->40 Hz+feedback delay) 1.2 s in 2.5 ms; rain bed 10 s (lowpassed noise + 400 droplets) in 151.9 ms.
- With Math.random replaced by seeded mulberry32, two full renders produced byte-identical WAVs (shasum IDENTICAL).
- ebur128 on synthesized: card_play (0.15 s) and zzfx click: integrated -70 LUFS (too short for integrated gating) -> short SFX need peak/momentary normalization. revolver -16.1 LUFS, +0.7 dBFS peak (clips -> needs limiter); rain bed -21.8 LUFS.

### More
- EBU Tech 3341 (Nov 2023): Momentary loudness 0.4 s sliding window; Short-term 3 s; integrated gated with 400 ms blocks, 75% overlap. https://tech.ebu.ch/docs/tech/tech3341.pdf
- sfxr (DrPetter): MIT; written for 10th Ludum Dare Dec 2007; "simple means of getting basic sound effects into a game"; "largely randomized"; for those who "don't really care about top quality"; "placeholder sounds". https://www.drpetter.se/project_sfxr.html
- howler.js: MIT, "As light as 7kb gzipped", Web Audio default, HTML5 fallback, sprites, autoUnlock on first touchend; npm 2.2.4 last published 2023-09-19. https://github.com/goldfire/howler.js
- MDN AudioBuffer: "non-interleaved IEEE754 32-bit linear PCM"; "designed to hold small audio snippets, typically less than 45 s. For longer sounds ... MediaElementAudioSourceNode". https://developer.mozilla.org/en-US/docs/Web/API/AudioBuffer
  -> arithmetic: 180 s stereo 48 kHz float32 = 180*48000*2*4 = 69.1 MB decoded.
- caniuse (data updated 2026-11-28): Opus 93.32% full + 4.07% partial global; Vorbis 95.39% + 1.35%.
- FMA HoliznaCC0 "Orphaned Media" (2022-03-12): CC0 1.0, 12 tracks; "This mixtape samples old forgotten songs in the public domain". Same-named HoliznaPATREON "Orphaned Media" (2022-05-26) is CC BY-NC-ND 4.0, "only available for commercial or deravative use by my patreon subscribers". FMA run by Tribe of Noise. HoliznaCC0 Gamer Soundtrack: Haunted Mansion CC0 (2024-04-04).
  https://freemusicarchive.org/music/holiznacc0/orphaned-media ; https://freemusicarchive.org/music/holiznapatreon/orphaned-media-1
- Slay the Spire sound key list: not found (BasicMod wiki says StS uses string keys into SoundMaster).

### Status
- 2026-12-02: brief written to ../audio.md (~2480 words excl. URLs). Done.
