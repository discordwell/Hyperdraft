cd /tmp/fin; . ~/venv/bin/activate; start=$SECONDS
while [ $((SECONDS-start)) -lt 240 ]; do
  j=$(ls jobs 2>/dev/null | head -1); [ -z "$j" ] && break
  mv jobs/$j out/$j.running 2>/dev/null || continue
  { cat out/$j.running; date; bash out/$j.running; date; } > out/$j.txt 2>&1; rm out/$j.running
done
