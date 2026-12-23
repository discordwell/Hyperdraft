for q in 8472 8473 8515; do for p in $(ss -ltnpH "sport = :$q" | grep -o 'pid=[0-9]*' | cut -d= -f2 | sort -u); do case "$(readlink /proc/$p/cwd)" in $HOME/wt/mend2-mtg|/tmp/mtg-old) kill $p && echo "stopped $q";; *) echo "not mine: $q";; esac; done; done
[ -d /tmp/mtg-old ] && rm -r /tmp/mtg-old; ps aux | grep -c '[m]end4-mtg'
