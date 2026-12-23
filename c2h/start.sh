cd /tmp/c2h; nohup $LEAD/bin/slot node /tmp/c2h/hand.mjs 9312 > /tmp/c2h/log 2>&1 &
sleep 6; sed -i 's/9311/9312/' /tmp/c2h/h; /tmp/c2h/h < /tmp/c2h/setup.js
