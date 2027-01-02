# 810 IKSG

以「野獣先輩」（真夏の夜の淫夢 / 淫夢梗）为主题的 Android 离线同人陪伴应用，含 NSFW / 18+ 成人内容。签名统一为 **YJSP**（包名 `jp.yjsp.ikskg`）。名字里的 **810** 读作「やじゅう（野獣）」，**IKSG** 读作「イキスギ」。

- 当前版本：**3.30.0**（versionCode 86）
- APK：`/sdcard/Download/DSH-Go/810-IKSG-3.30.0.apk`，153,095,160 字节，v2+v3 签名 `CN=YJSP`
- SHA-256：`534a5e7920eb390d10aeeac88353c9c390cd37d404820e2eaa8d94758f78b9f3`
- GitHub：<https://github.com/Nesarf/810-IKSG>（`main`，classic 保护已开启：PR 1 人批准 / dismiss stale reviews / 线性历史 / 禁止强推与删除 / enforce admins）
- 工程地图：`OPB.md`（MIM / mega-index-map 0.7.2 生成）；`PROJECT INDEX-L1-*.json` 为机器索引，不入库

> 粉丝向恶搞作品，与任何本人、制作方或团体无关；台词、音声与梗素材仅供娱乐。

## 功能概览

- **先輩与聊天**：主页「先輩と話す」支持本地规则回复与 OpenAI 兼容模型（本地 / API / 内置缓存 Key，自动回退 deepseek）；实时状态：好感、心情、性欲、精力、信赖、占有欲、活动、路线、服装、地图同步与最近互动。
  - 聊天情境联动：情境栏显示地点 / 进行中活动 / 服装 / 关系 / 约会 / 节日 / 心情与性欲；动态情境短语（问她做什么 / 夸服装 / 邀请一起活动 / 陪她继续 / 约会心情 / 节日祝福 / 问位置 / 连体衣拉链）会生成对话并真实影响数值与持续活动；最近活动摘要展示地点行动、礼物、约会、自主行动与对话。
- **模型接入**：必须先接入本地模型或 API 并通过「检测并连接」；支援拉取模型列表、预设切换、HTTPS 重试、错误提示、内置 API 恢复、健康检查 / 延迟测速（`#btnModelHealth`，写入 `settings.lastHealth`）。原生 SSE 流式输出已接入（3.14.0，`YJSP.httpPostStream` + `postJsonStream`）。
- **語録 / 音声 / 音楽 / 画廊**：39 条语录（20 条带音声）、INM 小辞典、223 条 Beast Voice 原声库、3 首常驻曲（实时合成主题曲 + `INMU-KING.mp3` + `YAJU-U.mp3`）+ 4 首 3.21.0 乐队专属 OGG BGM、音乐播放器、Melos 音频分析、7 张透明立绘 + 19 张场景卡 + 14 头像画廊。
- **本地地图**：Three.js 3D 场景 + 2D 备用；默认 49 地点（含海滩、森林、茶沢山、温泉旅馆、下北泽 Livehouse、唱片行、古着屋、小剧场等），分块 `manifest.json` + `chunks/*.json`（LRU 9 块）与 AOT 烘焙 GMB1 二进制；地点行动 / 互动对话、先輩位置箭头寻路、日程与去偶遇先輩、地图与对话 / 活动 / 约会同步、`/go` `/where` 指令；可重建默认 49 地点地图。
- **真实地形 LOD 扩展包**：默认展开 `default-expansion/` 为 1 GB～4 GB 真实程序化地形（默认 1,181,116,006 字节 ≈ 1.10 GiB，16 分片、64×64 瓦片、uint16 高度 + 生物群系 + 阴影、CRC32 / 指纹、48×48 预览）；3D 地图叠加预览地形；与 APK 包体预算 ≤ 810 MB 分开计算。
- **季节天气 × 礼物 × 约会 2.0 × 节日**：
  - 春夏秋冬、10 种天气、7 时段、天气氛围与加成；礼物店 13 件礼物、零花钱（初始 3000，每日 +1200）、礼物篮、每日 5 件上限、心愿礼物与回礼（手写书签）、礼物图鉴。
  - 约会 2–4 站规划：到站分支（温柔陪伴 / 微甜调侃 / 合影留念）、S/A/B/C 评分、约会回忆相册、雨雪天户外改道、夜间送回家。
  - 节日事件：初诣（01-01～01-03）、情人节（02-14）、夏日祭（07-20 / 07-21 / 08-15）、先輩生日（08-10）、圣诞夜（12-24～12-25）；每日节日赠礼、节日限定约会、节日换装、初诣抽签与天气小报。
- **服装系统（14 头像 = 7 套 × 立绘 / 场景）**：常服、比基尼、女仆装、兔女郎、剑道服、宅家连体衣、温泉浴衣（浅蓝底白花浴衣 + 丸子头；全新生成全身立绘 + 温泉旅馆傍晚场景卡 + 2 个头像，丰满运动身材、全身完整入画）。每套有每分钟状态变化、换装反应（10 分钟冷却，场景版 +1）、互动数值加成；按地点 / 活动 / 天气 / 约会 / 做爱自动换装（自宅→宅家连体衣、红茶馆→女仆装、海滩 / 盛夏→比基尼、温泉旅馆 / 露天温泉 / 夏日祭→浴衣、健身馆 / 学校 / 神社 / 寒冷户外→剑道服、Love Hotel / 做爱→兔女郎、外出→常服）。宅家连体衣内里不穿、前襟拉链可一拉到底，在家胡思乱想 / 聊天提到拉链会触发两种拉链幻想（8 分钟冷却）。
- **性欲阶段（3.8.0）**：性欲上限 300；一般 / 地点行动为「即刻行动」（`data-mode=instant`），新增持续行动（`data-mode=ongoing`）：把玩胸部 / 逗弄乳头 / 揉捏臀部（10 分钟）、爱抚阴部（10 分钟）、轻柔爱抚（5 分钟）。
  - 性欲 >100 后用即刻行动触碰敏感带 → 解锁前三种持续行动；>150 解锁爱抚阴部；>200 爱抚阴部可能触发高潮（10 秒）；随后余韵休息 30–60 秒，仅可轻柔爱抚；休息结束后 65% 概率先輩希望继续，同意则进入意外缠绵，拒绝则心情 -2。面板 `#lustProgressCard`，受成人内容开关限制。
