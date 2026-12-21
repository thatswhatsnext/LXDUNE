set -eu
node --check sync.js
zip -q journey-sync.zip imsmanifest.xml index.html sync.js
unzip -t journey-sync.zip
