# 810 IKSG 色色行动与做爱数据口径（v3.11.0）

本文件是游戏内成人玩法的**数据字典与口径说明**：记录每个字段归属哪一层、单位/范围、实际含义、写入与消费位置。
所有数值都是本地单机模拟数据（`localStorage`），用于 UI 显示、游戏内奖励与图鉴，不代表现实生理测量。
对应实现集中在 `assets/www/app.js`：`newSexEvent` / `sexStep` / `finishSexEvent` / `renderSexPanel` / `renderSexLibrary`、`INTIMATE_ACTIONS`、`lustPlayState` / `lustOnSensitiveTouch` / `lustStart` / `lustTryOrgasm` / `lustTick` / `lustRespondContinue`、`enterLustState` / `lustHold` / `lustLeave` / `lustCatch` / `lustHelp` / `lustWait` / `lustWatch`。
测试口径见 `tests/test_ikskg_v3110_erotic_data.mjs`。

## 0. 持久化与门禁

| 存储键 | 所属 | 内容 |
| --- | --- | --- |
| `yjsp.stats.v1` | `stats` | 全局状态：`desire`、`lustPlay`、`lust`、`lastOrgasm`、`lustPlayTouch`、`lastOutfitFantasy`、`lastActionResult`、`sex`（进行中的单次事件）等 |
| `yjsp.sex.v1` | `sexLib` | 已完成做爱事件的累计库：`lifetime`、`development`、`creampieDays` |
| `yjsp.settings.v1` | `settings` | `sexAllowed` 成人开关等 |

- `settings.sexAllowed`：用户总开关；关闭时所有色色 UI 隐藏、进行中的 `stats.sex` 中止、`lust` / `lustPlay` 入口被门禁拦截。
- `sexAllowedNow()`：同时检查开关与当前角色卡（`activeCard === 'senpai'`）。
- `canIntimacy()`：关系/知音/恋人/ confessed 等亲密度门禁，决定「做爱」与「色欲缠身」常规入口。
- `adultPackReady()`：本地编译的成人内容包（`ADULT_PACK.scenes`，由地图/成人构造流程产出）是否就绪；`startSexEvent` 需要该包就绪。

## 1. 行动分类与数据归属

| 类别 | 定义位置 | mode | 数据含义 |
| --- | --- | --- | --- |
| 一般行动 | `GENERAL_ACTIONS` | `instant` | 点一下立即结算；结果写入 `stats.lastActionResult`（source=`general`）。其中 `touch_chest / touch_hip / touch_thigh / touch_crotch` 为 `intentionalSensitive:true`，带 `part`（部位名）与 `activity`（先輩持续活动文案），结算后调用 `lustOnSensitiveTouch('intentional')`。其余普通行动带 `acc`（0–1 概率），按 `acc` 随机触发「不经意碰到敏感带」。 |
| 地点行动 | `LOCATION_ACTIONS` | `instant` | 按当前地点 `type` 取列表；有 `event:'sensitive'` 的行动（如自宅「一起发呆」、温泉「擦背」、海滩「沙滩休息」）结算后也会调用 `lustOnSensitiveTouch('location')`。结果写入 `stats.lastActionResult`（source=`location`）。 |
| 持续爱抚 | `INTIMATE_ACTIONS` | `ongoing` | 每个行动含 `tier`（解锁所需性欲下限）、`durationMin`（持续分钟）、`perMin`（每分钟增加的属性）；`startOngoingActivity` 以 `id:'lust_'+id`、`label:'持续爱抚 · '+label`、`activity:'被后辈爱抚'`、`source:'持续爱抚'` 写入 `stats.ongoing`。详见第 2 节。 |
| 单次做爱事件 | `stats.sex` | 事件面板 | 见第 3 节。 |
| 累计做爱库 | `sexLib` | 持久化 | 见第 4 节。 |
| 色欲缠身（旧阶段） | `stats.lust` | 阶段状态 | 见第 5 节。 |
| 持续爱抚阶段机 | `stats.lustPlay` | 状态机 | 见第 2 节。 |

### 1.1 即刻行动没有持续时间（3.11.1 口径）

一般行动（`GENERAL_ACTIONS`）与地点行动（`LOCATION_ACTIONS`）全部是**即刻行动**：

