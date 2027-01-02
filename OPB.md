# 810-IKSG - OPB

Overview of the Project and Blueprints. One page, read before the index.

## What this is

810 IKSG 是一款以「野獣先輩」（真夏の夜の淫夢 / 淫夢梗）为主题的 Android 离线粉丝恶搞应用，签名统一为 **YJSP**（包名 `jp.yjsp.ikskg`）。它面向熟悉淫梦梗、想在手机上养一位「先輩」的玩家：主屏是野獣先輩（娘化同人形象）的陪伴与聊天，配有 223 条 Beast Voice 本篇原声、語録、画廊与本地音乐；模型接入后可解锁基于 OpenAI 兼容接口的本地模型 / API 对话。应用不是通用助手，也不依赖云端账号：聊天记录、数值、设置与地图都只在本机保存；首次安装需要在共享存储（`/sdcard/Download/DSH-Go/810-data` 与 `810-map`）本地编译成人内容包、默认 3D 地图与真实程序化地形 LOD 扩展包。

## Blueprints

- **双层结构**：`assets/www/index.html` + `app.css` + 单文件 `app.js` 是全部界面与玩法；`src/jp/yjsp/ikskg/` 是原生壳与桥（`MainActivity.java`、`MainActivity$Bridge` 的 WebView JS 接口、`TerrainLod.java`）。构建不依赖 Gradle：`build.sh` 走 `aapt2 → javac(--release 11) → /opt/r8/r8.jar D8 → tools/align_apk.py → apksigner(YJSP)`，产物复制到 `/sdcard/Download/DSH-Go/`。
- **视觉小说演出（3.6.0）**：設定 → 功能新增「文字速度」（慢 15 / 中 30 / 快 60 字/秒 / 瞬间）；地图卡底部 `#mapTextBox` 以逐字方式显示剧情、约会到站、地点物语、一般 / 地点行动的结果与互动对话、送礼对话、聊天回复与先輩自主行动发言，点击文本框补全当前页或进入下一页；原 `#storyCard` / `#activityDialogueCard` 保留全文；`YJSP_VN` 导出控制接口。
- **玩法层（3.5.0）**：先輩实时状态（好感 / 心情 / 性欲 / 精力 / 信赖 / 占有欲）随聊天、一般行动、地点行动、持续活动、自主行动、约会与做爱事件变化；地图同步引擎把对话、一般行动、地点行动、先輩邀请、约会与先輩自主活动映射到地点与先輩位置；季节天气（10 种天气 / 7 时段）、礼物店与零花钱、2–4 站约会行程、34 个成就、告白三阶段演出与恋人 / 知音路线。
- **头像即服装（3.5.0）**：12 个头像 = 7 套服装（常服、比基尼、女仆装、兔女郎、剑道服、宅家连体衣）× 立绘版 / 场景版。每套有每分钟状态变化、换装反应（同头像 10 分钟冷却，场景版 +1）与互动数值缩放；`autoOutfitForContext()` 按地点 / 活动 / 天气 / 约会 / 做爱场合自动换装，設定里可关「自动换装」。
- **成人内容与模型门禁**：`#modelGate` 要求先接入本地模型或 API 并通过 `/chat/completions` 验证；未接入只能浏览资源与地图。設定 → 成人内容用「不可以色色！/ 可以色色~」两个互斥按钮控制做爱事件、意外缠绵、色欲缠身、成人记录与成人向提示词；成人包未本地编译时同样不可用。
- **默认展开（独立于 APK 包体）**：APK 预算 ≤ 810 MB（当前约 142 MB），与共享存储的默认展开分开计算。首次引导 / 升级施工生成：成人内容包 `810-data/adult-pack.json`（162 个场景模板）、默认 3D 地图（49 地点，含海滩、森林、茶沢山与音乐街，分块 manifest + GMB1 烘焙）、以及 `TerrainLod` 生成的 **真实程序化地形 LOD 扩展包 v2**（1 GB ～ 4 GB，默认 1,181,116,006 字节 ≈ 1.10 GiB）：16 个分片、64×64 瓦片、每采样 uint16 高度 + 8 位生物群系 + 8 位坡度阴影、分片 CRC32 / 整包指纹、48×48 预览（3D 地图地形叠加）。
- **界面主题（3.7.0）**：默认主题为黑黄暗色（`--bg:#09090b` / `--panel:#131317` / `--panel2:#1b1b21` / `--ink:#f4f0e4` / `--y:#ffd400`），不允许白色或浅色板块；成人主题 `body.sex-theme` 为暗粉黑底（#1b1218 面板 + #ff9cc4 强调，按钮 #a62a58 白字）；每次改 CSS 后跑 `tests/test_ikskg_theme.mjs`，要求 white=0、lowContrast=0、errors=0。
- **音频资产（3.6.1）**：223 条语音按台词命名 `assets/audio/beast/bv<NNN>_<台词>.ogg`（`voice-lib.js` 第 4 项存文件名），两首内置曲 `INMU-KING.mp3` / `YAJU-U.mp3`；225 个音频文件的元数据统一 `inm`（Ogg vendor + artist/albumartist/composer/album/comment/copyright/encoder；MP3 ID3v2.3 TPE1/TPE2/TCOM/TALB/TCOP/TENC/COMM + TIT2 曲名），无站点残留，`tests/check_audio.py` 守护。
- **测试与施工（3.6.1）**：`tests/` 收录 `check_audio.py`、`run.sh` 与 33 套 Playwright（637 项断言）；终端「开始编译活动 / 终端即刻施工」走 `runImmediateConstructionAsync`（后台 `startDefaultExpansion` + 进度），`map_sdk construct_now` 与 `YJSP_ADULT.construct` 保持同步。
- **3.30.0 追加**：换机迁移完整包——設定 → 模型健康 & 存档 / 地图新增 ZIP 迁移区；`exportMigrationPackage()` 用 JSZip 打包 `manifest.json`（`yjsp-migration-v1`）+ `save.json`（`yjsp-save-v1`，清除 API Key / providers key）+ `map.json`（地图 world）+ `prefs.json`（`yjsp.term.v1` / `yjsp.mapQuality.v1` / `yjsp.taskAuto.v1` / `yjsp.codex.store.v1` / `yjsp.selfPkgDisabled` / `yjsp.selfPkgErrors` / `yjsp.safeMode`）+ `self/` 自改层文件（单文件 ≤300,000 字符、总量 ≤8 MiB，超限记录在 `manifest.selfSkipped`）；ZIP 经原生桥 `dataWriteBase64` 写入 `810-data/migration-export-YYYY-M-D.zip`；导入先校验 manifest / save / map / prefs / self 路径，创建「迁移导入前自动备份」，恢复存档、地图、自改层与偏好，保留当前设备 API Key，刷新终端 / 画质 / 任务 / codex 并重新应用自改层；WebView 文件选择按 `<input accept>` 映射 MIME（ZIP / JSON / PNG / PDF / Office / 文本 / 音频）；新增 `docs/MIGRATION_PACKAGE.md` 与 `YJSP_V330`，v3300 7 项测试。
- **3.29.0 追加**：全站板块统一配色与全面适配——body[data-tab-active] 提供五套 --sec/--sec-rgb/--sec-ink（先輩黄 / 资源暖橙 / 地图薄荷绿 / 终端青 / 設定淡紫），卡片、标题、主按钮、分段、chip、开关、滑块、输入焦点、播放器、聊天、地图当前位置、终端六面板、控制台筛选、任务指标、文档、中枢 18 卡、設定控件全部统一继承；3.27 的独立功能色收敛到板块色，语义色仅保留成功/警告/错误/信息/成人/日志级别；成人主题全板块统一 #ff9cc4；主题审计默认与成人全板块 white=0/lowContrast=0/errors=0；新增 v3290 14 项测试。
- **3.28.0 追加**：地图画质分级、LOD 分片流式地形与双指缩放修正——原生桥 `mapReadRangeBase64` 按范围读取 ≤256KB；前端按 pack.shardsMeta 计算瓦片偏移（128 + 本片序号 × 16384），每次读 16KB 解码 64×64 高度/群系/坡度并构建流式地形网格（低 2×2=1.6 万 / 中 3×3=3.7 万 / 高 4×4=6.5 万顶点，36 瓦片 LRU 缓存），叠加在 preview 地形上；设定新增地图画质自动/高/中/低 + 持久化 + 自动低 FPS 降级 + 粒子/灯光缩放；`#mapPerfLine` 显示画质/FPS/LOD；3D 双指缩放改为张开放大、靠拢缩小；新增 `docs/MAP_LOD_QUALITY.md`、`YJSP_V328` 与 v3280 13 项测试。
- **3.27.0 追加**：底部功能适配 + 终端全面优化 + 配色审计——底部 `#tabContext` 上下文快捷栏随板块提供快捷入口（先輩/资源/地图/终端/設定），五标签与资源/终端子面板采用板块语义色；终端 Shell 历史与 cwd 持久化、`history -c`、运行中/成功/失败状态与退出码红绿着色；工作区紫 / Shell 青 / 控制台蓝 / 任务绿 / 文档琥珀 / 中枢粉；控制台关键词搜索与求值结果面板、级别语义色；任务自动刷新与进程复制、文档复制与拖放、中枢 6 组筛选与分组色，更新 GMB2 文案；主题审计扩展到成人主题资源/终端/設定，结果 white=0 / lowContrast=0 / errors=0；新增 `docs/UX_COLOR_AUDIT.md` 与 `YJSP_V327`，v3270 16 项测试。
- **3.26.0 追加**：地图 3D 建模精细化与材质升级——16 种程序化材质图块 + 256×256 图集（plain/brick/wood/roof/plaster/stone/foliage/water/sand/fabric/metal/glass/dirt/neon/tile/asphalt），颜色自动推断材质、UV 重复、圆柱/球体分段提升、倒角盒/双坡瓦屋顶/多球树/路灯辅助；默认 49 地点 223,316 顶点 / 171,562 三角面 / 2,256 网格 / 1,600 带材质网格；建筑窗框亮窗窗台檐口盆栽空调路灯与学校钟楼、图书馆立柱、咖啡店桌椅、车站雨棚轨道、神社石灯笼、河堤拱桥、公园喷泉、温泉岩池、海滩椰树浪花、森林岩石蘑菇、山体石阶及音乐街展架舞台灯；AOT 烘焙升级 GMB2（顶点色 + UV 图集贴图，兼容 GMB1，默认烘焙约 11.3 MB）；modelVersion 2 与旧建模重建提示；新增 `YJSP_V326` 与 v3260 11 项测试。
- **3.25.0 追加**：地图拖动逻辑优化——3D 旋转按画布宽高归一化、修正纵向平移反向并按画布高度换算平移距离、双指缩放限速与中点平移、松手惯性衰减、多指手势防误触点击、指针捕获与 grabbing 光标；2D 回退地图新增单指平移、双指缩放、滚轮指针居中缩放、边界约束、松手惯性与重置视角，低缩放只显示当前/相邻地点名并采用环境背景；新增 `YJSP_V325` 与 v3250 8 项测试。
- **3.24.0 追加**：道路系统 2.0 与天气/昼夜 3D 环境——8 种道路等级（100 条边均有名称/宽度/速度/配色），Dijkstra 带权最短路（道路速度 × 天气 × 时段），地图卡路线目的地选择 / 路线预览 / 沿路线前往 / 2D 与 3D 青色路线高亮；7 时段调色板与 10 天气环境参数接入 3D 天空渐变、雾、半球光/方向光、太阳月亮、星空、49 个夜间灯球及雨丝/飘雪/风叶/热气粒子，`#mapEnvLine` 显示环境摘要；文案审计修正自宅/终端邸名混用、README/OPB 的 43 地点 / 225 音频等过时描述、3D 标签去招牌后缀；新增 `YJSP_V324` 与 v3240 14 项测试。
- **3.23.0 追加**：地图机制、地点名称与 3D 建模细化——6 大街区（住宅区 / 站前商业区 / 本通り商店街 / 音乐街 / 河岸绿地 / 茶沢山麓）与 49 地点副名称 `subName`、部分泛化地点增加招牌（杂货铺「小倉」、旧书店「紙月」、音游专门店「RHYTHM」、复古游戏厅「8BIT」等）；地图卡 `#mapDistrictLine` 显示街区/副名称/已探索 n/49/最近相邻距离，新增 `#btnMapExploreNext`「探索未访问地点」与 `stats.mapExplored`；3D 场景新增六大街区半透明地面色块、按街区着色的道路带与中心线，并为住宅/学校/书店/拉面/街机/车站/神社/河堤/公园/商店街/后巷/贩卖机/温泉/海滩/森林/山/四店等逐地点追加细节（招牌、桌椅、鸟居、灯笼、樱花、展示物等）；新增 `YJSP_V323` 与 v3230 11 项测试。
- **3.22.0 追加**：默认地图紧凑自然街区布局——49 地点改用 `DEFAULT_MAP_LAYOUT` 不规则坐标与朝向（坐标范围 x 0.5–11.5 / y 0.3–10.8，平均最近邻约 1.17、最大最近邻约 1.94、19 种朝向），道路改为最近 3 邻居（≤2.35）加特色近道并自动补边保证连通（100 条边），`dataVersion 4 / layoutVersion 2 / organic-village-v2`；地图卡新增旧默认地图升级提示 `#mapUpgradeNote` 与一键「升级为自然街区布局（49 地点）」按钮 `#btnMapUpgradeLayout`（保留当前地点与先辈位置）；新增 `YJSP_V322` 与 v3220 7 项测试；v340 分块测试适配紧凑布局。
- **3.21.0 追加**：地点场景扩展、各乐队专属 BGM 与终端进阶——新增 4 张本地矢量 1200×800 场景卡（红茶馆 / 野獃邸客厅 / 夜色公园 / 霓虹街机厅，画廊 15 → 19）；`LOCATION_SCENE_MAP` 12 类地点 + 默认地图 `dataVersion 3` 的 `EXTRA_TYPE_SCENES.sceneId`；四支乐队专属 OGG BGM（22–33 秒本地合成、inm 标签与 vendor，Livehouse 与已收藏 LP 共用映射）；终端 ANSI SGR 彩色输出解析、内建命令 Tab /「补」按钮补全与历史前缀补全；`tests/check_audio.py` 升级为 223 语音 + 6 曲目；新增 `YJSP_V321` 与 v3210 10 项测试。
- **3.20.0 追加**：街区委托与乐队成长 + 终端 UI/交互优化——每日 3 条随机「街区委托」（8 类，地图页 `#commissionCard` 可领取，三条全领额外好感 +6 / 零花钱 +300）；Livehouse 三选一应援「节奏 / 合唱 / 跳跃」与 `cheerLog`、乐队粉丝等级 Lv.1–5（0/25/55/100/180，升级好感 +6 / 信赖 +2 / 零花钱 +300）；街区收藏墙（已收藏 LP 播放/停止与试听日志、古着 2/4 与 4/4 里程碑、SHM/TH 票根墙、乐队等级列表）；音乐街四店 3D 建模细分（Livehouse 霓虹音箱、唱片行黑胶圆盘+条纹遮阳篷、古着屋门前衣架、小剧场红绒立柱+灯泡门楣）及默认地图 `dataVersion 2` 四店元数据（sceneId/musicVenue/accent/dailyHint/modelStyle）；终端状态栏（运行中/最近 exit+耗时/历史数）、历史命令芯片、复制输出、输入清空、控制台 ALL/INFO/WARN/ERROR 筛选、`#view-tools > .seg` 吸顶；新增 `YJSP_V320` 与 `docs/MUSIC_DISTRICT_DATA.md` 3.20 章节。
- **3.19.0 追加**：音乐街街区深化——画廊新增 3 张 1200×800 场景卡（下北沢レコード店内 / 下北沢古着屋店内 / 下北沢小劇場舞台，阿里云百炼 `qwen-image-3.5` 生成 3 张，唱片行 / 古着屋乱码文字本地 OpenCV 清理，未追加付费调用），画廊场景卡 12 → 15；`LOCATION_SCENE_MAP` 扩至 8 类地点（record / vintage / theater → 新场景）；唱片行每日免费「今日试听」、古着屋每日免费「今日试搭」、小剧场 3 部三幕剧目（《月夜のセツナ》《下北沢ブルース》《硝子の距離》，票根 TH-0001 起、首演好感 +5、谢幕奖励）、Livehouse 入场 / 演出中 / 安可 / 结束四阶段状态机与 `#musicPhaseStrip` 阶段条、「今日音乐街巡礼」四店印章（同日集齐 +8 好感 / +4 信赖 / +5 心情 / +2 占有欲 / +200 円）；新增 `docs/MUSIC_DISTRICT_DATA.md` 与 `YJSP_V319`。
- **3.18.0 追加**：约会面板 `#dateSceneImg` 当前地点场景图、回忆相册缩略图与回看大图；Livehouse 音乐卡按乐队切换 `--band-accent` 强调色与「演出中 / 上一场 · 乐队名」提示；新增 `docs/ACTIVITY_DATA.md`、`YJSP_V318`。
- **3.17.1 追加**：修复真机 Android WebView 上底栏被长内容挤出视口的彻底方案——`.tabbar` position:fixed 固定底部（z-index 70）、main min-height:0 与 84px+safe-area 底部内边距、#app 100vh/100dvh + overflow:hidden、modal z-index 75；测试验证 main 滚动前后底栏位置不变且可点。另含 3.17.0：剧情卡场景图自动匹配 / 约会回忆配图 / Livehouse 演出 BGM（INMU-KING / YAJU-U 轮换、开关与离场停止）、`YJSP_V317`。
- **3.16.1 追加**：修复画廊全屏查看器遮住底部功能栏——body.gv-open 时 .tabbar z-index 70 置顶可见可点、查看器底部留安全间距、底部新增 gvCloseBottom「关闭 · 返回」按钮；保留顶部返回 / 系统返回键 / 切 Tab 自动关闭。
- **3.16.0 追加**：地图卡当前地点场景图条（forest/mountain/beach/livehouse/onsen/theater → event_*.webp + 画廊大图）、Livehouse 合影记录图片路径与面板缩略图、第 12 张画廊场景卡「下北沢小劇場外观」（百炼 CLI `bl image generate qwen-image-3.5` 实测试用）、`docs/CHARACTER_CANON.md`、`YJSP_V316`。
- **3.15.0 追加**：4 张新场景卡（森林 / 茶沢山 / 海滩 / Livehouse 观众席应援）上线画廊（场景卡 11 张），逐张按各服装先辈设定复核并调整（常服 ISLANDERS 白 T、比基尼白色细跟凉鞋湖蓝带、Livehouse 先輩为观众、森林体型匀称运动不肉感；四种姿势 / 表情 / 位置区分）；`YJSP_V315` 画廊导出。
- **3.14.0 追加**：原生 SSE 流式输出（`YJSP.httpPostStream` 逐块回调 + 前端 `postJsonStream` 解析 `delta.content` / `reasoning_content` / `[DONE]` / 纯 JSON 回退 / HTTP 错误回传；聊天 typing 气泡增量显示并滚动；无桥自动回退 `postJson`）。
- **3.13.0 追加**：存档自动备份轮换（`yjsp.backups.v1` 保留最近 5 份，每日首次启动自动备份、导入前自动备份、手动备份；恢复保留本地 API Key；设定页选择 / 恢复 UI 与 `YJSP_V39` 备份接口）；新增 `docs/SYSTEMS_DATA.md` 系统数据字典。
- **3.12.0 追加**：Livehouse 歌词与 VN 舞台台词、票根 SHM 编号、乐队粉丝度、演出合影（每次 1 张）、签名纪念盘（1400 円）、唱片 + 同队古着 4 套图鉴套装（完成奖励 +10/+5/+5 与同队演出 +5/+3/+5 粉丝度加成）；音乐街面板显示票根 / 粉丝度 / 合影 / 签名盘 / 套装进度。
- **3.11.1 追加**：即刻行动（一般 / 地点行动）不再创建 `stats.ongoing`，无 `durationMin` / `endsAt` / `perMin` / 倒计时 / 每分效果 / 里程碑 / 完成奖励；数据层强制 general / location 为 `mode=instant` 并清除时间字段；保留一次性地图同步、换装与地点对话联动；即刻行动不替换或结束已有持续活动；docs/EROTIC_DATA.md 增补 1.1 节口径与审计记录。
- **3.11.0 追加**：下北泽音乐街（Livehouse 4 乐队 3 曲目演出、唱片行 / 古着屋购物图鉴、小剧场演出、天气地点联动）；成人玩法数据口径审计与 `docs/EROTIC_DATA.md`（口交出量 oral、互动 steps、意外缠绵 casualEvents、仅高潮结算出量、口交不误算内射、口/全身开发度公式修正、lustPlay 阶段字段补全、拒绝回应心情持久化）。
- **3.10.0 追加**：下一步建议卡、最近行动回溯聊天、服装场景契合、地点敏感解锁性欲阶段、持续活动/做爱收尾衔接；第 7 套温泉浴衣 + 4 件新美术（全身立绘、丰满体型）；下北泽 49 地点（森林/茶沢山/Livehouse/唱片行/古着屋/小剧场/海滩/温泉旅馆）与对应行动、对话、3D 模型。
- **未完成 / 下一步**：真机验收 3.30.0（换机迁移包导出 / 导入、文件选择器与 3.29.0 板块主题）；音频资产共 229 个已全部打入 APK，历史 Release v3.11.1 / v3.16.0 附件 `810-audio-inm.zip` 为旧版音频包，3.30.0 APK 同步上传 Release v3.30.0；继续补街区内容与数据字典。

