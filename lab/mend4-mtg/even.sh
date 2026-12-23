cd ~/lab/mend4-mtg; uptime; for i in 1 2 3 4; do for p in 8472 8473; do node even.mjs $p tcast 4500 desk; done; done 2>&1 | grep second; uptime
