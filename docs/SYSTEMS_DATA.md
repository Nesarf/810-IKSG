# 810 IKSG 非成人系统数据口径（v3.13.0）

本文件与 `docs/EROTIC_DATA.md` 配套，记录约会、礼物、节日、音乐街、天气 / 季节、存档备份等系统的字段、单位、公式与写入点；所有数值均为本地单机（`localStorage`）游戏数据。

## 1. 约会行程与评价

- 计划：`stats.datePlan`（2–4 个地点 id 数组，来自 `autoPlanDateStops` / 手动 `addDateStop` / `clearDatePlan`）。
- 进行中：`stats.date = { active, stops, index, branches, reroutes, nightEscort, ... }`；`index` 为已到达 / 下一站的索引（0 起），每到达一站 `dateGoNextStop` / `onDateStopReached` 推进并发放该站天气与地点奖励；约会中地点行动收益 ×1.5。
- 分支 `DATE_BRANCHES`（`gentle` / `tease` / `photo`）：每站三选一，`chooseDateBranch(id)` 写入 `stats.date.branches[]` 并立即结算分支效果；分支会进入最终评分。
- 天气改道：雨 / 雷雨 / 雪天户外站，下一站改道至室内并由 `dateMaybeReroute` 记录 `reroutes` 次数。
- 夜间送回家：完成时本地小时 ≥19 或 <5 则 `nightEscort=true`，否则白天告别。
- 完成评分（`completeDateItinerary`）：
  `score = 60 + stops.length * 8 + branches.length * 6 + reroutes * 2 + (nightEscort ? 5 : 0) + Σ(每个合法分支 +4)`；评价 `S ≥100 / A ≥90 / B ≥80 / 其余 C`。
  完成奖励：好感 +120、心情 +10、信赖 +5、占有欲 +3、零花钱 +400（另有各站奖励）。
- 回忆相册：`stats.dateMemories[]` 每条 = `{id, at, date, title, stops, names, rating, score, branches, reroutes, nightEscort, outfit, text}`；最多保留最近 30 条（新增时超出弃最旧）；`settings.memories[]` 另外记录文字版记忆（最多 30 条）。

## 2. 礼物店与图鉴

- 资金：`stats.yen`（初始 3000 円 = `GIFT_START_WALLET`）；每日零花钱 +1200 円（`GIFT_DAILY_ALLOWANCE`，`stats.dailyAllowance={day,amount,at}` 防止重复领取）；约会完成另 +400 円。
- 礼物目录 `GIFT_CATALOG` 13 件，字段：`id/name/price/tag/love/dislike/fx{mood,favor,trust,possess,desire}/line`；标签 `GIFT_TAGS`（茶 / 美食 / 音游 / 技术 / 运动 / 浪漫 / 甜点 / 可爱 / 温泉 / 轻浮）；`dislike` 礼物（陌生香水）扣心情 / 信赖。
- 购买与赠送：`buyGift(id)` 扣 `yen` 入 `stats.gifts[id]`；`giveGift(id)` 每日最多 `GIFT_DAILY_LIMIT = 5` 件；同一礼物当天第 2 件起收益减半；写入 `stats.giftStats = {todayDay, todayCount, given, loved, ...}` 与 `stats.giftCodex`（收集图鉴）。
- 先輩每日心愿礼物：`senpaiWishForToday()` 每日一件；`giftWishSend()` 每日一次，送礼后回赠「手写书签」，好感 +15、信赖 +2。
- 礼物对话 / 记录：送礼同时写入先輩记忆与聊天 / VN 文本。

## 3. 五大节日（`FESTIVAL_DEFS`）

| id | 日期（MM-DD，本地） | 结构字段 |
| --- | --- | --- |
| `newyear` | 01-01 至 01-03 | 节日名、赠礼 `giftName/giftFx`、限定约会 `dateText/dateFx`、换装头像 `outfit`、初诣抽签 |
| `valentine` | 02-14 | 同上 |
| `summerfest` | 07-20 / 07-21 / 08-15 | 换装 `event_yukata`（与海滩比基尼区分） |
| `birthday` | 08-10 | 同上 |
| `christmas` | 12-24 / 12-25 | 同上 |