## Where it stands

v3.30.0 可安装运行：APK 153,095,160 字节、versionCode 86、SHA-256 534a5e7920eb390d10aeeac88353c9c390cd37d404820e2eaa8d94758f78b9f3、v2+v3 YJSP 签名。已通过仓库内 `tests/run.sh` 音频检查（223 语音 + 6 曲目）+ 主题对比度审计（默认与成人主题全板块 white=0 / lowContrast=0 / errors=0）+ Playwright 测试 637 项（新增 3.30.0 换机迁移完整包 7 项）与桌面 Java 地形生成器测试（8 MB 精确分片、64 MB 基准约 199 MB/s）。已完成：换机迁移完整包 ZIP（存档 / 自定义地图 / 自改层 / 7 项偏好，导入保留本机 API Key 与导入前自动备份）；模型门槛 / 模型列表 / 自动回退与详细错误；地图与对话 / 活动 / 约会 / 先輩位置同步与 `/go`、`/where`、重建默认 49 地点地图；季节天气、礼物店、约会行程；成人内容互斥开关；头像服装系统；真实地形 LOD 扩展包与预算分离；地图底部视觉小说文本框（剧情 / 对话 / 行动 / 聊天）与文字速度设置；WebGL 渲染异常自动回退 2D；225 个音频按台词重命名（`bv<NNN>_<台词>.ogg` / `INMU-KING.mp3` / `YAJU-U.mp3`）、Ogg/MP3 署名与 vendor 统一 `inm`、清除 `(online-audio-converter.com)` 残留；终端施工按钮改为后台异步生成扩展包；测试与音频守护脚本入库 `tests/`。 v3.8.0：性欲上限 300，行动区分即刻（一般 / 地点行动，data-mode=instant）与持续（把玩胸部 / 逗弄乳头 / 揉捏臀部 / 爱抚阴部 / 轻柔爱抚，data-mode=ongoing）；>100 即刻触碰敏感带后解锁前三种持续爱抚，>150 解锁爱抚阴部，>200 爱抚阴部可能高潮（10 秒），随后余韵休息 30–60 秒（仅可轻柔爱抚），休息结束 65% 概率 pleading 可同意进入意外缠绵或拒绝；面板 `#lustProgressCard` + `YJSP_V38`，受成人开关限制。 v3.7.0 新增：五大节日与天气小报、约会 2.0（分支 / S–C 评分 / 回忆相册 / 天气改道 / 夜间送回家）、先輩心愿礼物回礼与礼物图鉴、聊天情境栏与动态情境短语（聊天直接联动活动 / 数值 / 节日 / 服装 / 地图）、43 号默认地点「海滩」与 4 个海滩行动、比基尼海滩加成、宅家连体衣拉链幻想（两种、8 分钟冷却、受成人开关限制）、Love Hotel 兔女郎；默认黑黄主题全站暗色化并去除白色面板，成人主题改暗粉，主题对比度审计脚本入库。GitHub 远端 `main` 已启用 classic 分支保护（PR 1 人批准、dismiss stale reviews、线性历史、禁止强推与删除、enforce admins），由 Termux 中已登录的 `gh` 设置并验证 `protected=true`。已知限制：升级后首次重建 1.10 GB 真实地形扩展包后台约需数秒（终端按钮异步显示进度，`map_sdk construct_now` 仍同步）；本机默认地图若仍是旧 8 地点，需要在中枢点「重建默认地图（49 地点）」；`assets/www/ai-cache.js` 的内置 Key 不进公开仓库；`assets/vosk/` 与 `libvosk.so` 仍不入库。