- **换机迁移完整包（3.30.0）**：設定 →「模型健康 & 存档 / 地图」新增 ZIP 迁移区块；一键导出 `810-data/migration-export-YYYY-M-D.zip`，包含 `save.json`（存档，去除 API Key / 模型 Key）、`map.json`（自定义地图 world）、`prefs.json`（终端历史与 cwd、地图画质、任务自动刷新、codex 会话、自改包停用 / 错误与安全模式）与 `self/`（自改层 recursive 文件）；不含 API Key、1.2GB LOD、成人包与 APK 资源，新机导入后自动重建默认内容；导入前校验 manifest / save / map / prefs / self 路径，创建「迁移导入前自动备份」，保留当前设备 API Key，恢复后自动刷新终端 / 画质 / 任务 / codex 并重新应用自改层；原生桥新增 `dataWriteBase64`，WebView 文件选择按 `accept` 的 MIME 类型打开（ZIP / JSON / PNG / PDF / Office / 文本 / 音频）；新增 `docs/MIGRATION_PACKAGE.md`、`YJSP_V330` 与 v3300 7 项测试。
- **全站板块统一配色与全面适配（3.29.0）**：以 `body[data-tab-active]` 定义五大板块统一 token（`--sec / --sec-rgb / --sec-ink`：先輩黄 / 资源暖橙 / 地图薄荷绿 / 终端青 / 設定淡紫），所有板块内卡片渐变与边框、标题、主按钮、分段导航、chip、开关、滑块、输入焦点、播放器、聊天消息、状态条、地图当前位置 / 日期站、终端 6 子面板、控制台筛选、任务指标、文档面板、中枢 18 张分组卡、設定控件全部继承同一板块色；3.27 的模块级独立色（资源三子页、工作区紫 / 控制台蓝 / 任务绿 / 文档琥珀 / 中枢粉、任务多色指标等）统一收敛到板块色；语义状态色仅用于成功 / 警告 / 错误 / 信息 / 成人 / 日志级别；成人主题下全部板块统一粉色并同步适配底部快捷栏与控件；新增 `v3290` 14 项统一主题适配测试。
- **地图画质分级、LOD 流式地形与双指缩放修正（3.28.0）**：原生桥新增 `mapReadRangeBase64(path, offset, length)`（单次 ≤256KB）；前端按 `pack.json.shardsMeta` 计算瓦片所属分片与偏移（`128 + 本片序号 × 16384`），每次只读 16KB 瓦片并解码 64×64 样本（16 位高度 + 8 位群系 + 8 位坡度阴影），在 preview 地形之上叠加流式高细节地形网格——低 2×2（1.6 万顶点）/ 中 3×3（3.7 万顶点）/ 高 4×4（6.5 万顶点）；设定新增地图画质 自动 / 高 / 中 / 低（`yjsp.mapQuality.v1` 持久化），自动按设备性能选档并在持续低 FPS 时降一档，低档减少天气粒子与夜间灯球；地图卡新增 `#mapPerfLine` 显示画质、FPS、粒子倍率、LOD 瓦片数与读取字节；修正 3D 双指缩放方向为张开放大、靠拢缩小，2D 回退保持张开放大；新增 `docs/MAP_LOD_QUALITY.md` 与 `YJSP_V328`。
- **底部功能适配、终端全面优化与配色审计（3.27.0）**：底部新增随板块变化的上下文快捷栏（先輩：聊天 / 状态 / 行动 / 礼物 / 下一步；资源：語録 / 画廊 / 音楽；地图：地图 / 探索 / 路线 / 音乐街 / 约会 / 环境；终端：工作区 / Shell / 控制台 / 任务 / 文档 / 中枢；設定：存档 / 成人 / 功能 / 头像 / 模型 / 数据），五个主标签使用板块语义色（先輩黄 / 资源暖橙 / 地图薄荷绿 / 终端青 / 設定淡紫）；终端 Shell 历史与 cwd 持久化、`history -c` 与清历史、运行中青 / 成功绿 / 失败红状态与退出码着色、输出行数上限；控制台新增关键词搜索、级别语义色与求值结果面板；任务新增自动刷新与进程复制；文档新增复制 / 拖放与深色文件控件；中枢新增 6 组筛选导航与分组左边框色并更新 GMB2 文案；全站默认主题与成人主题全部板块对比度审计 `white=0 / lowContrast=0 / errors=0`；新增 `docs/UX_COLOR_AUDIT.md` 与 `YJSP_V327`。
- **地图建模精细化与材质升级（3.26.0）**：新增 16 种程序化材质图块与 256×256 图集（plain / brick / wood / roof / plaster / stone / foliage / water / sand / fabric / metal / glass / dirt / neon / tile / asphalt），运行时平铺贴图 + GMB2 烘焙图集；按颜色自动匹配墙面、屋顶、木作、植被、水面、沙地、金属等材质；圆柱/球体分段提升并新增倒角盒、双坡瓦屋顶、多球树冠、路灯辅助；默认 49 地点总模型约 **223,316 顶点 / 171,562 三角面 / 2,256 网格 / 1,600 带材质网格**；新增建筑窗框亮窗窗台檐口盆栽空调路灯、学校钟楼、图书馆立柱、健身馆玻璃立面、咖啡店遮阳篷桌椅、车站雨棚轨道、神社石灯笼注连绳、河堤拱桥水体、公园喷泉、温泉岩池、海滩浪花椰树、森林树木岩石蘑菇、茶沢山岩峰石阶及音乐街四店展架舞台灯等；AOT 烘焙升级 **GMB2**（顶点色 + UV 图集 + 贴图，兼容旧 GMB1），默认地图标记 modelVersion 2 并为旧建模地图显示重建提示；新增 `YJSP_V326`。
- **地图拖动逻辑优化（3.25.0）**：3D 旋转按画布宽高归一化，修正纵向平移反向并按画布高度换算平移距离；单指/右键/Shift 拖动、双指缩放与中点平移、松手惯性衰减、多指手势防误触点击、指针捕获与拖动中 grabbing 光标；2D 回退地图新增单指平移、双指缩放、滚轮以指针为中心缩放、边界约束、松手惯性与重置视角；2D 地图改用环境背景并低缩放只显示当前/相邻地点名；新增 `YJSP_V325` 视图状态接口。
- **道路系统 2.0 + 天气与昼夜环境 2.0（3.24.0）**：100 条街巷边划分 8 种道路等级（主干道 / 站前步道 / 商店街通り / 音乐街通り / 住宅区小路 / 河岸步道 / 后巷小路 / 茶沢山道），带名称、宽度、速度与配色；新增按道路速度、天气与时段加权的 Dijkstra 最短路径，地图卡加入目的地选择、路线预览、沿路线前往与 2D/3D 路线高亮；3D 场景接入 7 时段天空渐变 / 雾 / 光照 / 太阳月亮 / 星空 / 夜间灯光，以及 10 种天气的雨丝 / 飘雪 / 风叶 / 热气粒子与能见度变化；同时完成文案审计：统一自宅「野獃邸」与终端「野獸邸」、修正 README / OPB 的 43 地点 / 225 音频等过时描述、3D 标签去除招牌后缀避免截断；新增 `YJSP_V324`。
- **地图机制、地点名称与建模细化（3.23.0）**：49 地点划分六大街区（住宅区 / 站前商业区 / 本通り商店街 / 音乐街 / 河岸绿地 / 茶沢山麓），全部地点增加 `district` 与副名称 `subName`（杂货铺「小倉」、旧书店「紙月」、音游专门店「RHYTHM」、复古游戏厅「8BIT」等，核心地点名保持不变）；地图卡新增 `#mapDistrictLine`（当前街区 / 地点副名称 / 已探索 n/49 / 最近相邻距离）、「探索未访问地点」按钮与 `stats.mapExplored` 探索记录；3D 场景新增六大街区半透明地面色块、按街区着色的街巷道路带与中心线，并为住宅、学校、图书馆、咖啡店、书店、拉面屋、街机厅、车站、神社、河堤、公园、商店街、后巷、贩卖机、露天温泉、海滩、森林、山、四店等逐地点增加招牌、桌椅、鸟居、灯笼、樱花、展示物等细节；新增 `YJSP_V323`。
- **默认地图紧凑自然街区布局（3.22.0）**：49 地点从 7×6 规则网格重排为不规则坐标与朝向（坐标范围 0.5–11.5 / 0.3–10.8，平均最近邻约 1.17，最大最近邻约 1.94，19 种朝向）；道路由棋盘格改为最近 3 邻居（距离上限 2.35）加特色近道并自动补边保证全图连通（当前 100 条边）；默认地图升级 `dataVersion 4 / layoutVersion 2 / organic-village-v2`；旧版网格地图加载时在地图卡显示升级提示条与「升级为自然街区布局（49 地点）」按钮，重建时保留当前地点与先辈位置；新增 `YJSP_V322`。
- **地点场景扩展、各乐队 BGM 与终端进阶（3.21.0）**：新增 4 张 1200×800 本地矢量场景卡（红茶馆的午后 / 野獃邸客厅 / 夜色公园 / 霓虹街机厅），画廊场景卡 15 → 19；`LOCATION_SCENE_MAP` 扩至 12 类地点（cafe / home / park / arcade）并写入默认地图 `dataVersion 3` 的 `sceneId` 元数据；Livehouse 与已收藏 LP 播放改用四支乐队各自专属 OGG BGM（`band_shimokita_boys / band_shelter_girls / band_chasawa_blues / band_neon_noise`，22–33 秒本地合成、统一 `inm` 标签与 vendor）；终端新增基础 ANSI SGR 彩色输出解析、内建命令 Tab /「补」按钮补全与历史前缀补全；音频检查升级为 223 条语音 + 6 首曲目；新增 `YJSP_V321`。
- **街区委托、乐队成长与终端 UX（3.20.0）**：新增每日 3 条随机「街区委托」（8 类：唱片行试听 / 古着试搭 / Livehouse 演出 / 气氛 ≥70% / 小剧场谢幕 / 送礼 / 完整约会 / 四店巡礼），地图页委托板可领取奖励，三条全领额外好感 +6 / 零花钱 +300；Livehouse 新增「节奏应援 / 合唱应援 / 跳跃应援」三选一（每首记录选择与收益），乐队粉丝等级 Lv.1–5（0 / 25 / 55 / 100 / 180，升级奖励好感 +6 / 信赖 +2 / 零花钱 +300）；街区收藏墙：已收藏 LP 可播放 / 停止并记录试听日志、古着收藏 2/4 与 4/4 里程碑、SHM / TH 票根墙与乐队等级列表；音乐街四店 3D 建模细分（Livehouse 霓虹音箱 / 唱片行黑胶圆盘与遮阳篷 / 古着屋挂衣杆 / 小剧场灯泡门楣）并升级默认地图数据 `dataVersion 2`（四店 `sceneId / musicVenue / accent / dailyHint / modelStyle` 元数据）；终端 UI/交互优化：运行状态与耗时、最近退出码、历史命令芯片点击填入、输出复制、输入清空、控制台 ALL / INFO / WARN / ERROR 筛选与工具分段栏吸顶；新增 `YJSP_V320`。
- **音乐街街区深化（3.19.0）**：新增 3 张 1200×800 场景卡——下北沢レコード店内、下北沢古着屋店内、下北沢小劇場舞台（阿里云百炼 `qwen-image-3.5` 生成 3 张；唱片行 / 古着屋的乱码文字用本地 OpenCV 清理，未追加付费重生成），画廊场景卡 12 → 15；地图场景图条 / 剧情卡 / 约会面板 / 约会回忆场景映射扩展到 8 类地点（新增 record / vintage / theater_stage）；唱片行每日免费「今日试听」（好感 +3 / 心情 +4 / 信赖 +1 / 粉丝度 +2，已收藏 LP 加成 +4）、古着屋每日免费「今日试搭」（好感 +3 / 心情 +4 / 性欲 +2 / 占有欲 +1，已收藏加成信赖 +2 / 心情 +2）；小剧场 3 部三幕剧目《月夜のセツナ》《下北沢ブルース》《硝子の距離》（逐幕推进至谢幕、票根 TH-0001 起、首演好感 +5、谢幕奖励）；Livehouse 四阶段「入场 → 演出中 → 安可 → 结束」状态机与阶段步骤条；「今日音乐街巡礼」四店印章（同日集齐奖励好感 +8 / 信赖 +4 / 心情 +5 / 占有欲 +2 / 零花钱 +200）；新增 `docs/MUSIC_DISTRICT_DATA.md` 与 `YJSP_V319`。
- **约会场景缩略图与乐队舞台色（3.18.0）**：约会面板新增 `#dateSceneImg`（约会进行中按当前地点显示森林 / 茶沢山 / 海滩 / Livehouse / 温泉浴衣 / 小剧场场景图）；约会回忆相册按钮带 30×20 场景缩略图，点击回看在剧情卡显示场景大图；Livehouse 音乐街面板按乐队切换舞台强调色（下北沢ボーイズ 黄 / シェルター・ガールズ 粉 / 茶沢ブルース 蓝 / ネオン・ノイズ 紫）与「演出中 / 上一场 · 乐队名」提示，与歌词、BGM、票根、粉丝度、合影联动；新增 `docs/ACTIVITY_DATA.md` 与 `YJSP_V318`。
- **真机底栏修复（3.17.1）**：截图定位到 Android WebView 上长内容把底栏挤出视口；`.tabbar` 改为 `position:fixed;left:0;right:0;bottom:0;width:100%;z-index:70` 固定在视口底部，`main` 增加 `min-height:0` 与底部安全内边距（84px + safe-area），`#app` 使用 `100vh/100dvh + overflow:hidden`，模态弹窗 z-index 提到 75；主页任意滚动底栏始终可见。
- **剧情场景图与演出 BGM（3.17.0）**：剧情卡新增 `#storyImg`，`showStory` 自动按当前地点匹配场景图（森林 / 茶沢山 / 海滩 / Livehouse / 温泉浴衣 / 小剧场外观；无场景地点自动隐藏），`restoreStory` 与约会回忆相册同步恢复（回忆条目新增 `img`）；Livehouse 演出开启 BGM（按乐队轮换 `INMU-KING.mp3` / `YAJU-U.mp3`，循环音量 0.32，音乐卡显示曲目并提供「音乐：开 / 静音」按钮，离开 Livehouse 自动停止）；新增 `YJSP_V317`。
- **底部导航修复（3.16.1）**：画廊全屏查看器（含地图场景图「打开画廊大图」入口）打开时底部 Tab 栏保持在最上层可见可点（\`body.gv-open .tabbar\` z-index 70，查看器底部留出安全间距），查看器底部新增「关闭 · 返回」按钮（\`#gvCloseBottom\`），原有顶部返回、系统返回键与切换 Tab 自动关闭一起生效。
- **场景图联动（3.16.0）**：地图卡新增当前地点场景图条（森林 / 茶沢山 / 海滩 / Livehouse / 温泉旅馆→浴衣 / 小剧场），显示对应 1200×800 场景缩略图与「打开画廊大图」按钮（调用画廊查看器）；Livehouse 演出合影记录 \`gallery/event_livehouse.webp\` 并在音乐街面板显示合影缩略图；画廊新增第 12 张场景卡「下北沢小劇場外观」（百炼 CLI \`bl image generate --model qwen-image-3.5\` 生成，已检查无乱码 / 无水印）；新增 \`docs/CHARACTER_CANON.md\`（先輩基础设定、七套服装完整 canon、生图必检流程与已踩过的坑）；新增 \`YJSP_V316\`。
- **场景卡扩展（3.15.0）**：新生成并收录 4 张 1200×800 场景事件卡——下北沢の森「森林的午后」、茶沢山「茶沢山山顶」、海滩「夏日海滩」、下北沢ライブハウス「观众席应援」；逐张按各服装先辈设定复核（常服白 T 胸前黑色弧形 ISLANDERS 字样 + 茶棕短裤 + 白/棕运动鞋 + 米白挎包 + 柠檬黄运动发带；海滩湖蓝三点式比基尼 + 白色细带 + 白色细跟高跟凉鞋（湖蓝脚背带 / 脚踝带）+ 湖蓝发夹；Livehouse 先輩为台下观众而非舞台乐手）；四张姿势 / 表情 / 位置各不相同（森林左侧坐姿闭眼浅笑、山顶左侧叉腰遮阳远眺大笑、海滩右侧踏浪眨眼大笑、Livehouse 中央偏右前景观众席举荧光棒大笑）；画廊场景事件卡 7 → 11 张；新增 `YJSP_V315` 画廊导出。
- **SSE 流式输出（3.14.0）**：原生桥新增 `YJSP.httpPostStream`（HttpURLConnection POST `Accept: text/event-stream`，逐块回调 `window.__yjspStream`，2MB 上限，错误体照常回传）；前端新增 `postJsonStream` 解析 OpenAI SSE `data:` 行、`delta.content`（字符串 / 分段数组）、`reasoning_content` 与 `[DONE]`，无流式桥自动回退 `postJson`；聊天 `requestAiReply` 增量回调实时更新「先輩：…」typing 气泡并滚动，结束后仍走翻译 / 保存 / 渲染；兼容纯 JSON 响应、HTTP 错误与仅 reasoning 响应。
- **存档自动备份轮换（3.13.0）**：本地保留最近 5 份 `yjsp-save-v1` 快照（设置去除 API Key、stats、chat、codex）；每日首次启动自动备份「每日自动备份」，导入存档前自动备份「导入前自动备份」，可手动「立即备份」并在設定 → 模型健康 & 存档 / 地图 选择任一备份恢复（保留当前本地 API Key）；UI 显示保留份数、最近时间、原因与轮换说明。另新增系统数据字典 `docs/SYSTEMS_DATA.md`（约会评分 / 礼物 / 节日 / 音乐街 / 天气 / 备份口径）。
- **音乐街深化（3.12.0）**：Livehouse 演出中显示每首歌歌词并同步 VN 舞台台词（4 支乐队各 3 句）；演出结束获得票根（SHM-0001 起编号）、乐队粉丝度（气氛/5 向上取整，累计到单队与总计）与「和先輩合影」（每次演出 1 张，好感 +8 / 占有欲 +3 / 心情 +2，写入合影相册）；演出后可买签名纪念盘（1400 円，好感 +18 / 心情 +8 / 信赖 +4 / 占有欲 +4）；唱片 + 同乐队古着集齐 4 套图鉴套装（完成时好感 +10 / 信赖 +5 / 心情 +5，之后该乐队演出完成额外好感 +5 / 信赖 +3 / 粉丝度 +5）；音乐街面板显示票根 / 粉丝度 / 合影 / 签名盘 / 套装进度。
- **即刻行动口径（3.11.1）**：一般行动 / 地点行动全部强制 `mode=instant`，不携带 `durationMin` / `perMin` / `endsAt`；点击立即结算，不创建 `stats.ongoing`，无倒计时、每分收益、里程碑或完成奖励，也不替换 / 提前完成已有持续活动；保留一次性地图同步、换装与地点对话联动。持续行动仅限 `INTIMATE_ACTIONS`、约会、聊天邀请、先輩邀请与显式 `startOngoingActivity`。
- **下北泽音乐街（3.11.0）**：地图 Livehouse / 唱片行 / 古着屋 / 小剧场专用面板 `#musicSceneCard`。Livehouse 4 支乐队（下北沢ボーイズ / シェルター・ガールズ / 茶沢ブルースバンド / ネオン・ノイズ）随机演出，每场 3 首曲目，跟着节奏 / 合唱推进气氛，完成安可后好感 +12 / 信赖 +6 / 心情 +10 并可再看一场或聊天回溯；下北沢レコード 4 张乐队 LP、下北沢古着屋 4 件巡演 T 恤 / 古着（零花钱购买、好感 / 心情 / 信赖 / 性欲 / 占有欲加成、唱片与古着图鉴）；小剧场演出次数 + 首演奖励 + 后台探班；天气地点联动（雨天 Livehouse / 小剧场、雪天温泉、酷暑海滩、晴天山顶 / 林间）。
- **色色数据口径（3.11.0）**：新增 `docs/EROTIC_DATA.md` 数据字典与 `tests/test_ikskg_v3110_erotic_data.mjs`。补齐 `oral`（口交出量）、`steps`（互动次数）、`casualEvents`（意外缠绵次数）；所有玩法出量统一为仅在对应高潮结算时增加，口交 / 乳交 / 肛交 / 手交 / 素股不误算阴道内射；修正口开发度每次固定 +2、全身开发度改用 steps 与高潮次数、图鉴内射日数文案与口径、对白中 `lustPlay` 的 restStartedAt / restDurationMs / lastOrgasmAt 等字段，以及拒绝回应后心情 -2 未持久化的问题。
- **互动衔接（3.10.0）**：新主页建议卡 `#nextStepsCard` 按空闲 / 持续活动 / 约会 / 节日 / 性欲阶段推荐下一步并可一键执行；一般 / 地点 / 礼物 / 约会 / 持续活动 / 做爱结束都会记录「最近行动」，可在建议卡或聊天「聊聊刚才的…」继续对话；服装与场景契合追加加成（浴衣 × 温泉旅馆、比基尼 × 海滩 / 温泉、女仆装 × 红茶馆、剑道服 × 运动 / 学校 / 神社、宅家连体衣 × 自宅 / 公寓、兔女郎 × Love Hotel）；地点敏感行动也会解锁性欲阶段；持续活动完成与做爱结束会显示衔接剧情并重置性欲阶段。
- **视觉小说地图文本框（3.6.0）**：地图卡底部 `#mapTextBox` 逐字显示剧情 / 对话 / 行动结果 / 聊天回复；設定 → 功能可选文字速度（慢 15 / 中 30 / 快 60 字/秒 / 瞬间）；点击文本框补全或下一句。
- **终端 / 控制台 / 自改**：底部「终端」含工作区 / Shell / 控制台 / 任务 / 中枢；原生 `execShell`（非 root）、`fs*` 文件桥、`self_*` 自改包（custom.css / html / js，支持备份 / 回滚 / 安全模式）、引擎（VOS / MIM / DSS / Oak-Barrels）、扫雷 / 酒柜 / MMK 家规。
- **存档与地图导出 / 导入（3.9.0）**：設定 → 「模型健康 & 存档 / 地图」卡；导出 `yjsp-save-v1` JSON（settings / stats / chat / codex，自动去除 API Key）并写入 `810-data/save-export-日期.json`；导入时 key 为空保留本地 Key；地图可导出为完整 world JSON 并导入。
- **暗色主题**：默认黑黄主题（`--bg #09090b` / `--panel #131317` / `--panel2 #1b1b21` / `--ink #f4f0e4` / `--y #ffd400`），不含白色或浅色板块；成人主题为暗粉黑底。主题审计脚本保证 0 白色板块、0 低对比度。
- **成人内容开关**：頂部「不可以色色！ / 可以色色~」互斥按钮；关闭后做爱、意外缠绵、色欲缠身、性欲阶段面板、成人记录与成人向提示词停用，已有记录保留。