- 数据字段只有一次性数值（`mood` / `desire` / `favor` / `acc` / `event` 等）；数据层强制 `mode='instant'`，不携带 `durationMin` / `perMin` / `endsAt`。
- 点击后立即结算一次并写 `stats` / 日志 / VN / `lastActionResult`；**不创建、不修改 `stats.ongoing`**，不启动持续 tick、里程碑、倒计时或完成奖励，也不会替换或提前完成已有的持续活动。
- 保留一次性的场地联动（`syncActionVenue` / `syncSenpaiTo`）、`maybeAutoOutfit` 与地点故事 / 对话触发。
- `setSenpaiActivity(a.activity)` 维护的是先輩当前活动状态（`stats.activity` 与 `stats.activityUntil` 属先輩自主状态，自有 5–15 分钟时间窗，不是玩家行动持续时间）。
- 持续行动只有明确带 `durationMin` / `perMin` 的入口：`INTIMATE_ACTIONS` 的 5 个持续爱抚、约会（45 分）、聊天邀请（15 分）、先輩邀请、以及显式的 `startOngoingActivity` 调用。

## 2. 性欲、阈值与持续爱抚阶段

- `stats.desire`：**性欲值**，范围 0–300（`clampDesire`）；常态上限约 100，超过 100 后仍可继续上升（用于解锁/阶段判定）。服装 `mods.desire`、地点/行动、时间流逝、礼物等都会改它。
- 阈值：`lustTier()` 返回 0（≤100）/ 1（>100）/ 2（>150）/ 3（>200）。
- `lustOnSensitiveTouch(kind)`：当 `desire > 100` 且尚未解锁时，把 `lustPlay.instantUnlocked=true`、`unlockedAt=Date.now()`、`unlockKind=kind`（`intentional` / `location` / `accidental` 等），并记录 `stats.lustPlayTouch={at,kind}`；解锁 `chest_play / nipple_play / hip_knead`。`kind` 说明触发来源，不改变解锁结果。
- `INTIMATE_ACTIONS` 数据表：

| id | 名称 | tier | 时长(分) | perMin（每分钟） | 说明 |
| --- | --- | --- | --- | --- | --- |
| `chest_play` | 把玩胸部 | 100 | 10 | desire +1.2 / mood +0.3 / possess +0.2 | 持续揉抚 |
| `nipple_play` | 逗弄乳头 | 100 | 10 | desire +1.5 / mood +0.4 / possess +0.2 | 持续刺激 |
| `hip_knead` | 揉捏臀部 | 100 | 10 | desire +1.1 / mood +0.3 / possess +0.2 | 隔着衣服 |
| `vulva_caress` | 爱抚阴部 | 150 | 10 | desire +1.8 / mood +0.5 / possess +0.3 | 性欲 >200 时有概率触发高潮判定 |
| `gentle_caress` | 轻柔爱抚 | 0 | 5 | desire +0.2 / mood +0.4 / trust +0.2 | 高潮中/休息中唯一可继续的持续行动 |

`lustPlay` 字段（`stats.lustPlay`，由 `lustPlayState()` 初始化/补全）：

| 字段 | 类型/单位 | 实际含义 |
| --- | --- | --- |
| `instantUnlocked` | bool | 是否已因 `desire>100` 敏感带触碰而解锁即刻敏感区（永久保留，关成人开关时不生效） |
| `unlockedAt` | 时间戳 ms | 解锁时刻；0 表示未解锁 |
| `unlockKind` | string | 解锁触发来源（`intentional` / `location` / `accidental` 等） |
| `state` | enum | `idle`（空闲）/ `orgasming`（高潮中）/ `resting`（余韵休息）/ `pleading`（休息结束、等待后辈回应） |
| `orgasms` | 次数（累计） | 该阶段机累计触发的高潮次数（跨事件保留；`finishSexEvent` 只重置 state/activeAction，不清零） |
| `orgasmUntil` | 时间戳 ms | `orgasming` 结束时刻 = `lastOrgasmAt + 10000`（固定 10 秒） |
| `restUntil` | 时间戳 ms | `resting` 结束时刻 = `restStartedAt + restDurationMs` |
| `restStartedAt` / `restDurationMs` | 时间戳 ms / 毫秒 | 余韵休息开始时刻与时长；时长 = 30000 + (`wxHash32(orgasms + '|rest') % 30001`)，范围 30000–60000 ms |
| `activeAction` | string/null | 当前持续爱抚 id（`chest_play` 等）；进入 idle / 开始新行动 / 结束事件时更新 |
| `startedAt` | 时间戳 ms | 最近一次 `lustStart` 成功开始的时刻 |
| `pleadedAt` | 时间戳 ms | 最近一次休息结束并转入 `pleading` 的时刻 |
| `declinedAt` | 时间戳 ms | 最近一次在 `pleading` 选择「先休息」的时刻 |
| `lastOrgasmAt` | 时间戳 ms | 最近一次高潮触发时刻 |

