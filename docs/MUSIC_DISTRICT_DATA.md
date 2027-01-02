# 下北沢音乐街数据字典（3.19.0）

本文记录 3.19.0「街区场景深化」的数据结构、每日互动、剧场剧目、Livehouse 阶段与巡游印章口径，供后续版本与测试对照。

## 1. 场景卡与地点映射

`LOCATION_SCENE_MAP` 按地点 `type` 映射画廊事件卡：

| 地点 type | galleryId | 图片 | 说明 |
| --- | --- | --- | --- |
| forest | forest | gallery/event_forest.webp | 森林的午后 |
| mountain | mountain | gallery/event_mountain.webp | 茶沢山山顶 |
| beach | beach | gallery/event_beach.webp | 夏日海滩 |
| livehouse | livehouse | gallery/event_livehouse.webp | 观众席应援 |
| onsen | yukata | gallery/event_yukata.webp | 温泉旅馆的傍晚 |
| record | record | gallery/event_record.webp | 下北沢レコード店内（3.19.0） |
| vintage | vintage | gallery/event_vintage.webp | 下北沢古着屋店内（3.19.0） |
| theater | theater_stage | gallery/event_theater_stage.webp | 下北沢小劇場舞台（3.19.0） |

- 画廊事件卡由 12 张扩至 15 张；`theater_venue`（小剧场外观）继续保留在画廊。
- 3 张新场景卡由阿里云百炼 `qwen-image-3.5` 生成（1200×800，用户批准 3 张）；唱片行与古着屋生成图出现乱码文字，使用本地 OpenCV 清理后与无字的小剧场舞台图一起转为 WebP，未追加付费重生成。
- 地图场景图条 `#mapSceneStrip`、剧情卡 `#storyImg`、约会面板 `#dateSceneImg`、约会回忆 `img` 共用 `currentLocationScene()`，因此新场景自动联动。

## 2. 音乐街地点强调色

`MUSIC_LOCATION_ACCENTS = { livehouse: '#b48cff', record: '#ffb347', vintage: '#ff8c69', theater: '#ff6b7f' }`

- Livehouse 有演出或上一场时继续使用 `BAND_ACCENTS` 乐队色。
- 小剧场正在上演时使用当前剧目的 `accent`。
- 音乐卡同时设置 `data-loc` 与 `data-phase`，阶段条为 `#musicPhaseStrip .music-phase-step`（`done / current / todo`）。

## 3. 每日免费互动

### 3.1 唱片行「今日试听」

- 状态：`stats.musicCollection.recordAudition = { date, bandId, recordId, fansGain, owned, at }`。
- 每日一次（按 `today()` 判定）；推荐乐队取 `musicBandForToday(0)`，曲目取对应 `RECORD_CATALOG` 的 `tracks`。
- 奖励：好感 +3、心情 +4、信赖 +1、该乐队粉丝度 +2；已收藏该 LP 时粉丝度改为 +4（已收藏加成）。
- 入口：唱片行音乐卡 `record_listen` 按钮、地图地点行动「试听新唱片」（`doLocationAction('record_listen')` 内部走同一收集函数）。
- 已完成后再次调用返回 `{ ok:false, error:'daily_done' }`。

### 3.2 古着屋「今日试搭」

- 状态：`stats.musicCollection.vintageTryOn = { date, itemId, owned, moodGain, at }`。
- 每日一次；今日单品由 `today() + '|vintage'` 哈希从 `VINTAGE_CATALOG` 选出。
- 基础奖励：好感 +3、心情 +4、性欲 +2、占有欲 +1；已收藏该古着时心情 +6、信赖 +2（已收藏加成）。
- 入口：古着屋音乐卡 `vintage_try` 按钮、地图地点行动「试穿乐队 T 恤」（`doLocationAction('vintage_try')`）。
- 已完成后再次调用返回 `{ ok:false, error:'daily_done' }`。

## 4. 小剧场三幕剧目

`THEATER_PLAYS` 共 3 部，每部 3 幕：

| id | 名称 | 类型 | 强调色 | 谢幕奖励 |
| --- | --- | --- | --- | --- |
| moonlight | 月夜のセツナ | 青春群像 | #ff6b7f | 好感 +5 / 信赖 +3 / 心情 +4 |
| shimokita_blues | 下北沢ブルース | 音乐剧场 | #ffb347 | 好感 +4 / 信赖 +4 / 心情 +5 |
| glass_distance | 硝子の距離 | 心理剧 | #7ad0ff | 好感 +5 / 信赖 +4 / 心情 +4 |

- 状态：`stats.theaterRun = { active, playId, playName, genre, act, actCount, ticketNo, startedAt, finishedAt, finished, accent }`。
- `act` 为 0..2；`act=0` 表示第一幕。推进 `advanceTheaterRun()` 至 `act=2` 后，再推进一次即谢幕完成（`active=false, finished=true`）。
- 开始演出时：`musicCollection.theaterShows +1`、`theaterTickets +1`（票根 `TH-0001` 起）、`theaterPlays[playId] +1`、`lastTheater` 更新；首次开演额外好感 +5。
- 计数在开演时入账，三幕用于演出体验与谢幕奖励；开演后重复开始返回 `{ ok:false, error:'active' }`。
- 入口：音乐卡 `theater_start`（指定剧目）、`theater_show`（今日推荐 / 地点行动「看小剧场演出」）、`theater_next`（推进下一幕 / 谢幕）。
- 剧情卡 `#storyImg` 在剧场自动使用 `gallery/event_theater_stage.webp`；阶段条 4 步为「第一幕 / 第二幕 / 第三幕 / 谢幕」。