## Conventions

- **回复语言与文风**：面向用户用简体中文、简洁手机友好；不用 emoji 与勾叉 / 判断符号；颜文字 1–2 个、避免连续重复；思考写清决定。项目内文案避免「不能 / 无法 / 抱歉 / 拒绝」等措辞。
- **版本同步点**：改版本号时必须同时改 `assets/www/app.js` 的 `APP_VERSION`、`AndroidManifest.xml` 的 versionCode / versionName、`build.sh` 的 `OUT_NAME`、`src/jp/yjsp/ikskg/MainActivity.java` 的 `info()` 版本、`assets/www/index.html` 的 `#aboutVersion` / 页脚 / 历史段落，以及 `README.md` 顶部与构建产物路径；`APP_VERSION` 与 `yjsp.app.version` 不一致会触发终端「需要进行新的编译活动」。
- **签名与发布**：keystore `yjsp.keystore`、alias / 口令 `YJSP` / `yjsp810`；证书 `CN=YJSP, OU=810-IKSG, O=YJSP, L=INMU, ST=Tokyo, C=JP`；新版构建成功后清理 `/sdcard/Download/DSH-Go/` 的旧 APK，并把新 APK 放进该目录。
- **秘密与仓库**：`assets/www/ai-cache.js`（含内置 API Key）与 `PROJECT INDEX-L1-*.json`（MIM 机器索引）在 `.gitignore` 中，不进公开仓库；`ai-cache.example.js` 提供占位模板，`tests/fixtures/ai-cache.test.js` 是 116 字符假 Key 测试夹具。`assets/audio/`（229 个已重命名/署名 `inm` 的音频）已全部打包进 APK，远端仓库不收录该目录（本地未跟踪）；历史 Release v3.11.1 / v3.16.0 的 `810-audio-inm.zip` 为旧版音频包；`assets/vosk/`（约 90 MB）与 `libs/arm64-v8a/libvosk.so`（约 10 MB）仍在 `.gitignore`。
- **音频规范（3.6.1）**：语音文件名 `bv<NNN>_<台词>.ogg`（去行号、去站点残留、非法字符转 `_`、44 字符截断加 `…`、`bv` 前缀保唯一），内置曲 `INMU-KING.mp3` / `YAJU-U.mp3`；所有 Ogg vendor 与标签、MP3 ID3 统一 `inm`；`voice-lib.js` 行结构 `[id, name, seconds, filename]`；改音频名必须同步 `app.js` 的 `beast/...` 与 `../audio/...` 引用并跑 `python3 tests/check_audio.py`。
- **构建陷阱（3.6.1）**：`aapt2 link -A assets` 会把非 ASCII 文件名按 CP437 重编码写坏；`build.sh` 已去掉 `-A assets`，由 `tools/align_apk.py` 从文件系统按原始 UTF-8 名字写 assets 条目（非 ASCII 设 zip UTF-8 标志 0x0800），音频 / Vosk / lib 强制 STORED，不得把 zip 通用标志写回含 bit 5 的 0x0021。
- **预算口径**：APK 包体 ≤ 810 MB（`APK_BUDGET_BYTES`）；默认展开的扩展包必须在 1 GiB ～ 4 GiB（`ONBOARD_MIN_EXPANSION` / `ONBOARD_MAX_EXPANSION`），两者分开计算，`finalizeOnboarding` 直接校验 `pack.json` 的 `bytes`。
- **地图数据**：`/sdcard/Download/DSH-Go/810-map` 优先共享存储；默认地图以代码里的 `defaultMapWorld()`（42 地点）为准；版本更新施工只补缺、不覆盖已有地图，所以旧 8 地点地图要显式调用 `rebuild_default_map` / 中枢按钮重建。
- **测试**：3.6.1 起 7 套 Playwright 与 `check_audio.py` 收入仓库 `tests/`，统一入口 `bash tests/run.sh`；Chromium 默认 `/root/.cache/ms-playwright/chromium-1260/chrome-linux-arm64/chrome`（`CHROME_PATH` 可覆盖），`PLAYWRIGHT_CORE` 默认 `/root/workspace/node_modules/playwright-core/index.mjs`（可覆盖）；WebGL 需 `--use-gl=swiftshader --enable-webgl --ignore-gpu-blocklist`；mock 原生桥（`window.YJSP`）驱动页面，不连真实网络，只有真实 API 验证例外。
- **模型接入陷阱**：Base URL 只写到 `/v1`，`aiNormBase()` 会去掉误填的 `/chat/completions`、`/models` 并补全协议；Key 会去掉 `Bearer ` 前缀；远端地址自动按 API 模式并强制 Key；检测请求 `max_tokens=16`；HTTP→HTTPS 失败自动重试。