## 首次启动与本地数据

- 首次安装必须完成本地编译引导（不可跳过）：生成成人内容包 `810-data/adult-pack.json`（162 场景模板）、默认 3D 地图（49 地点分块 + GMB1 烘焙）与真实地形 LOD 扩展包；APK 只携带工具、源码与压缩资源。
- 数据目录（优先共享存储，未授权回退私有 `cacheDir/maps`）：
  - `/sdcard/Download/DSH-Go/810-data/`：`adult-pack.json`、`construct-log.json`、`save-export-*.json`、`migration-export-*.zip`
  - `/sdcard/Download/DSH-Go/810-map/`：`manifest.json`、`chunks/`、`baked/`、`default-expansion/`
- 版本更新不重新触发首次引导；终端会显示「需要进行新的编译活动」，点「开始编译活动」或「终端即刻施工」会后台异步补齐成人包 / 默认地图 / 烘焙 / 地形 LOD（`map_sdk {op:"construct_now"}` 为同步入口）。
- 旧版 8 地点地图需在中枢点「重建默认地图（49 地点）」。

## 工程结构

```
810-IKSG/
  AndroidManifest.xml            versionCode 86 / 3.30.0
  assets/www/index.html          单页 WebView 前端
  assets/www/app.css             黑黄警示带暗色主题（含暗粉成人主题）
  assets/www/app.js              全部前端逻辑（约 11,800 行）
  assets/www/voice-lib.js        223 条音声索引 [id, name, seconds, filename]
  assets/www/ai-cache.js         本地内置 API 缓存（.gitignore，示例见 ai-cache.example.js）
  assets/www/gallery|avatars/    同人立绘 / 场景卡 / 头像 webp
  assets/audio/beast/bv<NNN>_<台词>.ogg   223 条按台词命名语音（vendor / 标签统一 inm）
  assets/audio/INMU-KING.mp3, YAJU-U.mp3  2 首常驻曲（ID3 署名 inm）
  assets/audio/band_*.ogg                4 首乐队专属 BGM（Ogg 标签 / vendor 署名 inm）
  assets/vosk/                   离线语音模型（.gitignore，不在仓库）
  src/jp/yjsp/ikskg/MainActivity.java WebView 壳与原生桥（window.YJSP）
  src/jp/yjsp/ikskg/TerrainLod.java   真实地形 LOD v2 生成器
  tools/align_apk.py             APK 对齐 + assets 打包（保留 UTF-8 文件名）
  tools/TerrainLodTest.java      地形生成器桌面测试
  tools/set_branch_protection.sh classic 保护设置脚本
  docs/EROTIC_DATA.md            色色行动/做爱数据字典与口径
  docs/SYSTEMS_DATA.md           约会/礼物/节日/音乐街/天气/备份系统数据口径
  docs/CHARACTER_CANON.md        先輩基础设定 / 七套服装 canon / 生图必检清单
  docs/ACTIVITY_DATA.md          先輩活动 / 自主行动 / 持续活动 / 约会与音乐街 BGM 口径
  docs/MUSIC_DISTRICT_DATA.md    音乐街场景 / 委托 / 乐队等级 / 收藏墙 / 地图 / 终端数据口径
  docs/MIGRATION_PACKAGE.md      换机迁移 ZIP 结构 / 导入导出流程 / 校验与接口
  tests/                         run.sh + check_audio.py + 24 套 Playwright + ai-cache 夹具
  build.sh                       无 Gradle 构建脚本
  yjsp.keystore                  签名密钥（alias YJSP，口令 yjsp810）
  OPB.md                         MIM 工程地图
```

