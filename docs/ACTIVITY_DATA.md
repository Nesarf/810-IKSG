# 810 IKSG 活动、自主行动与音乐街口径补充（v3.18.0）

配合 `docs/SYSTEMS_DATA.md`（约会 / 礼物 / 节日 / 音乐街 / 天气 / 备份）与 `docs/EROTIC_DATA.md`（成人玩法），本文件记录先輩活动 / 自主行动 / 持续活动 / 约会场景与音乐街演出的字段口径。

## 1. 先輩当前活动与自主行动

- `stats.activity`：先輩当前活动显示名（如 喝红茶 / 打音游 / 被后辈摸头 / 约会 / 与后辈做爱），由 `setSenpaiActivity(name)` 设置；`ACTIVITY_DEFS` 为各活动定义（`dur:[min,max]` 随机持续时间分钟、`venue` 偏好地点）；无对应定义时回退「喝红茶」。
- `stats.activitySetAt` / `stats.activityUntil`：本次活动设置时刻与预计结束时刻（毫秒时间戳）；`activityUntil` 属于先輩自主活动时间窗，**不是**玩家即刻行动的持续时间（即刻行动口径见 `docs/EROTIC_DATA.md` §1.1）。
- `stats.autoNextAt` / `stats.lastAutoAction`：下一次自主行动时刻与最近一次自主行动记录（`{label, activity, parts, text, at}`）；自主行动引擎按当前活动随机触发并改数值、写日志、部分会发聊天消息；未接入模型时暂停。
- 与活动联动的地点同步：`stats.senpaiSync = {locId, at, until, follow, source, label, reasonLabel}` 记录先輩位置同步来源与截止时间；`stats.lastMapSync = {from,to,fromName,toName,source,label,at,moved}` 记录玩家/双人最近地图同步。
- 聊天联动：`stats.lastChatBoost` 记录最近一次聊天加速活动的 `{label, at}`。

## 2. 持续活动 `stats.ongoing`

- 仅显式持续入口创建：`INTIMATE_ACTIONS` 5 个持续爱抚、约会（45 分）、聊天邀请（15 分）、先輩邀请、显式 `startOngoingActivity`；即刻一般/地点行动**不创建**。
- 字段：`{id, label, activity, source, startedAt, endsAt, durationMin, perMin, perMinText, tickAt, milestones}`。
  - `durationMin` / `endsAt`：持续分钟数与结束时间戳；`perMin`：每分钟属性增量映射（mood/desire/favor/energy/trust/possess）；`perMinText` 人类可读文本。
  - `milestones`：已触发的 25% / 50% / 75% 进度里程碑记录；`tickAt`：上次结算时间。
  - `stats.ongoingDoneCount` / `stats.ongoingTotalMin` / `stats.lastOngoingDone`：累计完成次数、累计分钟、最近完成摘要；完成时信赖 +1 / 好感 +1，并触发继续/成就判断。
- 先輩邀请 `stats.invite`（`#inviteCard`）：`{actionId,label,activity,line,durationMin,createdAt,expiresAt}`，限时 5 分钟，接受后创建持续活动（`source='先輩邀请'`），婉拒影响心情/信赖。

## 3. 约会场景图与回忆相册（3.18.0）

- 约会进行中 `renderDateExtras` 根据当前地点（`mapCurrent().type`）匹配 `LOCATION_SCENE_MAP`：森林 `event_forest.webp`、茶沢山 `event_mountain.webp`、海滩 `event_beach.webp`、Livehouse `event_livehouse.webp`、温泉 `event_yukata.webp`、小剧场 `event_theater_venue.webp`；显示于约会面板 `#dateSceneImg`，无映射地点自动隐藏。
- 约会完成 `completeDateItinerary` 写入回忆 `stats.dateMemories[]`：新增 `img` 字段 = 最后所在约会地点的场景图路径（无映射为空字符串）；原有 `id/at/date/title/stops/names/rating/score/branches/reroutes/nightEscort/outfit/text` 保持不变。
- 回忆相册按钮 `#dateMemories button[data-date-memory]`：若记忆带 `img` 则显示 30×20 场景缩略图 + 评分/标题；点击回看通过 `showStory('约会回忆 · …', text, m.img)` 在剧情卡 `#storyImg` 显示大图。
- 约会面板场景图与剧情卡图片都来自画廊事件卡（`assets/www/gallery/event_*.webp`），不额外增加包体。

## 4. 音乐街演出 BGM 与舞台色（3.17/3.18）

- `MUSIC_BANDS` 4 队：`shimokita_boys`（舞台强调色 `#ffd400`）、`shelter_girls`（`#ff5c96`）、`chasawa_blues`（`#7ad0ff`）、`neon_noise`（`#b48cff`）；音乐卡打开时设置 CSS 变量 `--band-accent`，标题、边框与强调色随当前/上一场乐队变化。
- 音乐卡提示 `#musicSceneHint`：演出中显示「演出中 · 乐队名」，演出结束显示「上一场 · 乐队名」，无演出时显示「乐队与地下音乐」。
- 演出 BGM：`stats.liveShow.bgmTrack`（3.21.0 起优先使用 `BAND_BGM_TRACKS` 四支乐队专属 OGG：`band_shimokita_boys.ogg` / `band_shelter_girls.ogg` / `band_chasawa_blues.ogg` / `band_neon_noise.ogg`，缺失时回退 `INMU-KING.mp3` / `YAJU-U.mp3`，循环，音量 0.32）；`stats.liveShow.bgmOn` / 全局 `liveShowBgmOn` 由「音乐：开 / 静音」按钮切换；离开 Livehouse 自动停止并释放 `Audio`。
- 演出状态 `stats.liveShow` 其余字段见 `docs/SYSTEMS_DATA.md` §4；`YJSP_V318` 导出 `bandAccents / dateScene / renderDate`。

## 5. 场景图映射汇总（`LOCATION_SCENE_MAP`）

| 地点类型 (`type`) | 场景卡 id | 图片 | 说明 |
| --- | --- | --- | --- |
| forest | forest | `gallery/event_forest.webp` | 森林的午后（坐姿溪边、ISLANDERS 白 T） |
| mountain | mountain | `gallery/event_mountain.webp` | 茶沢山山顶（叉腰遮阳远眺） |
| beach | beach | `gallery/event_beach.webp` | 夏日海滩（湖蓝比基尼 + 白细带 + 白色细跟凉鞋） |
| livehouse | livehouse | `gallery/event_livehouse.webp` | 下北沢ライブハウス（先輩在观众席应援） |
| onsen | yukata | `gallery/event_yukata.webp` | 温泉旅馆的傍晚（浴衣） |
| theater | theater_venue | `gallery/event_theater_venue.webp` | 下北沢小劇場外观（空镜） |

## 6. 相关测试

- `tests/test_ikskg_v3180_date_media.mjs`：约会进行中 `#dateSceneImg` 匹配当前约会地点、完成回忆 `img` 与缩略图、点击回忆回看显示场景大图；Livehouse 乐队强调色与「演出中 / 上一场 · 乐队名」提示。
- 历史相关：`tests/test_ikskg_v370_festival.mjs`（约会 2.0 / 评分 / 相册）、`tests/test_ikskg_v3110_music_scene.mjs`、`v3120_music_deep.mjs`、`v3170_story_scenes.mjs`。
