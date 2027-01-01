import jp.yjsp.ikskg.TerrainLod;
import java.io.*;
import java.nio.file.*;
import java.util.*;

public class TestTerrainLod {
    public static void main(String[] a) throws Exception {
        Path dir = Files.createTempDirectory("terrainlod-test");
        File d = dir.toFile();
        long target = 8L * 1024 * 1024;
        TerrainLod.Result r = TerrainLod.buildInternal(d, target, true, (pct, bytes, shard) -> { if (shard == 16) System.out.println("progress " + pct + "% bytes=" + bytes + " shard=" + shard); }, false);
        System.out.println("build ok=" + r.ok + " reused=" + r.reused + " bytes=" + r.bytes + " tiles=" + r.tiles + " shards=" + r.shards + " ms=" + r.elapsedMs + " err=" + r.error);
        if (!r.ok) throw new RuntimeException("build failed");
        long sum = 0; int files = 0;
        for (File f : d.listFiles()) if (f.getName().startsWith("terrain-lod-")) { sum += f.length(); files++; }
        System.out.println("shardFiles=" + files + " sumShardBytes=" + sum + " target=" + target + " exact=" + (sum == target));
        File f0 = new File(d, "terrain-lod-00.bin");
        byte[] b0 = Files.readAllBytes(f0.toPath());
        String hdr = new String(b0, 0, 64, "UTF-8").replace("\0", ".");
        System.out.println("header0=" + hdr);
        // sample analysis of first shard data
        int n = (b0.length - TerrainLod.HEADER_BYTES) / 4;
        int hmin = 65535, hmax = 0; long hsum = 0; int[] biomes = new int[8]; int cmin = 255, cmax = 0; int[] bfreq = new int[256];
        double prev = -1, absDiff = 0; int diffs = 0;
        for (int i = 0; i < n; i++) {
            int off = TerrainLod.HEADER_BYTES + i * 4;
            int h = (b0[off] & 255) | ((b0[off + 1] & 255) << 8);
            int bio = b0[off + 2] & 255; int shade = b0[off + 3] & 255;
            hmin = Math.min(hmin, h); hmax = Math.max(hmax, h); hsum += h;
            if (bio >= 0 && bio < 8) biomes[bio]++;
            cmin = Math.min(cmin, shade); cmax = Math.max(cmax, shade);
            if (i % 37 == 0) { bfreq[b0[off] & 255]++; bfreq[b0[off + 1] & 255]++; bfreq[b0[off + 2] & 255]++; }
            if (prev >= 0) { absDiff += Math.abs(h - prev); diffs++; }
            prev = h;
        }
        // distinct bytes across first 4MB of shard 0
        boolean[] seen = new boolean[256]; int distinct = 0;
        for (int i = 0; i < Math.min(b0.length, 4 * 1024 * 1024); i++) { int v = b0[i] & 255; if (!seen[v]) { seen[v] = true; distinct++; } }
        int maxFreq = 0; for (int v : bfreq) maxFreq = Math.max(maxFreq, v);
        System.out.println("samples=" + n + " height min=" + hmin + " max=" + hmax + " avg=" + (hsum / n) + " biomes=" + Arrays.toString(biomes) + " shadeRange=" + cmin + "-" + cmax + " meanAbsDiff=" + (absDiff / diffs) + " distinctBytes=" + distinct + " maxSampledByteFreq=" + maxFreq + "/" + (n / 37 * 3));
        // tile diversity: first 16KB tile vs second 16KB tile
        int diffTiles = 0; for (int i = 0; i < TerrainLod.TILE_BYTES; i++) if (b0[TerrainLod.HEADER_BYTES + i] != b0[TerrainLod.HEADER_BYTES + TerrainLod.TILE_BYTES + i]) diffTiles++;
        System.out.println("tile0vs1 byteDiff=" + diffTiles + "/" + TerrainLod.TILE_BYTES);
        String pack = new String(Files.readAllBytes(new File(d, "pack.json").toPath()), "UTF-8");
        String preview = new String(Files.readAllBytes(new File(d, "preview.json").toPath()), "UTF-8");
        System.out.println("pack len=" + pack.length() + " hasFormat=" + pack.contains("yjsp-default-expansion-v2") + " hasCrc=" + pack.contains("crc32") + " hasFingerprint=" + pack.contains("fingerprint"));
        System.out.println("pack excerpt=" + pack.substring(0, Math.min(420, pack.length())));
        System.out.println("preview len=" + preview.length() + " preview excerpt=" + preview.substring(0, Math.min(160, preview.length())));
        // reuse test
        TerrainLod.Result r2 = TerrainLod.buildInternal(d, target, false, null, false);
        System.out.println("reuse ok=" + r2.ok + " reused=" + r2.reused + " bytes=" + r2.bytes + " ms=" + r2.elapsedMs);
        // corrupt pack and verify rebuild
        Files.write(new File(d, "pack.json").toPath(), "{\"format\":\"broken\",\"bytes\":1}".getBytes("UTF-8"));
        TerrainLod.Result r3 = TerrainLod.buildInternal(d, target, false, null, false);
        System.out.println("after corrupt: ok=" + r3.ok + " reused=" + r3.reused);
        // perf 64MB
        Path dir2 = Files.createTempDirectory("terrainlod-bench");
        long t0 = System.currentTimeMillis();
        TerrainLod.Result rb = TerrainLod.buildInternal(dir2.toFile(), 64L * 1024 * 1024, true, null, false);
        long dt = System.currentTimeMillis() - t0;
        System.out.println("bench 64MB: ok=" + rb.ok + " ms=" + rb.elapsedMs + " wall=" + dt + " tiles=" + rb.tiles + " throughputMBps=" + (64.0 * 1000.0 / Math.max(1, dt)));
        deleteDir(dir.toFile()); deleteDir(dir2.toFile());
    }
    static void deleteDir(File f) { if (f.isDirectory()) { File[] k = f.listFiles(); if (k != null) for (File x : k) deleteDir(x); } f.delete(); }
}
