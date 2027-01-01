#!/bin/bash
# 810 IKSG — no-Gradle APK build (aapt2 + javac + d8 + custom align + apksigner)
# Signing identity: YJSP (keystore yjsp.keystore, alias YJSP)
set -euo pipefail
cd "$(dirname "$0")"

SDK=/opt/android-sdk
AJ=$SDK/pf/android-34/android.jar
BT=$SDK/bt/android-14
R8JAR=/opt/r8/r8.jar
JDK=/usr/lib/jvm/java-21-openjdk-arm64
[ -x "$JDK/bin/javac" ] || JDK=$(dirname "$(dirname "$(readlink -f "$(command -v javac)")")")
KS="$PWD/yjsp.keystore"
KS_PASS=yjsp810
KS_ALIAS=YJSP
OUT_NAME=810-IKSG-3.6.0.apk
DEST=/sdcard/Download/DSH-Go

rm -rf build
mkdir -p build/gen build/classes build/dex "$DEST"

# 1) resources
/usr/bin/aapt2 compile --dir res -o build/res.zip

# 2) link manifest + resources + assets (the web app lives in assets/www)
/usr/bin/aapt2 link -o build/base.apk -I "$AJ" \
  --manifest AndroidManifest.xml -R build/res.zip \
  --java build/gen --auto-add-overlay -A assets \
  --min-sdk-version 26 --target-sdk-version 34

# 3) java -> class (JDK 21; d8 must be the newer /opt/r8 build — the bundled 8.2.2 crashes on these classes)
"$JDK/bin/javac" --release 11 -nowarn -encoding UTF-8 -cp "$AJ:libs-java/vosk-classes.jar:libs-java/jna-classes.jar" -d build/classes \
  $(find build/gen src -name '*.java' | sort)

# 4) class -> dex
"$JDK/bin/java" -cp "$R8JAR" com.android.tools.r8.D8 --release \
  --lib "$AJ" --min-api 26 --output build/dex \
  $(find build/classes -name '*.class' | sort) libs-java/vosk-classes.jar libs-java/jna-classes.jar

# 5) repack + align: resources.arsc first, STORED, 4-byte aligned; classes.dex appended
#    (the host zipalign is x86_64-only, so tools/align_apk.py does the alignment)
/usr/bin/python3 tools/align_apk.py build/base.apk build/dex/classes.dex build/aligned.apk libs

# 6) signing key — always YJSP
if [ ! -f "$KS" ]; then
  keytool -genkeypair -storetype PKCS12 -keystore "$KS" \
    -storepass "$KS_PASS" -keypass "$KS_PASS" -alias "$KS_ALIAS" \
    -keyalg RSA -keysize 4096 -validity 10000 \
    -dname "CN=YJSP, OU=810-IKSG, O=YJSP, L=INMU, ST=Tokyo, C=JP" 2>/dev/null
fi

# 7) sign + verify
"$JDK/bin/java" -cp "$BT/lib/apksigner.jar" com.android.apksigner.ApkSignerTool sign \
  --ks "$KS" --ks-pass "pass:$KS_PASS" --key-pass "pass:$KS_PASS" \
  --ks-key-alias "$KS_ALIAS" --out "build/$OUT_NAME" build/aligned.apk

"$JDK/bin/java" -cp "$BT/lib/apksigner.jar" com.android.apksigner.ApkSignerTool verify \
  --verbose --print-certs "build/$OUT_NAME"

# 8) publish
cp "build/$OUT_NAME" "$DEST/$OUT_NAME"
ls -lh "build/$OUT_NAME" "$DEST/$OUT_NAME"
