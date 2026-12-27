#!/bin/bash
# when-quiet.sh COMMAND...   Waits until the load of a minute is under 12, then runs the command at nice 10. Gives up after 40 minutes.
for _ in $(seq 240); do
  read -r now _ < /proc/loadavg
  [ "${now%.*}" -lt 12 ] && exec nice -n 10 "$@"
  sleep 10
done
echo "still over 12: $(cat /proc/loadavg)"; exit 1
