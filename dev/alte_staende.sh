#!/bin/bash
# Erzeugt Spielstände mit dem Code älterer Versionen aus Git (jede Version ab 0.8 einmal) und legt sie als Ordner/alle.json ab, z. B. für test_affe.py.
# Aufruf: bash dev/alte_staende.sh Ordner
set -e; Z=$(mkdir -p "$1"; cd "$1"; pwd); cd "$(dirname "$0")/.."; declare -A DA
for h in $(git log --format=%h -- version.js); do v=$(git show $h:version.js | grep -o "'[0-9][^']*'" | tr -d "'" | head -1); [ -n "$v" ] && [ -z "${DA[$v]}" ] || continue; DA[$v]=1
 git cat-file -e $h:dev/nba_test.js 2>/dev/null || continue; mkdir -p "$Z/$v"; git archive $h | tar x -C "$Z/$v" --exclude=klang --exclude=lib; done
ls "$Z" | grep '^[01]' | grep -v json | xargs -P4 -I{} bash -c 'cd "'"$Z"'/{}"; for f in spiel nba,vorsaison szene,bericht po,serie geld,block,vertrag,dreier; do ZEIT=20 STAND=$f timeout 25 node dev/nba_test.js 1 mittel 4 spaet schnell > "'"$Z"'/{}.$f.json" 2>/dev/null; done; true'
node -e 'const fs=require("fs"),Z=process.argv[1],S={skin:0xe0aa7d,hair:"afro",hairCol:0x241a1a,shoe:0xff5a36},A={}; for(const f of fs.readdirSync(Z)) if(/^[01].*json$/.test(f)) try{ const d=JSON.parse(fs.readFileSync(Z+"/"+f)); for(const k in d){ const K=d[k]; K.spieler={...S,...K.spieler}; if(K.besitz&&K.besitz.shoe0==null) K.besitz.shoe0=S.shoe; A[f.split(/\.[a-z]/)[0]+" "+k]=K; } }catch(e){} fs.writeFileSync(Z+"/alle.json",JSON.stringify(A)); console.log(Object.keys(A).length+" Stände");' "$Z"