## 5. Livehouse 四阶段

`LIVE_PHASES = [enter 入场, playing 演出中, encore 安可, ended 结束]`

- `stats.liveShow.phase` 记录当前阶段，`phaseHistory = [{ phase, at }]` 记录完整历史。
- `startLiveShow()`：`phase='enter'`，`phaseHistory=[{phase:'enter'}]`，`song=0`。
- 第一次 `advanceLiveShow()`：写入 `playing`，推进第 1 首；第二次保持 `playing` 推进第 2 首。
- 第三次 `advanceLiveShow()`：写入 `encore` 与 `ended`，`active=false, done=true`，结算票根 / 粉丝度 / 合影 / 套装加成，并写入 `encoreAt/finishedAt`。
- 兼容原有 3 次推进完成演出的测试节奏；`livePhaseInfo(ls)` 返回 `{ id, idx, label, history }`。

## 6. 今日音乐街巡礼

- 状态：`stats.musicCollection.streetPass = { date, stamps: { record, vintage, live, theater }, claimed, claimedAt }`。
- 每日按 `today()` 重置 `stamps` 与 `claimed`。
- 四枚印章来源：唱片行试听（record）、古着屋试搭（vintage）、Livehouse 演出完成（live）、小剧场开演（theater）。
- 同日集齐四枚且尚未领取：好感 +8、信赖 +4、心情 +5、占有欲 +2、零花钱 +200；写入日志与剧情结果文本。
- 音乐街图鉴行显示 `今日巡礼 n/4`。

## 7. 控制台导出 `YJSP_V319`

- `scenes()` / `accents()` / `livePhases()` / `livePhase()`。
- `recordDaily()` / `vintageDaily()`：执行每日互动并返回结果对象。
- `theaterPlays()` / `theaterStart(playId)` / `theaterNext()` / `theaterState()`。
- `streetPass()`：返回 `{ date, stamps, count, claimed }`。
- `renderMusic()`：刷新音乐街面板。

## 8. 测试

- `tests/test_ikskg_v3190_music_district.mjs`：25 项断言，覆盖 15 张场景卡与 3 个新 WebP、8 类地点映射、约会场景图、唱片行 / 古着屋每日互动、小剧场 3 幕推进与奖励、Livehouse 四阶段与阶段条、四店巡礼奖励。

## 9. 3.20.0 街区委托板

- 状态：`stats.commissions = { date, items: [key,key,key], counters: {}, claimed: {}, allClaimedAt }`，每日按 `today()` 刷新，从 8 条 `COMMISSION_DEFS` 中确定性选出 3 条。
- 8 类委托：
  - `record_audition`：唱片行今日试听（+300 円 / 好感 +3）
  - `vintage_try`：古着屋今日试搭（+300 円 / 好感 +3）
  - `live_finish`：完成 1 场 Livehouse 演出（+350 円 / 好感 +4）
  - `live_hype70`：完成 1 场气氛 ≥70% 的 Livehouse 演出（+400 円 / 好感 +4 / 信赖 +1）
  - `theater_finish`：小剧场剧目推进到谢幕（+350 円 / 好感 +4）
  - `gift_send`：送出 1 件礼物（+250 円 / 好感 +5）
  - `date_finish`：完成 1 次完整约会行程（+350 円 / 好感 +4）
  - `street_pass`：集齐今日音乐街 4 枚巡礼印章（+500 円 / 好感 +6 / 信赖 +2）
- 完成条件 `count >= target`（当前均为 1）；领取后写入 `claimed[key]`；三条全部领取时 `allClaimedAt` 记录并发放额外奖励：好感 +6、零花钱 +300（仅一次）。
- 入口：地图页 `#commissionCard`（`#commissionList` 中的 `button[data-commission-claim]`）、`YJSP_V320.commissions() / claimCommission(key) / incrementCommission(key,n)`。
- 进度钩子：`collectRecordAudition()` → `record_audition`；`collectVintageTryOn()` → `vintage_try`；`advanceLiveShow()` 完成时 → `live_finish` 与（气氛 ≥70%）`live_hype70`；`advanceTheaterRun()` 谢幕 → `theater_finish`；`giveGift()` 成功 → `gift_send`；`completeDateItinerary()` → `date_finish`；`grantStreetStamp()` 四印章集齐 → `street_pass`。

## 10. 3.20.0 Livehouse 应援与乐队等级

- 应援方式 `LIVE_CHEER_STYLES`：
  - `rhythm` 节奏应援：气氛增益 24 + hash%9；好感 +2 / 心情 +2 / 性欲 +2（默认，保持旧版数值）。
  - `sing` 合唱应援：气氛增益 21 + hash%7；好感 +3 / 信赖 +1 / 心情 +2 / 性欲 +1。
  - `jump` 跳跃应援：气氛增益 27 + hash%9；好感 +1 / 心情 +3 / 性欲 +3 / 精力 -1。
- `stats.liveShow.cheerStyle` 默认 `rhythm`；`cheerLog` 每首记录 `{ song, style, styleLabel, gain, hype }`；音乐卡 `button[data-music-act="live_style"][data-music-id]` 三选一，`setLiveCheerStyle(style)` 切换并立即重绘。
- 乐队等级 `BAND_LEVELS`：Lv.1 地下新星 0 / Lv.2 下北沢常客 25 / Lv.3 Livehouse 人气 55 / Lv.4 街区传说 100 / Lv.5 传说乐队 180 粉丝度。
- 升级奖励：每跨 1 级好感 +6、信赖 +2、零花钱 +300；`musicCollection.bandLevelAwarded[bandId:level]` 防止重复发放。`bandLevelInfo(bandId)` 返回 `{ bandId, fans, level, title, nextFans, nextTitle, progress }`；`liveShow.bandLevelUp / bandLevel / bandLevelTitle` 记录本场结果。

