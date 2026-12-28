#!/bin/zsh
# Fabrique « Boss de fin.app » à côté de ce fichier. Double-clic, ou : ./construire.command
set -e
cd "$(dirname "$0")"
A="Boss de fin.app/Contents"
rm -rf "Boss de fin.app"
mkdir -p "$A/MacOS" "$A/Resources/web/lib"
swiftc -O -swift-version 5 -target "$(uname -m)-apple-macos14.4" main.swift -o "$A/MacOS/boss"
cp Info.plist "$A/"
[ -f icone.icns ] && cp icone.icns "$A/Resources/"
for f in ordi.html telecommande.html ordi.js modele.js boss.js sortie.js scene.js notes.js tempo.js emotes.js spectacle.js; do cp "../$f" "$A/Resources/web/"; done
cp ../lib/* "$A/Resources/web/lib/"
codesign --force --sign - "Boss de fin.app"
echo "Prêt : $(pwd)/Boss de fin.app"
