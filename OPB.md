# 810-IKSG - OPB

Overview of the Project and Blueprints. One page, read before the index.

## What this is

810 IKSG 是一款以「野獣先輩」（真夏の夜の淫夢 / 淫夢梗）为主题的 Android 离线粉丝恶搞应用，签名统一为 **YJSP**（包名 `jp.yjsp.ikskg`）。它面向熟悉淫梦梗、想在手机上养一位「先輩」的玩家：主屏是野獣先輩（娘化同人形象）的陪伴与聊天，配有 223 条 Beast Voice 本篇原声、語録、画廊与本地音乐；模型接入后可解锁基于 OpenAI 兼容接口的本地模型 / API 对话。应用不是通用助手，也不依赖云端账号：聊天记录、数值、设置与地图都只在本机保存；首次安装需要在共享存储（`/sdcard/Download/DSH-Go/810-data` 与 `810-map`）本地编译成人内容包、默认 3D 地图与真实程序化地形 LOD 扩展包。

## Blueprints

- **双层结构**：`assets/www/index.html` + `app.css` + 单文件 `app.js` 是全部界面与玩法；`src/jp/yjsp/ikskg/` 是原生壳与桥（`MainActivity.java`、`MainActivity$Bridge` 的 WebView JS 接口、`TerrainLod.java`）。构建不依赖 Gradle：`build.sh` 走 `aapt2 → javac(--release 11) → /opt/r8/r8.jar D8 → tools/align_apk.py → apksigner(YJSP)`，产物复制到 `/sdcard/Download/DSH-Go/`。
- **视觉小说演出（3.6.0）**：設定 → 功能新增「文字速度」（慢 15 / 中 30 / 快 60 字/秒 / 瞬间）；地图卡底部 `#mapTextBox` 以逐字方式显示剧情、约会到站、地点物语、一般 / 地点行动的结果与互动对话、送礼对话、聊天回复与先輩自主行动发言，点击文本框补全当前页或进入下一页；原 `#storyCard` / `#activityDialogueCard` 保留全文；`YJSP_VN` 导出控制接口。
- **玩法层（3.5.0）**：先輩实时状态（好感 / 心情 / 性欲 / 精力 / 信赖 / 占有欲）随聊天、一般行动、地点行动、持续活动、自主行动、约会与做爱事件变化；地图同步引擎把对话、一般行动、地点行动、先輩邀请、约会与先輩自主活动映射到地点与先輩位置；季节天气（10 种天气 / 7 时段）、礼物店与零花钱、2–4 站约会行程、34 个成就、告白三阶段演出与恋人 / 知音路线。
- **头像即服装（3.5.0）**：12 个头像 = 6 套服装（常服、比基尼、女仆装、兔女郎、剑道服、宅家连体衣）× 立绘版 / 场景版。每套有每分钟状态变化、换装反应（同头像 10 分钟冷却，场景版 +1）与互动数值缩放；`autoOutfitForContext()` 按地点 / 活动 / 天气 / 约会 / 做爱场合自动换装，設定里可关「自动换装」。
- **成人内容与模型门禁**：`#modelGate` 要求先接入本地模型或 API 并通过 `/chat/completions` 验证；未接入只能浏览资源与地图。設定 → 成人内容用「不可以色色！/ 可以色色~」两个互斥按钮控制做爱事件、意外缠绵、色欲缠身、成人记录与成人向提示词；成人包未本地编译时同样不可用。
- **默认展开（独立于 APK 包体）**：APK 预算 ≤ 810 MB（当前约 142 MB），与共享存储的默认展开分开计算。首次引导 / 升级施工生成：成人内容包 `810-data/adult-pack.json`（162 个场景模板）、默认 3D 地图（42 地点，分块 manifest + GMB1 烘焙）、以及 `TerrainLod` 生成的 **真实程序化地形 LOD 扩展包 v2**（1 GB ～ 4 GB，默认 1,181,116,006 字节 ≈ 1.10 GiB）：16 个分片、64×64 瓦片、每采样 uint16 高度 + 8 位生物群系 + 8 位坡度阴影、分片 CRC32 / 整包指纹、48×48 预览（3D 地图地形叠加）。
- **未完成 / 下一步**：把终端施工的扩展包生成也异步化（当前终端按钮走同步 `buildDefaultExpansion`，重建 1.10 GB 约数秒）；天气 / 节日事件与约会分支事件扩展；模型接入中心健康检查与流式输出。

## Where it stands

v3.6.0 可安装运行：APK 148,999,004 字节、versionCode 58、v2+v3 YJSP 签名。已通过 Playwright 测试 291 项（v3.3.0 104、v3.3.1 47、v3.4.0 58、v3.5.0 头像 27 + 扩展包 22、v3.6.0 地图文本框 33）与桌面 Java 地形生成器测试（8 MB 精确分片、64 MB 基准约 199 MB/s）。已完成：模型门槛 / 模型列表 / 自动回退与详细错误；地图与对话 / 活动 / 约会 / 先輩位置同步与 `/go`、`/where`、重建默认 42 地点地图；季节天气、礼物店、约会行程；成人内容互斥开关；头像服装系统；真实地形 LOD 扩展包与预算分离；地图底部视觉小说文本框（剧情 / 对话 / 行动 / 聊天）与文字速度设置；WebGL 渲染异常自动回退 2D。GitHub 远端 `main` 已启用 classic 分支保护（PR 1 人批准、dismiss stale reviews、线性历史、禁止强推与删除、enforce admins），由 Termux 中已登录的 `gh` 设置并验证 `protected=true`。已知限制：`TerrainLod` 首次升级施工会在 WebView 同步跑约 6–10 秒；本机默认地图若仍是旧 8 地点，需要在中枢点「重建默认地图（42 地点）」；`assets/www/ai-cache.js` 的内置 Key 不进公开仓库。