- 高潮判定 `lustTryOrgasm(force)`：非强制时需 `desire > 200` 且 `wxHash32(orgasms|today|秒级时间) % 100 < 55`；触发后 `state='orgasming'`、`orgasmUntil=now+10000`、`orgasms+1`、`desire = max(150, desire-40)`，并写 `stats.lastOrgasm={at,until,count}`（`count` 与 `lustPlay.orgasms` 同步）。
- 状态推进 `lustTick(now, forcePlead)`：`orgasming` 到期 → `resting`；`resting` 到期 → 以 65% 概率（或 `forcePlead`）进入 `pleading`，否则回 `idle` 并清空 `activeAction`。
- `lustRespondContinue(agree)`：`pleading` 时同意 → 清空状态并调用 `startSexEvent({casual:true, placeName:当前地点})` 进入「意外缠绵」；拒绝 → `idle`、`activeAction=null`、`declinedAt=now`、`stats.mood -2`。
- 行动限制：`orgasming`/`resting` 期间仅允许 `gentle_caress`；`pleading` 期间禁止开始新的持续爱抚；其他持续行动需 `instantUnlocked` 且 `desire > tier`。
- 敏感带触碰（一般/地点行动的即时结算）：刻意触碰会把 `desire` 先升到峰值（`+25` 左右）再回落到峰值 −15 且至少高于原值；具体峰值与回落记录在行动结果与状态里。`stats.lastOutfitFantasy={id,reason,at}` 记录最近一次宅家连体衣拉链幻想（非独立数值系统，只用于冷却/文案）。

## 3. 单次做爱事件 `stats.sex`

字段由 `newSexEvent()` 与 `startSexEvent(opts)` 创建；`opts.casual` 标记意外缠绵，`opts.placeName` 记录地点名。

| 字段 | 类型/单位 | 初始值 | 实际含义与更新规则 |
| --- | --- | --- | --- |
| `active` | bool | true | 事件是否进行中；`finishSexEvent` 置 null 结束 |
| `startedAt` | 时间戳 ms | now | 事件开始时刻，用于计算事件分钟数；`lastTickAt` 记录最近一次 `sexStep` 时刻（时间戳 ms） |
| `round` | 整数（从 1 起） | 1 | 当前回合序号：每次高潮后 +1，代表「距离上次高潮后的新一轮」；不是高潮次数（高潮次数看 `orgasms`） |
| `position` | 字符串 | `正常位` | 当前插入体位：正常位/后背位/骑乘位/侧卧位/立位/浴室。高潮流体计数要求属于这 6 种阴道体位之一；骑乘位/后背位每步兴奋增量额外 +2 |
| `play` | 字符串 | `接吻` | 当前玩法：接吻/爱抚/口交/手交/乳交/素股/肛交/玩具/言语羞辱。决定兴奋增量 `playBonus`（4–10）与高潮时哪个出量字段 +ml；非插入玩法（口交/手交/乳交/素股/肛交）不触发阴道内射 |
| `condom` | 字符串 | `无套` | 避孕方式：`无套`（可内射）/`有套`（兴奋增量 -2 且高潮不内射）/`避孕药`（可内射；`creampieDays` 同样计入） |
| `climax` | 0–100（%） | 0 | **高潮进度（兴奋度）**：每次 `sexStep` 加 `7 + desire*0.14 + playBonus + (有套?-2:0) + rand(0..9) + (骑乘位/后背位?+2:0)`，封顶 100；达到 100 结算高潮后重置为 **12** |
| `peak` | 0–100（%） | 0 | 本次事件达到过的最高 `climax` 值，用于 `lifetime.peak` |
| `orgasms` | 次数 | 0 | 本次事件高潮次数；每次 `climax>=100` 时 +1 |
| `steps` | 次数 | 0 | 本次事件调用 `sexStep` 的累计次数（每次点「继续」+1，无论是否高潮）；结算写入 `lifetime.steps` |
| `squirt` | ml | 0 | 先輩本次事件累计潮吹量：每次高潮固定 +rand(15,45) ml；`play='玩具'` 时每步另有 50% 概率 +rand(2,8) ml |
| `creampie` | ml | 0 | 本次事件累计**阴道内射量**：仅在高潮时，且 `condom !== '有套'`、`position` 为 6 种阴道体位之一、`play` 不属于 `口交/手交/乳交/素股/肛交` 时 +rand(12,35) ml，并调用 `recordCreampieDay()` 记入当天日期 |
| `breast` | ml | 0 | 本次事件累计**乳交出量**：仅高潮时且 `play='乳交'` +rand(8,18) ml |
| `anal` | ml | 0 | 本次事件累计**肛交出量**：仅高潮时且 `play='肛交'` +rand(6,15) ml |
| `hand` | ml | 0 | 本次事件累计**手交出量**：仅高潮时且 `play='手交'` +rand(8,15) ml |
| `sumata` | ml | 0 | 本次事件累计**素股出量**：仅高潮时且 `play='素股'` +rand(6,14) ml |
| `oral` | ml | 0 | 本次事件累计**口交出量**：仅高潮时且 `play='口交'` +rand(8,15) ml（3.11.0 新增补齐） |
| `casual` | bool | false | 是否由「意外缠绵」/ `lustRespondContinue(true)` 触发 |
| `placeName` | string | `''` | 事件发生地点名（用于意外缠绵记录和日志） |

