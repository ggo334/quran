#!/usr/bin/env bash
# Build AlQuran-Offline.apk tanpa Gradle: aapt2 + javac + d8 + zipalign + apksigner.
# Dipakai lokal dan oleh GitHub Actions (.github/workflows/build-apk.yml).
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(dirname "$HERE")"
APP="$ROOT/app"
SDK="${ANDROID_HOME:-$HOME/Android/Sdk}"
BT="$SDK/build-tools/33.0.0"
JAR="$SDK/platforms/android-33/android.jar"
BUILD="$ROOT/build-apk"

rm -rf "$BUILD"
mkdir -p "$BUILD/classes" "$BUILD/dex"

"$BT/aapt2" compile --dir "$APP/res" -o "$BUILD/res.zip"
"$BT/aapt2" link -I "$JAR" --manifest "$APP/AndroidManifest.xml" -A "$APP/assets" \
  -o "$BUILD/app-unsigned.apk" "$BUILD/res.zip"

javac -source 8 -target 8 -bootclasspath "$JAR" -d "$BUILD/classes" \
  "$APP/src/com/alkuran/offline/MainActivity.java"
( cd "$BUILD/classes" && jar cf ../classes.jar com )
"$BT/d8" --min-api 24 --lib "$JAR" "$BUILD/classes.jar" --output "$BUILD/dex"

python3 - "$BUILD/app-unsigned.apk" "$BUILD/dex/classes.dex" <<'PY'
import sys, zipfile, shutil, os
apk, dex = sys.argv[1], sys.argv[2]
tmp = apk + ".tmp"
shutil.copy(apk, tmp)
with zipfile.ZipFile(tmp, "a", zipfile.ZIP_DEFLATED) as z:
    z.write(dex, "classes.dex")
os.replace(tmp, apk)
PY

"$BT/zipalign" -f 4 "$BUILD/app-unsigned.apk" "$BUILD/app-aligned.apk"

KS="${KEYSTORE:-$HOME/.android/debug.keystore}"
if [ ! -f "$KS" ]; then
  mkdir -p "$(dirname "$KS")"
  keytool -genkeypair -v -keystore "$KS" -storepass android -alias androiddebugkey \
    -keypass android -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=Android Debug,O=Android,C=US"
fi

"$BT/apksigner" sign --ks "$KS" --ks-pass pass:android --key-pass pass:android \
  --out "$ROOT/AlQuran-Offline.apk" "$BUILD/app-aligned.apk"
"$BT/apksigner" verify --verbose "$ROOT/AlQuran-Offline.apk" | head -4
"$BT/aapt2" dump badging "$ROOT/AlQuran-Offline.apk" \
  | grep -E "package:|application-label:|launchable-activity"
ls -lh "$ROOT/AlQuran-Offline.apk"
