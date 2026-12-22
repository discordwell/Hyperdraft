#!/bin/bash
# stage.sh TREE   the image's compile stage with a compiler that does nothing: which games get past it with the files the Dockerfile copies?
T=$(mktemp -d); cd $1; sed -n '/AS cores/,/=== Stage 3/p' Dockerfile | grep '^COPY' | while read -r _ rest; do set -- $rest; to=${!#}; mkdir -p $T/$( [[ $to == */ ]] && echo $to || dirname $to ); cp -r "${@:1:$#-1}" $T/$to; done
mkdir $T/bin; printf '#!/bin/sh\nexit 0\n' > $T/bin/mypyc; chmod +x $T/bin/mypyc; cd $T; PATH=$T/bin:$PATH python3 scripts/compile_cores.py $T/out 2>&1 | tail -6; echo "ended with ${PIPESTATUS[0]}"; rm -rf $T
