while pgrep -f "run.py cats 240" > /dev/null; do sleep 5; done
cd ~/wt/bounds-2
rsync -a -e "ssh -F $HOME/.ssh/$WORKERS" /tmp/bounds-2/base/ worker2:/tmp/bounds-2/base/
$LEAD/bin/far -w 2 -s $LEAD/reports/bounds/2 -b $LEAD/reports/bounds/2/new bash $LEAD/reports/bounds/2/after.sh
