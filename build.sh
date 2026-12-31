#!/bin/bash
set -euo pipefail
npm install --no-audit --no-fund
./node_modules/.bin/esbuild src/prologue.js src/main.js --bundle --minify --target=safari18 --outdir=web
command -v xcodegen || brew install xcodegen
if [[ ! -f Novara-iPhone.zip ]]; then
  awk '/- path: Novara-iPhone.zip/{skip=3} skip>0{skip--;next} {print}' project.yml > ci.yml
  xcodegen generate --spec ci.yml
else
  xcodegen generate
fi
xcodebuild -project Phenom.xcodeproj -scheme Phenom -configuration Release -sdk iphoneos -destination 'generic/platform=iOS' -derivedDataPath build CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO build
mkdir -p Payload
ditto build/Build/Products/Release-iphoneos/Phenom.app Payload/Phenom.app
test -s Payload/Phenom.app/web/prologue.js
ditto -c -k --keepParent Payload PHENOM-unsigned.ipa