**仓库不包含**：`assets/vosk/`（约 90 MB）、`libs/arm64-v8a/libvosk.so`（约 10 MB）、`assets/www/ai-cache.js`（含 Key）、`PROJECT INDEX-L1-*.json`。音频 `assets/audio/` 共 229 个文件（223 条语音 + INMU-KING / YAJU-U + 4 首 3.21.0 乐队 BGM）已全部打包进 APK 包体；远端仓库不收录音频源文件（本地 `assets/audio/` 为未跟踪目录），历史 Release v3.11.1 / v3.16.0 附件 `810-audio-inm.zip` 提供旧版音频包。完整 APK 含全部资源。

## 构建与签名

```bash
cd /root/workspace/810-IKSG
./build.sh
```

- 需求：Linux / Android 环境、aapt2、JDK 21（`--release 11`）、`/opt/r8/r8.jar` D8、`/opt/android-sdk/bt/android-14/lib/apksigner.jar`、Python 3、Android SDK `android-34`。
- 流程：`aapt2 compile/link`（不传 `-A assets`，避免非 ASCII 文件名被重编码）→ `javac` → `D8` → `tools/align_apk.py`（从文件系统写入 `assets/`，非 ASCII 名称带 zip UTF-8 标志；音频 / Vosk / lib 强制 STORED 并对齐；避免 `aapt2 -A` 的日文文件名乱码）→ `apksigner` v2+v3 → 复制到 `/sdcard/Download/DSH-Go/810-IKSG-3.30.0.apk`。
- 签名：keystore `yjsp.keystore`，alias / 口令 `YJSP` / `yjsp810`，证书 `CN=YJSP, OU=810-IKSG, O=YJSP, L=INMU, ST=Tokyo, C=JP`。

