while pgrep -f "plantpage.py /tmp/stone/page1" >/dev/null; do sleep 2; done
python3 /tmp/stone/plantpage.py /tmp/stone/page2.json > /tmp/stone/page2.txt 2>&1
