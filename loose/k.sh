# stops only what was started from /tmp/survive or ~/lab/survive on this machine by me
for p in $(pgrep -f "last2.sh|kills.mjs"); do c=$(tr "\0" " " < /proc/$p/cmdline); case "$c" in *lab/survive/last2.sh*|*"kills.mjs /tmp/survive/B "*) kill $p; echo "stopped $p";; esac; done; sleep 1
for p in $(pgrep -f "uvicorn src.server.main"); do case $(readlink /proc/$p/cwd) in /tmp/survive/*) kill $p; echo "stopped server $p";; esac; done
cd /tmp/survive; setsid nohup bash -c "nice node ~/lab/survive/kills.mjs /tmp/survive/B2 /tmp/survive/C2 8451 /tmp/survive/f8451 > last-kills2.log 2>&1; echo done >> last-kills2.log" > /dev/null 2>&1 < /dev/null &