## 测试

```bash
cd /root/workspace/810-IKSG
bash tests/run.sh
```

- 依赖：Node、`/root/workspace/node_modules/playwright-core/index.mjs`（可用 `PLAYWRIGHT_CORE` 覆盖）、Chromium（默认 `/root/.cache/ms-playwright/chromium-1260/chrome-linux-arm64/chrome`，可用 `CHROME_PATH` 覆盖）、`python3` + `mutagen`（音频标签检查）。
- `tests/run.sh` 会依次执行：`python3 tests/check_audio.py`；`tests/test_ikskg_theme.mjs`（`white=0 lowContrast=0 errors=0`）；33 套 Playwright 共 **637 项断言**：v330 104、v331 47、v340 58、v350_avatar 27、v350_expansion 22、v360_vn 33、v361_construct 15、v370_festival 42、v380_lust 18、v390_health 6、v3100_flow 12、v3110_yukata_map 8、v3110_music_scene 10、v3110_erotic_data 16、v3120_music_deep 8、v3130_backups 9、v3140_stream 9、v3150_scenes 4、v3160_scene_ui 9、v3170_story_scenes 9、v3180_date_media 8、v3190_music_district 25、v3200_district_terminal 27、v3210_scenes_bgm_terminal 10、v3220_map_layout 7、v3230_map_mechanics_models 11、v3240_roads_environment 14、v3250_map_drag 8、v3260_detailed_models_gmb2 11、v3270_bottom_terminal_colors 16、v3280_lod_quality 13、v3290_section_theme_adapt 14、v3300_migration 7。缺少 `assets/www/ai-cache.js` 时脚本临时复制 116 字符假 Key 夹具并在结束时清理。
- 地形生成器：`javac --release 11 -d /tmp/tlclasses src/jp/yjsp/ikskg/TerrainLod.java tools/TerrainLodTest.java && java -cp /tmp/tlclasses TestTerrainLod`。