- 每日状态 `festivalState()` 按 `festivalDateKey()` 存当日领取记录（`giftClaimed` / `dateDone` / `dressDone` / `omikuji` 等，跨日重置）；赠礼 / 限定约会 / 换装 / 抽签均只能各领一次，奖励写入 stats / 日志 / 剧情卡 / VN。
- 测试日期可通过 `window.YJSP_V37.setTestDate('YYYY-MM-DD')` 固定。

## 4. 音乐街（`MUSIC_BANDS / MUSIC_LYRICS / MUSIC_SETS / RECORD_CATALOG / VINTAGE_CATALOG`）

- 乐队 4 支：`shimokita_boys`（ガレージロック）、`shelter_girls`（パンク）、`chasawa_blues`（ブルース）、`neon_noise`（シンセポップ）；每队 3 首曲目 + 3 句歌词（`MUSIC_LYRICS`）。
- 演出状态 `stats.liveShow = {active, done, bandId, bandName, genre, songs[3], song, hype, lastLyric, startedAt, finishedAt, ticketNo, fansGain, photoTaken, signedBought}`。
  - 开演 `startLiveShow()`：按 `wxHash32(today + '|band|' + shows) % 4` 选队；`live_show` 地点行动或音乐卡按钮触发。
  - 推进 `advanceLiveShow()`：每次 `hype += 24 + (wxHash32(today|hype|song|hype) % 9)`（封顶 100），`song += 1`，当次好感 +2 / 心情 +2 / 性欲 +2；每步显示歌词并写 VN 舞台台词。
  - 第 3 首结束：`done=true`，`mc.shows += 1`，`seenBands[bandId]=true`，粉丝度 `fansGain = ceil(hype/5) + (套装 ? 5 : 0)`，累加到 `mc.bandFans[bandId]` 与 `mc.totalFans`；`mc.tickets += 1`，票根号 `SHM-%04d` 写入 `mc.lastTicket={no,bandId,bandName,date,hype,at}`；奖励好感 +12 / 信赖 +6 / 心情 +10（同队套装生效时 +17 / +9 / 粉丝度追加 +5）。
- 合影 `takeShowPhoto()`：需 `lastShow.done && !photoTaken`；每次演出 1 张，写入 `mc.photos[]={bandId,bandName,caption,hype,at}`；好感 +8（套装生效 +10）、占有欲 +3、心情 +2。
- 签名纪念盘 `buySignedRecord()`：需演出完成且未购买，1400 円；写 `mc.signed[bandId]`；好感 +18、心情 +8、信赖 +4、占有欲 +4。
- 唱片 `RECORD_CATALOG` 4 张（1000 / 1200 円），古着 `VINTAGE_CATALOG` 4 件（650–980 円）；`buyMusicItem(kind,id)` 扣 `yen`、写 `mc.records` 或 `mc.vintage`、应用物品 `fx`（购买即得）、已收藏不可重复。
- 图鉴套装 `MUSIC_SETS` 4 套（每队 LP + 同队古着）：第二件购入完成套装时额外好感 +10 / 信赖 +5 / 心情 +5；之后该队演出完成额外 +5 好感 / +3 信赖 / +5 粉丝度（`hasMusicSet(bandId)`）；`ownedMusicSets()` 返回已集齐 bandId 列表。
- 音乐街面板 `#musicSceneCard` 显示：唱片 / 古着 / 演出 / 小剧场 / 票根 / 粉丝度 / 合影 / 签名盘 / 套装进度；`#musicCollectionLine` 汇总以上计数。
- 小剧场：`mc.theaterShows` 计数，首次看小剧场演出额外好感 +5；`theater_show` / `theater_backstage` 属即刻地点行动（无持续时间）。
- 控制台：`YJSP_V311`（bands/records/vintage/collection/startShow/advanceShow/buy/state/weatherSynergy）、`YJSP_V312`（lyrics/sets/hasSet/photo/buySigned/tickets/photos/fans）。