## 11. 3.20.0 收藏墙与唱片播放

- `musicCollection.listenLog` 最近 20 条试听 / 播放记录（`{ kind:'audition'|'play', recordId, bandId, at }`）；`lastPlayedRecord` 记录最近播放 LP。
- `toggleRecordPreview(recordId)`：已收藏 LP 可播放 / 停止（3.21.0 起循环对应乐队专属 BGM，缺失时回退 `INMU-KING.mp3` / `YAJU-U.mp3`，音量 0.28），与 Livehouse BGM 互斥；状态通过 `recordPreviewState()` 查询。
- 古着收藏里程碑：收藏第 2 件时好感 +4 / 心情 +3；第 4 件时好感 +8 / 信赖 +4 / 占有欲 +2 / 心情 +4；`musicCollection.vintageMilestones['2'|'4']` 记录时间戳并防止重复。
- 地图页 `#collectionWallCard`（`#wallGrid`）显示：唱片收藏（播放 / 停止按钮 `button[data-wall-play]`）、古着收藏与里程碑、Livehouse 票根 SHM、小剧场票根 TH、四支乐队粉丝等级。

## 12. 3.20.0 地图数据 v2 与 3D 建模

- `defaultMapWorld()` 返回 `version:1, dataVersion:2, revision:2, features:['music-district-3.20','scene-cards-15','venue-meta-v2','5-class-models']`，49 地点不变。
- 音乐街四店地点对象新增字段：`sceneId / musicVenue / accent / dailyHint / modelStyle`（定义见 `MUSIC_MAP_META`）：
  - `livehouse` → `sceneId:livehouse, accent:#b48cff, modelStyle:livehouse-neon`
  - `record` → `sceneId:record, accent:#ffb347, modelStyle:record-vinyl`
  - `vintage` → `sceneId:vintage, accent:#ff8c69, modelStyle:vintage-rack`
  - `theater` → `sceneId:theater_stage, accent:#ff6b7f, modelStyle:theater-marquee`
- 3D 模型分别细化（`map3dModel`）：
  - Livehouse：霓虹竖管、双音箱、屋顶灯牌与门楣；
  - 唱片行：条纹遮阳篷、橱窗暖光、立式黑胶圆盘（`CylinderGeometry`）与四张彩色封套灯箱；
  - 古着屋：三色遮阳篷、门前挂衣杆与四件彩色旧衣；
  - 小剧场：红绒门廊、灯泡门楣（`SphereGeometry`）、双立柱与海报灯箱。
- `YJSP_V320.mapMeta()` 返回数据版本 / 特性 / 四店元数据 / 地点数；`modelInfo(id)` 返回模型子节点数与几何类型统计。

## 13. 3.20.0 终端 UI / 交互

- 终端状态栏 `#termStatusBar`：`#termRunState`（空闲 / 运行中 ×N · 秒）、`#termLastMeta`（最近 exit 与耗时）、`#termHistCount`（历史数量）。
- 最近命令芯片 `#termHistoryChips`：取最近 8 条，点击 `button[data-history-cmd]` 填入输入框；运行中 `#termForm` 增加 `running` 样式。
- 输出复制 `#btnTermCopy`（带 `— YJSP` 署名）；输入清空 `#btnTermInputClear`；快捷命令新增 `pwd` 与 `history`。
- 控制台筛选 `#consoleFilters`：`ALL / INFO / WARN / ERROR`，`#consoleCount` 显示 `筛选数 / 总数`，复制按当前筛选结果导出。
- 工具分段栏 `#view-tools > .seg` 粘性吸顶（`position:sticky`），便于长页面切换工作区 / Shell / 控制台 / 任务 / 文档 / 中枢。

## 14. 3.20.0 测试

- 新增 `tests/test_ikskg_v3200_district_terminal.mjs`：27 项断言，覆盖委托板 3 条每日委托与全部领取奖励、收藏墙与唱片播放、古着里程碑、Livehouse 三选一应援与 Lv.2 升级、地图数据 v2 与四店 3D 模型差异、终端状态/历史/复制/清空与日志筛选。
- 全量回归：23 套 Playwright 共 526 项断言，全部 pass；音频检查与主题审计继续 pass。

## 15. 3.21.0 地点场景卡扩展（15 → 19）

- 新增 4 张 1200×800 本地矢量场景卡（Chromium 截图 + Pillow 转 WebP，无付费生图调用）：
  - `cafe` → `gallery/event_cafe.webp`（红茶馆的午后）
  - `home` → `gallery/event_home.webp`（野獃邸客厅）
  - `park` → `gallery/event_park.webp`（夜色公园）
  - `arcade` → `gallery/event_arcade.webp`（霓虹街机厅）
