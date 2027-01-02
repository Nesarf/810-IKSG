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