## Conventions

- **回复语言与文风**：面向用户用简体中文、简洁手机友好；不用 emoji 与勾叉 / 判断符号；颜文字 1–2 个、避免连续重复；思考写清决定。项目内文案避免「不能 / 无法 / 抱歉 / 拒绝」等措辞。
- **版本同步点**：改版本号时必须同时改 `assets/www/app.js` 的 `APP_VERSION`、`AndroidManifest.xml` 的 versionCode / versionName、`build.sh` 的 `OUT_NAME`、`src/jp/yjsp/ikskg/MainActivity.java` 的 `info()` 版本、`assets/www/index.html` 的 `#aboutVersion` / 页脚 / 历史段落，以及 `README.md` 顶部与构建产物路径；`APP_VERSION` 与 `yjsp.app.version` 不一致会触发终端「需要进行新的编译活动」。
- **签名与发布**：keystore `yjsp.keystore`、alias / 口令 `YJSP` / `yjsp810`；证书 `CN=YJSP, OU=810-IKSG, O=YJSP, L=INMU, ST=Tokyo, C=JP`；新版构建成功后清理 `/sdcard/Download/DSH-Go/` 的旧 APK，并把新 APK 放进该目录。
- **秘密与仓库**：`assets/www/ai-cache.js`（含内置 API Key）与 `PROJECT INDEX-L1-*.json`（MIM 机器索引）在 `.gitignore` 中，不进公开仓库；`ai-cache.example.js` 提供占位模板。 另外 `assets/audio/`（约 38 MB 语音与音乐）、`assets/vosk/`（约 90 MB 离线语音模型）与 `libs/arm64-v8a/libvosk.so`（约 10 MB）同样不随公开仓库推送；完整 APK 在 `/sdcard/Download/DSH-Go/810-IKSG-3.5.0.apk`，本地仓库可随时把这三处放回后提交。
- **预算口径**：APK 包体 ≤ 810 MB（`APK_BUDGET_BYTES`）；默认展开的扩展包必须在 1 GiB ～ 4 GiB（`ONBOARD_MIN_EXPANSION` / `ONBOARD_MAX_EXPANSION`），两者分开计算，`finalizeOnboarding` 直接校验 `pack.json` 的 `bytes`。
- **地图数据**：`/sdcard/Download/DSH-Go/810-map` 优先共享存储；默认地图以代码里的 `defaultMapWorld()`（42 地点）为准；版本更新施工只补缺、不覆盖已有地图，所以旧 8 地点地图要显式调用 `rebuild_default_map` / 中枢按钮重建。
- **测试**：Playwright 脚本放在 `/tmp/test_ikskg_*.mjs`，Chromium 路径 `/root/.cache/ms-playwright/chromium-1260/chrome-linux-arm64/chrome`，WebGL 需 `--use-gl=swiftshader --enable-webgl --ignore-gpu-blocklist`；mock 原生桥（`window.YJSP`）驱动页面，不连真实网络，只有真实 API 验证例外。
- **模型接入陷阱**：Base URL 只写到 `/v1`，`aiNormBase()` 会去掉误填的 `/chat/completions`、`/models` 并补全协议；Key 会去掉 `Bearer ` 前缀；远端地址自动按 API 模式并强制 Key；检测请求 `max_tokens=16`；HTTP→HTTPS 失败自动重试。

## How it is judged

- `./build.sh`：aapt2 编译资源 → javac → D8 → 对齐 → YJSP 签名并校验，产物 `build/810-IKSG-3.5.0.apk`。
- `javac --release 11 -d /tmp/tlclasses src/jp/yjsp/ikskg/TerrainLod.java tools/TerrainLodTest.java && java -cp /tmp/tlclasses TestTerrainLod`：校验扩展包字节精确、16 分片、CRC32 / 指纹、预览、复用与损坏重建、64 MB 生成耗时。
- Playwright 套件（全部需 pass=全部、fail=0）：`/tmp/test_ikskg_v330.mjs`（104）、`/tmp/test_ikskg_v331.mjs`（47，API 归一化 / HTTPS 重试 / 恢复内置）、`/tmp/test_ikskg_v340.mjs`（58，地图同步）、`/tmp/test_ikskg_v350_avatar.mjs`（27，服装系统）、`/tmp/test_ikskg_v350_expansion.mjs`（22，扩展包预算与地形叠加）。这些脚本依赖工作区外的 `/root/workspace` 与 `/tmp`，未随仓库提交；回归时按上面的命令重建。

## Where to start reading

1. `README.md`：功能、构建、签名、各版本更新与测试记录。
2. `build.sh` + `AndroidManifest.xml`：无 Gradle 构建链与版本 / 权限。
3. `src/jp/yjsp/ikskg/MainActivity.java`：WebView 壳、`Bridge`（http、map、fs、data、expansion、shell 等 JS 接口）与权限。
4. `src/jp/yjsp/ikskg/TerrainLod.java`：真实地形 LOD 扩展包 v2 的格式、生成、校验与预览。
5. `assets/www/app.js`（约 10,500 行）：从顶部状态 / 天气、地图与同步引擎、约会 / 礼物 / 成人开关、模型接入，到画廊 / 头像服装 / 设置 / 首次引导。
6. `assets/www/index.html` + `assets/www/app.css`：五个 Tab 的 DOM 结构、模型门槛、首次引导与样式。

<!-- plan-fingerprint: 140bedbf9c3f6d56 - which goals this page was written against.
     Leave it as it is when you edit the prose; the tool reports a plan that moved since. -->
<!-- language-group: poor 0 - the band this page was written against.
     A band that no longer matches is reported, never rewritten: the sentence above it is the
     thing that has to change, and only a person can change it. -->