- `LOCATION_SCENE_MAP` 扩至 12 类地点：forest / mountain / beach / livehouse / onsen / record / vintage / theater / cafe / home / park / arcade。
- 画廊 `GALLERY_DATA.event` 15 → 19 张；默认地图 `dataVersion: 3, revision: 3, features:['music-district-3.21','scene-cards-19','venue-meta-v2','5-class-models','extra-scenes-4']`。
- `EXTRA_TYPE_SCENES` 为 home / cafe / park / arcade 类型地点写入 `sceneId`，地图场景图条、剧情卡、约会面板与约会回忆自动使用新场景图。
- `YJSP_V321.scenes() / sceneCount() / locationSceneMeta()` 提供查询。

## 16. 3.21.0 各乐队专属 BGM

- 新增 4 首本地合成 OGG BGM（numpy 合成 + ffmpeg libvorbis，22–33 秒循环，大小约 0.3–0.6 MB）：
  - `band_shimokita_boys.ogg`（下北沢ボーイズ「午後のストリート」）
  - `band_shelter_girls.ogg`（シェルター・ガールズ「赤いスニーカー」）
  - `band_chasawa_blues.ogg`（茶沢ブルースバンド「茶沢の夜」）
  - `band_neon_noise.ogg`（ネオン・ノイズ「ネオンの海」）
- 元数据：Ogg vendor / artist / albumartist / composer / album / comment / copyright / encoder 全部为 `inm`，title 为对应曲名。
- `BAND_BGM_TRACKS = { bandId: file }`；`liveShowBgmTrack(bandId)` 优先返回本乐队曲目，缺失时回退到 `LIVE_BGM_TRACKS`（INMU-KING / YAJU-U）。
- Livehouse 演出 BGM 与已收藏 LP 的 `toggleRecordPreview` 共用该映射；BGM 切换按钮显示当前曲目与播放状态。
- 音频资产合计 229 个文件：223 条语音 + 2 首旧曲 + 4 首新乐队 BGM；`tests/check_audio.py` 输出 `223 voice clips + 6 tracks`。

## 17. 3.21.0 终端 ANSI 与命令补全

- ANSI SGR：`termAppendAnsi` 解析 `\x1b[...m`，支持 0 重置、1 粗体、22 取消粗体、39 默认前景、30–37 / 90–97 基础色；渲染为 `ansi-red / ansi-green / ansi-yellow / ansi-blue / ansi-magenta / ansi-cyan / ansi-white / ansi-gray / ansi-bold` span；`termOut.textContent` 不保留转义码，复制输出为纯文本。
- 命令补全：`termCompleteInput()` 对输入前缀匹配内建命令（help / clear / cls / pwd / cd / history / weather）；唯一命中时补全（cd / weather 追加空格）；否则匹配最近历史命令前缀；`Tab` 键与 `#btnTermComplete` 按钮触发；`#termCompleteHint` 给出提示。
- 新增 `YJSP_V321.bandBgm() / termComplete() / termAnsiWrite()`。

## 18. 3.21.0 测试

- 新增 `tests/test_ikskg_v3210_scenes_bgm_terminal.mjs`：10 项断言，覆盖 4 张新场景与 WebP 文件、19 张画廊场景、dataVersion 3 与 12 类地点映射、四支乐队专属 BGM 与唱片播放、终端补全与 ANSI 彩色输出。
- 全量回归：24 套 Playwright 共 536 项断言，全部 pass；音频检查 pass（223 语音 + 6 曲目）；主题审计 `white=0 lowContrast=0 errors=0`。

## 19. 3.22.0 默认地图紧凑自然街区布局

- 默认 49 地点由 7×6 规则网格（`x=col*3, y=row*3`，坐标范围 0–18，间距 3）重排为 `DEFAULT_MAP_LAYOUT` 手工不规则坐标表：
  - 坐标范围 `x 0.5–11.5`（跨度 11）、`y 0.3–10.8`（跨度 10.5）；整体平移 +6 保持非负坐标。
  - 平均最近邻间距约 1.17，最大最近邻约 1.94；每个地点带独立 `rot`（19 种不同朝向，约 -16°～16°）。
  - 关键地标按街区语义聚集：西/北为野獃邸、公寓、公园与学校；中部为车站、商店街与街机；东南为 Livehouse、唱片行、古着屋、小剧场；南侧为河堤、森林、茶沢山、温泉与海滩。
- 道路连边改为基于坐标距离的邻近算法：每个地点连接最近 3 个邻居（距离上限 2.35），保留原有特色近道，并自动连接最近的连通分量直至全图连通；当前生成 100 条边（旧棋盘格约 71 条）。
- 世界数据升级：`version:1, dataVersion:4, revision:4, layoutVersion:2, layout:'organic-village-v2'`，`features` 增加 `organic-layout-v2` 与 `music-district-3.22`。
- 分块：49 个地点集中在一个 `g_0_0` 区块（gridSize 40）；小 gridSize 仍可切出多个区块供测试。
- 旧地图升级提示：`isOldDefaultMapLayout()` 检测 chunked 默认地图缺少 `layoutVersion >= 2`，在地图卡显示 `#mapUpgradeNote` 与 `#btnMapUpgradeLayout`；点击调用 `upgradeDefaultMapLayout()` 重建默认地图为新布局，并保留当前所在地点与先辈位置。
- 新导出 `YJSP_V322`: `mapWorld()`, `mapLayout()`（版本、范围、平均/最大最近邻、朝向数、边数）, `isOldLayout()`, `upgradeLayout()`。

## 20. 3.22.0 测试

