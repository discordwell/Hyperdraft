#!/bin/bash
# run.sh file.js: pre.js and then it, on machine 1
{ echo 'return await (async()=>{'; cat ~/lab/hs-eleven/pre.js "$1"; echo '})()'; } | ~/lab/hs-eleven/do.sh -