## How it is judged

- `./build.sh`：aapt2 编译资源 → javac → D8 → 对齐 → YJSP 签名并校验，产物 `build/810-IKSG-3.5.0.apk`。
- `javac --release 11 -d /tmp/tlclasses src/jp/yjsp/ikskg/TerrainLod.java tools/TerrainLodTest.java && java -cp /tmp/tlclasses TestTerrainLod`：校验扩展包字节精确、16 分片、CRC32 / 指纹、预览、复用与损坏重建、64 MB 生成耗时。
- `python3 tests/check_audio.py`：校验 223 条语音 + 6 首曲子（INMU-KING / YAJU-U / 4 首乐队 BGM）的文件名、voice-lib 四元组、`inm` 署名（Ogg vendor/标签、MP3 ID3）与无站点残留。
- `bash tests/run.sh`：音频检查 + 主题审计（`test_ikskg_theme.mjs`：white=0 / lowContrast=0 / errors=0）+ 9 套 Playwright（`v330` 104、`v331` 47、`v340` 58、`v350_avatar` 27、`v350_expansion` 22、`v360_vn` 33、`v361_construct` 15、`v370_festival` 42、`v380_lust` 18，共 366 项断言）；全部 pass 时输出 `ALL TESTS PASSED`。

## Where to start reading