## 控制台导出

- `window.YJSP_V33`：天气 / 礼物店 / 成人开关；`YJSP_V34`：地图同步 / 重建默认地图；`YJSP_V35`：头像服装 / 自动换装；`YJSP_VN`：地图文本框与文字速度。
- `window.YJSP_V37`：节日 / 约会 2.0 / 心愿回礼 / 聊天情境联动；`YJSP_V38`：性欲阶段 / 即刻与持续行动 / 高潮休息；`YJSP_V39`：模型健康检查 / 存档导出导入 / 地图导出导入；`YJSP_V320`：街区委托 / 收藏墙 / 应援与乐队等级 / 地图数据与模型；`YJSP_V321`：场景映射 / 乐队 BGM / 终端补全与 ANSI；`YJSP_V322`：默认地图自然街区布局查询与旧地图升级；`YJSP_V323`：六大街区 / 地点富化名称 / 探索进度 / 模型细节查询；`YJSP_V324`：道路等级 / 带权路线 / 天气昼夜环境 / 3D 粒子查询；`YJSP_V325`：地图视图状态 / 平移 / 2D 缩放 / 重置；`YJSP_V326`：材质图集 / 模型面数 / GMB2 烘焙检查；`YJSP_V327`：底部快捷栏 / 终端状态 / 语义色 token 查询；`YJSP_V328`：地图画质 / LOD 瓦片定位与构建 / 缩放因子 / FPS；`YJSP_V330`：换机迁移包导出 / 导入 / 白名单键与最近导入结果。
- `window.YJSP_MAP_SDK.handle({op, ...})`：`help / template / info / read / validate / set_world / add_location / set_current / save / build_chunks / bake_loaded / expansion_info / rebuild_default_map / construct_now / compile_status` 等。
- `window.YJSP_ADULT`：成人包 / 施工 / `construct`（同步）/ `constructAsync`。