- 新增 `tests/test_ikskg_v3220_map_layout.mjs`：7 项断言，覆盖 dataVersion 4 / layoutVersion 2 / organic-village-v2、紧凑坐标与朝向多样性、100 条邻近连边全图连通、旧地图升级提示条与一键升级保留当前地点。
- `tests/test_ikskg_v340.mjs` 分块测试改用 gridSize 3 适配紧凑布局；全量回归 25 套共 543 项断言 pass，音频检查 223 语音 + 6 曲目 pass，主题审计 white=0 / lowContrast=0 / errors=0。

## 21. 3.23.0 六大街区与地点名称

- `MAP_DISTRICTS` 6 个街区：
  - `residential` 住宅区（#d9b477，11 地点：野獃邸、别馆、公寓、花园、学校等）
  - `station` 站前商业区（#5fe8ff，10 地点：駅、站前广场、街机厅、巴士站等）
  - `shopping` 本通り商店街（#ffb347，11 地点：红茶馆、杂货铺、旧书店、拉面屋等）
  - `music` 音乐街（#b48cff，4 地点：Livehouse、唱片行、古着屋、小剧场）
  - `riverside` 河岸绿地（#8ff0a0，6 地点：河堤、河畔公园、街角公园、小祠等）
  - `nature` 茶沢山麓（#ff8c69，7 地点：森林、茶沢山、温泉、海滩、神社等）
- `MAP_LOCATION_ENRICH` 为全部 49 地点补充 `district` 与 `subName`；`defaultMapWorld` 写入地点对象，`mapDistrictOf(loc)` 返回 `{id,name,short,color,desc,subName}`。
- 部分泛化地点名增加具体招牌（保留原关键词，避免影响寻路与别名匹配）：杂货铺「小倉」、音游专门店「RHYTHM」、咖啡角落「月灯」、旧书店「紙月」、健身馆「IRON」、音像店「レコードの灯」、社区图书馆「静寂」、小公园「どんぐり」、3D 打印小店「LAYER」、复古游戏厅「8BIT」、社区花园「花時計」；核心测试地点名（野獃邸 / 红茶馆 / 街机厅 / 温泉旅馆 / 拉面屋等）保持不变。
- 展示辅助 `displayName = name + '「' + subName + '」'`，用于地图卡地点芯片与街区信息行。

## 22. 3.23.0 地图探索机制

- 状态：`stats.mapExplored = { locId: { at, name, district, districtName, subName } }`；首次到达时由 `markMapVisited(locId)` 写入并记日志。
- 探索统计：`mapExploredTotal()` 读取 manifest.totalLocations 或全部已知地点；`mapExploredCount()` 只统计当前地图已知地点。
- 地图卡新增 `#mapDistrictLine`：`街区：… · 当前：地点「副名称」 · 已探索 n/49 · 相邻 N 处 · 最近：…`（距离按坐标欧氏距离 ×8 估算为米）。
- 新增按钮 `#btnMapExploreNext` 与 `exploreNextLocation()`：选择当前未访问地点中 BFS 距离最近、再按欧氏距离最近的地点并 `syncMapTo` 前往；全部访问后按钮禁用为「全地点已探索」。
- 地图地点芯片显示 `地点名「副名称」· 室内外类型 · 已探索/未探索`。
- `mapMoveTo()` / `syncMapTo()` / 初次加载 / 渲染地图时都会尝试标记当前地点，旧存档无需手动初始化。
- 新增 `YJSP_V323`: `districts() / locations() / exploration() / nextUnexplored() / exploreNext() / nearby() / modelChildren(id)`。

## 23. 3.23.0 3D 建模与道路精细化

- 六大街区地面：3D 场景按街区计算地点中心与半径，在地面上绘制半透明街区色块（透明度 0.14），快速区分住宅区 / 站前 / 商店街 / 音乐街 / 河岸 / 山麓。
- 道路升级：原细线替换为 0.56 宽的道路带（按街区着色：住宅米灰、站前浅蓝、商店街暖棕、音乐街紫灰、河岸浅绿、山麓浅橄榄）与 0.05 宽中心线；每个街巷边生成两条 BoxGeometry，形成清晰可走路线。
- 逐地点细节层（在 `map3dModel` 末尾按 `loc.id` 追加）：
  - home / home_2：花坛、门灯、池塘、庭院小树与矮墙；
  - apartment：双层阳台、栏杆、屋顶水箱；
  - school：校门柱、时钟、旗杆与门前台阶；
  - library：立柱、台阶与顶部灯牌；
  - gym：哑铃与入口地垫；
  - cafe / cafe_2：圆桌、遮阳伞、菜单板、花盆与长凳；
  - bookstore：书车、成堆书本与纸灯笼；
  - shop / shop_2 / shop_3：条纹招牌、唱片展示、3D 打印机与木箱；
  - ramen / ramen_2：暖帘、红灯笼与蒸汽柱；
  - arcade / arcade_2 / arcade_3：音游踏板、彩色按键、街机屏幕；
  - station / station_2：站钟、站台雨棚、列车车厢与巴士站牌；
  - shrine / shrine_2：鸟居、赛钱箱、石狐与灯笼；
  - river / park_2：木桥、芦苇与长椅；
  - park / park_3 / garden / garden_2：喷泉、秋千、花坛与屋顶栏杆；
  - street_1 / street_4 / street_6 / street_7：成串灯笼、樱花树与坡道灯牌；
  - street_2 / street_3 / street_5：巴士站牌、花箱与交通信号灯；
  - alley：管道、木箱、壁灯、水洼；
  - vending：第二台自动贩卖机、饮料展示与回收箱；
  - onsen_2：岩石汤池、木栅栏与蒸汽；
  - beach：第二把遮阳伞、沙滩球、冲浪板与躺椅；
  - forest：倒木、蘑菇与岩石；mountain：观景台栏杆、灯柱与山顶灯；
  - livehouse / record / vintage / theater：排队护栏、唱片木箱、服装展示架、售票窗口与金色立柱；
  - lovehotel：霓虹心形灯与门廊；restroom / restroom_2：男女标识灯与门前台阶。