1. `README.md`：功能、构建、签名、各版本更新与测试记录。
2. `build.sh` + `AndroidManifest.xml`：无 Gradle 构建链与版本 / 权限。
3. `src/jp/yjsp/ikskg/MainActivity.java`：WebView 壳、`Bridge`（http、map、fs、data、expansion、shell 等 JS 接口）与权限。
4. `src/jp/yjsp/ikskg/TerrainLod.java`：真实地形 LOD 扩展包 v2 的格式、生成、校验与预览。
5. `assets/www/app.js`（约 10,500 行）：从顶部状态 / 天气、地图与同步引擎、约会 / 礼物 / 成人开关、模型接入，到画廊 / 头像服装 / 设置 / 首次引导。
6. `tests/run.sh` + `tests/check_audio.py`：一键回归入口与音频命名/署名守护。
7. `assets/www/index.html` + `assets/www/app.css`：五个 Tab 的 DOM 结构、模型门槛、首次引导与样式。

<!-- plan-fingerprint: 140bedbf9c3f6d56 - which goals this page was written against.
     Leave it as it is when you edit the prose; the tool reports a plan that moved since. -->
<!-- language-group: poor 0 - the band this page was written against.
     A band that no longer matches is reported, never rewritten: the sentence above it is the
     thing that has to change, and only a person can change it. -->