规则要点：
1. `round` / `orgasms` / `climax` / `peak` 是四个不同维度：`climax` 是 0–100 兴奋进度，`peak` 是本事件最高进度，`orgasms` 是达到 100 的次数，`round` 是当前第几回合（初始 1，每次高潮 +1）。
2. 各 `ml` 字段都是**单次事件累计值**，只在对应条件的高潮结算时增加（玩具的少量潮吹除外）；非插入玩法不会同时增加 `creampie`。
3. 避孕方式只影响高潮结算时的内射与兴奋增量，不改变其它出量计数；`有套` 不产生 `creampie`，`无套` 与 `避孕药` 都产生 `creampie` 并计入 `creampieDays`。

## 4. 累计库 `sexLib`（`yjsp.sex.v1`）

`lifetime`：

| 字段 | 单位/类型 | 实际含义 |
| --- | --- | --- |
| `events` | 次数 | 已结束的做爱事件总数（每次 `finishSexEvent` +1） |
| `minutes` | 分钟 | 每次事件 `max(1, round((now-startedAt)/60000))` 的累计值（最少 1 分钟） |
| `steps` | 次数 | 全部事件 `sex.steps` 之和（累计「继续」互动次数） |
| `casualEvents` | 次数 | `sex.casual === true` 的已结束事件数 |
| `orgasms` | 次数 | 全部事件高潮次数之和 |
| `squirt` / `creampie` / `breast` / `anal` / `hand` / `sumata` / `oral` | ml | 全部事件对应出量字段之和 |
| `peak` | 0–100（%） | 全部事件 `sex.peak` 的最大值（历史最高高潮进度） |
| `condoms` | 映射（无套/有套/避孕药 → 次数） | **按每次事件结束时最终选择**的避孕方式各计 1 次（不是每一步） |
| `positions` | 映射（体位 → 次数） | **按每次事件结束时最终选择**的体位各计 1 次 |
| `plays` | 映射（玩法 → 次数） | **按每次事件结束时最终选择**的玩法各计 1 次 |

`development`（8 项，0–100 的「熟练度/开发度」，只增不减，封顶 100；每次事件结束按固定公式增加）：

| 键 | 含义 | 每次事件增量公式 |
| --- | --- | --- |
| `口` | 口交熟练度 | `play='口交' → +8`；`play='接吻' → +3`；其它 `+0` |
| `乳` | 乳交熟练度 | `breast/5 + (play='乳交' ? 4 : 0)` |
| `膣` | 阴道熟练度 | `creampie/6 + orgasms*3` |
| `肛` | 肛交熟练度 | `anal/4 + (play='肛交' ? 5 : 0)` |
| `手` | 手交熟练度 | `hand/4 + (play='手交' ? 4 : 0)` |
| `素股` | 素股熟练度 | `sumata/3 + (play='素股' ? 4 : 0)` |
| `潮吹` | 潮吹熟练度 | `squirt/3 + orgasms*2` |
| `全身` | 综合熟练度 | `steps*0.5 + orgasms*2` |

