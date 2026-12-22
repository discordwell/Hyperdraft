for v in "$@"; do echo "== $v"; KROOT=/tmp/kin/roots/$v python /tmp/kin/lab/lab.py pairs 24/4 720 | head -9; done
