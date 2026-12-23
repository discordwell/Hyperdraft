export TABLES=/tmp/hd-table-8472; cd /tmp; uptime
node ~/tools/fps.mjs 8472 mtg mtg:phone 2>&1 | cut -c1-900
timeout 200 node ~/lab/smooth/cost.mjs mtg,mtg:phone now=8472 2>&1 | cut -c1-300
uptime