- `YJSP_V323.modelChildren(id)` 可查询各地点模型子节点数（如 school 33、river 31、theater 30、livehouse 21）。

## 24. 3.23.0 测试

- 新增 `tests/test_ikskg_v3230_map_mechanics_models.mjs`：11 项断言，覆盖 6 大街区、49 地点 district/subName、富化名称、模型细节子节点、街区信息行、附近距离排序、探索下一地点按钮与 API 持久化。
- 全量回归：26 套共 554 项断言 pass；音频检查 223 语音 + 6 曲目 pass；主题审计 white=0 / lowContrast=0 / errors=0。

## 25. 3.24.0 道路系统 2.0

- `ROAD_CLASSES` 8 种道路等级：
  - `main` 主干道（宽 0.95，速度 1.15，#d8b28e）
  - `station` 站前步道（0.85，1.10，#a9c7d1）
  - `shopping` 商店街通り（0.72，1.0，#dbb99a）
  - `music` 音乐街通り（0.76，1.05，#b7a6d9）
  - `residential` 住宅区小路（0.56，0.95，#cdbca8）
  - `riverside` 河岸步道（0.6，0.9，#a9c9af）
  - `alley` 后巷小路（0.45，0.8，#c5b39f）
  - `hill` 茶沢山道（0.55，0.75，#b4c49a）
- `mapEdgeRoadInfo(a,b)` 根据两端地点、街区与类型确定道路等级、名称、宽度、速度与颜色；100 条地图边全部有道路元数据，例如：
  - `street_1` 相关边 → 主干道「本通り商店街」
  - 音乐街内部边 → 音乐街通り；`station ↔ livehouse` → 音乐街入口坡道
  - `home ↔ garden` → 住宅区小路；河岸/山麓/后巷分别对应各自道路。
- 带权最短路径 `mapWeightedPath(from,to)`：以 `distanceM / (road.speed × 天气步行修正 × 时段步行修正)` 为边权做 Dijkstra，返回 `path / edges / distanceM / etaSec / roads / weather / slotId / walkFactor / timeFactor`。
  - 天气步行修正：晴 1.05、多云 1.0、小雨 0.92、雨 0.84、雷雨 0.70、雪 0.76、雾 0.86、大风 0.92、酷暑 0.86、晴冷 0.90。
  - 时段修正：清晨 0.95、上午 1.02、中午 1.00、下午 1.01、傍晚 0.96、夜晚 0.90、深夜 0.86。
- 地图卡路线 UI：`#mapRouteTarget`（48 个目的地）、`#btnMapRoutePreview`（路线预览）、`#btnMapRouteGo`（沿路线前往）、`#mapRouteLine`（段数 / 距离 / 预计秒数 / 途经道路 / 天气时段修正）。
- 路线高亮：2D 回退用 `#00c8e6` 4px 线高亮；3D 场景用青色发光道路带 + 白色中心线（`map3d.routeGroup`）叠在对应街巷上。
- `goPreviewedMapRoute()` 通过 `syncMapTo` 沿当前预览路线前往目的地，清空预览并记录「经由… · 距离」。
- `YJSP_V324` 导出：`roadClasses() / roads() / edgeInfo() / route() / previewRoute() / goRoute() / routeState()`。

## 26. 3.24.0 天气与昼夜 3D 环境

- 7 时段调色板 `MAP_ENV_PALETTES`：
  - dawn 清晨微光（夜 0.35）、morning 上午晴光（0）、noon 正午日光（0）、afternoon 午后暖阳（0.08）、dusk 傍晚暮色（0.55）、evening 夜晚灯火（0.88）、midnight 深夜月光（1.0）。
  - 每个时段定义天空上/下色、雾色、半球光天色/地色、方向光色、方向光强度、半球光强度与夜间因子。
- 10 天气环境参数 `WEATHER_ENV`：光照倍率、雾 near/far、粒子类型/数量/速度/透明度、色调混合。
  - 雨/小雨/雷雨 → 雨丝粒子（120 / 230 / 340 条 LineSegments，雷雨最暗且雾距 10–34）；
  - 雪 → 飘雪 Points 220；大风 → 风叶 Points 95；酷暑 → 热气 Points 70；雾 → 无粒子但雾距 8–30。
- 3D 环境应用 `map3dApplyEnvironment(force)`：
  - 用 CanvasTexture 更新天空球渐变（顶部/地平线/雾色）；
  - 更新场景背景、雾、半球光与方向光颜色/强度，方向光角度随 7 时段变化；
  - 太阳球与月亮球按当前时段在天空两侧移动，夜间透明度切换；
  - 130 颗星星 Points 在夜间显示；
  - 夜间/雨天自动点亮 49 个地点灯球（`map3d.envLamps`，随夜间因子与雨雾天气调整透明度）；
  - 依据天气重建雨丝/雪/风叶/热气粒子并在 `map3dLoop` 中逐帧更新。
- 地图卡新增 `#mapEnvLine`（`3D 环境：时段 / 天气 · 调色板 · 粒子/能见度 · 夜间灯光状态`），天气切换后即时刷新。
- `YJSP_V324` 导出：`envState() / envPalettes() / weatherEnv() / applyEnv() / particles() / envSceneInfo()`。

