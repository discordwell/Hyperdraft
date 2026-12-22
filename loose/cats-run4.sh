cd ~/wt/cats
node ~/lab/cats-mend/moment.mjs desk 8201 walks &
node ~/lab/cats-mend/moment.mjs desk 8201 picks &
for w in walks picks scrappy asks; do node ~/lab/cats-mend/moment.mjs phone 8201 $w & done; wait