## 版本摘要

- **3.30.0**：换机迁移完整包 ZIP（存档 + 自定义地图 + 自改层 + 终端 / 画质 / 任务 / codex 偏好）、导入校验与导入前自动备份、保留当前设备 API Key、原生 `dataWriteBase64`、WebView 文件选择按 accept 适配、`docs/MIGRATION_PACKAGE.md`、v3300 7 项测试。
- **3.29.0**：五大板块统一 token 全面适配、卡片/按钮/分段/开关/输入/播放器/地图/终端六面板/设定控件统一继承板块色、成人主题全板块粉、语义状态色收敛、v3290 14 项测试。
- **3.28.0**：原生按范围读取 LOD 分片、2×2/3×3/4×4 流式高细节地形网格、地图画质自动/高/中/低与低 FPS 自动降级、性能行、双指张开放大修正、YJSP_V328。
- **3.27.0**：底部上下文快捷栏与板块语义色、终端历史持久化 / 状态色 / 控制台搜索求值 / 任务自动刷新 / 文档复制拖放 / 中枢分组、默认与成人主题全板块配色审计、YJSP_V327。
- **3.26.0**：16 种程序化材质与 256 图集、22.3 万顶点 / 17.1 万三角面精细建模、GMB2 UV 图集烘焙、modelVersion 2 旧建模升级提示、YJSP_V326。
- **3.25.0**：3D 拖动归一化、平移方向修正与惯性、双指缩放、防误触、2D 地图拖动/缩放/惯性、YJSP_V325。
- **3.24.0**：8 种道路等级与带权最短路径、路线预览/沿路线前往与 2D/3D 高亮、7 时段天空/光照/星月与 10 天气 3D 粒子与夜间灯光、文案审计修正、YJSP_V324。
- **3.23.0**：六大街区与 49 地点副名称、地图探索进度与「探索未访问地点」、街区信息行与相邻距离、街区地面色块与彩色道路带、逐地点 3D 精细细节层、YJSP_V323。
- **3.22.0**：默认 49 地点地图重排为紧凑自然街区（不规则坐标/朝向、最近邻街巷连边、100 条边）、dataVersion 4 / layoutVersion 2 organic-village-v2、旧地图升级提示与一键升级按钮、YJSP_V322。
- **3.21.0**：新增 4 张本地矢量地点场景卡（红茶馆 / 野獃邸客厅 / 夜色公园 / 霓虹街机厅，场景卡 15 → 19）、12 类地点场景映射与地图 dataVersion 3、四支乐队专属 OGG BGM、终端 ANSI 彩色输出与命令补全。
- **3.20.0**：每日街区委托板、Livehouse 三选一应援与乐队 Lv.1–5 粉丝等级、街区收藏墙（LP 播放 / 古着里程碑 / 双票根 / 乐队等级）、音乐街四店 3D 建模细分与默认地图 dataVersion 2、终端状态栏 / 历史命令 / 输出复制 / 日志筛选与分段条吸顶、docs/MUSIC_DISTRICT_DATA.md 3.20 补充。
- **3.19.0**：音乐街三店场景卡（qwen-image-3.5 生成 3 张 + 乱码文字本地清理）、地图 / 剧情 / 约会 8 类地点场景联动、唱片行每日试听与古着屋每日试搭、小剧场三部三幕剧目、Livehouse 四阶段状态机与阶段步骤条、今日音乐街巡礼四店印章、docs/MUSIC_DISTRICT_DATA.md。
- **3.18.0**：约会场景缩略图与回忆相册缩略图、Livehouse 乐队舞台强调色与演出状态提示、docs/ACTIVITY_DATA.md。
- **3.17.1**：真机底栏固定视口底部（position:fixed + main 安全内边距 + 100dvh）解决长内容挤出屏幕问题；3.17.0 剧情/约会场景图与 Livehouse BGM。
- **3.16.1**：画廊查看器不再遮住底部功能栏（Tab 栏置顶可见可点），底部新增「关闭 · 返回」按钮；测试增至 456 项。
- **3.16.0**：场景图联动——地图卡当前地点场景图条（6 类地点 → event_*.webp，可打开画廊大图）、Livehouse 合影缩略图、画廊第 12 张「下北沢小劇場外观」（百炼 CLI qwen-image-3.5）、docs/CHARACTER_CANON.md 角色服装 canon 与生图检查清单。
- **3.15.0**：场景卡扩展——新增森林 / 茶沢山 / 海滩 / Livehouse 4 张 1200×800 场景卡，逐张对照服装先辈设定复核（ISLANDERS 白 T、比基尼白色细跟凉鞋湖蓝带、Livehouse 台下观众、森林体型调整为匀称运动型不肉感），四种姿势 / 表情 / 位置各异；画廊场景卡 7 → 11。
- **3.14.0**：原生 SSE 流式输出（YJSP.httpPostStream + postJsonStream，SSE 解析 / reasoning / 纯 JSON 回退 / 错误回传；聊天 typing 气泡增量更新）。
- **3.13.0**：存档自动备份轮换（最近 5 份、每日自动 / 导入前自动 / 手动备份、可恢复并保留本地 Key）+ 系统数据字典 docs/SYSTEMS_DATA.md。
- **3.12.0**：音乐街深化——Livehouse 歌词 / VN 舞台台词、演出票根 SHM 编号、乐队粉丝度、演出合影（每次 1 张）、签名纪念盘、唱片 + 同队古着 4 套图鉴套装（完成奖励与同队演出加成）。
- **3.11.1**：即刻行动不再创建持续活动（无 duration / 倒计时 / 每分收益 / 里程碑；不干扰已有持续活动），数据层强制 general / location 为 instant 并清除时间字段，保留一次性地图同步与换装联动。
- **3.11.0**：下北泽音乐街（Livehouse 4 乐队演出 / 唱片行 4 LP / 古着屋 4 件 / 小剧场 / 天气地点联动）+ 色色数据口径审计（docs/EROTIC_DATA.md，oral/steps/casualEvents 等语义修正）。
- **3.10.0**：互动衔接建议卡 / 行动回溯 / 服装场景契合 / 地点敏感解锁 / 持续活动与做爱收尾衔接；第 7 套温泉浴衣（新生成 4 件美术：全身立绘、温泉旅馆场景卡、2 头像；丰满体型、全身完整、肤色自然，温泉旅馆自动换浴衣，海滩保持比基尼）；下北泽地图扩至 49 地点：下北沢の森、茶沢山、下北沢ライブハウス、レコード店、古着屋、小劇場、海滩、温泉旅馆 + 乐队 / 剧场氛围、地点行动与 3D 模型。
- **3.9.0**：模型健康检查 / 延迟；存档导出导入（不含 Key）；地图完整导出导入；性欲阶段 500ms 倒计时刷新与自动计时测试。
- **3.8.0**：性欲上限 300；即刻 / 持续行动分类；把玩胸部 / 逗弄乳头 / 揉捏臀部 / 爱抚阴部 / 轻柔爱抚；高潮 10 秒 → 余韵休息 30–60 秒（仅轻柔爱抚）→ 65% 请求继续 → 同意进入意外缠绵。
- **3.7.0**：五大节日与天气小报；约会 2.0（分支 / 评分 / 回忆相册 / 天气改道 / 夜间送回家）；先輩心愿回礼与礼物图鉴；聊天情境栏与动态短语；43 号地点海滩；宅家连体衣拉链幻想；全站暗色主题审计（无白色板块）。
- **3.6.1**：223 条语音按台词命名 `bv<编号>_<台词>.ogg` + 2 首曲子改名；225 个音频元数据统一 `inm` 并清除 `(online-audio-converter.com)` 残留；终端施工异步化；测试与音频守护入库；APK 打包修正 UTF-8 资源名。
- **3.6.0**：地图底部视觉小说文本框 + 文字速度（慢 / 中 / 快 / 瞬间）；剧情 / 对话 / 行动 / 聊天汇入文本框。
- **3.5.0**：12 头像服装系统（状态效果 / 自动换装）；真实 1–4 GB 地形 LOD 扩展包 v2 与独立预算校验。
- **3.4.0**：地图与对话 / 活动 / 约会 / 先輩位置同步，`/go` `/where`，默认 42 地点地图（3.7.0 起为 43 地点）。
- **3.3.x**：季节天气、礼物店、约会行程、成人内容开关、API 接入修复（归一化 / HTTPS 重试 / 内置 API 恢复）。
- 更早的 1.x–3.2.x 版本记录见 git 历史（`git log --follow README.md`）与 `OPB.md`。

## 素材来源与声明

- **Beast Voice v7**（`com.kaede.yjsnpivoice`）拆包 223 条原声，经 UnityPy/FSB5 提取后按台词重命名；仅保留本篇素材，全部音频元数据 / vendor 统一署名 `inm`。原始素材与提取记录在 `/sdcard/Download/DSH-Go/BeastVoice-audio*`。
- **KAEDE Games 音声站** 两首内置曲 `INMU-KING.mp3`（3:41）、`YAJU-U.mp3`（0:20），保留来源说明。
- 语录解读参考魔茶国际（magictea.cc）「淫梦语录合集」与「冷门银梦语录推广企划」，以及银梦维基（inmwiki.com）。
- 同人立绘 6 张、场景卡 6 张与 12 头像为 qwen-image-3.0-pro 生成的萌系同人图（仅用于本粉丝作品）。
- 内置 API 缓存 Key 来自用户提供并由用户承担使用；仓库不提交 `ai-cache.js`。离线语音模型 Vosk（中文 / 日本語）不随仓库提交。

## 许可证

- 本项目代码、文档与原创内容采用 [MIT License](LICENSE)。
- 第三方音频、角色与同人素材的权利归原权利人所有，不随 MIT 许可转让；相关来源见上一节。