## 27. 3.24.0 文案审计与修正

- 邸名统一：自宅地点与剧情统一用「野獃邸」；终端 agent harness 统一用「野獸邸」。修正 `LOCATION_STORIES.home` 的「野獣邸」及聊天指令提示里的「终端「野獣邸」」。
- 过时数据修正：README / OPB 中的 43 地点 / 旧 8 地点相关说明更新为 49 地点；OPB 音频说明更新为 229 个音频（223 语音 + 2 常驻曲 + 4 乐队 BGM）已打入 APK、远端仓库不收录音频目录。
- 显示优化：3D 地点标签使用 `name` 去掉「」招牌后缀的短名，避免“音游专门店「RHYTHM」”等长名称被 10 字截断成半个招牌。

## 28. 3.24.0 测试

- 新增 `tests/test_ikskg_v3240_roads_environment.mjs`：14 项断言，覆盖 8 种道路等级、100 条边元数据、带权路线与雷雨耗时提升、48 目的地路线 UI/预览/前往、7 时段调色板、10 天气环境参数、粒子规格与夜间灯光。
- 全量回归：27 套共 568 项断言 pass；音频检查 223 语音 + 6 曲目 pass；主题审计 white=0 / lowContrast=0 / errors=0。

## 29. 3.25.0 地图拖动逻辑优化

- 3D 旋转归一化：水平拖动按画布宽度换算（约 2.8 rad / 画布宽），垂直拖动按画布高度换算（约 1.8 rad / 画布高），俯仰角限制 0.18–1.48 rad；小屏不再过快、大屏不再过慢。
- 3D 平移修正：
  - 修正此前纵向平移反向的问题；拖动向下时目标点沿视线前方移动，拖动向右时目标点沿右方向的反方向移动。
  - 平移速度按相机高度与画布高度换算（`radius * 0.00376 * 220 / canvasHeight`），不同屏幕尺寸拖动距离与画面移动一致。
- 拖动手势与惯性：
  - 单指 / 左键旋转，右键 / Shift+拖动平移；双指按距离比例缩放（每帧限速 0.78–1.28，指数 0.9 平滑）并用双指中点平移。
  - 记录平滑速度；松手后旋转/平移惯性按指数衰减，速度低于阈值停止；双指手势松手不触发惯性。
  - 任意多指手势期间标记 `gestureHadPinch`，松手时不再误触地点点击；点击选择阈值改为移动小于 9px 且耗时小于 600ms。
  - 指针捕获、`pointercancel`、`lostpointercapture` 统一清理；拖动中 `#mapCanvas.map-dragging` 光标为 grabbing；禁用长按菜单、文本选择与滚动穿透（touch-action none、overscroll-behavior contain）。
- 2D 回退地图新增拖动机制：
  - 单指 / 左键拖动平移（带边界约束与松手惯性）；双指缩放 + 中点平移；滚轮以指针位置为中心缩放（1x–4x）。
  - 平移/缩放状态保存在 `map3d.map2d = {scale, ox, oy}`；「重置视角」按钮同时重置 3D 角度与 2D 缩放/偏移。
  - 2D 地图使用环境调色板背景与夜间文字色，按缩放级别显示全部地点名（缩放 ≥1.45 时），低缩放只显示当前地点与相邻地点名，减少拥挤。
- 新增 `YJSP_V325` 控制台接口：`viewState() / resetView() / pan(dx,dy) / zoom2dAt(f,x,y) / clamp2d()`。
- 新增 `tests/test_ikskg_v3250_map_drag.mjs`：8 项断言，覆盖触摸样式与拖动状态、拖动视图变化与防误触、惯性衰减、重置视角、3D 平移方向、2D 缩放辅助与滚轮缩放。

## 30. 3.25.0 测试

- 全量回归：28 套共 576 项断言 pass；音频检查 223 语音 + 6 曲目 pass；主题审计 white=0 / lowContrast=0 / errors=0。

## 31. 3.26.0 程序化材质图集与高面数建模

- 16 种程序化材质图块 `MAP_ATLAS_KINDS`：`plain / brick / wood / roof / plaster / stone / foliage / water / sand / fabric / metal / glass / dirt / neon / tile / asphalt`。
  - `map3dDrawKind()` 用 Canvas 2D 绘制 64×64 灰度纹理（砖缝、木纹、瓦片、灰泥噪点、石块、树叶、水波、沙粒、条纹布、拉丝金属、玻璃反光、泥土、霓虹网格、棋盘地砖、沥青裂纹）。
  - `map3dKindTexture(kind)` 为运行时模型提供 16 张可平铺缓存贴图；`map3dAtlasTexture()` 生成 256×256（4×4）图集供 GMB2 烘焙使用。
  - `map3dAutoKind(color, emissive)` 按颜色与自发光自动推断材质：暖白墙→plaster、砖红/暗紫建筑→brick、棕木→wood、橙棕屋顶→roof、绿→foliage、蓝→water、沙黄→sand、灰石→stone、深灰→metal。
  - `map3dMat(color, emissive, opacity, kind)` 自动挂贴图并在 `material.userData.atlasKind` 记录材质种类；`map3dBox/Cyl/Sphere` 按尺寸缩放 UV 实现纹理重复。
