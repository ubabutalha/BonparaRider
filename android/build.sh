#!/usr/bin/env bash
# Builds the signed APK. Needs the Android SDK (platform 35, build-tools 35.0.0) and a JDK.
#   ANDROID_HOME=/path/to/sdk KEYSTORE=/path/to/key.jks KEY_PASS=... ./build.sh
# Never commit the keystore or its password.
set -e
cd "$(dirname "$0")"
BT="$ANDROID_HOME/build-tools/35.0.0"; P="$ANDROID_HOME/platforms/android-35/android.jar"
mkdir -p assets; cp ../game/index.html assets/; rm -rf out; mkdir -p out/c
"$BT/aapt2" compile --dir res -o out/r.zip
"$BT/aapt2" link -o out/a.apk -I "$P" --manifest AndroidManifest.xml -A assets out/r.zip
javac -nowarn -source 8 -target 8 -classpath "$P" -d out/c src/bd/talha/bonparanatore/Main.java
"$BT/d8" --release --min-api 24 --lib "$P" --output out $(find out/c -name '*.class')
(cd out; zip -q a.apk classes.dex)
"$BT/zipalign" -f -p 4 out/a.apk out/b.apk
"$BT/apksigner" sign --ks "$KEYSTORE" --ks-pass env:KEY_PASS --out BonparaRider.apk out/b.apk
echo "android/BonparaRider.apk"