`creampieDays`：日期字符串数组（`YYYY-MM-DD`，本地日）；每次高潮内射调用 `recordCreampieDay()` 记录当天，每天最多 1 条；**无套与避孕药的内射都计入**。累计 ≥20 个不同日期解锁隐藏成就 `no_pregnancy`（「你该不会是在期待先辈怀孕吧？」）。

- 清空（`resetSexLibrary` / 中枢按钮）会重置 `lifetime`、`development`、`creampieDays`，不影响 `settings` 与 `stats`。
- 性别/成人开关关闭时 `renderSexLibrary` 隐藏真实数据，仅显示「当前为『不可以色色！』，成人记录已隐藏」。

## 5. 旧「色欲缠身」阶段 `stats.lust`

用于 `!canIntimacy()` 且 `desire >= 100` 时的 0721 小事件（新 `lustPlay` 阶段机主要用于亲密关系/持续爱抚）。`enterLustState()` 创建：

| 字段 | 含义 |
| --- | --- |
| `phase` | `restless`（想找私密处）/ `blocked`（被后辈拉住离不开）/ `left`（已进私密空间 0721）/ `caught`（被抓包）；（`helped` 为旧版预留取值，当前流程完成后直接清空） |
| `startedAt` / `since` | 事件开始时刻 / 最近阶段切换时刻（`left` 后 120 秒自动 `lustWait`） |
| `targetId` / `targetName` | 选中的私密地点 id / 显示名（无可用地点时为 null / `附近的公厕隔音单间`） |
| `floorAt` | `blocked` 阶段的就地高潮截止时间戳（`lustHold` 时设为 now+60000；若有可用私密地点初始为 0；0 表示未设定） |
| `blockedAt` | 进入/刷新 `blocked` 的时刻 |
| `caughtAt` | `lustCatch()` 抓包成功的时刻 |

结算：`lustFloorClimax`（就地高潮：desire 回落到 `max(35, desire-70)`、mood+4、favor+120）；`lustWait`（自行解决：desire−55 保底 30、mood+2、favor+30）；`lustHelp`（帮助：desire−65 保底 25、mood+12、favor+600、写入回忆）；`lustWatch`（只看着：desire−40 保底 30、favor+20）。

## 6. 成就与字段对应

| 成就 id | 触发字段/条件 |
| --- | --- |
| `touch_intentional` | 一般/地点行动主动触碰敏感带（`intentionalSensitive`） |
| `touch_accidental` | 普通行动按 `acc` 概率触发不经意触碰 |
| `lust_overflow` | `desire` 超过常规满值 100 继续上升 / 进入色欲阶段 |
| `lust_floor` | `lustFloorClimax()`（衣物摩擦就地高潮） |
| `lust_solo` / `lust_caught` / `lust_help` | `lustWait()` / `lustCatch()` / `lustHelp()` |
| `sex_first` | `finishSexEvent()` 首次完成事件 |
| `sex_orgasm` | 事件内 `sx.orgasms >= 1` |
| `squirt` | 事件内 `sx.squirt > 0` |
| `creampie` | 事件内 `sx.creampie > 0`（无套或避孕药） |
| `no_pregnancy` | `sexLib.creampieDays.length >= 20`（不同日期） |

## 7. 3.11.0 审计发现与修正

