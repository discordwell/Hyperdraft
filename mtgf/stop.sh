pkill -f "bash /tmp/mtgf/many.s[h]"; pkill -f "python /tmp/mtgf/aren[a].py"; sleep 1; pgrep -af "aren[a].py|many.s[h]" | cut -c1-100; echo done