## 5. 天气、季节与时段

- 季节：按本地月份划分春夏秋冬；天气 10 种：`sunny / cloudy / drizzle / rain / storm / snow / fog / wind / heat / cold`（`WEATHER_DEFS`）；7 个时段（清晨 / 上午 / 中午 / 下午 / 傍晚 / 夜晚 / 深夜）。
- 天气由 `weatherFor(date)` 按日期确定性生成（或 `setWeatherOverride` 覆盖）；`weatherLocEffect(loc)` 给地点行动一次性心情 / 精力修正并写入结果文本；`weatherStopMult(loc)` 用于约会到站奖励倍率。
- 天气地点联动 `weatherPlaceSynergy(locType)`（3.11.0）：`rain/storm` × Livehouse / 小剧场 → 好感 +2 / 信赖 +1；`snow/cold` × 温泉 → 心情 +3 / 信赖 +2；`heat` × 海滩 → 心情 +2 / 性欲 +1；`sunny` × 山顶 → 心情 +2 / 好感 +1；`sunny/heat` × 森林 → 精力 +2 / 心情 +1。仅在地点行动结算时追加一次。
- 天气 UI：`weatherFor()` 驱动天气氛围、地图行、首页小报；测试可 `YJSP_V33.setWeather('sunny'|'auto')`。

## 6. 音乐街 / 行动模式与数据边界

- 一般行动与地点行动：`mode='instant'`，无 `durationMin` / `perMin` / `endsAt`，不创建 `stats.ongoing`；详见 `docs/EROTIC_DATA.md` §1.1。
- 持续行动：仅 `INTIMATE_ACTIONS`、约会、聊天邀请、先輩邀请与显式 `startOngoingActivity`；`stats.ongoing = {id,label,activity,source,startedAt,endsAt,durationMin,perMin,perMinText,tickAt,milestones}`。

## 7. 存档自动备份轮换（3.13.0）

- 存储键：`yjsp.backups.v1`（数组，最多 5 份，新在前）；`yjsp.backup.autoDay`（上次每日自动备份的本地日期，防止同一天重复触发）。
- 每份备份 = `{at, reason, version, chars, payload}`；`payload` 与 `exportSave()` 相同格式 `yjsp-save-v1`：`{format, version, exportedAt, settings(已去除 API Key), stats, chat, codex}`。
- 触发：每日首次启动 `autoBackupOnInit()` → reason `每日自动备份`；点击「立即备份」→ `手动备份`；点击「导入存档」前自动生成 `导入前自动备份`。
- 轮换：每次写入 `unshift` 后 `slice(0,5)`，超出 5 份自动丢弃最旧。
- 恢复：`restoreSaveBackup(index)` 调用 `importSave(payload)`；备份无 API Key 时保留当前本地 `settings.aiKey` / provider key；恢复后显示 `saveIoResult` 与日志。
- 设置页 UI：`#btnBackupNow`、`#selBackup`、`#btnBackupRestore`、`#backupInfo`；`YJSP_V39` 导出 `backupNow/backups/restoreBackup/autoBackup/renderBackups`。
- 限制：备份存于 `localStorage`，受浏览器 / WebView 配额限制；不会上传云端，也不写入导出 JSON 的 API Key。

## 8. 测试

- `tests/test_ikskg_v3130_backups.mjs`：每日自动备份一次、备份 payload 去 Key 与格式、6 份轮换为最新 5 份、恢复保留本地 API Key、UI 选项 / 按钮 / 导入前自动备份。
- 其余系统测试：v330（天气 / 礼物 / 约会 / 开关）、v370_festival（节日 / 约会 2.0 / 心愿 / 聊天联动）、v3110_music_scene / v3120_music_deep（音乐街与演出深化）。