| 问题 | 原状 | 修正 |
| --- | --- | --- |
| 口交缺少出量字段 | `sex` 与 `sexLib.lifetime` 没有口交量，玩法 `口交` 只能靠 `development.口` 间接体现 | 新增 `sex.oral`、`lifetime.oral`、`#sexOral` 与图鉴「口交 X ml」；口交流体只在高潮时 +rand(8,15) ml |
| 出量按步骤累积导致口径混乱 | 乳交/肛交/手交/素股每步就加 ml，不只是高潮；「出总量」语义不清 | 所有玩法出量改为**仅高潮结算**增加（玩具的少量潮吹除外）；口径统一为「本次事件累计出液量」 |
| 口交被误算为阴道内射 | `canCreampie` 排除列表缺少 `口交`，正常位+口交+无套会同时增加 `oral`（当时不存在）与 `creampie` | 排除列表加入 `口交`；非插入玩法（口/手/乳/素股/肛）一律不增加 `creampie` |
| 口开发度每次固定 +2 | `dev('口', (口交?8:2) + (接吻?3:0))` 导致每次事件都涨口开发度 | 改为口交 +8、接吻 +3、其它 +0 |
| 全身开发度口径依赖 `round` | `round*2 + orgasms` 把回合序号当互动量 | 改为 `steps*0.5 + orgasms*2`，并新增 `sex.steps` / `lifetime.steps` / 图鉴「互动 X 次」 |
| 意外缠绵没有累计计数 | `sex.casual` 只在单次事件存在 | 新增 `lifetime.casualEvents` 并在图鉴显示 |
| 图鉴内射日数文案矛盾 | 显示「无套内射日数」但避孕药也计入 | 改为「内射日数（无套 / 避孕药）」；日志与文档统一 |
| 体位/玩法/避孕次数口径不明 | 实际只按事件结束时选择计数，易被误读为每步计数 | 代码注释、UI 底部口径说明与本文档明确写为「按每次事件结束时最终选择各计 1 次」 |
| 高潮度/高潮次数/回合混淆 | UI 只写「高潮度」「第 N 回合」 | UI 改为「高潮进度（兴奋度）」，说明 0–100、每次高潮后回落 12%、`round` 为回合序号、`orgasms` 为次数；`peak` 为历史最高进度 |
| 避孕方式效果分散 | 有套只减 2 兴奋且阻止内射；避孕药与无套同样内射但未说明 | UI 与文档写明：无套/避孕药可内射，避孕药同样计入 creampieDays 与隐藏成就；有套不内射且兴奋增量 -2 |
| `lustPlay` 字段不完整 | 缺少休息时长与最近高潮时间字段，`resting` 时长只存在 `restUntil` | 新增 `lastOrgasmAt`、`restStartedAt`、`restDurationMs`，`lustTryOrgasm` / `lustTick` 写入；`declinedAt` 保持语义 |
| 开发度含义易误解 | 面板只显示「X 开发度」百分比，没有解释 | `renderSexLibrary` 每行加悬停标题写明该部位公式；图鉴底部新增完整口径说明 |
| 拒绝回应后心情 -2 未持久化 | `lustRespondContinue(false)` 先 `save()` 再扣心情，刷新后心情 -2 丢失 | 调整为先改 `stats.mood` 再 `save(LS.stats, stats)`；测试锁定 `declinedAt` 与 mood -2 同时落盘 |
| 即刻行动却创建持续活动 | `doGeneralAction` / `doLocationAction` 在一般 / 地点行动后调用 `startOngoingActivity`，让「摸头」等带 `· 即刻` 的行动产生 `durationMin` / `endsAt` / `perMin` 的「进行中的活动」卡片与倒计时，并覆盖或提前结束已有持续活动 | 从两条路径移除 `startOngoingActivity`；数据层强制 `general` / `location` 全部 `mode='instant'` 并清除 `durationMin` / `perMin` / `endsAt`；保留一次性地图同步、换装与地点对话联动；测试锁定即刻行动不产生 `stats.ongoing` 且不改变已有持续活动 |
| `actionModeMap()` 结构未在文档写明 | 模式映射按 `general / location / intimate` 三层嵌套（location 再按地点 type 分组） | 文档第 1 节与测试按三层结构核对 `general.touch_chest=instant`、`intimate.chest_play=ongoing` 等 |

## 8. 测试覆盖

`tests/test_ikskg_v3110_erotic_data.mjs` 断言：
- 新事件初始字段齐全；non-climax 步骤不产生任何出量（玩具少量潮吹除外）；
- 乳交+正常位+无套高潮：`breast>0`、`creampie===0`、`oral===0`，`climax` 重置 12、`round+1`、`steps` 增加；
- 口交+正常位+无套：`oral>0`、`creampie===0`，口开发度 +8、其它事件不再固定 +2；
- 正常位+接吻+有套：`creampie===0`；正常位+接吻+避孕药：`creampie>0` 且 `creampieDays` 记入当天；
- 结算后 `lifetime.events / minutes / steps / casualEvents / oral / positions / plays / condoms` 与 8 项开发度公式一致；图鉴文案含口交与口径说明；
- 意外缠绵事件计入 `casualEvents`；
- `lustPlay` 解锁、持续行动字段、`orgasming → resting → pleading → idle/sex` 各字段（`orgasmUntil`、`restStartedAt`、`restDurationMs`、`pleadedAt`、`declinedAt`、`lastOrgasmAt`、`lastOrgasm.count`）含义与数值范围正确。
