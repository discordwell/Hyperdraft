export TABLES=/tmp/hd-table-8472; cd /tmp; uptime
R=3 ONLY=held,turn timeout 100 node ~/lab/smooth/cost.mjs mtg now=8472 2>&1 | cut -c1-200; uptime