- 几何细分与高面数辅助：
  - `map3dCyl` 默认分段 12→16，粗半径小分段自动提升（6→10、8→14、16→20）；`map3dSphere` 大球 12×10→18×14，小球 12×8。
  - 新增 `map3dChamferBox`（圆角+2 段倒角 ExtrudeGeometry）、`map3dPitchedRoof`（双坡瓦屋顶 + 屋脊 + 檐口木板）、`map3dTree`（树干 + 四层多球树冠）、`map3dLampPost`（石基 + 金属灯杆 + 发光灯球 + 灯罩）。
- 默认 49 地点建模规模（`YJSP_V326.totalModelStats()`）：
  - 顶点 223,316、三角面 171,562、网格 2,256 个、带材质贴图网格 1,600 个、材质类别 13 种。
  - 抽样：home 4,979 顶点 / 2,888 三角面、school 7,945 / 3,840、livehouse 5,123 / 3,596、forest 7,617 / 9,880、beach 3,020 / 3,562、shrine 5,087 / 2,280、theater 5,621 / 4,456。
- 精细结构：
  - 所有建筑：圆角檐口、正面木框亮窗 + 窗台 + 窗棂、门前双盆栽、侧墙空调外机与风扇、落水管、门前路灯。
  - 学校：钟楼 + 表盘 + 指针 + 旗杆旗帜 + 三层台阶；图书馆：四立柱 + 柱头柱础 + 门楣 + 三级台阶；健身馆：玻璃幕墙 + 金属框架 + 杠铃片招牌。
  - 咖啡店：条纹遮阳篷（6 片织物）+ 双立柱 + 两张圆桌 + 四把椅子；书店/杂货铺：书架、货架木板、书堆；拉面屋：三张吧台凳 + 吧台 + 半透明蒸汽球。
  - 街机厅：霓虹半圆拱门（两层）+ 立柱 + 复古机台屏幕；车站：双坡雨棚 + 四根立柱 + 双轨 + 站台底座。
  - 神社：一对石灯笼（基座/柱/灯室/屋顶）+ 绘马架 + 注连绳 + 三枚纸垂 + 三级石阶；河堤：拱桥 + 桥面 + 细分水面 Plane(12×8) + 树木芦苇。
  - 公园：喷泉石环 + 水面 + 水柱 + 水球 + 树木花丛；温泉：石环池沿 + 水面 + 7 块十二面体岩石 + 半透明蒸汽球 + 后方木栅栏。
  - 海滩：三层半圆浪花 + 椰树树干与 5 片叶子 + 大遮阳伞 + 贝壳；森林：新增 5 棵多球树 + 5 块岩石 + 4 朵蘑菇；茶沢山：4 座岩峰 + 灌木 + 5 段登山石阶 + 20 分段主峰。
  - 音乐街：Livehouse 桁架 + 3 盏舞台灯 + 双音箱；唱片行木箱 + 4 张黑胶圆环与彩芯 + 圆盘灯牌；古着屋挂衣杆 + 4 件衣服；小剧场 3 张海报 + 6 段红绒幕布。

## 32. 3.26.0 GMB2 烘焙格式

- GMB2 在 GMB1 基础上增加每顶点 UV（`V * 2 * 4` 字节），文件头仍为 `GMB1` magic，版本号写 2；`mapBakedParse` 按版本读取，旧 GMB1 无 UV 仍可加载。
- `mapBakeBuildChunk` 遍历模型时读取材质 `atlasKind`（无则按颜色自动推断），把 UV 的重复部分 `fract` 后映射到 16 格图集（每格留 2% 内边距），保存顶点色 + 图集 UV。
- `mapBakedLoad` 为 GMB2 网格设置 `uv` 属性并挂 `map3dAtlasTexture()`，仍使用单 Mesh 顶点色 Lambert 材质，保持 1 区块 1 次绘制调用；`mesh.userData.bakedFormat = 'GMB2'`。
- 默认地图烘焙结果：1 区块 / 223,316 顶点 / 514,686 索引 / 49 图块范围 / 11,885,488 字节（约 11.3 MB）。
- `bakeChunk` / `bake_loaded` 返回值新增 `format: 'GMB2'`、`atlasKinds: 16`；`YJSP_V326.bakedInspect(cid)` 可查询烘焙网格格式、UV、图集尺寸与顶点/索引数。

## 33. 3.26.0 建模版本升级提示

- 默认地图新增 `modelVersion: 2`、`modelDetail: 'GMB2-atlas-v2'` 与 feature `detailed-models-3.26`。
- `isOldDefaultModelMap()` 检测默认地图 manifest 缺少 `modelVersion >= 2`；地图卡 `#mapUpgradeNote` 对旧建模地图显示「3.26.0 已升级为高面数精细建模 + GMB2 材质图集烘焙」并提示点击重建；按钮文案根据旧布局/旧建模显示「升级为自然街区布局」或「重建为精细建模地图」。
- `rebuildDefaultMapWorld()` 写入 `manifest.modelVersion = 2` 与 `modelDetail = 'GMB2-atlas-v2'`，重建时重建 GMB2 烘焙并保留当前地点。

## 34. 3.26.0 测试

- 新增 `tests/test_ikskg_v3260_detailed_models_gmb2.mjs`：11 项断言，覆盖 16 种材质图集与缓存、49 地点总顶点/面数/网格数、抽样地点面数、各地点材质推断、GMB2 烘焙顶点/索引/图集、加载网格 UV/顶点色/256 图集、旧建模提示与一键重建保留当前地点。
- 全量回归：29 套共 587 项断言 pass；音频检查 223 语音 + 6 曲目 pass；主题审计 white=0 / lowContrast=0 / errors=0。
