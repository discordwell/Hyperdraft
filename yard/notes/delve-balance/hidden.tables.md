# hidden.tables.md: the dark's tables (generated)

Made by `python3 notes/delve-balance/hidden-tables.py --sim fights-200.json --sim hall-extra-200.json --sim fell-extra-200.json --acts acts-200.json --owner owner.json` from the outputs of hidden.ts and hidden-owner.ts (commands in hidden.md). Player: the reference player (sim T2 at the expert's weights, delve players/forks.ts REFERENCE) and its seats; Hard; dev seeds [0..200). Seat names: hidden.ts's header. The owner's runs: all five, read 2026-12-10 after run 5 ended (won).

### Acts in order (health carried, a quarter healed between fights, forge and run flags carried), Hard: [{'seeds': {'pool': 'dev', 'from': 0, 'to': 200}, 'arms': ['asis', 'shown', 'forget', 'hedge', 'lampdead', 'brace'], 'difficulty': 'hard', 'units': 1800, 'workers': 2, 'seconds': 404.118726583}]

| place | seat | acts | cleared | minus shown, points (95%) | cleared only by this seat | only by shown | the fights that end its lost acts |
|---|---|---|---|---|---|---|---|
| fell | asis | 1000 | 5.3% | +0.2 (±0.3) | 2 | 0 | The Great Tor 625, The Ice Cave 314, Three Wolves 6, Wolves at the Fold 2 |
| fell | shown | 1000 | 5.1% | +0.0 (±0.0) | 0 | 0 | The Great Tor 626, The Ice Cave 316, Three Wolves 5, Wolves at the Fold 2 |
| fell | forget | 1000 | 5.3% | +0.2 (±0.3) | 2 | 0 | The Great Tor 626, The Ice Cave 313, Three Wolves 6, Wolves at the Fold 2 |
| fell | hedge | 1000 | 5.3% | +0.2 (±0.3) | 2 | 0 | The Great Tor 625, The Ice Cave 314, Three Wolves 6, Wolves at the Fold 2 |
| fell | lampdead | 1000 | 3.7% | -1.4 (±1.0) | 6 | 20 | The Great Tor 575, The Ice Cave 378, Three Wolves 10 |
| fell | brace | 1000 | 26.6% | +21.5 (±2.8) | 231 | 16 | The Great Tor 630, The Ice Cave 104 |
| hall | asis | 800 | 10.4% | -3.4 (±1.3) | 2 | 29 | The Heat-Hungry 317, The Kept Rooms 127, A Cage-Tender 94, The Household 67 |
| hall | shown | 800 | 13.8% | +0.0 (±0.0) | 0 | 0 | The Heat-Hungry 252, The Kept Rooms 152, A Cage-Tender 94, The Household 67 |
| hall | forget | 800 | 7.5% | -6.2 (±2.1) | 12 | 62 | The Heat-Hungry 282, The Kept Rooms 143, A Cage-Tender 125, The Household 90 |
| hall | hedge | 800 | 10.5% | -3.2 (±1.3) | 2 | 28 | The Heat-Hungry 315, The Kept Rooms 129, A Cage-Tender 94, The Household 67 |
| hall | lampdead | 800 | 10.2% | -3.5 (±1.4) | 2 | 30 | The Heat-Hungry 316, The Kept Rooms 134, A Cage-Tender 95, Aldous Stowe 60 |
| hall | brace | 800 | 13.4% | -0.4 (±1.9) | 27 | 30 | The Heat-Hungry 326, The Kept Rooms 107, A Cage-Tender 102, Two Cage-Tenders 61 |
Sim: 104000 fights, seats asis, shown, forget, hedge, lampdead, brace, lampfirst, forgetlamp, hallfree, forgethallfree, nostrike, 200 dev seeds (1000003..1001396), [{'seeds': {'pool': 'dev', 'from': 0, 'to': 200}, 'arms': ['asis', 'shown', 'forget', 'hedge', 'lampdead', 'brace'], 'difficulty': 'hard', 'units': 11800, 'workers': 2, 'seconds': 516.4250500420001}, {'seeds': {'pool': 'dev', 'from': 0, 'to': 200}, 'arms': ['lampfirst', 'forgetlamp', 'hallfree', 'forgethallfree'], 'difficulty': 'hard', 'units': 4800, 'workers': 2, 'seconds': 202.459194875}, {'seeds': {'pool': 'dev', 'from': 0, 'to': 200}, 'arms': ['nostrike', 'lampfirst'], 'difficulty': 'hard', 'units': 7000, 'workers': 2, 'seconds': 32.811580416999995}]

### Hidden at commit, asis seat, by place

| group | fights | foe turns | hidden | of them cycling | health lost to foes | of it to hidden | commits with a hidden intent | ...a light in hand | ...a light laid | fights a light is laid in |
|---|---|---|---|---|---|---|---|---|---|---|
| fell | 7000 | 24068 | 9.6% [9.2, 10.0] | 49.2% | 122332 | 8.7% | 15.1% | 67.0% | 61.2% | 37.1% |
| hall | 4800 | 44983 | 65.7% [65.2, 66.1] | 86.7% | 271845 | 64.4% | 58.9% | 50.0% | 5.8% | 25.1% |

### Health lost a fight by seat, by place (paired against shown: seat minus shown, 95% interval)

| group | n | asis lost | shown lost | forget lost | hedge lost | lampdead lost | brace lost | lampfirst lost | forgetlamp lost | hallfree lost | forgethallfree lost | nostrike lost | asis - shown | forget - shown | hedge - shown | lampdead - shown | brace - shown | lampfirst - shown | forgetlamp - shown | hallfree - shown | forgethallfree - shown | nostrike - shown | asis won | shown won | forget won | hedge won | lampdead won | brace won | lampfirst won | forgetlamp won | hallfree won | forgethallfree won | nostrike won |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| fell | 7000 | 19.35 | 19.33 | 19.44 | 19.35 | 20.17 | 11.40 | 20.65 | - | - | - | 18.99 | +0.02 (±0.03) (49 differ) | +0.11 (±0.04) (100 differ) | +0.02 (±0.03) (50 differ) | +0.84 (±0.17) (2005 differ) | -7.93 (±0.31) (4510 differ) | +1.32 (±0.22) (2652 differ) | - | - | - | -0.34 (±0.10) (758 differ) | 94.9% | 94.9% | 94.9% | 94.9% | 95.4% | 98.9% | 94.9% | - | - | - | 94.9% |
| hall | 4800 | 56.75 | 56.52 | 58.82 | 56.74 | 56.60 | 55.82 | 59.11 | 59.92 | 58.03 | 58.95 | - | +0.23 (±0.10) (158 differ) | +2.29 (±0.35) (1168 differ) | +0.22 (±0.10) (156 differ) | +0.08 (±0.13) (233 differ) | -0.70 (±0.42) (2116 differ) | +2.59 (±0.39) (1406 differ) | +3.40 (±0.42) (1638 differ) | +1.50 (±0.35) (1160 differ) | +2.43 (±0.39) (1444 differ) | - | 62.9% | 63.9% | 59.8% | 63.0% | 63.3% | 64.1% | 59.1% | 59.1% | 62.2% | 61.9% | - |

### The shown player's row on the asis seat's state, at commits with a hidden intent, by place

| group | commits probed | row differs | shown row keeps more health | keeps less | health kept by the shown row, mean (95%) |
|---|---|---|---|---|---|
| fell | 4042 | 2.5% | 0.7% | 0.0% | +0.05 (±0.02) |
| hall | 17224 | 2.3% | 0.8% | 0.3% | +0.08 (±0.02) |

### Hidden at commit, asis seat, by fight

| group | fights | foe turns | hidden | of them cycling | health lost to foes | of it to hidden | commits with a hidden intent | ...a light in hand | ...a light laid | fights a light is laid in |
|---|---|---|---|---|---|---|---|---|---|---|
| fell 1 Wolves at the Fold | 1000 | 4712 | 9.6% [8.8, 10.5] | 0.0% | 3915 | 14.7% | 32.3% | 67.1% | 62.3% | 84.8% |
| fell 2 The Stones Get Up | 1000 | 1339 | 0.0% [0.0, 0.3] | - | 5257 | 0.0% | 0.0% | 100.0% | 0.0% | 0.6% |
| fell 3 The Bread Store | 1000 | 3174 | 35.9% [34.2, 37.5] | 100.0% | 15818 | 54.7% | 40.2% | 65.5% | 57.5% | 71.5% |
| fell 4 The Woken Bear | 1000 | 1541 | 0.0% [-0.0, 0.2] | - | 12914 | 0.0% | 0.0% | - | - | 0.6% |
| fell 5 Three Wolves | 1000 | 4856 | 14.7% [13.8, 15.8] | 0.0% | 6289 | 22.2% | 33.8% | 68.5% | 65.3% | 86.7% |
| fell 6 The Ice Cave | 1000 | 4228 | 0.1% [0.0, 0.2] | 0.0% | 37997 | 0.0% | 0.4% | 60.9% | 43.5% | 2.5% |
| fell 7 The Great Tor | 1000 | 4218 | 0.0% [0.0, 0.2] | 0.0% | 40142 | 0.0% | 1.8% | 68.1% | 42.6% | 12.8% |
| hall 15 The Household | 800 | 8625 | 78.6% [77.7, 79.4] | 100.0% | 31579 | 83.1% | 77.8% | 51.0% | 6.3% | 25.4% |
| hall 16 A Cage-Tender | 800 | 4057 | 77.6% [76.3, 78.9] | 100.0% | 19277 | 73.2% | 76.3% | 48.7% | 5.8% | 25.2% |
| hall 17 The Heat-Hungry | 800 | 4719 | 84.7% [83.6, 85.7] | 1.5% | 55783 | 85.6% | 85.0% | 50.5% | 7.2% | 24.2% |
| hall 18 The Kept Rooms | 800 | 10550 | 82.5% [81.8, 83.3] | 100.0% | 51357 | 83.0% | 79.9% | 50.1% | 5.5% | 25.5% |
| hall 19 Two Cage-Tenders | 800 | 7802 | 88.6% [87.9, 89.3] | 100.0% | 55411 | 80.2% | 89.0% | 49.8% | 4.8% | 24.8% |
| hall 20 Aldous Stowe | 800 | 9230 | 0.0% [-0.0, 0.0] | - | 58438 | 0.0% | 0.0% | - | - | 25.8% |

### Health lost a fight by seat, by fight (paired against shown: seat minus shown, 95% interval)

| group | n | asis lost | shown lost | forget lost | hedge lost | lampdead lost | brace lost | lampfirst lost | forgetlamp lost | hallfree lost | forgethallfree lost | nostrike lost | asis - shown | forget - shown | hedge - shown | lampdead - shown | brace - shown | lampfirst - shown | forgetlamp - shown | hallfree - shown | forgethallfree - shown | nostrike - shown | asis won | shown won | forget won | hedge won | lampdead won | brace won | lampfirst won | forgetlamp won | hallfree won | forgethallfree won | nostrike won |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| fell 1 Wolves at the Fold | 1000 | 4.78 | 4.68 | 4.78 | 4.78 | 7.81 | 3.26 | 4.39 | - | - | - | 3.31 | +0.10 (±0.09) (25 differ) | +0.10 (±0.09) (25 differ) | +0.10 (±0.09) (25 differ) | +3.13 (±0.56) (593 differ) | -1.42 (±0.50) (434 differ) | -0.29 (±0.32) (182 differ) | - | - | - | -1.37 (±0.41) (263 differ) | 99.8% | 99.8% | 99.8% | 99.8% | 100.0% | 100.0% | 100.0% | - | - | - | 100.0% |
| fell 2 The Stones Get Up | 1000 | 5.26 | 5.26 | 5.26 | 5.26 | 5.01 | 1.19 | 6.35 | - | - | - | 5.26 | +0.00 (±0.00) (0 differ) | +0.00 (±0.00) (0 differ) | +0.00 (±0.00) (0 differ) | -0.25 (±0.14) (35 differ) | -4.06 (±0.39) (420 differ) | +1.09 (±0.30) (300 differ) | - | - | - | +0.00 (±0.00) (0 differ) | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | - | - | - | 100.0% |
| fell 3 The Bread Store | 1000 | 15.82 | 15.82 | 16.41 | 15.82 | 15.10 | 5.36 | 18.34 | - | - | - | 15.92 | +0.00 (±0.00) (0 differ) | +0.59 (±0.19) (51 differ) | +0.00 (±0.00) (0 differ) | -0.71 (±0.36) (296 differ) | -10.46 (±0.64) (684 differ) | +2.52 (±0.45) (316 differ) | - | - | - | +0.11 (±0.31) (200 differ) | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | - | - | - | 100.0% |
| fell 4 The Woken Bear | 1000 | 12.91 | 12.91 | 12.91 | 12.91 | 12.76 | 4.20 | 15.81 | - | - | - | 12.91 | +0.00 (±0.00) (0 differ) | +0.00 (±0.00) (0 differ) | +0.00 (±0.00) (0 differ) | -0.15 (±0.14) (33 differ) | -8.71 (±0.58) (642 differ) | +2.90 (±0.43) (374 differ) | - | - | - | +0.00 (±0.00) (0 differ) | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | - | - | - | 100.0% |
| fell 5 Three Wolves | 1000 | 7.34 | 7.27 | 7.34 | 7.34 | 13.52 | 7.34 | 7.14 | - | - | - | 6.12 | +0.06 (±0.16) (24 differ) | +0.06 (±0.16) (24 differ) | +0.06 (±0.16) (25 differ) | +6.24 (±0.65) (700 differ) | +0.06 (±0.59) (554 differ) | -0.13 (±0.40) (199 differ) | - | - | - | -1.15 (±0.45) (280 differ) | 99.8% | 99.8% | 99.8% | 99.8% | 100.0% | 100.0% | 100.0% | - | - | - | 100.0% |
| fell 6 The Ice Cave | 1000 | 38.00 | 38.00 | 38.00 | 38.00 | 37.19 | 25.32 | 41.90 | - | - | - | 38.02 | +0.00 (±0.00) (0 differ) | +0.00 (±0.00) (0 differ) | +0.00 (±0.00) (0 differ) | -0.81 (±0.29) (109 differ) | -12.69 (±0.80) (885 differ) | +3.89 (±0.85) (658 differ) | - | - | - | +0.02 (±0.07) (5 differ) | 94.2% | 94.2% | 94.2% | 94.2% | 94.8% | 99.2% | 93.0% | - | - | - | 94.2% |
| fell 7 The Great Tor | 1000 | 51.36 | 51.36 | 51.36 | 51.36 | 49.80 | 33.11 | 50.65 | - | - | - | 51.40 | +0.00 (±0.00) (0 differ) | +0.00 (±0.00) (0 differ) | +0.00 (±0.00) (0 differ) | -1.56 (±0.45) (239 differ) | -18.25 (±1.21) (891 differ) | -0.71 (±0.89) (623 differ) | - | - | - | +0.04 (±0.05) (10 differ) | 70.3% | 70.3% | 70.3% | 70.3% | 72.7% | 93.2% | 71.2% | - | - | - | 70.4% |
| hall 15 The Household | 800 | 39.56 | 39.56 | 42.85 | 39.56 | 39.23 | 37.16 | 39.73 | 41.27 | 41.36 | 43.02 | - | +0.00 (±0.00) (0 differ) | +3.29 (±0.84) (249 differ) | +0.00 (±0.00) (0 differ) | -0.32 (±0.22) (20 differ) | -2.40 (±1.25) (520 differ) | +0.17 (±1.08) (316 differ) | +1.72 (±1.14) (367 differ) | +1.80 (±1.14) (299 differ) | +3.46 (±1.21) (350 differ) | - | 91.6% | 91.6% | 88.8% | 91.6% | 92.5% | 94.6% | 93.5% | 94.0% | 92.4% | 91.9% | - |
| hall 16 A Cage-Tender | 800 | 24.17 | 24.17 | 28.96 | 24.17 | 24.13 | 23.13 | 27.45 | 29.62 | 25.59 | 28.28 | - | +0.00 (±0.00) (0 differ) | +4.79 (±1.21) (285 differ) | +0.00 (±0.00) (0 differ) | -0.04 (±0.07) (6 differ) | -1.04 (±1.33) (447 differ) | +3.28 (±1.29) (274 differ) | +5.45 (±1.42) (343 differ) | +1.42 (±1.03) (185 differ) | +4.11 (±1.22) (292 differ) | - | 94.2% | 94.2% | 92.2% | 94.2% | 94.1% | 93.1% | 92.1% | 92.1% | 93.2% | 93.4% | - |
| hall 17 The Heat-Hungry | 800 | 69.73 | 68.37 | 69.74 | 69.67 | 69.67 | 70.41 | 76.32 | 76.32 | 72.24 | 72.24 | - | +1.35 (±0.62) (158 differ) | +1.36 (±0.62) (159 differ) | +1.29 (±0.62) (156 differ) | +1.30 (±0.63) (156 differ) | +2.04 (±1.10) (498 differ) | +7.95 (±1.17) (411 differ) | +7.95 (±1.17) (411 differ) | +3.87 (±1.05) (284 differ) | +3.87 (±1.05) (284 differ) | - | 59.2% | 65.4% | 59.1% | 59.6% | 60.0% | 59.8% | 49.8% | 49.8% | 58.4% | 58.4% | - |
| hall 18 The Kept Rooms | 800 | 64.23 | 64.23 | 66.48 | 64.23 | 64.13 | 62.08 | 66.38 | 67.81 | 65.21 | 66.55 | - | +0.00 (±0.00) (0 differ) | +2.25 (±0.87) (212 differ) | +0.00 (±0.00) (0 differ) | -0.10 (±0.26) (24 differ) | -2.15 (±0.90) (296 differ) | +2.15 (±0.79) (192 differ) | +3.57 (±0.92) (254 differ) | +0.98 (±0.69) (185 differ) | +2.31 (±0.86) (243 differ) | - | 49.8% | 49.8% | 43.6% | 49.8% | 50.0% | 53.4% | 43.8% | 43.1% | 47.1% | 47.2% | - |
| hall 19 Two Cage-Tenders | 800 | 69.31 | 69.31 | 71.36 | 69.31 | 69.10 | 68.34 | 71.27 | 71.00 | 69.91 | 69.78 | - | +0.00 (±0.00) (0 differ) | +2.06 (±0.96) (263 differ) | +0.00 (±0.00) (0 differ) | -0.21 (±0.17) (11 differ) | -0.97 (±0.65) (203 differ) | +1.96 (±0.75) (213 differ) | +1.70 (±0.80) (263 differ) | +0.60 (±0.68) (183 differ) | +0.47 (±0.81) (251 differ) | - | 38.8% | 38.8% | 31.0% | 38.8% | 39.2% | 39.8% | 32.0% | 31.6% | 38.4% | 37.0% | - |
| hall 20 Aldous Stowe | 800 | 73.50 | 73.50 | 73.50 | 73.50 | 73.35 | 73.82 | 73.50 | 73.50 | 73.84 | 73.84 | - | +0.00 (±0.00) (0 differ) | +0.00 (±0.00) (0 differ) | +0.00 (±0.00) (0 differ) | -0.15 (±0.19) (16 differ) | +0.32 (±0.63) (152 differ) | +0.00 (±0.00) (0 differ) | +0.00 (±0.00) (0 differ) | +0.34 (±0.27) (24 differ) | +0.34 (±0.27) (24 differ) | - | 43.8% | 43.8% | 43.8% | 43.8% | 43.9% | 44.0% | 43.8% | 43.8% | 43.6% | 43.6% | - |

### The shown player's row on the asis seat's state, at commits with a hidden intent, by fight

| group | commits probed | row differs | shown row keeps more health | keeps less | health kept by the shown row, mean (95%) |
|---|---|---|---|---|---|
| fell 1 Wolves at the Fold | 1357 | 4.1% | 1.1% | 0.1% | +0.07 (±0.04) |
| fell 2 The Stones Get Up | 1 | 0.0% | 0.0% | 0.0% | +0.00 (±nan) |
| fell 3 The Bread Store | 1244 | 0.0% | 0.0% | 0.0% | +0.00 (±0.00) |
| fell 5 Three Wolves | 1323 | 3.4% | 1.1% | 0.0% | +0.07 (±0.04) |
| fell 6 The Ice Cave | 23 | 4.3% | 0.0% | 0.0% | +0.00 (±0.00) |
| fell 7 The Great Tor | 94 | 1.1% | 0.0% | 0.0% | +0.00 (±0.00) |
| hall 15 The Household | 3229 | 0.0% | 0.0% | 0.0% | +0.00 (±0.00) |
| hall 16 A Cage-Tender | 3466 | 0.0% | 0.0% | 0.0% | +0.00 (±0.00) |
| hall 17 The Heat-Hungry | 2687 | 14.5% | 5.3% | 1.6% | +0.52 (±0.15) |
| hall 18 The Kept Rooms | 3705 | 0.0% | 0.0% | 0.0% | +0.00 (±0.00) |
| hall 19 Two Cage-Tenders | 4137 | 0.0% | 0.0% | 0.0% | +0.00 (±0.00) |

### Lights, asis seat, by place and deck

| place | deck | fights | fights a light is laid in | commits | commits with a hidden intent | ...a light in hand |
|---|---|---|---|---|---|---|
| fell | starter | 1400 | 42.3% | 5232 | 16.2% | 75.3% |
| fell | mason | 1400 | 35.9% | 7125 | 12.3% | 58.3% |
| fell | lode | 1400 | 34.7% | 5356 | 15.0% | 63.7% |
| fell | edge | 1400 | 31.4% | 4891 | 17.4% | 55.6% |
| fell | lamplight | 1400 | 41.1% | 4217 | 15.7% | 86.8% |
| hall | mason | 1200 | 0.1% | 7690 | 76.4% | 47.5% |
| hall | lode | 1200 | 1.2% | 7201 | 74.5% | 44.1% |
| hall | edge | 1200 | 1.1% | 6872 | 63.0% | 44.5% |
| hall | lamplight | 1200 | 98.2% | 7498 | 22.1% | 92.1% |

### The moves hidden foes made, asis seat (foe turns hidden at commit)

| place | foe | pattern | hidden turns | moves | health lost a hidden turn: mean, sd, share 0 |
|---|---|---|---|---|---|
| fell | noonman | cycle | 1138 | noonman_1 83.8%, noonman_2 15.6%, noonman_3 0.6% | 7.6, 4.6, 20.0% |
| fell | wolf | pick | 1173 | wolf_1 51.0%, wolf_2 30.2%, wolf_3 18.8% | 1.7, 3.2, 76.1% |
| hall | household | cycle | 14117 | household_1 46.5%, household_2 32.4%, household_3 21.1% | 4.0, 6.3, 65.5% |
| hall | hungry | pick | 3938 | hungry_1 50.1%, hungry_2 29.7%, hungry_3 20.2% | 12.1, 9.5, 28.9% |
| hall | tender | cycle | 5291 | tender_1 45.0%, tender_2 32.0%, tender_3 23.1% | 5.1, 9.0, 64.4% |
| hall | tender2 | cycle | 6201 | tender2_1 41.9%, tender2_2 32.2%, tender2_3 25.9% | 7.1, 11.4, 61.4% |

### The owner's runs (Hard), by run and place

| run | result | place | Works | foe turns | hidden at commit | health lost to foes | of it to hidden foes | of the hidden, hits past Guard (Fell) | lost to snaps in the Work | Works with a hidden intent | ...a light in hand | ...a light laid | Works a light stood at |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 (r-ff54ee30) | lost | fell | 16 | 13 | 30.8% | 106 | 22.6% | 16 | 24 | 7 | 5 | 0 | 1 |
| 2 (r-533aafbe) | lost | fell | 25 | 22 | 36.4% | 85 | 37.6% | 24 | 24 | 14 | 8 | 0 | 0 |
| 2 (r-533aafbe) | lost | salt | 12 | 12 | 0.0% | 96 | 0.0% | 0 | 0 | 0 | 0 | 0 | 1 |
| 3 (r-dc17964d) | lost | fell | 26 | 20 | 30.0% | 34 | 23.5% | 0 | 30 | 13 | 8 | 0 | 0 |
| 3 (r-dc17964d) | lost | salt | 25 | 24 | 0.0% | 60 | 0.0% | 0 | 0 | 0 | 0 | 0 | 1 |
| 3 (r-dc17964d) | lost | hall | 7 | 11 | 100.0% | 85 | 100.0% | 0 | 0 | 7 | 3 | 0 | 0 |
| 4 (r-23b58354) | won | fell | 18 | 12 | 41.7% | 41 | 73.2% | 22 | 48 | 9 | 4 | 0 | 0 |
| 4 (r-23b58354) | won | salt | 22 | 14 | 0.0% | 73 | 0.0% | 0 | 0 | 0 | 0 | 0 | 0 |
| 4 (r-23b58354) | won | hall | 27 | 35 | 65.7% | 80 | 100.0% | 0 | 0 | 17 | 12 | 2 | 10 |
| 5 (r-dec59f9b) | won | fell | 21 | 18 | 38.9% | 42 | 57.1% | 24 | 18 | 10 | 5 | 0 | 0 |
| 5 (r-dec59f9b) | won | salt | 26 | 25 | 0.0% | 91 | 0.0% | 0 | 0 | 0 | 0 | 0 | 6 |
| 5 (r-dec59f9b) | won | hall | 19 | 18 | 88.9% | 84 | 100.0% | 0 | 0 | 16 | 11 | 0 | 3 |

Ended runs together:

| place | Works | foe turns | hidden | health lost to foes | of it to hidden | Works with a hidden intent | ...a light in hand | ...a light laid |
|---|---|---|---|---|---|---|---|---|
| fell | 106 | 85 | 30 (35.3%) | 308 | 118 (38.3%) | 53 | 30 | 0 |
| salt | 85 | 75 | 0 (0.0%) | 320 | 0 (0.0%) | 0 | 0 | 0 |
| hall | 53 | 64 | 50 (78.1%) | 249 | 249 (100.0%) | 40 | 26 | 2 |

Lights offered on card rewards, and taken:

| run | rewards | a Lampstone offered | taken | Light the Room offered | taken | a Pail offered | taken | looks at a Lampstone's tip | at Unread, In the glare |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 5 | 1 | 0 | 0 | 0 | 1 | 1 | 17 | 1 |
| 2 | 9 | 2 | 0 | 2 | 1 | 0 | 0 | 26 | 0 |
| 3 | 14 | 2 | 0 | 1 | 0 | 3 | 1 | 33 | 6 |
| 4 | 17 | 3 | 0 | 2 | 1 | 5 | 1 | 34 | 2 |
| 5 | 17 | 1 | 0 | 3 | 0 | 1 | 1 | 29 | 4 |
