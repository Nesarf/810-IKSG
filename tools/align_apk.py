#!/usr/bin/env python3
"""Repack an APK so stored entries (notably resources.arsc) are 4-byte aligned.

The host's zipalign binary is x86_64-only, so this script does the same job
with the Python standard library: rewrite the archive from scratch, putting
resources.arsc first, keeping it STORED, and padding the local extra field so
its data starts on a 4-byte boundary. classes.dex is appended as a deflated
entry (the input base APK comes from aapt2 and has no classes.dex yet).

Usage: align_apk.py <base.apk> <classes.dex> <aligned.apk> [libs_dir]
"""
import struct
import sys
import zipfile
import zlib


import os


def build(src_path, dex_path, out_path, libs_dir=None):
    zin = zipfile.ZipFile(src_path)
    names = zin.namelist()

    order = ["resources.arsc", "AndroidManifest.xml"]
    entries = []
    for n in order:
        if n in names:
            info = zin.getinfo(n)
            entries.append((n, info.compress_type, zin.read(n)))
    for n in names:
        if n in order:
            continue
        info = zin.getinfo(n)
        entries.append((n, info.compress_type, zin.read(n)))

    if libs_dir:
        for root, dirs, files in os.walk(libs_dir):
            dirs.sort()
            for fn in sorted(files):
                if not fn.endswith(".so"):
                    continue
                full = os.path.join(root, fn)
                rel = os.path.relpath(full, libs_dir).replace(os.sep, "/")
                with open(full, "rb") as lf:
                    entries.append(("lib/" + rel, zipfile.ZIP_STORED, lf.read()))

    with open(dex_path, "rb") as fh:
        dex = fh.read()
    entries.append(("classes.dex", zipfile.ZIP_DEFLATED, dex))

    header = struct.Struct("<IHHHHHIIIHH")
    central_hdr = struct.Struct("<IHHHHHHIIIHHHHHII")

    with open(out_path, "wb") as f:
        central = []
        for fname, orig_method, data in entries:
            name = fname.encode("utf-8")
            # Audio assets are opened with AssetFileDescriptor (MediaPlayer), which
            # requires them to be STORED, so force that for assets/audio/* regardless
            # of how aapt2 packed them.
            if orig_method == zipfile.ZIP_STORED or fname.startswith("assets/audio/") or fname.startswith("lib/"):
                method = 0
                comp = data
            else:
                method = 8
                co = zlib.compressobj(9, zlib.DEFLATED, -15)
                comp = co.compress(data) + co.flush()
            crc = zlib.crc32(data) & 0xFFFFFFFF
            header_off = f.tell()

            extra = b""
            if method == 0:
                # local data offset = header_off + 30 + name_len + extra_len
                # native libs: 4096-byte page alignment; other stored entries: 4 bytes
                align = 4096 if fname.startswith("lib/") else 4
                pad = (-(header_off + 30 + len(name))) % align
                extra = b"\x00" * pad

            f.write(header.pack(0x04034B50, 20, 0, method, 0, 0x0021, crc,
                                len(comp), len(data), len(name), len(extra)))
            f.write(name)
            f.write(extra)
            f.write(comp)

            central.append((name, method, crc, len(comp), len(data), header_off))

        cd_start = f.tell()
        for name, method, crc, csize, usize, header_off in central:
            f.write(central_hdr.pack(0x02014B50, 20, 20, 0, method, 0, 0x0021,
                                     crc, csize, usize, len(name), 0, 0, 0, 0, 0,
                                     header_off))
            f.write(name)
        cd_size = f.tell() - cd_start
        f.write(struct.pack("<IHHHHIIH", 0x06054B50, 0, 0, len(central),
                            len(central), cd_size, cd_start, 0))


if __name__ == "__main__":
    if len(sys.argv) not in (4, 5):
        sys.exit("usage: align_apk.py <base.apk> <classes.dex> <aligned.apk> [libs_dir]")
    build(sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4] if len(sys.argv) > 4 else None)
