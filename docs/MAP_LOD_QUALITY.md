# 810 IKSG 3.28.0 地图画质分级、LOD 分片流式地形与双指缩放修正

## 1. 原生按范围读取接口

- `MainActivity` 新增：
  - `mapReadRangeBase64(String path, long offset, int length)`：路径仍通过 `mapFile()` 限制在 810-map 根目录内；`offset >= 0`、`length > 0`；单次最多 256 KB；从 `FileInputStream` 跳过 offset 后读取，返回 `{ok, base64, bytes, offset}`。
- 旧 `mapReadBase64` 仍保留用于 GMB2 烘焙与普通文件读取；LOD 分片无需整块 73.8 MB 读入，只需读取 128 + 本片序号 × 16384 起的 16 KB。

## 2. LOD 分片格式与瓦片定位

- `TerrainLod.java` 格式：
  - 16 个 `terrain-lod-00..15.bin`，每个分片头部 128 字节，之后为连续 64×64 瓦片。
  - 每瓦片 64×64 样本 × 4 字节 = 16,384 字节；样本为小端 16 位高度 + 8 位群系 + 8 位坡度/明暗。
  - `pack.json.shardsMeta[]` 记录每个分片 `file / bytes / tiles / heightMin / heightMax / crc32`；全局瓦片序号 `g = ty * worldTilesX + tx`（默认 `worldTilesX=512`）。
  - `preview.json` 为 48×48 高度/群系预览，继续用于覆盖整张街区地图的轻量地形叠加。
- 前端 `mapLodPackInfo()` 解析 `pack.json` 并累加各分片起始瓦片；`mapLodLocateTile(pack,tx,ty)` 计算：
  - `g = ty*512 + tx`
  - 所属分片 index
  - `offset = 128 + (g - shard.startTile) * 16384`
  - `length = 16384`
- `mapLodBuildGrid(cx,cz,size)`：
  - 以中心瓦片 `(18,18)` 为基准，按画质档读取 N×N 个瓦片（N=2/3/4）。
  - 通过 `YJSP.mapReadRangeBase64('default-expansion/' + file, offset, 16384)` 读取并缓存（最多 36 瓦片 LRU）；解码每个样本的高度、群系与明暗，生成与 preview 相同 8 色群系调色板的顶点色。
  - 生成 `gridDim = N*64` 网格：低 128²=16,384 顶点 / 32,258 三角面；中 192²=36,864 顶点 / 72,962 面；高 256²=65,536 顶点 / 130,050 面。
  - 地形覆盖范围 `span = max(8, size * N / 16)`，高度 `0.065 + h/65535 * amp * 1.15`，水面面高固定 0.045。
  - 无扩展包或原生桥缺失时返回 `no_pack` / `no_range_bridge`，3D 场景继续使用 preview 地形叠加。
- `map3dStartLodStream(scene,cx,cz,size)`：
  - 延迟 30ms 异步构建（不阻塞首次 3D 场景渲染），用 token 防止场景重建后旧任务回写。
  - 将流式网格作为 `MeshLambertMaterial({ vertexColors, transparent, opacity 0.94, side DoubleSide })` 叠加在场景中，`renderOrder = -1`，用户数据 `lodStream = true`。
  - `map3dDispose()` 会取消未完成任务并清理引用；瓦片缓存跨场景复用。

## 3. 地图画质分级与自动降级

- 4 档设置（設定 → 功能 → 地图画质，`localStorage['yjsp.mapQuality.v1']`）：
  - 自动：按 `navigator.deviceMemory` / `hardwareConcurrency` 选择初始档（≤2GB 或 ≤4 核 → 低；≤4GB 或 ≤6 核 → 中；否则高）；运行期连续 3 个 1 秒窗口 FPS < 20 且 10 秒冷却后自动降一档（高 → 中 → 低），并记录日志。
  - 高：4×4 瓦片流式地形，粒子倍率 1.0，灯光全部开启。
  - 中：3×3 瓦片，粒子倍率 0.7，灯光全部开启。
  - 低：2×2 瓦片，粒子倍率 0.4，夜间灯球每隔一个显示。
- `mapQualityParticleScale()` 在自动模式下保持 1.0（避免未测得 FPS 前抖动）；显式中 / 低时缩放天气粒子数量；低档灯球 `lampStep=2`。
- 地图卡新增 `#mapPerfLine`：显示画质档位（自动时显示「自动 → 当前档」）、实测 FPS、粒子倍率、LOD 状态（预览 / 加载中 / 流式 N×N · 瓦片数 · 读取 KB）、2D / 3D 模式。
- 设定功能卡新增 `#selMapQuality`；切换后立即保存、重建 3D 场景并刷新性能行。

## 4. 双指缩放方向修正

- 3D 地图此前 `radius *= pow(dist/prevDist, 0.9)` 导致靠拢（比例 <1）时 radius 减小 = 放大、张开时缩小；现改为 `mapPinchRadiusFactor(ratio) = pow(1 / ratio, 0.9)`：
  - 双指张开（ratio > 1）→ 因子 <1 → camera radius 减小 → 场景放大。
  - 双指靠拢（ratio < 1）→ 因子 >1 → radius 增大 → 场景缩小。
- 2D 回退地图原本 `map2dZoomAt(ratio, ...)`：张开放大、靠拢缩小，保持不变。
- 滚轮缩放保持向上滚轮（deltaY<0）放大、向下缩小；页面操作提示同步改为「双指张开或滚轮向上放大、双指靠拢缩小」。

## 5. 调试接口 `YJSP_V328`

- `quality() / setQuality(mode) / qualityModes()`：画质状态与切换。
- `pinchFactor(ratio)`：双指缩放相机半径因子。
- `lodPack() / lodLocate(tx,ty) / lodBuildTest() / lodClearCache() / lodState()`：LOD 元数据、瓦片定位、纯数据构建测试、清缓存与流式状态。
- `particleScale() / fps() / perfText()`：当前粒子倍率、FPS 与性能行文本。

## 6. 3.28.0 测试

- 新增 `tests/test_ikskg_v3280_lod_quality.mjs`：13 项断言，覆盖 LOD pack 元数据 / 瓦片定位偏移、高画质 4×4=65,536 顶点与 16 次范围读取、缓存复用 0 次读取、中 / 低画质规模与粒子倍率、无范围桥回退、画质持久化与刷新恢复、双指张开放大 / 靠拢缩小、性能行与 3D 场景流式网格（WebGL 可用时）。
- 全量回归：31 套共 616 项断言 pass；音频检查 223 语音 + 6 曲目 pass；主题审计默认与成人主题全板块 `white=0 / lowContrast=0 / errors=0`。
