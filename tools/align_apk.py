#!/usr/bin/env python3
"""Repack an APK so stored entries (notably resources.arsc) are 4-byte aligned.

Host zipalign is x86_64-only, so this script does the same job with the Python
standard library.  It also packs the `assets/` tree itself (instead of letting
aapt2's `-A` mangle non-ASCII filenames such as the line-based voice clips):
asset entry names are written as raw UTF-8 bytes with the zip UTF-8 flag set.
Audio clips are STORED so AssetFileDescriptor/MediaPlayer can open them.

Usage: align_apk.py <base.apk> <classes.dex> <aligned.apk> [libs_dir] [assets_dir]
"""
import os
import struct
import sys
import zipfile
import zlib

LOCAL = struct.Struct("<IHHHHHIIIHH")
CENTRAL = struct.Struct("<IHHHHHHIIIHHHHHII")


def is_stored(name, size, orig_method=None):
    if name.startswith("assets/audio/") or name.startswith("assets/vosk/") or name.startswith("lib/"):
        return True
    return orig_method == zipfile.ZIP_STORED


def crc_and_size(path):
    crc = 0
    size = 0
    with open(path, "rb") as f:
        while True:
            b = f.read(1024 * 1024)
            if not b:
                break
            crc = zlib.crc32(b, crc)
            size += len(b)
    return crc & 0xFFFFFFFF, size


def deflate_bytes(data):
    co = zlib.compressobj(9, zlib.DEFLATED, -15)
    return co.compress(data) + co.flush()


def build(src_path, dex_path, out_path, libs_dir=None, assets_dir=None):
    zin = zipfile.ZipFile(src_path)
    names = zin.namelist()
    entries = []  # (name, method, crc, usize, source_bytes_or_path, is_file)
    order = ["resources.arsc", "AndroidManifest.xml"]
    for n in order:
        if n in names:
            info = zin.getinfo(n)
            data = zin.read(n)
            method = info.compress_type
            comp = data if method == zipfile.ZIP_STORED else deflate_bytes(data)
            entries.append((n, method, zlib.crc32(data) & 0xFFFFFFFF, len(data), comp, False))
    for n in names:
        if n in order or n.startswith("assets/") or n == "classes.dex":
            continue
        info = zin.getinfo(n)
        data = zin.read(n)
        method = info.compress_type
        comp = data if method == zipfile.ZIP_STORED else deflate_bytes(data)
        entries.append((n, method, zlib.crc32(data) & 0xFFFFFFFF, len(data), comp, False))

    if assets_dir:
        asset_list = []
        for root, dirs, files in os.walk(assets_dir):
            dirs.sort()
            for fn in sorted(files):
                full = os.path.join(root, fn)
                rel = os.path.relpath(full, assets_dir).replace(os.sep, "/")
                asset_list.append(("assets/" + rel, full))
        asset_list.sort()
        for name, full in asset_list:
            size = os.path.getsize(full)
            if is_stored(name, size):
                crc, usize = crc_and_size(full)
                entries.append((name, zipfile.ZIP_STORED, crc, usize, full, True))
            else:
                data = open(full, "rb").read()
                comp = deflate_bytes(data)
                entries.append((name, zipfile.ZIP_DEFLATED, zlib.crc32(data) & 0xFFFFFFFF, len(data), comp, False))

    if libs_dir:
        for root, dirs, files in os.walk(libs_dir):
            dirs.sort()
            for fn in sorted(files):
                if not fn.endswith(".so"):
                    continue
                full = os.path.join(root, fn)
                rel = os.path.relpath(full, libs_dir).replace(os.sep, "/")
                crc, usize = crc_and_size(full)
                entries.append(("lib/" + rel, zipfile.ZIP_STORED, crc, usize, full, True))

    dex = open(dex_path, "rb").read()
    entries.append(("classes.dex", zipfile.ZIP_DEFLATED, zlib.crc32(dex) & 0xFFFFFFFF, len(dex), deflate_bytes(dex), False))

    with open(out_path, "wb") as f:
        central = []
        for fname, method, crc, usize, src, is_file in entries:
            name = fname.encode("utf-8")
            flags = (0x0800 if any(ord(c) > 127 for c in fname) else 0)
            header_off = f.tell()
            extra = b""
            if method == zipfile.ZIP_STORED:
                align = 4096 if fname.startswith("lib/") else 4
                pad = (-(header_off + 30 + len(name))) % align
                extra = b"\x00" * pad
            csize = (usize if not is_file else os.path.getsize(src)) if method == zipfile.ZIP_STORED else len(src)
            if is_file:
                # need actual csize for stored files = usize; deflated files never is_file here
                csize = usize
            f.write(LOCAL.pack(0x04034B50, 20, flags, method, 0, 0x0021, crc,
                               csize, usize, len(name), len(extra)))
            f.write(name)
            f.write(extra)
            if is_file:
                with open(src, "rb") as sf:
                    while True:
                        b = sf.read(1024 * 1024)
                        if not b:
                            break
                        f.write(b)
            else:
                f.write(src)
            central.append((name, flags, method, crc, csize, usize, header_off))

        cd_start = f.tell()
        for name, flags, method, crc, csize, usize, header_off in central:
            f.write(CENTRAL.pack(0x02014b50, 20, 20, flags, method, 0, 0x0021,
                                 crc, csize, usize, len(name), 0, 0, 0, 0, 0,
                                 header_off))
            f.write(name)
        cd_size = f.tell() - cd_start
        f.write(struct.pack("<IHHHHIIH", 0x06054B50, 0, 0, len(central),
                            len(central), cd_size, cd_start, 0))


if __name__ == "__main__":
    if len(sys.argv) not in (4, 5, 6):
        sys.exit("usage: align_apk.py <base.apk> <classes.dex> <aligned.apk> [libs_dir] [assets_dir]")
    build(sys.argv[1], sys.argv[2], sys.argv[3],
          sys.argv[4] if len(sys.argv) > 4 else None,
          sys.argv[5] if len(sys.argv) > 5 else None)
