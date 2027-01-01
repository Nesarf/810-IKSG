# 810 IKSG

以「野獣先輩」（真夏の夜の淫夢 / 淫夢梗）为主题的 Android 恶搞应用，签名统一为 **YJSP**。
名字里的 **810** 读作「やじゅう（野獣）」，**IKSG** 读作「イキスギ」。当前版本 **3.9.0**（versionCode 62）。

- GitHub：<https://github.com/Nesarf/810-IKSG>（`main` 分支）；远端 `main` 已启用 classic 分支保护：要求 PR 1 人批准、dismiss stale reviews、线性历史、禁止强推与删除、enforce admins（管理员同样受限）
- 工程地图：`OPB.md`（由 MIM / mega-index-map 0.7.2 的 `op=map` → `op=opb` 生成；机器索引 `PROJECT INDEX-L1-810-IKSG.json` 已加入 `.gitignore` 不入库）

> 粉丝向恶搞作品，与任何本人、制作方或团体无关；台词与音声均为网络迷因素材，仅供娱乐。

## 功能

- **先輩**：野獣先輩主屏（“先輩は見ている”）、随机名台词卡、今日训话/好感度/草计数、聊天。
  - 默认本地规则回复（关键词命中名台词）；「AI 先辈模式」可切到本机接入的 Bailian 模型合集，失败自动回退本地。
  - 点击先輩气泡会播放对应语音（有音声时）或用系统 TTS 朗读。
  - 語録页新增「先輩の音声庫」：Beast Voice 拆包的 223 条原声可搜索、点播（原生 MediaPlayer）。
- **語録**：39 条台词，其中 20 条带 **VOICE** 音频（見下）；分类（名台詞/返し/悲鳴/迷言）、搜索、复制、播放；13 条带「解读」按钮，弹层显示出处与解说（摘编自魔茶国际 topic/296），可点「看原帖」跳浏览器打开论坛原帖。
  - 顶部「INM 小辞典」：10 条术语卡（野獣先輩、810、114514、IKSG、迫真、四股、空手部、KMR、草、音MAD），参考魔茶国际与银梦维基整理。
  - 語録解读来源：魔茶国际「【日文wiki翻译】淫梦语录合集」<https://magictea.cc/topic/296>（12 楼、163 条可解析条目）与「冷门银梦语录的普及（啪）推广企划」<https://magictea.cc/topic/158>；应用只摘编了与现有語録对应的 13 条。
- **音楽**：本地音乐播放器（多选文件、进度、±30 秒、单曲/列表/顺序/随机），内置 3 首：
  - `810 (IKSG Theme)`：132 BPM、在设备上实时合成的 14.5 秒循环曲；
  - `INMU KING`（3:41，YAJU-MC）与 `YAJU＆U`（0:20）。
- **画廊**（1.5.0 新增）：第 5 个 Tab，分为「透明立绘 6」「场景卡 6」「头像备选 12」三组；卡片网格 + 全屏预览（上一张/下一张、说明文字、头像页可直接设为先辈头像）。图片为现用定稿的 WebP 压缩版（立绘 768×1024 RGBA、场景卡 1200×800、头像 512×512；新增素材合计约 1.9 MB）。
- **先辈头像**（1.5.0 新增）：設定 → 先辈头像，可在 12 个头像备选（6 透明立绘头像 + 6 场景卡头像）中选择；选中后主页圆徽、聊天气泡都会改用该头像（`settings.avatar`，默认 `standee_casual`）；旧设置自动补默认。
- **终端 / 控制台 / 任务管理**（1.6.0 新增）：底部第 6 个 Tab「终端」，内分三个子页：
  - **终端**：原生桥 `YJSP.execShell(cmd, cwd, cbId)` 以应用 uid 调用 `/system/bin/sh -c`（非 root，12 秒超时，输出上限 96 KB）；内建 `help / clear / pwd / cd / history`，其他命令交给系统 toybox（id、uname -a、getprop、ls、cat、df -h、ps -A 等）；快捷命令 chips、上下键历史、cwd 显示。
  - **控制台**：捕获页面 `console.log/info/warn/error` 与关键操作（切页、AI 请求/回退、shell、头像、画廊、任务刷新）；可执行 JS 表达式查看结果/错误；复制、清空日志。
  - **任务管理**：原生 `YJSP.systemInfo()` 读取 PID/UID、运行时长、PSS/Java 堆、系统内存、线程数/CPU、Android 版本/机型；内部任务列表（活跃 shell、AI 请求、音楽播放、画廊预览、常驻轮播、日志缓存）；通过 shell 运行 `ps -A` 查看当前可见进程。
- **Codex 工作区**（1.7.0 新增）：底部 Tab 改为「Codex」，第 1 个子页是编程工作区：原生文件桥 `YJSP.fsHome / fsList / fsRead / fsWrite`（限制在应用 `getFilesDir()/workspace`）＋编辑器（打开/新建/保存）；Codex 任务让远程模型按 JSON 工具协议循环调用 `list_dir / read_file / write_file / run_shell / library_search / surfaces`（最多 6 步，qwen3.8-flash → deepseek-v4.1-flash-1214 自动回退）；工作区源文件在 `assets` 外的应用私有目录，初始自带 `README.md`。
- **先辈 Agent 自我认知**（1.7.0）：AI 对话与 Codex 的系统提示都写明「你就是 810 IKSG 里的先輩本人（野獣先輩的娘化同人形象）……不是在扮演别人」，并注入人格预设（先輩（默认）/ 元气先輩 / 冷静先輩）与记忆条目；Codex 气泡标签显示「先輩 CODEX · 模型」。
- **Agent 中枢（Hub）**（1.7.0）：Codex 页第 5 个子页，内置：
  - **引擎**：VOS = volcano-separator 1.6.0（status/doctor/resources/activity/ps 监督面板）、MIM = mega-index-map 0.7.2（Library 工作区/工具/画廊索引与搜索，Codex 工具 `library_search`）、DSS = dsh-shell-surfaces 1.1.1（Android 执行面探测：/system/bin/sh、toybox、解释器，Codex 工具 `surfaces`）、Oak-Barrels 0.3.0（CMake Release 编译产物 232 KB ELF 随包 + 中继信息）；
  - **先辈人格与记忆**、**模型服务预设**（添加/使用/删除 OpenAI 兼容端点，切换时写入 AI 设置）、**定时任务 & Webhook**（前台每 15 秒检查，到点写入聊天 + 通知 + POST Webhook）、**指令与技能**（聊天 `/help /status /persona /memory /shell /notify /codex /clear`）。
- **语音输入**（1.8.0）：聊天输入框与工作区输入框的麦克风，原生 `SpeechRecognizer`（`RECORD_AUDIO` 运行时权限，`zh-CN` / `ja-JP`，partial / result / error 回调）；无语音朗读（TTS）：TTS 控件、念白音高/语速、JS `speak()` 与原生 `TextToSpeech` 均已移除。
- **终端**（1.8.0 改名）：底部第 6 个 Tab 与页面标题为「终端」（原 Codex），子页 = 工作区 / Shell / 控制台 / 任务 / 中枢；任务行「AI 任务」、气泡标签「先輩 AI · 模型」。
- **先辈念白音频白名单**（1.8.1）：只接受「本篇」来源（`benpen/`）；当前未收录本篇音频，念白按钮 / 喊一句 / 聊天原声 / 語録卡片念白不播放外部 Beast Voice 素材，点击提示“先辈念白暂只接受本篇音频素材（当前未收录本篇音源）”。Beast Voice 223 条与 KAEDE 曲仅保留在語録「先輩の音声庫」/ 音楽室，并标注“外部素材源（非本篇，可能含 AI 朗读），不参与先辈念白”。
- **SDK 扩展**（1.9.0）：`assets/www/vendor/` 内置 Ace 1.36.5（工作区代码编辑器，语法高亮/行号/搜索）、marked 12 + highlight.js 11 + DOMPurify 3 + Mermaid 10 + KaTeX 0.16（AI 回复 Markdown / 代码高亮 / 图表 / 公式）；`assets/vosk/` 内置 Vosk 离线语音模型（中文 42MB / 日本語 48MB）+ `libs/arm64-v8a/libvosk.so` + `libjna`、`libs-java/vosk-classes.jar` / `jna-classes.jar`（`com.alphacephei:vosk-android:0.3.75` + `net.java.dev.jna:5.18.1`）；設定可选语音引擎「系统 / Vosk 离线」。APK 通过 `lib/arm64-v8a/` 打包并设 `extractNativeLibs=true`。
- **账号仓库扩展**（1.9.0）：SignedMine 扫雷（单文件 web build，44 KB，中枢内 iframe 打开）；Hollow Court 酒柜（181 配方 / 209 材料，`assets/www/hollow/library.js`，可搜索材料与做法）；Oishikunaare-Moe-Moe-Kyun 0.86.14 家规（`assets/vendor/oishikunaare/rules/` 8MB，中枢开关注入 AI 与工作区系统提示）。VOS/MIM/DSS/Oak 继续保留。
- **念白音源确认**（1.9.1）：Beast Voice v7 的 223 条语音确认全部为本篇截取；念白音频白名单接受 `beast/`（Beast Voice 截取）与 `benpen/` 本篇路径，先辈念白 / 喊一句 / 聊天原声 / 語録「先輩の声」恢复使用 Beast Voice 原声；界面标注改为“本篇截取 · 223 条原声”。TTS 仍然关闭（无 AI 朗读）。
- **設定**：本地音声（Beast Voice 原声库）开关、语音输入语言（中文 / 日本語）、振动、常驻通知「YAJUU IS WATCHING YOU」、動效、先辈头像、AI 对话（端点/Key/模型/测试）、清空聊天、重置、通知、分享、退出；3.3.0 起顶部新增「不可以色色！ / 可以色色~」两个互斥按钮作为成人内容总开关；系统 TTS 朗读已移除（1.8.0），只保留语音输入。AI 默认 qwen3.8-flash，异常自动回退 deepseek-v4.1-flash-1214。
- **原生部分**：TextToSpeech、MediaPlayer 音声（`playSfx`/`stopSfx`）、振动、通知渠道、分享、SAF 选曲、返回键、`httpPost` 网络桥（`window.__yjspHttp`）。

## 音声与素材来源

**Beast Voice v7 拆包（主音源）**：APK 取自 APKPure 直链 `https://d.apkpure.net/b/APK/com.kaede.yjsnpivoice?version=latest`（84 MB，包名 `com.kaede.yjsnpivoice`，versionCode 7，label `Beast Voice`；本机 `/data/app` 提取路线因无 root、Shizuku 在当前安卓版本不可用而未走通）。APK 是 Unity 2023.1.10f1 应用：`assets/bin/Data/data.unity3d` 含 223 个 AudioClip，音频 FSB5 数据在 `sharedassets1..17.resource`。用 `UnityPy` 读 AudioClip 的 `m_Resource`（m_Source/m_Offset/m_Size），`fsb5.FSB5(slice).rebuild_sample()` 重建 OGG；223/223 成功、0 失败、约 12.9 分钟、33.2 MB（ffmpeg 不认 FSB5，UnityPy 自带 samples 走 FMOD 报 `FmodError('FORMAT')`）。

- 音声包按台词重命名进 `assets/audio/beast/bv<编号>_<台词>.ogg`（如 `bv013_やりますねえ！.ogg`、`bv142_野獣「こ↑こ↓」.ogg`、`bv222_sandstorm(途中から).ogg`）；`assets/www/voice-lib.js` 里的 `window.YJSP_VOICE_LIB` = `[index, name, seconds, filename]` × 223（3.6.1 起第 4 项为新文件名，第 115 条名称中的 `(online-audio-converter.com)` 已清除）；全部 Ogg 的 vendor 与 artist / albumartist / composer / album / comment / copyright / encoder 标签统一为 `inm`。
- 語録里 20 条带音声的映射改用 Beast Voice 对应条目（如 やりますねぇ！→ bv013、いいよ！こいよ！→ bv139、イキスギィ！→ bv156、こ↑こ↓→ bv142、これもうわかんねえな→ bv135）；网页版旧的 20 条语音文件已移除。
- 保留 KAEDE Games 音声站 <https://yaju.gaba81914.workers.dev/> 的两首曲子，3.6.1 起重命名为 `INMU-KING.mp3`（3:41）、`YAJU-U.mp3`（0:20），ID3v2.3 标签（TPE1 / TPE2 / TCOM / TALB / TCOP / TENC / COMM）统一 `inm`、标题保留曲名，旧 TXXX / TDRC / TSSE 残留清除；与本地合成的 `810 (IKSG Theme)` 一起作为音楽室的内置曲，应用内 artist 显示为 `inm`。
- 播放策略：`settings.voiceLocal` 默认开启；有音频的语录/聊天回复优先走 `Bridge.playSfx('audio/beast/bvXXX_<台词>.ogg')`；没有音频或关掉开关时回退系统 TTS。音声庫里点任意一行都直接走 `playVoiceFile`，不受开关影响。
- 音声包原始文件另存在 `/sdcard/Download/DSH-Go/BeastVoice-audio/` 与 `BeastVoice-audio.zip`，复现脚本 `/sdcard/Download/DSH-Go/BeastVoice-extract.py`。

魔茶国际是 NodeBB 论坛：公开主题可直接读，站内搜索与部分板块会跳登录页。应用内「INM 小辞典」与 13 条「解读」是对论坛/维基公开内容的摘要整理，标明出处；没有整段搬运。

## AI 对话（Bailian 合集）

**Key 已按要求缓存到应用**：`assets/www/ai-cache.js`（`window.YJSP_AI_CACHE`）里写着本机聚合端点的 API Key、默认模型 `qwen3.8-flash` 和回退模型 `deepseek-v4.1-flash-1214`。首次启动（或重置数据后）`applyAiCache()` 会把 Key 写入应用存储并自动开启 AI 先辈模式；之后用户在「設定 → AI 对话」里的修改会被保留。注意：这个 APK 内含明文 Key，分享 APK 等同于分享 Key。

- Base URL：`https://cn-beijing.maas.qianwenaiapi.com/compatible-mode/v1`（千问AI平台 / OpenAI 兼容）
- 默认模型：`qwen3.8-flash`（按用户要求的高性价比 qwen 3.8 系列）
- 回退：`requestAiReply()` 在当前模型返回 403（免费额度用尽）、4xx/5xx、空内容或仅思考内容时，会自动改用 `deepseek-v4.1-flash-1214` 再请求一次；气泡标签显示实际使用的模型（如 `AI · deepseek-v4.1-flash-1214`）。「测试连接」失败时也会提示会自动回退。

### 2026-12-31 15:19 更新：安心模式已关闭，qwen 已可用

用户关闭「免费额度用尽即停（安心模式）」后实测：
- `qwen3.8-flash`（`cn-beijing.maas.qianwenaiapi.com/compatible-mode/v1`）：200，约 1.5 秒，`content: "ok"`；810 IKSG 的默认模型与缓存 Key 直接生效。
- `qwen-image-3.0-pro`（`dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation`，`size: 1152*1536`）：200，约 21–24 秒，返回 OSS 图片 URL；继续用它补齐了三张立绘。
- 之前的 403 原因是平台「免费额度用尽即停（安心模式）」：余额不会被用于扣费，需在 <https://platform.qianwenai.com/home/benefits> 关闭对应模型开关（或「全部关闭」）；文档：<https://platform.qianwenai.com/docs/resources/free-quota>。

## 工程结构

```
810-IKSG/
  AndroidManifest.xml
  res/…                        图标、通知小图标、主题、字符串
  assets/www/index.html        单页 WebView 前端
  assets/www/app.css           黑 + 警示黄 + 红 的日式警示带风格
  assets/www/app.js            语录、聊天、AI、音乐、辞典、设置、内置曲合成
  assets/audio/beast/bv<NNN>_<台词>.ogg   223 条 Beast Voice 原声（33 MB，按台词命名，vendor/标签统一 inm）
  assets/audio/INMU-KING.mp3, YAJU-U.mp3   2 首内置乐曲（ID3 署名 inm）
  assets/www/voice-lib.js      223 条音声索引（window.YJSP_VOICE_LIB：id, name, seconds, filename）
  assets/www/ai-cache.js       按用户要求缓存的 Bailian Key / 默认 qwen3.8-flash / fallback（含明文 Key，APK 请勿外传）
  assets/www/gallery/*.webp    6 张透明立绘（768×1024 RGBA）+ 6 张场景卡（1200×800），画廊用
  assets/www/avatars/*.webp    12 个头像备选（512×512；standee_/event_ × 6 套），主页/聊天/画廊用
  assets/vendor/               VOS(volcano-separator 1.6.0)、MIM(mega-index-map 0.7.2)、DSS(dsh-shell-surfaces 1.1.1)、Oak-Barrels(0.3.0 二进制) + manifest/LICENSE/README（2.0 MB）
  src/jp/yjsp/ikskg/MainActivity.java   WebView 壳与原生桥（window.YJSP；1.6.0 execShell/systemInfo；1.7.0 fsHome/fsList/fsRead/fsWrite）
  tools/align_apk.py           自写重打包对齐 + assets 打包（保留 UTF-8 文件名与 zip UTF-8 标志；音频 / Vosk / arsc STORED 且 4 字节对齐）
  tests/                       check_audio.py（音频命名 / inm 署名 / 无站点残留）、run.sh、9 套 Playwright 测试（含主题对比度审计与性欲阶段）与 ai-cache 测试夹具
  build.sh                     无 Gradle 构建脚本
  yjsp.keystore                签名密钥（alias YJSP，口令 yjsp810）
```

## 构建

```bash
cd /root/workspace/810-IKSG
./build.sh
```

产物：`build/810-IKSG-3.9.0.apk` → 复制到 `/sdcard/Download/DSH-Go/810-IKSG-3.9.0.apk`。

> `assets/www/ai-cache.js` 含内置 API Key，已加入 `.gitignore` 不随仓库公开；仓库提供 `assets/www/ai-cache.example.js`，本地复制为 `ai-cache.js` 并换成自己的 Key 即可启用内置配置（或直接在模型接入页填入自己的 Base / Key / 模型）。
> 3.6.1 起 `assets/audio/`（223 条按台词命名的 Beast Voice 原声 + `INMU-KING.mp3` / `YAJU-U.mp3`，约 38 MB）已整理并随仓库提交；仓库仍不包含 `assets/vosk/`（离线语音模型约 90 MB）与 `libs/arm64-v8a/libvosk.so`（约 10 MB，均在 `.gitignore`），完整 APK 在 `/sdcard/Download/DSH-Go/810-IKSG-3.6.1.apk`。测试在仓库根执行 `bash tests/run.sh`（可用 `CHROME_PATH` / `PLAYWRIGHT_CORE` 覆盖依赖路径；缺少 `ai-cache.js` 时脚本临时复制 116 字符合成夹具，结束后清理）。

沿用 MAS Go 时期验证过的 dgupb devkit 经验：无 Gradle 的 `aapt2 → javac → D8 → apksigner`，WebView 壳 + `assets/www` 前端 + `addJavascriptInterface` 原生桥。两处环境适配：

- D8 用 `/opt/r8/r8.jar` 的 8.13.25（SDK 自带 8.2.2 解析这些内部类时会 NPE），JDK 用 21；
- 本机 SDK 的 `zipalign` 是 x86_64 二进制、arm64 跑不了，所以用 `tools/align_apk.py` 自己重打包：`resources.arsc` 置首、`assets/audio/*` 与所有 STORED 条目 4 字节对齐，`classes.dex` 追加在后，再签名。

## 签名（一律 YJSP）

- Keystore：`yjsp.keystore`（PKCS12），alias **YJSP**，口令 `yjsp810`
- 证书主体：`CN=YJSP, OU=810-IKSG, O=YJSP, L=INMU, ST=Tokyo, C=JP`
- SHA-256：`536ab094e0c5cb5cf34a48676a8859d35bbbafd0216b2e08df499b6a1087b602`（1.0.0 起沿用同一把 key，可覆盖升级）
- 包名 `jp.yjsp.ikskg`，版本 `3.9.0`（versionCode 62）
- 开屏、页脚、关于页、分享文案与 `YJSP.info()` 的 `signature` 字段都是 **YJSP**

升级后可用同一条命令核对：

```bash
java -cp /opt/android-sdk/bt/android-14/lib/apksigner.jar \
  com.android.apksigner.ApkSignerTool verify --print-certs \
  build/810-IKSG-3.9.0.apk
```

## 同人立绘（娘化先辈 · 萌系画风 · 最终版 v5）

角色设定：野獣先輩的娘化原创同人形象，24 岁元气运动系、浅小麦肤色（健康明亮，别太黑）、黑色短发（按萌娘百科 ICU 资料，长度下巴到颈侧，具体造型随服装变化）、琥珀色大眼睛、甜美元气笑容；160cm / 55kg，B88 W62 H93，体脂率 22%，大腿围 51cm、小腿围 33cm。萌系画风保持健康丰满的运动型身材，避免缩水、过瘦或过矮。

6 套全部由千问AI平台 `qwen-image-3.0-pro` 生成（1152×1536，纯白背景），`rembg` 2.0.100 + `isnet-anime` 抠透明（RGBA）。按萌娘百科 ICU 资料统一为 **黑色短发**，每套在黑色短发基础上变换造型；**立绘均为站姿**、双眼睁开直视镜头；女仆为黑白洛丽塔、包裹较多且元气飒爽；兔女郎为全黑；比基尼为湖蓝三点式+高跟凉鞋；常服立绘已按第四章配色重画（白 T ISLANDERS + 茶棕短裤 + 白/棕鞋 + 米白包），与常服场景卡一致。交付在 `/sdcard/Download/DSH-Go/810-IKSG-fanart/` 与 `810-IKSG-fanart.zip`：

| 文件 | 服装与要点 |
| --- | --- |
| casual.png |【发型：黑色短发 + 柠檬黄运动发带】珊瑚橙 T + 薄荷绿外套系腰 + 牛仔短裤 + 柠檬黄包；比耶、单脚点地 |
| bikini.png |【发型：微湿黑色短 bob + 湖蓝小发夹】大胆型湖蓝三点式细带比基尼 + 白/湖蓝细跟凉鞋；举臂伸懒腰；发卡别在角色右侧额发（画面左侧，与场景卡同侧）；白色细跟凉鞋配湖蓝色脚背带与脚踝带（两条湖蓝细带） |
| maid.png |【发型：黑色短发波波头 + 草莓粉蝴蝶结/蕾丝】草莓粉×奶油白洛丽塔女仆装 + 粉白中跟玛丽珍鞋；提裙屈膝礼 |
| bunny.png |【发型：侧分黑色微卷短 bob + 红黑兔耳发箍】玫红/宝石红兔女郎礼服 + 白领结、红黑兔耳、黑丝高跟鞋；黑色短发造型，比例与其余一致 |
| kendo.png |【发型：黑色短发 + 亮色运动头巾/遮阳帽】深蓝剑道服 + 亮橙防风马甲、青绿防晒罩衫、亮黄绿色遮阳帽与粉色头巾、背包、水壶、护手、足袋+户外鞋；场外实训 |
| homewear.png |【发型：蓬松微乱黑色短 bob + 呆毛 + 兜帽】奶油白一体式毛茸茸连帽连体衣（长拉链领口到裆部、连体粗跟短靴、只露脸手、松垮但凸显身材、无内衣）；慵懒哈欠 |

### 测距对比（YOLO-pose 关键点 + alpha 轮廓，1152×1536 原图像素）

| 文件 | 头身比 | 腿长/身高 | 肩宽/头高 | 髋宽/头高 | 轮廓填充 |
| --- | --- | --- | --- | --- | --- |
| casual.png | 5.87 | 0.516 | 0.92 | 0.59 | 0.1621 |
| bikini.png | 6.49 | 0.543 | 1.12 | 0.70 | 0.1412 |
| maid.png | 6.13 | 0.501 | 1.07 | 0.65 | 0.1987 |
| bunny.png | 5.98 | 0.525 | 0.94 | 0.61 | 0.1554 |
| kendo.png | 5.84 | 0.507 | 0.84 | 0.66 | 0.2535 |
| homewear.png | 6.65 | 0.536 | 0.99 | 0.63 | 0.1780 |

黑色短发定稿（常服配色统一后）：头身比 casual 5.87、bikini 6.49、maid 6.13、bunny 5.98、kendo 5.84、homewear 6.65（约 5.8–6.7 头身（估算），比例统一）；腿长占身高 0.507–0.536；轮廓填充 0.141–0.254（含服装/道具）；均保留 B88/W62/H93 的丰满运动型身材设定。

- 最终美术源（仅现用）：`/root/workspace/810-IKSG-fanart/final-src/`（`standee/` 白底原图、`transparent/` 透明立绘、`events/` 事件卡、`meta/` 提示词）；旧版与过程备份已清理。

## 事件卡（场景背景 · 萌系 · 场景版）

按用户要求再做了一套 6 张 **横版 1536×1024（3:2）场景事件卡**，不再使用透明/白底；镜头位置、景别、姿势、表情均不同，区分「动」「静」：

| 文件 | 事件卡 | 镜头 / 动静 | 要点 |
| --- | --- | --- | --- |
| casual_event.png | 放学路上的偶遇 | 中景略低、动 | 第四章配色：白色弧形「ISLANDERS」黑字 T 恤 + 茶棕短裤 + 白/棕鞋 + 米白包；傍晚街角回头挥手 |
| bikini_event.png | 盛夏海边的邀约 | 从脚端看向头部的低机位（双脚在前景）、半静半动 | 背对镜头俯卧在沙滩躺椅上（背部朝镜头、脚朝镜头），回头回眸笑看镜头；湖蓝三点式比基尼 + 白/湖蓝高跟凉鞋（前景可见） |
| maid_event.png | 午后的茶会 | 中景略俯、元气飒爽 | 黑白洛丽塔女仆装包裹较多（长袖高领长裙、白围裙、黑中跟玛丽珍）；笔直站定、一手叉腰一手利落提裙，爽朗笑看镜头 |
| bunny_event.png | 夜晚的舞台 | 仰拍中近景、动 | 全黑兔女郎造型（黑色亮面礼服、白领结、黑兔耳、黑丝黑高跟）；一手扶兔耳一手叉腰，舞台 pose |
| kendo_event.png | 场外实训 | 广角略低、动 | 深蓝剑道服 + 亮橙马甲/青绿罩衫/遮阳帽/背包/水壶/护手/户外鞋；山林挥竹刀 |
| homewear_event.png | 慵懒的午后（优化版） | 平视略低 3/4 侧面中景、静 | 斜倚米色沙发、双腿舒展斜搭，一体式连体粗跟靴（裤脚无缝延续成同色同材质粗跟靴，不是分开的鞋）；热饮曲奇、杂志、绿植落地窗；毛绒连帽连体衣；蓬松黑色短 bob+呆毛+兜帽 |

每张发型（按萌百 ICU 黑色短发设定差异化）：常服＝短碎发+柠檬黄运动发带；比基尼＝微湿短 bob+湖蓝小发夹；女仆＝黑白洛丽塔短发波波头+黑白蝴蝶结；兔女郎＝侧分微卷短 bob+黑色兔耳发箍；剑道＝短发+亮色运动头巾/遮阳帽；宅家＝蓬松微乱黑色短 bob+呆毛+兜帽半罩。

交付：`/sdcard/Download/DSH-Go/810-IKSG-eventcards/` 与 `810-IKSG-eventcards.zip`；提示词与元数据：`/root/workspace/810-IKSG-fanart/final-src/meta/`。透明立绘（同 6 套）在 `810-IKSG-fanart/`，两套并存。

## 1.5.0 更新（画廊 · 头像备选）

- **画廊**：`view-gallery` + 底部第 5 个 Tab；三组切换（透明立绘 / 场景卡 / 头像备选）；点击卡片进入 `#galleryViewer` 全屏预览（上一张/下一张、说明、返回键先关预览）。
- **头像**：`DEFAULT_SETTINGS.avatar = 'standee_casual'`；設定新增头像卡片（当前预览 + 「选择」跳转画廊头像组）；画廊头像卡片可「设为头像」；`setAvatar()` 写入设置并即时刷新主页圆徽、聊天气泡与设置预览（聊天气泡新增 `.msg-avatar`）。
- **素材**：现用定稿压缩为 WebP 打进 APK：`assets/www/gallery/standee_<n>.webp`、`event_<n>.webp`（12 张），`assets/www/avatars/standee_<n>.webp`、`event_<n>.webp`（12 张）；新增素材 1.88 MB（gallery 1.33 + avatars 0.55）。
- **实测（Playwright 390×844，1.5.0）**：5 个 Tab（home,quotes,gallery,music,settings）；立绘 6/6、事件卡 6/6、头像 12/12 图片全部加载；画廊预览打开/下一张/说明正常；选 `event_maid` 为头像后 `settings.avatar`、主页 `#homeAvatarImg`、聊天气泡 `.msg-avatar`、`#setAvatarPreview` 都切到 `avatars/event_maid.webp`；AI 模拟 qwen 403 → 自动回退 deepseek 成功且气泡带新头像；語録 39 / 解读 13 正常；`__onBack()` 先关预览再回主页；控制台无报错。

## 1.6.0 更新（内置终端 · 控制台 · 任务管理器）

- **原生桥**：`MainActivity.Bridge.execShell(cmd, cwd, cbId)`（后台线程 `/system/bin/sh -c`，`redirectErrorStream`，12s 超时强杀，96KB 截断，回调 `window.__yjspExec(cbId, exitCode, output, timedOut)`；无效 cwd 回退应用 files 目录）与 `systemInfo()`（PID/UID、内存、堆、线程、机型等 JSON）。
- **前端**：新增 `view-tools` 与第 6 个 Tab「终端」；`toolsSeg` 切换 终端 / 控制台 / 任务管理；`#termOut`、`#termForm`、`#termChips`、`#consoleList`、`#evalForm`、`#taskMetrics`、`#taskList`、`#procOut`；`switchTab('tools')` 调 `renderToolsPanel()`；`bindTools()` 在 init 绑定；返回键回主页。
- **验证（Playwright 390×844，mock 原生桥）**：6 个 Tab（home,quotes,gallery,tools,music,settings）；终端 help/id/cd/ls 正常（`ls` 在 cwd `/sdcard/Download` 执行、exit 0、历史 ↑ 取到 `ls`）；控制台 6 条日志、`1+2 → 3`、`window.YJSP.info()` 返回 1.6.0、错误表达式记 `EVAL-ERR`；任务管理 8 张指标卡、6 行内部任务、`ps -A` 输出含 `jp.yjsp.ikskg`；AI 模拟 qwen 403 → deepseek 回退并在控制台留下请求/回退日志；返回键从 tools 回 home；控制台无报错。
- **1.6.0 APK**：`build/810-IKSG-1.6.0.apk` / `/sdcard/Download/DSH-Go/810-IKSG-1.6.0.apk`，约 38.8 MB，versionCode 7 / versionName 1.6.0；v2 签名通过（`CN=YJSP, OU=810-IKSG, O=YJSP, L=INMU, ST=Tokyo, C=JP`）；225 个音频全部 STORED 且 4 字节对齐；APK 内含 gallery 12 + avatars 12 WebP、`view-tools` 与 `__yjspExec/shellExec/renderTasks/evalJs`；dex 含 `execShell`/`systemInfo`；旧 1.5.0 包已从 DSH-Go 清理；截图在 `/sdcard/Download/DSH-Go/810-IKSG-1.6.0-shots/`。

## 1.7.0 更新（Codex 工作区 · 先輩 Agent · 中枢 / 引擎）

- **Codex**：`#toolCodex` 工作区（文件列表/编辑器/新建/保存/Codex 对话）；原生 `fsHome/fsList/fsRead/fsWrite` 限制在 `getFilesDir()/workspace`；`codexSend` 工具循环最多 6 步：`list_dir / read_file / write_file / run_shell / library_search / surfaces`，模型 qwen → deepseek 回退；气泡标签「先輩 CODEX · 模型」。
- **先辈自我认知**：`AI_SYSTEM_PROMPT` 与 `CX_SYSTEM` 均写明「你就是 810 IKSG 里的先輩本人……不是在扮演别人、通用 AI 助手」，并注入人格（senpai/genki/cool）与记忆；实测请求 system 内容包含「先輩本人」「用户喜欢红茶和拉面」「元气满满 / 冷静、简短」。
- **中枢 Hub**：`#toolHub`（第 5 个工具子页）：引擎列表；VOS 面板（status/doctor/resources/activity/ps）；MIM Library（重建索引/搜索，Codex `library_search`）；DSS 执行面探测（Codex `surfaces`）；Oak-Barrels 信息；人格/记忆；模型服务预设（添加/使用/删除）；定时任务（前台 15s 检查，到点写聊天 + 通知 + Webhook）；Webhook 保存/测试；斜杠指令 `/help /status /persona /memory /shell /notify /codex /clear`。
- **上游与编译**：volcano-separator 拉取到 `c056119`（35 模块语法通过）；dsh-shell-surfaces v1.1.1（`node --test` 通过）；mega-index-map v0.7.2（54 模块语法通过）；Oak-Barrels 0.3.0 CMake Release 编译出 232 KB `oak-barrels` ELF。编译/源文件随 APK 打包到 `assets/vendor/`（2.0 MB，含 LICENSE/README/manifest）。
- **验证（Playwright 390×844，mock 原生桥）**：Codex 写 hello.sh → run_shell → final（6 步循环、提示含先辈/人格/记忆）；引擎 4 项、VOS status/doctor/ps、MIM 索引 31 条并搜到 README.md、DSS 探测 sh/toybox、Oak 信息；模型服务添加/使用/切回；定时任务到点写入聊天 + 通知 + Webhook；斜杠指令 help/memory/shell/persona；聊天 qwen 403 → deepseek 回退；任务列表含 Codex 与定时任务；控制台无报错。
- **1.7.0 APK**：`build/810-IKSG-1.7.0.apk` / `/sdcard/Download/DSH-Go/810-IKSG-1.7.0.apk`，39.42 MB，versionCode 8 / versionName 1.7.0；v2 签名通过（`CN=YJSP`）；225 个音频 STORED 且 4 字节对齐；APK 内 gallery 12 + avatars 12 + `assets/vendor/` 四个引擎目录；旧 1.6.0 包与 1.6.0 截图已清理；1.7.0 截图在 `/sdcard/Download/DSH-Go/810-IKSG-1.7.0-shots/`。

## 1.8.1 更新（语音输入 · 去 TTS · 终端改名 · 念白音频白名单）

- **语音输入**：原生 `SpeechRecognizer`（`RECORD_AUDIO`，运行时权限，`zh-CN` / `ja-JP`，partial/result/error 回调，停止按钮）；聊天与工作区输入框各加麦克风按钮；設定新增语音输入语言。**TTS 朗读移除**：删除系统 TTS 开关、念白音高/语速、JS `speak()`、原生 `TextToSpeech`（APK dex 已不含 TextToSpeech）。
- **改名「终端」**：底部 Tab、页面 h2 由 Codex 改回终端；子页 = 工作区 / Shell / 控制台 / 任务 / 中枢；任务行「AI 任务」、气泡标签「先輩 AI · 模型」；原生桥与工具协议保留。
- **先辈念白音频白名单**：`BENPEN_SOURCE_WHITELIST = ['本篇']`，只允许 `benpen/` 路径音频；当前未内置本篇音频，Beast Voice `beast/` 不进入念白：主页念白按钮、喊一句、聊天气泡点击、語録 39 张卡片念白均不播放外部音频，点击念白提示“先辈念白暂只接受本篇音频素材（当前未收录本篇音源）”。Beast Voice 223 条 / KAEDE 曲保留为語録原声库与音楽室素材，界面标注“外部素材源（非本篇，可能含 AI 朗读），不参与先辈念白”。
- **验证（Playwright mock）**：语音输入 partial→result、error 路径、语言切换 ja-JP；TTS 控件/Library 无残留；念白按钮、喊一句、聊天点击、39 张語録卡全部不触发 Beast 播放并显示白名单提示；語録原声库仍可试听 `beast/bv000.ogg`；任务页/终端子页名称正确；控制台无报错。
- **1.8.1 APK**：`build/810-IKSG-1.8.1.apk` / `/sdcard/Download/DSH-Go/810-IKSG-1.8.1.apk`，39.42 MB，versionCode 10 / versionName 1.8.1；v2 签名 `CN=YJSP`；`RECORD_AUDIO` 权限已声明；dex 含 `startVoiceInput` 且不含 `TextToSpeech`；225 音频 STORED 对齐；新截图 `810-IKSG-1.8.1-shots/`；旧 1.8.0 与 1.7.0 产物已清理。

## 1.9.0 更新（SDK 扩展 + Vosk 离线语音 + 账号仓库扩展）

- **SDK**：
  - Vosk 离线语音：`com.alphacephei:vosk-android:0.3.75` + JNA 5.18.1；`lib/arm64-v8a/libvosk.so`（10.0MB）/ `libjnidispatch.so`（176KB）4K 对齐，认证 `libs/vosk-classes.jar` / `jna-classes.jar`；中文模型 43.9MB + 日本語模型 49.7MB 随 APK，首次识别时从 `assets/vosk/*.zip` 解压到 `filesDir/vosk/`；新增 `startVoskVoiceInput / stopVoskVoiceInput` 桥，設定「语音识别引擎」可选 系统 / Vosk 离线（默认系统，系统 SpeechRecognizer 保留）。
  - Ace 编辑器：工作区 `<textarea>` 升级为 Ace（隐藏 textarea + `#cxEditorAce`，主题 tomorrow_night，按扩展名切 js/json/html/css/sh/markdown 模式，`cxSetEditor / cxGetEditor / cxSetLanguage` 保持保存/打开/工具写入同步）。
  - 富文本渲染：marked 12 + DOMPurify 3 + highlight.js 11 + Mermaid 10 + KaTeX 0.16（auto-render）；AI 对话与工作区 final 回复支持 Markdown、代码高亮、Mermaid 流程图、LaTeX 公式；AI 聊天保留全文不再按行拆散。
- **账号仓库**：
  - SignedMine：`assets/www/games/sweeper.html`（单文件扫雷），中枢「扫雷（SignedMine）」按钮全屏 iframe 打开；返回键关闭。
  - Hollow Court：`assets/www/hollow/library.js`（181 配方 / 209 材料），中枢「酒柜（Hollow Court）」打开搜索/配方详情（材料用量、做法步骤、来源分类）。
  - Oishikunaare MMK 0.86.14：`assets/vendor/oishikunaare/rules/` 随包，中枢 `#swMmk` 开关（默认开）向 AI/工作区系统提示追加 MMK 家规。
- **测试（Playwright v1.9，mock）**：SDK globals 全部加载（marked/purify/hljs/mermaid/katex/autoRender/ace/HC 181）；Ace 打开 README、改内容并保存成功；引擎列表 10 项；扫雷 iframe 载入、酒柜搜索 Alexander 详情正常；MMK 开关默认开且注入提示；语音引擎切 Vosk 后调用 `startVoskVoiceInput`，loading/ready/partial/result 流程完成；富文本 Markdown/代码高亮/KaTeX/Mermaid 全部渲染；控制台无报错。
- **1.9.0 APK**：`build/810-IKSG-1.9.0.apk` / `/sdcard/Download/DSH-Go/810-IKSG-1.9.0.apk`，**140.96 MB**（810MB 上限），versionCode 11 / versionName 1.9.0；v2+v3 签名 `CN=YJSP`；`extractNativeLibs=true`；dex 0.22MB 含 `org/vosk` 29 类引用 + `com/sun/jna` 136 引用，无 `TextToSpeech`；225 音频 STORED 4 字节对齐；gallery/avatars 各 12；`assets/www/vendor/` 6 个 SDK 目录；`assets/vosk/` 2 个模型 zip；`assets/vendor/` 5 个仓库目录。旧 1.8.1 包与截图已清理；新截图 `810-IKSG-1.9.0-shots/`。
- **未做/边界**：Vosk 原生库与模型解压路径只能在真机验证（proot/Chromium 无 Android bionic 运行环境）；默认引擎仍为系统识别，不走 Vosk 时零影响。LibreOffice 本体（Android 版原生体积/前缀/UI 依赖重）未塞入；轻量 Office 只读查看（PDF.js + Mammoth + SheetJS + JSZip，约 10MB）留作后续；clang/Termux 工具链（约 200–300MB，需 `lib/arm64-v8a/lib*.so` + 真机验证）也留作后续。

## 1.9.1 更新（Beast Voice 确认为本篇音源）

- **音源白名单修正**：Beast Voice v7 223 条语音均为本篇截取；`audioSourceOf('beast/...')` 返回 `本篇（Beast Voice 截取）`，`BENPEN_SOURCE_WHITELIST = ['本篇', '本篇（Beast Voice 截取）']`；`benpenAllowed` 重新放行 `beast/*.ogg`。
- **恢复的念白播放**：主页「先辈念白」播放 `audio/beast/bvNNN.ogg` 并显示台词；「喊一句」只选带原声的語録；聊天气泡点击播放本篇原声（title「点击播放本篇原声」）；語録 20 条带音声卡片显示「先輩の声」（y），19 条无音声卡片显示「先辈念白」；語録原声库/音楽保持不变；无 TTS 朗读。
- **界面文案**：語録「先輩の音声庫」、設定「本地音声」、音声库遮罩、关于段落均去掉“外部素材源（非本篇，可能含 AI 朗读）”，改为“Beast Voice v7 · 本篇截取 · 223 条原声”。
- **验证（Playwright v1.9.1）**：homeVoiceBadge 显示；念白点击播放 `beast/bv143.ogg`；喊一句播放 `beast/bv135.ogg`；聊天点击播放 `beast/bv013.ogg`；語録按钮计数 `先輩の声 ×20 / 先辈念白 ×19 / 解读 ×13 / 复制 ×39`；首个带音声卡片播放 `beast/bv013.ogg`；页面无“外部素材源（非本篇）”文案；控制台无报错。
- **1.9.1 APK**：`build/810-IKSG-1.9.1.apk` / `/sdcard/Download/DSH-Go/810-IKSG-1.9.1.apk`，140.96 MB，versionCode 12 / 1.9.1，v2+v3 签名 `CN=YJSP`；lib 两个 so、Vosk 模型 2 个 zip、6 个前端 SDK 目录、dex 含 `startVoskVoiceInput` 且无 `TextToSpeech`；旧 1.9.0 包与截图已清理；新截图 `810-IKSG-1.9.1-shots/`。

## 1.9.2 更新（无语音素材的台词答复「无对应素材」）

- 念白按钮（主页「先辈念白」、語録 19 条无音声卡片）点击时若 `q.audio` 为空，`toast` 显示「无对应素材：这条台词没有语音素材」，并记 `VOICE` 日志；带音声台词照常播放 `beast/*.ogg`。
- 聊天气泡：AI 回复 / 无音声文本气泡 title 为「无对应语音素材」，点击给出同样「无对应素材：这条台词没有语音素材」答复；有音声气泡点击播放本篇原声；本地音声关闭时提示「本地音声已关闭，可在設定中开启」。
- **验证（Playwright v1.9.2）**：有音声卡片播放 `beast/bv013.ogg`；无音声卡片点击 toast「无对应素材：这条台词没有语音素材」；AI 回复气泡 title「无对应语音素材」且点击无播放并给出该 toast；主页带音声台词播放 `beast/bv142.ogg`；控制台无报错。
- **1.9.2 APK**：`build/810-IKSG-1.9.2.apk` / `/sdcard/Download/DSH-Go/810-IKSG-1.9.2.apk`，140.96 MB，versionCode 13 / 1.9.2，v2+v3 签名 `CN=YJSP`；`lib/arm64-v8a` 两个 Vosk/JNA so、Vosk 模型 2 个 zip、6 个前端 SDK 目录保持；旧 1.9.1 包与截图清理；新截图 `810-IKSG-1.9.2-shots/no_audio.png`。

## 1.9.3 更新（音声库编号台词按本篇序号排序）

- 重新生成 `assets/www/voice-lib.js`（仍 223 条，每行 `[audioIndex, name, seconds]`，`audioIndex` 未改，`bvNNN.ogg` 映射不变）：
  - 保留 `bv000 やりますねえ` 在首位；
  - インタビュー组（原 25 条带编号）按 1→28 排序：1-5、7-14、16-23、25-28；原 Beast Voice 库缺少 6 / 15 / 24 对应音频，未补占位；
  - 第二组（原 12 条）按 1→12 排序（おまたせ / お前のことが好きだったんだよ / すっげぇ白くなってる / アイスティー / いきすぎぃ / まずうちさぁ屋上 / ここ / ま、多少はね / se114514 / ねー今日練習きつかったね / ファッ / se810）；
  - 其余 185 条无编号条目保持 Beast Voice 原顺序。
- 音声库计数文案改为「n / 223 本 · Beast Voice · 编号台词按本篇序号」；搜索/试听逻辑不变。
- **验证（Playwright v1.9.3）**：音声库前 38 行编号按序（1..28 有缺号 / 1..12）；点击排序后第 2 行播放 `audio/beast/bv004.ogg`（编号 1 台词）；搜索「やりますねえ」命中 2 条（bv000 / bv013）；控制台无报错。
- **1.9.3 APK**：`build/810-IKSG-1.9.3.apk` / `/sdcard/Download/DSH-Go/810-IKSG-1.9.3.apk`，140.96 MB，versionCode 14 / 1.9.3，v2+v3 签名 `CN=YJSP`；旧 1.9.2 包与截图已清理；新截图 `810-IKSG-1.9.3-shots/vlib_sorted.png`。

## 1.9.4 更新（按 wiki 台本校对编号组顺序）

- **台本来源**（wiki.yjsnpi.nu 書き起こし）：`変態面接官SUPER S17 野獣先輩パート`、`ザ・フェチ Vol.3`（片头复用访谈）、`DISCOVERY 第六号`（访谈后半）、`Babylon 34 真夏の夜の淫夢 第四章「昏睡レイプ！野獣と化した先輩」`。
- **访谈 1-28 组复核**：逐条对齐 `変態面接官SUPER S17 / 共通インタビュー` 台本顺序，1-28 顺序与台本一致；原库缺 6 / 15 / 24；`bv000 やりますねえ` 作为同台词短版放在 #27 后。分组标题注明“変態面接官SUPER S17 野獣先輩パート / 共通インタビュー”（该访谈段同时被 ザ・フェチ / DISCOVERY 第六号 片头复用，不属于真夏の夜の淫夢第四章）。
- **1-12 组纠正**：标题序号不是台本顺序；按 第四章 台本行号重排为：
  `7 ここ`(L7) → `10 ねー今日練習きつかったね`(L20) → `6 まずうちさぁ…屋上…焼いてかない`(L35-39) → `8 ま、多少はね？`(L46) → `1 おまたせ`(L84) → `4 アイスティーしかなかったけどいいかな`(L86) → `3 すっげぇ白くなってる、はっきりわかんだね`(L97) → `2 お前のことが好きだったんだよ`(L131) → `5 いきすぎぃ`(L179 イキスギィ) → `11 ファッ！？`(L187 ファッ⁉) → `9 se114514`、`12 se810`（効果音，无台词，附组末）。
- **界面**：`voice-lib.js` 增加 `window.YJSP_VOICE_SECTIONS` 三段：访谈 1-28 / 第四章台本順 / その他（Beast Voice 原順）；`renderVoiceLib` 渲染 `.v-section` 分段标题；其余 185 条无编号条目不动。
- **验证（Playwright v1.9.4）**：音声库首段含 bv004…bv013、bv000、bv022；1-12 组按上述台本顺序显示（bv037、bv027、bv035、bv029、bv034、bv031、bv030、bv036、bv028、bv026、bv033、bv032）；点击第 30 条播放 `audio/beast/bv027.ogg`；搜索与播放不受影响；控制台无报错。
- **1.9.4 APK**：`build/810-IKSG-1.9.4.apk` / `/sdcard/Download/DSH-Go/810-IKSG-1.9.4.apk`，140.96 MB，versionCode 15 / 1.9.4，v2+v3 签名 `CN=YJSP`；旧 1.9.3 清理；截图 `810-IKSG-1.9.4-shots/vlib_sections.png`。

## 1.9.5 更新（其余 185 条按 wiki 台本全量匹配排序）

- **台本对照**：7 份 wiki.yjsnpi.nu 書き起こし（真夏の夜の淫夢 第四章 / 誘惑のラビリンス 第三章 空手部 / 変態面接官SUPER S17 / SCOOOP!!! 01 / ザ・フェチ Vol.3 / DISCOVERY 第拾号 / DISCOVERY 第六号）。
- **223 条分为 6 段**：
  1. 共通インタビュー 26 条（1-28 缺 6/15/24，含 bv000）
  2. 真夏の夜の淫夢 第四章「昏睡レイプ！野獣と化した先輩」75 条（按台本行号：ここ L7 → はえ～ L8 → 野獣邸ドア L10 → 入ってどうぞ L11 → おじゃまします L12 → … → おまたせ L84 / アイスティー L86 / 白くなってる L97 / 好きだったんだよ L131 / イキスギィ L179 / ファッ L187 等）
  3. 誘惑のラビリンス 第三章「空手部・性の裏技」73 条（台本行号 L3 → L5 → L6 → L10 → … → L290）
  4. SCOOOP!!! 01 VIRTUAL SEX イカせ隊見参!!!（サイクロップス先輩）26 条：台本収録 6 条（L0 くぅ～ん → L1 → L2 → L3 → L4 → L5 イキソ）+ 未収録の喘ぎ 20 条（原顺序）
  5. ザ・フェチ Vol.3 1 条（ブッチッパ L57）
  6. SE / BGM / 台本未収録 22 条（原顺序：チュパラッチ×3、se810、se114514、カメラ音、ガッツリフェラ×2、みずみずしい音×5、ナレーション、歌、sandstorm 等）
- **说明**：所有条目 `audioIndex`/`bvNNN.ogg` 不变，仅重排展示；短促喘ぎ、擬音、SE 有些按近似台词/台本行号归档；台本未収録的集中单列并保持原顺序，没有丢弃任何条目。
- **验证（Playwright v1.9.5）**：6 个分段头全部渲染；首条点击播放 `audio/beast/bv004.ogg`；搜索 KMR 命中 14 条且保留分段标题；控制台无报错。
- **1.9.5 APK**：`build/810-IKSG-1.9.5.apk` / `/sdcard/Download/DSH-Go/810-IKSG-1.9.5.apk`，140.96 MB，versionCode 16 / 1.9.5，v2+v3 签名 `CN=YJSP`；旧 1.9.4 清理；截图 `810-IKSG-1.9.5-shots/vlib_full_sections.png`。

## 1.9.6 更新（トオノ＝遠野；野獣台词归属核对）

- **トオノ = 遠野（第四章人物）**：20 条标题中的 `トオノ` 统一显示为 `遠野（トオノ）`；第四章分段标题注明「トオノ＝遠野」；全 19 条 トオノ 台词均在第四章段。
- **野獣台词归属**：第四章段 野獣 46 条 + 遠野 19 条 + 无表记 10 条 = 75；空手部段 野獣 38 条 + MUR 27 条 + KMR 7 条 + 无表记 1 条 = 73；SE/BGM 段已无「野獣」表记台词。
- **`bv160 野獣「もうちょっと力入れないとダメだね」**：从 SE 段移入新增的「真夏の夜の淫夢 第四章・台本未収録（野獣 1 条）」分段；wiki 書き起こし原文里未检索到这句，按角色归属放第四章未収録。サイクロップス先輩 26 条仍在 SCOOOP 段。
- **全库 7 段**：共通インタビュー 26 → 第四章 75 → 第四章・台本未収録 1 → 空手部 73 → SCOOOP 26 → ザ・フェチ 1 → SE/BGM/台本未収録 21；合计 223。
- **验证（Playwright v1.9.6）**：223 条完整；标题含「遠野（トオノ）」20 条；搜索「トオノ」「遠野」均命中 20 条；SE 段无野獣；7 个分段头渲染正常；控制台无报错。
- **1.9.6 APK**：`build/810-IKSG-1.9.6.apk` / `/sdcard/Download/DSH-Go/810-IKSG-1.9.6.apk`，140.96 MB，versionCode 17 / 1.9.6，v2+v3 签名 `CN=YJSP`；旧 1.9.5 清理。

## 1.9.7 更新（多站台本交叉校对）

- **多来源核对**：
  - `wiki.yjsnpi.nu` 7 份書き起こし（第四章 / 空手部 / 変態面接官 / SCOOOP / ザ・フェチ / DISCOVERY 第拾号 / 第六号）；
  - `cookie.wiki`「仲夏夜之淫梦」第四章名言 순서（330-451 行，逐条比对ここ→はえ→ドア→…→チュパ音→先輩！？→…→好きだった→…→イキスギ→胸にかけて→ファッ→キス）；
  - `suno.com` 歌曲歌词（空手部开头：夜中腹減んないすか→腹減った→ラーメン→そっか→行きてぇ→じゃけん夜→おっそうだな→あっそうだKMR→お前さっき…→いや見てない→嘘つけ→何で見る→ヌッ…→そうだよ→いやそんなこと→見たけりゃ→見とけよ→見ろよ→…→嬉しいダルルォ→やめてくれよ→…→もっと舌使って；访谈开头：年齢→24→働いてる→学生→学生さん→身長体重→170/74→スポーツ）；
  - `rekowiki.org` 空手部/第四章名言（KMRも今日疲れたろう→洗い方うまいじゃん→ありがとう→俺も後から→肝心なとこ… 等）；`dic.pixiv.net` 确认「ダメみたいですね」等出处。
- **修正**：`cookie.wiki` 第四章「チュパ音」与 wiki 第四章 L109（チュパ…チュパ…）对齐，`チュパラッチ / 2 / 3`（bv119 / bv111 / bv134）从 SE 段移入第四章 L109，排在「おっ大丈夫か」(L103) 与「なにしてんすか」(L112) 之间；全库 7 段变为：访谈 26 → 第四章 78 → 第四章未収録 1 → 空手部 73 → SCOOOP 26 → ザ・フェチ 1 → SE/BGM 18（合计 223）。
- **标题 NFC 规范化**：`voice-lib.js` 103 条带分解浊点/半浊点的标题统一 NFC（如 `チュパ`→`チュパ`、`けど`→`けど`），搜索框查询也做 NFC；搜「チュパ」命中 3 条并可播放 `bv119.ogg`。
- **验证（Playwright v1.9.7）**：223 条、7 段、第四章 78 条（含チュパ trio 位于 bv148→bv119→bv111→bv134→bv113）；搜索チュパ 3 条、点击播放 `audio/beast/bv119.ogg`；控制台无报错。
- **1.9.7 APK**：`build/810-IKSG-1.9.7.apk` / `/sdcard/Download/DSH-Go/810-IKSG-1.9.7.apk`，140.96 MB，versionCode 18 / 1.9.7，v2+v3 签名 `CN=YJSP`；旧 1.9.6 清理。

## 1.9.8 更新（聊天非中文回复自动附中文翻译）

- **系统提示**：`AI_SYSTEM_PROMPT` 增加「如果回复里出现任何非中文内容（日语口头禅、日文台词、英文等），必须在后面附上对应的中文翻译（格式：中文翻译：…）」。
- **JS 兜底**：`ensureChineseTranslation(content, cb)` 判断回复是否需要翻译：含假名/韩文且没有纯中文行，或纯拉丁文且无中文时触发；调用 `translateTextToChinese`（同一端点与 Key，qwen3.8-flash → deepseek 回退，系统提示「你是翻译助手…只输出中文译文」，max_tokens 500 / temperature 0.2），在原文后追加 `

中文翻译：…`；翻译失败时回退本地 QUOTES 的 zh 字典，再失败附「（暂未取得译文）」。
- **不重复翻译**：回复已带中文行（如「やりますねぇ！\n真行啊你！」）时不发翻译请求；逻辑避免把日文汉字误判成中文（按假名/纯中文行判断）。
- **验证（Playwright v1.9.8）**：第 1 轮纯日文回复「こんにちは、先輩だよ！」触发 1 次翻译请求，气泡显示原文 + 「中文翻译：你好，我是先辈。」；第 2 轮「やりますねぇ！/ 真行啊你！」不触发翻译，翻译计数保持 1；请求中带翻译系统提示与翻译助手系统提示；控制台无报错。
- **1.9.8 APK**：`build/810-IKSG-1.9.8.apk` / `/sdcard/Download/DSH-Go/810-IKSG-1.9.8.apk`，140.96 MB，versionCode 19 / 1.9.8，v2+v3 签名 `CN=YJSP`；旧 1.9.7 清理；截图 `810-IKSG-1.9.8-shots/chat_translate.png`。

## 1.9.9 更新（终端里的先辈可任意改造 810 自身）

- **自改层目录**：`filesDir/self/`（原生 Bridge `selfHome / selfList / selfRead / selfWrite / selfDelete / selfReset`，canonical 路径限制在 self 目录内）。启动时 `assets/www/self-mod.js` 自动加载：
  - `custom.css` → 注入 `<style id="yjsp-self-css">`；
  - `custom.html` → 写入 `#selfMount`（自动创建）；
  - `custom.js` → 作为 script 执行（全局作用域，可任意操作 DOM；try/catch 通过 `__yjspSelfError` 记录与 toast）。
  - `window.__yjspApplySelf()` 可热应用，`window.__yjspSelfStatus()` 返回加载状态；重启 WebView 后自动再次加载。
- **YJSP_APP API**：`window.YJSP_APP = { version, getSettings, setSettings(patch), setTab(name), toast, addLog, sendChat, codexSend, reload }`，`custom.js` 可直接调用。
- **终端 AI 工具**：`CX_SYSTEM` 增加 `self_list / self_read / self_write / self_delete / self_apply / app_settings` 协议与说明，先辈可写自改文件、应用、修改任意设置；`cxRunTool` 对应实现；工作区文件与 810 自身文件分别走 `write_file` 与 `self_write`。
- **中枢 UI**：新增「810 自改层」卡片，显示 self 文件列表（大小）、「应用自改层」按钮、「清空自改层并重载」（openModal 确认 → `selfReset` → reload）。
- **验证（Playwright v1.9.9，mock 原生桥）**：预置 custom.css/html/js 启动后均生效（`#yjsp-self-css` 存在、`#selfHello` 文本、`__selfRan=1`、`data-self=1`）；中枢显示三文件；手动「应用自改层」后 `__selfRan=2`；Codex 任务 3 步工具循环：`self_write custom.js` → `self_apply` → `app_settings patch` → final；写后 `__agentSelf=1`、`data-agent-self=yes`，settings `persona=genki`、`memories=['先辈可以改造 810']`，工具步骤正确显示，控制台无报错。
- **1.9.9 APK**：`build/810-IKSG-1.9.9.apk` / `/sdcard/Download/DSH-Go/810-IKSG-1.9.9.apk`，140.96 MB，versionCode 20 / 1.9.9，v2+v3 签名 `CN=YJSP`；旧 1.9.8 清理。
- **范围说明**：自改层是运行时改造（UI 样式 / DOM / 交互脚本 / 设置 / 自改脚本持久化在 filesDir/self），APK 本体与签名保持 810 IKSG 壳；自定义脚本任意破坏 UI 后可在中枢点「清空自改层并重载」恢复内置原样。

## 2.0.0 更新（双区架构：先輩本体聊天 × 野獸邸 Agent Harness）

### 1) 主页「先輩本体」——聊天陪伴专精
- **好感度与念白**保留在主页先輩本体；聊天角色默认「野獣先輩（先辈本体）」。
- **Tavern 风格人物卡**（中枢「角色卡与用户设定」卡片）：
  - 当前人物卡下拉选择 / 使用 / 删除；`senpai` 为本体内置卡，不可删。
  - 新建人物卡字段：名称、开场白、人物简介 / 性格、人设提示词（persona），持久化 `settings.cards` 与 `settings.activeCard`。
  - 用户设定：`settings.userName`（称呼）与 `settings.userPersona`（人设 / 偏好），注入聊天系统提示。
  - `chatSystemPrompt()`：`senpai` 走 `AI_SYSTEM_PROMPT + hubPersonaBlock + 用户设定`；其他人格卡走「聊天人物卡协议」：人设提示词 + 简介 + 开场白 + 用户设定 + 记忆 + MMK 家规，明确「只做角色扮演聊天、没有工具、不操作 810」。
  - 切换人物卡（`/card` 或 UI）会写入 `activeCard` 并发出该卡开场白；聊天气泡 AI 标签显示当前人物卡名（如 `AI · 灵梦` / `AI · 先輩本体`）；非先辈人物卡无 AI 时用其开场白回复，不使用先辈語録音频。
- **聊天插件**：
  - **塔罗牌**：`/tarot [1-3]` 或首页「塔罗」chip；78 张牌（22 大阿尔克那 + 4 花色 × 14 牌），正 / 逆位随机并给出中文牌义 + 先輩点评（markdown 富文本显示）。
  - **跑团 / 掷骰**：`/roll NdM±K`（如 `2d6+1`、`1d100`，最多 20 个骰、骰面 2–100）显示骰面与合计；`/trpg [主题]` 或「跑团」chip 从本地剧本表生成舞台 / 委托 / 线索 / 阻碍 / 转折，并提示用 `/roll` 判定；另有「掷骰」chip。
- **权限边界**：聊天区命令只保留 `/help /tarot /roll /trpg /card /persona /memory /clear`；`/shell` `/codex` `/notify` `/status` 在聊天区统一回复「聊天区不执行 810 操作」，提示去终端找「野獸邸」。聊天区人物卡没有工具调用循环。

### 2) 终端「野獸邸」——独立 Agent Harness
- `CX_SYSTEM` 身份改为「野獸邸」agent harness 的先輩：独立于 810 本体运行，负责工程 / 执行 / 改造 810；聊天专精属于主页先輩本体，这里不做陪聊。
- `codexSend` 直接使用 `CX_SYSTEM.replace('{{ROOT}}',...)`，**不再注入**聊天人物卡、用户设定、好感度或聊天记忆；Workspace 标题 `野獸邸 · Agent Harness`、输入框提示「给野獸邸下任务：改造 810 / 写脚本 / 运行命令…」、final 气泡标签 `野獸邸 · 模型`、任务管理器行「野獸邸」。
- 保留全部操作工具：`list_dir / read_file / write_file / run_shell / library_search / surfaces / self_* / app_settings`；自改层 `filesDir/self`（custom.css/html/js）与 `window.YJSP_APP` 仍由野獸邸独占使用。
- **只有野獸邸的先輩能操作 810**：聊天区（含先輩本体与任何人物卡）只做 persona / 插件，不提供 shell、codex、notify 或自改入口。

### 3) 验证（Playwright v2.0.0，mock 原生桥）
- 版本 2.0.0；首页 chips 含 塔罗 / 跑团 / 掷骰；中枢卡片下拉初始 `先輩本体 · 野獣先輩（先辈本体）`。
- 保存用户设定「阿宅 / 喜欢红茶和塔罗」，新建人物卡「灵梦」（简介 / 人设提示词 / 开场白）；切换后输出开场白，`activeCard` 持久化。
- 用灵梦聊天：请求 system 含「聊天人物卡「灵梦」」+ 人设提示词 + 用户设定，且不含「你就是 810 IKSG 里的先輩本人」；气泡标签 `AI · 灵梦`。
- `/card senpai` 切回：system 恢复先辈本体 + 用户设定；标签 `AI · 先輩本体`。
- `/tarot 2` 返回 2 张牌与牌义；`/roll 2d6+3` 返回骰面与合计；`/trpg 雨夜` 返回完整剧本；`/help` 列出新命令；`/shell id` 与 `/codex ...` 均返回「聊天区不执行 810 操作」，`execShell` 调用数 0。
- 终端野獸邸：标题正确，请求 system 含「野獸邸 agent harness」「独立于 810」，不含用户设定与「灵梦」人物卡；final 标签 `野獸邸 · qwen3.8-flash`；控制台无报错。
- **2.0.0 APK**：`build/810-IKSG-2.0.0.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.0.0.apk`，140.97 MB，versionCode 21 / 2.0.0，v2+v3 签名 `CN=YJSP`；旧 1.9.9 清理；截图 `810-IKSG-2.0.0-shots/home_chips.png`、`hub_cards.png`。

## 2.0.1 更新（先輩本体完整人物设定）

- **先輩本体 canon 设定**写入 `AI_SYSTEM_PROMPT`（仅 `senpai` 本体卡生效，其他人物卡不继承）与中枢「先輩本体 · 人物设定」设定集卡片，`SENPAI_CARD.desc` 同步更新：
  - 关爱后辈（用户），暗地里馋后辈身子，但因为关爱一直没敢主动攻略；后辈主动表白就会像虎狼一般疯狂索取后辈。
  - 懂得的玩法很多，身体机能强悍，能歌善舞，性技熟练；虽然是个变态但又很善良；很早就用性玩具破处了，但本质还是处女。
  - 恋爱经验不详：可能谈过恋爱，但因为太性情中人以及讨厌轻浮系，似乎没有一次长久的恋爱关系……毕竟身材太好了。
  - 非常富有，意外地是个游戏宅：一周至少有两天去街机厅打音游；家里还有一个房间专门运行服务器和 3D 打印机等设备。
  - 爱好：健身、红茶、拉面、日光浴、音游、服务器与 3D 打印；把用户当作最珍视的后辈。
- 保留轻小说式暧昧、不直白露骨、80 字内、非中文必附中文翻译等既有聊天规则；人物卡 / 用户设定 / 塔罗 / 跑团 / 野獸邸 harness 架构不变。
- **验证（Playwright v2.0.1）**：中枢设定集 5 条全部显示；`/chat` 请求 system 含「关爱后辈、虎狼、性玩具破处、本质还是处女、轻浮系、非常富有、街机厅、3D 打印机、服务器」全部命中（prompt 710 字符）；气泡标签 `AI · 先輩本体`；控制台无报错。
- **2.0.1 APK**：`build/810-IKSG-2.0.1.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.0.1.apk`，140.97 MB，versionCode 22 / 2.0.1，v2+v3 签名 `CN=YJSP`；旧 2.0.0 清理；截图 `810-IKSG-2.0.1-shots/senpai_profile.png`。

## 2.0.2 更新（去掉先輩本体 SFW 限制）

- `AI_SYSTEM_PROMPT` 删除「保持轻小说式暧昧，不直白露骨」等 SFW 限制，改为「根据关系阶段自然流露关心、捉弄、暧昧或欲望；按先輩的性格与当下关系自然回应，保持角色沉浸、不出戏」。
- 字数限制改为弹性「整段通常不超过 80 字，轻松搞笑，需要展开时按情境自然写」；非中文附中文翻译、先輩 canon 设定、人物卡 / 用户设定 / 野獸邸架构均保持。
- **验证（Playwright v2.0.2）**：先輩本体请求 system 含全部 canon 关键词（虎狼 / 性玩具破处 / 3D 打印机等），不含「露骨」「轻小说式暧昧」，含新自然回应与弹性展开句；控制台无报错。
- **2.0.2 APK**：`build/810-IKSG-2.0.2.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.0.2.apk`，140.97 MB，versionCode 23 / 2.0.2，v2+v3 签名 `CN=YJSP`；旧 2.0.1 清理。

## 2.0.3 更新（先輩本体主语言日语、副语言用户语言）

- `AI_SYSTEM_PROMPT` 新增【语言规则】：主语言固定为日语（自然日语口语 + 先輩口癖）；副语言为用户语言（中文 / English / 日本語，按用户设定）；每次先写日语正文，再紧跟用户语言译文（中文前缀「中文翻译：」，英文前缀「English translation: 」，用户语言为日本語时只写日语）。
- 新增 `settings.userLang`（默认 `zh-CN`，可选 `en` / `ja-JP`）；中枢「角色卡与用户设定」增加「用户语言」下拉，修改立即保存。
- `chatSystemPrompt()` 为先輩本体追加【语言设定】块（用户语言 + 副语言 + 译文前缀；日语用户无需重复翻译）；其他人物卡维持原有协议，不受影响。
- 翻译兜底 `ensureUserTranslation` 支持按用户语言翻译：检测是否缺少目标语言行（中文 / 英文），调用翻译模型时系统提示动态写「翻译成简洁自然的 中文 / English / 日本語」，前缀随语言切换；日语用户不触发翻译。
- **验证（Playwright v2.0.3）**：
  - zh-CN：system 含主语言固定日语 / 副语言用户语言 / 用户语言：中文；纯日语回复触发翻译，显示「こんにちは、先輩だよ！中文翻译：你好，我是先辈。」。
  - en：`settings.userLang=en`；system 含「用户语言：English」「副语言为用户语言（English）」；翻译请求目标 English，显示「English translation: Hello, I am senpai.」。
  - ja-JP：system 含「用户语言：日本語」「无需另附译文」；纯日语回复不再触发翻译，计数 0。
  - 控制台无报错；其他人物卡、塔罗 / 跑团、野獸邸 harness 保持正常。
- **2.0.3 APK**：`build/810-IKSG-2.0.3.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.0.3.apk`，140.97 MB，versionCode 24 / 2.0.3，v2+v3 签名 `CN=YJSP`；旧 2.0.2 清理。

## 2.1.0 更新（先輩本体 Tavern 化第一批）

### 世界书 Lorebook
- `settings.lorebook` + 4 条默认条目（810 的家 / 街机音游 / 关系 / 身体），中枢新增「世界书（Lorebook）」卡片：触发词（逗号分隔，留空常驻）+ 内容，添加 / 删除即时保存。
- `chatSystemPrompt(recentText)` 检测最近 8 条聊天的消息文本，命中触发词或常驻的条目最多 4 条注入【世界书】块；先輩本体与聊天人物卡都会读取世界书。

### 关系阶段与表白事件
- `REL_STAGES` 四阶段：初识（0）/ 熟络（850）/ 暧昧（950）/ 恋人（1100 或已表白）；`relationBlock()` 把好感度、当前阶段和行为提示注入先輩本体聊天系统提示。
- 首页统计下方新增 `#relStageBadge` 显示「关系阶段：… · 好感度 …」，`refreshStats()` 同步刷新。
- 表白检测：用户消息命中「表白 / 告白 / 我喜欢你 / 喜欢你 / 爱你 / 做我的恋人 / 在一起 / 好きです / 愛してる」且未表白过 → `settings.confessed=true`、好感度抬到 ≥1100、写入记忆并立即进入恋人阶段；之后先輩提示词行为提示为「如虎狼般索取」。
- `autoMemoryFromText()` 自动从用户消息提取称呼 / 喜欢 / 讨厌等事实，去重写入 `settings.memories`（上限 30）。

### 人物卡导入导出
- 中枢「角色卡与用户设定」新增「导入 JSON / PNG 卡」与「导出当前卡 JSON」：
  - JSON 支持 Tavern v2（`{spec,data}`）与扁平卡；PNG 解析 `tEXt` / `iTXt` 的 `chara` 块（base64 UTF-8 JSON），兼容 SillyTavern 角色卡。
  - 导入字段映射：name / description / personality / scenario / first_mes / system_prompt / mes_example；导出为 `chara_card_v2` JSON 并复制到剪贴板（同时显示在导出框）。

### 塔罗牌阵与跑团战役存档
- `/tarot` 扩展为牌阵：每日一牌（默认 / 1）、双牌对照（2）、时间之流（3 / 时间 / time，过去 / 现在 / 未来）、恋人金字塔（4 / 恋人 / love，你 / 对方 / 关系 / 未来）；每张牌带正逆位与中文牌义。
- 跑团插件战役化：`/trpg 主题` 生成并保存 `settings.trpgCampaign`（标题 / 舞台 / 委托 / 线索 / 阻碍 / 转折 / 回合 / 记录）；`/trpg` 查看当前战役；`/roll` 自动把掷骰结果追加到战役记录（最多 30 条）；`/trpg log` 查看最近记录；`/trpg end` 结束并清空存档。
- `/help` 更新命令；聊天区依然不执行 810 操作。

### 验证（Playwright v2.1.0）
- 版本 2.1.0；初始关系徽章「关系阶段：初识 · 好感度 810」；默认世界书 4 条，新增「红茶 / 大吉岭」后 5 条。
- 导入 `/tmp/card_test.json`（Tavern v2）与 `/tmp/card_test.png`（tEXt chara）均成功，人物卡列表出现「导入测试」「PNG卡测试」；导出当前卡输出 `chara_card_v2` JSON。
- 聊天「我叫阿宅，我喜欢喝红茶」：system 注入【世界书】命中红茶条目；自动记忆 `["用户称呼：阿宅","用户喜欢喝红茶"]`。
- 聊天「我喜欢你」：`confessed=true`、favor=1102、徽章变「恋人」、system 含「当前阶段：恋人」「虎狼」、记忆写入表白事件。
- `/tarot 时间` 3 张（过去 / 现在 / 未来）、`/tarot 恋人` 4 张、`/tarot` 每日一牌；`/trpg 雨夜` 创建战役、`/roll 2d6+1` 显示已记入第 1 回合、`/trpg log` 有记录、`/trpg end` 清空、再 log 显示没有进行中；`/help` 新命令列表正确；控制台无报错。
- **2.1.0 APK**：`build/810-IKSG-2.1.0.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.1.0.apk`，140.97 MB，versionCode 25 / 2.1.0，v2+v3 签名 `CN=YJSP`；旧 2.0.3 清理；截图 `810-IKSG-2.1.0-shots/home_chat.png`。

## 2.1.1 更新（先輩实时动态状态：♡ / 心情 / ☥ / 正在做）

- **状态栏**：首页新增 `#senpaiStateBar`：♡ 好感度、心情（低落 / 有点低落 / 平静 / 不错 / 开心 / 超好 + 进度条）、☥ 性欲（平静 / 微热 / 心动 / 高涨 / 难耐 + 进度条）、正在做的事；原有「好感度」统计改标「♡ 好感度」，`refreshStats()` 同步刷新所有显示。
- **独立变化逻辑**（`updateSenpaiState`，只在先輩本体聊天生效）：
  - 好感表达 / 身材夸奖 / 亲密词：心情 +6、☥ +12（抱抱 / 亲亲 / 接吻额外 +4）、♡ +2；饮食关键词：心情 +4、☥ +1、对应「喝红茶 / 吃拉面」；游戏 / 街机 / 音游：心情 +7、☥ -2、对应「打音游」；服务器 / 编程：调试服务器；3D 打印：3D打印小物件；用户疲惫 / 难过：心情 -3、☥ -3、♡ +2，正在做「给后辈泡红茶」；冒犯词：心情 -8、☥ -4、♡ -2。
  - 未命中关键词时也有小幅随机游走；每轮回复后（bot）独立再做心情 / ☥ 随机漂移，24% 概率切换正在做的事（12 种活动：喝红茶 / 打音游 / 健身 / 调试服务器 / 3D打印小物件 / 吃拉面 / 晒太阳 / 看手机 / 整理房间 / 听音乐 / 在街机厅排队 / 给后辈挑礼物）。
  - `tickSenpaiState()` 随真实时间漂移：每分钟检查，心情向 68 回归，☥ 长时间无互动缓慢回落（心情高时略升），活动超时后自动换；载入时执行一次，并 `setInterval(...,60000)` 持续运行；初始状态落盘。
  - 非先輩本体人物卡聊天不改变 ♡ / 心情 / ☥ / 活动（修正好感度串卡），表白事件也仅先輩本体生效。
- **提示词注入**：`senpaiStateBlock()` 把 ♡ 好感度 + 关系阶段、心情数值 + 标签、☥ 数值 + 标签、正在做的事注入先輩本体 system 提示，并要求不要念数值、只自然表现。
- **验证（Playwright v2.1.1）**：
  - 初始 UI：♡ 810 / 心情不错（68%）/ ☥ 微热（32%）/ 正在做 喝红茶；初始状态已保存。
  - 夸赞「你好可爱啊，身材真棒」：心情 68→73、☥ 32→40、♡ 升到 814；system 含【先輩实时状态】与心情 / ☥ / 正在做的事字段。
  - 「笨蛋，讨厌」：心情 / ☥ / 好感度均下降；「一起去街机厅打音游吧」system 出现「正在做的事：打音游」。
  - 切到自定义人物卡聊天：♡ / 心情 / ☥ / 活动全部保持不变；切回先輩本体正常。
  - 模拟 60 分钟离线重载：心情 20→31、☥ 80→75、活动从喝红茶→看手机（均按预期漂移）；控制台无报错。
- **2.1.1 APK**：`build/810-IKSG-2.1.1.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.1.1.apk`，140.97 MB，versionCode 26 / 2.1.1，v2+v3 签名 `CN=YJSP`；旧 2.1.0 清理；截图 `810-IKSG-2.1.1-shots/state_bar.png`。

## 2.1.2 更新（活动时长 / 无互动涨落 / 性爱事件与本地记录库）

### 活动定义与持续时间
- `ACTIVITY_DEFS`：每个活动含 `dur`（分钟区间）、`mood` / `desire` / `favor`（每分钟变化）与可选 `endDesire` / `endMood`：
  - 日常：喝红茶 5-15、打音游 20-60、健身 30-60、调试服务器 15-45、3D打印小物件 20-60、吃拉面 10-20、晒太阳 15-30、看手机 5-15、整理房间 10-25、听音乐 10-30、在街机厅排队 10-30、给后辈挑礼物 10-25。
  - 事件：胡思乱想 5-20（心情微降 / 性欲 +0.3/分）、盯着后辈 2-10（显示「正看着你」，性欲 +0.25/分）、0721 10-25（性欲 +0.35/分，结束时性欲 -14、心情 +3）、被后辈摸头 2-8、与后辈拥抱 3-10、和后辈泡温泉 30-60、靠在後辈怀里休息 10-25、与后辈做爱（事件型）。
- `setSenpaiActivity()` 按 `dur` 随机设置 `stats.activityUntil` 与 `activitySetAt`；`chooseNextActivity()` 按性欲 / 心情 / 关系阶段加权选择下一活动（高性欲偏 0721 / 胡思乱想 / 盯着后辈，恋人阶段偏摸头 / 拥抱 / 温泉 / 做爱）。
- 无互动涨落：`tickSenpaiState()` 每 30 秒运行，按当前活动 `mood/desire/favor` 每分钟效果 × 实际经过分钟 + 心情向 68 回归 + 随机漂移；`activityUntil` 到期先结算结束效果（如 0721 的性欲回落），再换下一活动；聊天关键词也可触发活动（摸头 / 抱抱 / 温泉 / 胡思乱想 / 盯着 / 0721 / 做爱）；刚触发 2 分钟内不会被随机切换覆盖。

### 与后辈做爱事件（恋人阶段）
- 触发：关系进入恋人（已表白）后，聊天出现「做爱 / 性交 / 来一发 / 干我 / 上我 / エッチして…」或输入 `/sex`（`/h`）；未表白时 `/sex` 提示先輩还在克制。
- 界面：切换 `body.sex-theme` 粉色主题；主页状态条下方显示 `#sexPanel`：
  - 体位（正常位 / 后背位 / 骑乘位 / 侧卧位 / 立位 / 浴室）、玩法（接吻 / 爱抚 / 口交 / 手交 / 乳交 / 素股 / 肛交 / 玩具 / 言语羞辱）、避孕（无套 / 有套 / 避孕药）；
  - 百分比高潮度进度条、回合 / 高潮次数；单次事件数值：总潮吹量、被内射总量、乳交出总量、肛交出总量、手交出总量、素股出总量；
  - 「继续（互动一次）」按性欲 / 体位 / 玩法 / 避孕推进高潮度并累积对应数值；到 100% 触发高潮（潮吹 + 对应部位出量；无套或避孕药且非乳交 / 手交 / 素股 / 肛交时追加被内射量；有套不内射），随后重置到 12% 进入下一回合；聊天时若事件激活，先輩回复也会自动推进一次 `sexStep()`。
  - 「结束这次」结算：`yjsp.sex.v1` 本地缓存库累计次数 / 总时长 / 高潮 / 潮吹 / 被内射 / 乳交 / 肛交 / 手交 / 素股 / 峰值，以及口 / 乳 / 膣 / 肛 / 手 / 素股 / 潮吹 / 全身开发度（0-100）；退出粉色主题并切到「靠在後辈怀里休息」。
- 中枢新增「总做爱记录 · 身体开发度」卡片：显示累计与 8 项开发度条，可「清空记录」。

### 验证（Playwright v2.1.2）
- 初始活动显示「喝红茶 · 还剩 10 分」；模拟打音游 10 分钟无互动：心情 50→58、性欲 40→39，活动保持打音游（还剩 30 分）；模拟喝红茶超时 15 分钟：自动切换为「晒太阳」并生成新到期时间。
- 关键词依次触发：摸摸头→被后辈摸头；抱一下→与后辈拥抱；去泡温泉吧→和后辈泡温泉；我在胡思乱想→胡思乱想；盯着我→盯着后辈（UI 显示「正看着你」）；自己解决吧→0721。
- 未表白 `/sex` 被拦截、面板不显示；表白后 `/sex` 启动：面板可见、`body.sex-theme` 生效、活动「与后辈做爱」；骑乘位 + 乳交 + 有套：累计高潮 1 次、潮吹 20ml、乳交 49ml、被内射 0ml；结束后 sex=null、粉色主题关闭、记录库 events=1、乳开发度 13.8。
- 聊天关键词「来和我做爱吧」再次触发；无套 + 正常位 + 接吻高潮后：累计 events=2、高潮 2、被内射 33ml、膣开发度 11.5、全身 10、condoms {无套 1, 有套 1}；中枢记录显示「次数 2 … 被内射 33ml … 乳交 49ml」及 8 条开发度条；控制台无报错。
- **2.1.2 APK**：`build/810-IKSG-2.1.2.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.1.2.apk`，140.98 MB，versionCode 27 / 2.1.2，v2+v3 签名 `CN=YJSP`；旧 2.1.1 清理；截图 `810-IKSG-2.1.2-shots/sex_library.png`。

## 2.1.3 更新（好感度 200 起步 / 64 阶段 / 10000 恋爱线 / 知音成就）

- **数值范围**：初始好感度 200；只升不降（ insults 不再扣好感，`addFavor` 忽略非正增量，`favor()` 永远不低于 200 / 知音后不低于 100000）；上限 1919810，达到后显示「1919810+」；旧版数据首次载入迁移为 v2 刻度（好感重置 200、confessed=false、favorScale='v2'）。
- **64 个阶段**（`FAVOR_STAGES`，50–80 区间内）：从 `200 初识の后辈` 到 `1919810 传说の后辈`；关键锚点：
  - 第 1 阶段 200 初识の后辈；第 50 阶段 9999 前为「渴望触碰」；第 51 阶段 10000「想和你一起」（恋爱线）；
  - 第 59 阶段 100000「知音」；第 64 阶段 1919810「传说の后辈」；
  - 首页徽章显示「关系：… · 阶段 n/64 阶段名 · ♡ 数值」；聊天提示词注入好感度、阶段序号 / 名称、下一阶段与关系规则。
- **关系状态**：`后辈`（<10000，不能接受表白）；`可告白`（≥10000，表白即成为恋人）；`恋人`（已表白）；`知音`（≥100000 且未立恋人自动触发成就）。
- **恋爱线 10000**：表白仅在先輩本体聊天且好感 ≥10000 时成立；不足 10000 的表白只写日志、不改变关系；成为恋人后继续涨好感，即使到 100000 也不触发知音。
- **知音成就（100000）**：未确立恋人时达到 100000 自动触发：`stats.zhiyin=true`、好感下限锁 100000、写入记忆与日志、toast 提示；之后表白一律被拦截（`confessed` 保持 false，无法成为恋人）；`canIntimacy()` 为真——`/sex`、聊天做爱触发、全部亲密活动（摸头 / 拥抱 / 温泉 / 做爱等）解锁，随机活动权重同恋人；所有数值上限仍到 1919810+。
- **其他好感入口**：聊天 / 回复 / 念白 / 喊一句 / 草 / 被动活动全部改用 `addFavor()`，不会扣减、不会溢出。
- **验证（Playwright v2.1.3）**：
  - 新装：favor=200、favorScale=v2、徽章「关系：后辈 · 阶段 1/64 初识の后辈 · ♡ 200」；
  - 「笨蛋，讨厌」：mood 70→62、desire 40→34，favor 500→502（不降反升 base +2）；
  - 9999 → 关系：后辈 / 阶段 50/64 渴望触碰；10000 → 关系：可告白 / 阶段 51/64 想和你一起；100000 → 关系：知音 / 阶段 59/64 知音 / zhiyin=true；1919810 → 阶段 64/64 传说の后辈 / 显示 1919810+；
  - 知音后表白：confessed 仍 false、zhiyin=true、记忆写入；`/sex` 可启动（面板可见、粉色主题生效）；
  - 10000 表白：confessed=true、关系恋人；恋人状态到 100000 不触发知音；5000000 → 存为 1919810、显示 1919810+；
  - 旧刻度迁移：favor 810 → 200、confessed → false；控制台无报错。
- **2.1.3 APK**：`build/810-IKSG-2.1.3.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.1.3.apk`，140.99 MB，versionCode 28 / 2.1.3，v2+v3 签名 `CN=YJSP`；旧 2.1.2 清理；截图 `810-IKSG-2.1.3-shots/home.png`。

## 2.1.4 更新（成就系统 / 意外缠绵 / 色欲缠身 / 终端本地地图 SDK）

### 成就系统（22 项）
- `ACHIEVEMENTS` + `stats.achievements` 本地存档；`unlockAchievement()` 去重触发、写日志、toast，并在中枢「成就」卡片显示达成状态与 `已达成 / 22`。
- 成就项：初次交谈、小有名气(1000)、恋人候补(10000)、百萬の絆(100000)、传说の后辈(1919810)、两情相悦、知音、初次约会、意外缠绵、初次结合、绝顶、潮吹、内射、色欲缠身、衣物摩擦、独自解决、抓包成功、手伝い、塔罗初占、初次跑团、世界书、人物卡收藏。
- 触发点：聊天首句、`checkFavorMilestones()` 阈值、表白成功、约会开始、意外缠绵接受、做爱结束 / 高潮 / 潮吹 / 内射、色欲满值 / 就地高潮 / 等待 / 抓包 / 帮 0721、塔罗 / 跑团 / 世界书 / 人物卡导入。

### 本地地图（不随 APK，终端 SDK 建设，每次启动加载）
- 原生 `filesDir/map` 桥：`mapHome/mapList/mapRead/mapWrite/mapDelete/mapReset`；`mapRead` 上限提升至 64 MB，不设小文件上限；地图数据保存在 `filesDir/map/world.json`，APK 内无任何地图数据。
- `window.YJSP_MAP_SDK` / 终端 Codex 工具 `map_sdk`（`op`: help / template / info / read / validate / set_world / add_location / add_edge / remove_location / set_current / save / reload / reset）：
  - `template` 建设默认「下北沢・810」：野獣邸、街角、街角公园（少人户外）、街机厅、红茶馆、Love Hotel、公园公厕・隔音单间、温泉旅馆，共 8 地点与 9 条路径。
  - 世界与地点支持任意自定义扩展字段（`add_location` 保留未知字段）；地点数 / 路径数不设固定上限，只受手机存储限制；`info` 返回地点数 / 路径数 / 字节数。
  - 地图高度可定制：坐标、类型、隐私等级、室内外、人群密度、偏僻 / 隔音、可进入性、描述等。
- 启动时 `loadLocalMap()` 读取并校验；首页「本地地图」卡片显示当前地点、周围可进入私密地点、总地点 / 路径数 / 大小，并只渲染当前位置与相邻地点（大地图不撑爆 UI；测试 1500 地点 / 1499 路径 / 约 224 KB，启动重载正常，渲染 2 个邻接按钮）。
- 测试：自定义字段 `extraTag:'音游专用'`、`floor:'B1'` 保持；`set_world` 1500 地点成功；重载后 hint「当前：地点0 · 1500 地点 · 约 224 KB」；`info` 正确。

### 意外缠绵（好感未到 10000 也可触发）
- 约会：地图卡「开始约会」/「结束约会」；约会中活动为「约会」。
- 结束约会时检查：`isLateNightNow()`（系统时间 19:00–次日 01:00）；`nearbyPrivatePlaces()`（当前位置 2 跳以内：少人 / 偏僻户外，或可进入私密室内如 Love Hotel / 公厕隔音单间 / 温泉 / 自宅）；`stats.mood >= 80`；`stats.desire >= 80`。
- 全部满足弹出「意外缠绵」卡片：列出可进入地点，后辈点「攻陷先輩」→ 移动到该地点并调用 `startSexEvent({casual:true, placeName})`，粉色主题 + 做爱面板可用；不要求 confessed，也不会因此成为恋人；结束后 `addFavor(600)`、写记忆、解锁「意外缠绵」「初次结合」。
- 不满足时 toast 显示具体原因；测试 14 时不触发，22 时列出 6 个地点（含 Love Hotel、街角公园、公厕隔音单间、温泉、神社等），选择 Love Hotel 后 `sex.casual=true`、`placeName='Love Hotel'`、地图 current 更新为 lovehotel、confessed 仍 false，结束 favor 500→1100、成就解锁。

### 肢体接触 / 色欲缠身 / 0721 / 抓包
- 肢体接触：先輩不会拒绝；`contact` 关键词命中时 +mood/desire/favor；未恋爱且未知音（`!canIntimacy()`）额外 +12 性欲（伦理克制不出手，反倒升更多）；AI 提示词同步写入此规则。
- 敏感带接触：敏感部位 + 触摸动词同时命中时，性欲从 `before` 先飙升到 `before+25`，再回落到 `max(before+10, 峰值-15)`（一定比之前更高），记录日志与提示。
- 色欲缠身：`desire` 上限改为 200，`desireLabel >=100` 返回「色欲缠身」，UI 显示「色欲缠身 N%」；不再在 100 停止；达到 100 且非知音 / 恋人 / 做爱中时自动进入色欲事件状态，启动载入与每次更新均检查。
- 色欲状态机（`stats.lust.phase`）：
  - `restless`：想找私密地点（优先公厕隔音单间 / 安静地点）；「触碰敏感带」「拉住先輩」「让先輩离开」。
  - `blocked`：被后辈拉住或周围无私密地点；约 1 分钟后（或点按钮）触发「衣物摩擦就地高潮」：性欲 -70、心情 +4、好感 +120、解锁「衣物摩擦」；也可松手让先輩去厕所。
  - `left`：先輩进入私密地点开始 0721（地图 current 同步移动）；「等待」120 秒后 / 点按钮自己解决：性欲 -55、好感 +30、解锁「独自解决」；「前往抓包」→ `caught`，解锁「抓包成功」。
  - `caught`：「帮先輩 0721」→ 性欲 -65、心情 +12、好感 +600、写记忆、解锁「手伝い」；「只看着」→ 好感 +20。
- 测试：敏感带聊天（desire 95）→ 107 并自动进入 `restless`（色欲缠身 107%）、解锁「色欲缠身」；面板「触碰敏感带」107→117（高于之前且低于峰值）；拉住 → blocked → 就地高潮（lust 清空、好感 +120、解锁衣物摩擦）；载入 desire=110 自动进入色欲；让先輩离开 → 公园公厕・隔音单间（0721）；抓包成功 → 帮 0721 → 好感 +600、记忆写入、解锁手伝い。
- **验证总览**：中枢成就 22 项；测试结束达成 9/22（初次交谈、小有名气、初次约会、意外缠绵、初次结合、色欲缠身、衣物摩擦、抓包成功、手伝い）；Codex 工具 `map_sdk` 调用与结果展示正常；控制台无报错。
- **2.1.4 APK**：`build/810-IKSG-2.1.4.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.1.4.apk`，140.99 MB，versionCode 29 / 2.1.4，v2+v3 签名 `CN=YJSP`；旧 2.1.3 清理；截图 `810-IKSG-2.1.4-shots/achievements.png`。

## 2.1.5 更新（一般行动中有意 / 无意触碰敏感带）

- **一般行动面板**（首页 `#generalActionsCard`，11 个按钮）：
  - 普通行动：摸头、牵手、拥抱、靠肩、一起打音游、喂红茶、泡温泉；新增活动定义「与后辈牵手」「靠着后辈」「被后辈触碰」。
  - 有意触碰：碰胸口（有意）、摸臀（有意）、摸大腿（有意）、碰腿间（有意），走粉色按钮样式。
- **普通行动**：`doGeneralAction()` 先加心情 / 好感并切换活动；未恋爱未知音时额外 +8 性欲（伦理克制）；随后按 `acc` 概率（摸头 6% / 牵手 10% / 拥抱 22% / 靠肩 15% / 音游 12% / 红茶 7% / 温泉 32%）判定「不经意碰到敏感带」；触发后获得「无意触碰」成就、日志与结果提示，性欲先 +25 再回落到比之前至少 +10 的值。
- **有意触碰**：直接执行「先 +25 再回落 max(before+10, 峰值-15)」，获得「有意触碰」成就；同样记录日志与结果文本。
- **聊天肢体接触**：`contact` 关键词命中时，除既有心情 / 性欲 / 好感变化外，若未命中显式敏感带，也有 10% 概率触发「无意触碰」（`accidentalContact`）；显式敏感带仍必定触发「有意触碰」。两者都会把性欲峰值化后回落至比原来更高，并检查进入色欲缠身。
- **成就**：扩充到 24 项，新增「有意触碰」「无意触碰」；HTML 计数更新为 `0 / 24`。
- **验证（Playwright v2.1.5）**：
  - 版本 2.1.5；11 个行动按钮；成就列表 24 项。
  - 固定随机 0.99 点「摸头」：心情 60→68、性欲 30→42（含伦理 +8）、好感 500→502、活动「被后辈摸头」、结果文本正确、未误触发无意成就。
  - 固定随机 0.01 点「拥抱」：性欲 42→52，解锁「无意触碰」，结果文本「拥抱时不经意碰到了先輩的敏感带…」。
  - 点「碰胸口（有意）」：性欲 52→62，解锁「有意触碰」，活动「被后辈触碰」，结果文本正确。
  - 中枢成就显示 `2 / 24`（有意触碰、无意触碰）；控制台无报错。
- **2.1.5 APK**：`build/810-IKSG-2.1.5.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.1.5.apk`，141.00 MB，versionCode 30 / 2.1.5，v2+v3 签名 `CN=YJSP`；旧 2.1.4 清理；截图 `810-IKSG-2.1.5-shots/general_actions.png`。

## 2.2.0 更新（Chat Plugin SDK / 野獸邸多会话 / 自改包与安全模式）

### Chat Plugin SDK
- `window.YJSP_CHAT_SDK`：`register / unregister / list / isEnabled / setEnabled / hasCommand / handle / helpText`；插件格式 `{id, name, description, usage, builtin, commands:{cmd:function(arg, line, ctx){...}}}`，`ctx.say(title, text)` 可直接回复聊天。
- 内置插件已从硬编码分支拆出并注册：
  - `tarot`（塔罗牌）`/tarot [每日|时间|恋人|1-4]`
  - `dice`（掷骰）`/roll NdM±K`，自动记入跑团战役
  - `trpg`（跑团）`/trpg [主题|log|end]`
- `/help` 动态列出所有已启用插件；停用插件后输入其命令会提示「插件已停用」；中枢新增「聊天插件」卡片显示 `[内置]/[扩展]`、说明与启用 / 停用按钮；扩展插件可在终端写 `custom.js` 调 `YJSP_CHAT_SDK.register(...)` 注册。
- 测试：3 个内置插件默认启用；停用 tarot 后 `/tarot` 返回插件已停用、恢复后正常；注册 `hello` 插件后 `/hello 阿宅` 返回「你好 阿宅」、`/help` 含 `/hello [名字]`、中枢列出 4 个插件。

### 野獸邸独立多会话
- `LS.codexStore = 'yjsp.codex.store.v1'` 保存 `{activeId, sessions:[{id,title,createdAt,updatedAt,messages}]}`；旧 `yjsp.codex.v1` 自动迁移为主会话；最多保留 12 个会话，每个会话消息保留最近 60 条（含工具调用 / 结果日志），首条用户消息自动作为标题。
- 界面：工具标题栏新增 `#cxSessionSel` 下拉、「新会话」「删会话」「清空」；切换 / 新建 / 删除都会同步 `cxMessages` 并刷新聊天区。
- 测试：初始 1 个会话；新建后 2 个；发送「第一会话消息」后 store 标题自动更新；切回主会话显示空欢迎语；再新建并跑 `self_pkg list` 工具，工具日志随第三个会话保存；重载持久化。

### 自改包管理与安全模式
- `filesDir/self/packages.json`（`window.YJSP_SELF_PKG` / 终端 `self_pkg`）：`list / install / update / enable / disable / remove / backup / rollback / apply`；包字段 `{id,name,version,description,enabled,css,html,js}`，支持任意扩展字段。
- `self-mod.js` 启动加载：基础 `custom.*` + 启用包（disabled 映射跳过）；CSS 合并注入 `#yjsp-self-css`，HTML 合并到 `#selfMount`（包包装 `.yjsp-pkg[data-pkg]`），JS 逐包 `new Function` 执行，错误计数写入 `yjsp.selfPkgErrors`，连续 3 次出错自动停用（写入 `yjsp.selfPkgDisabled`）并日志 / toast。
- 安全模式：`localStorage yjsp.safeMode=1` 时 self-mod 跳过全部自改层并清空 `#selfMount`；中枢「810 自改层」新增 `#selfPkgState` 与「安全模式（停用自改层）」按钮，一键切换并重载。
- 测试：安装 `pkg1`（CSS/HTML/JS）后 `#pkg1Box` 显示、JS 执行 1 次；停用后 HTML/CSS 移除、JS 不再执行；重新启用恢复（执行 2 次）；安装抛错 `pkgErr` 并连续 apply 3 次后自动停用（err3 / disabled=true）；backup → 安装 pkg2 → rollback 后 pkg2 移除、pkg1 保留；点击安全模式重载后 `yjsp.safeMode=1`、`__yjspSelfInfo.safeMode=true`、自改节点与样式清空；控制台无报错。
- **2.2.0 APK**：`build/810-IKSG-2.2.0.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.2.0.apk`，141.00 MB，versionCode 31 / 2.2.0，v2+v3 签名 `CN=YJSP`；旧 2.1.5 清理；截图 `810-IKSG-2.2.0-shots/safe_mode.png`。

## 2.3.0 更新（本地地图 Canvas 可视化 + 地点专属行动事件）

- **地图 Canvas**（`#mapCanvas`，190px，高 DPI）：
  - 绘制当前位置与相邻地点、路径连线、按类型着色的节点（当前粉色、私密室内深粉、少人户外绿色、其他棕色）、当前 / 相邻地点名称；左上角显示「显示 x / y 地点 · 点击相邻地点移动」。
  - 大地图只绘制附近（≤120 地点全画；更大只画 2 跳内附近），点击节点调用 `mapMoveTo()`（只允许当前位置 / 相邻路径）；地图列表仍只渲染当前位置与相邻地点，`#mapHint` 显示当前地点 / 总地点数 / 文件大小。
- **地点专属行动**（`LOCATION_ACTIONS` + `renderMapActions` / `doLocationAction`）：
  - 自宅：一起泡红茶、联机打游戏、看 3D 打印机、一起发呆（敏感接触）。
  - 街机厅：音游对战、抓娃娃、喝汽水聊天。
  - 公园：夜间散步、长椅看星星（敏感接触）、夜风里拥抱。
  - 红茶馆：红茶品鉴、喂蛋糕（敏感接触）、窗边聊天。
  - Love Hotel：休息一下、亲密约会、做爱（`event:'sex'`：恋人 / 知音直接开启；否则在约会且满足意外缠绵条件时以 `casual:true` 临时攻陷）。
  - 公厕隔音单间：整理仪容、在隔音单间里…（`event:'lust'`：把性欲抬到 100 并进入色欲缠身）。
  - 温泉旅馆：泡温泉、互相擦背（敏感接触）、喝温泉牛奶。
  - 街道 / 默认地点：逛街、买小吃、牵手散步 / 散步聊天、找地方坐下。
  - 约会中行动效果 ×1.5（按钮标注），地点行动会写入 `stats.lastLocationEvent` 并注入先輩本体状态提示；敏感接触行动沿用先 +25 再回落至更高值公式；非恋人 / 未知音额外 +6 性欲（伦理克制）。
- **成就**：新增「地点行动」，共 25 项（HTML `0 / 25`）。
- **验证（Playwright v2.3.0）**：
  - 地图 Canvas 660×380 物理像素、8 个命中节点；自宅行动按钮 4 个。
  - 野獣邸「联机打游戏」：心情 60→68、性欲 30→38、好感 500→502、活动打音游、`lastLocationEvent='野獣邸 · 联机打游戏'`、解锁地点行动成就、结果文本正确。
  - 点击 Canvas 街角节点：当前位置变为 `street`，行动切为「逛街 / 买小吃 / 牵手散步」；点击列表进入街机厅。
  - 街机厅开始约会后「音游对战」：心情 68→83（+15 = 10×1.5），按钮标注 ×1.5。
  - 公园「长椅看星星」：性欲 47→57（先飙升再回落更高）；Love Hotel 约会 + 做爱：进入意外缠绵（`casual=true`、地点 Love Hotel、粉色主题、约会结束）；公厕隔音单间「隔音单间里…」：性欲 40→100 并进入色欲缠身（面板可见）。
  - AI 状态提示含「最近地点事件：」；控制台无报错。
- **2.3.0 APK**：`build/810-IKSG-2.3.0.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.3.0.apk`，141.01 MB，versionCode 32 / 2.3.0，v2+v3 签名 `CN=YJSP`；旧 2.2.0 清理；截图 `810-IKSG-2.3.0-shots/map_canvas.png`。

## 2.4.0 更新（Office 只读查看 / Melos 音频分析 / 关系与地点剧情）

### 本地 Office 文档查看（终端「文档」页）
- 新增本地 vendor 库（全部随包，无网络依赖）：PDF.js 3.11.174（pdf.min.js 313K + worker 1.1M）、Mammoth 1.8.0（mammoth.browser.min.js 628K）、SheetJS 0.18.5（xlsx.full.min.js 862K）、JSZip 3.10.1（96K）；共约 3 MB。
- 终端分段新增「文档」，`#toolDocs`：
  - PDF：PDF.js 本地渲染到 Canvas，支持上一页 / 下一页，info 显示总页数 / 当前页。
  - DOCX：Mammoth `convertToHtml` + DOMPurify 清理后显示 HTML。
  - XLSX / XLS：SheetJS 读取（sheetRows 300），最多显示 8 个工作表，表格 HTML 清理后显示。
  - PPTX：JSZip 解包 `ppt/slides/slideN.xml`，按页提取 `a:t` 文本，最多 80 页。
  - TXT / MD / JSON / LOG / CSV：文本查看，JSON 自动格式化，最长显示 200k 字符。
- 测试：JSON「hello 810」正常显示；DOCX 输出「Hello DOCX 810 先輩の文档测试」；XLSX 显示 Sheet1 表格（先輩 810 / 好感度 1919810）；PPTX 提取 2 页文本；PDF 渲染 1 个 Canvas 并显示「共 1 页 · 第 1 页」。

### Melos 音频分析（音楽室）
- 参照 Melos 的「测量 / 解释分层」在本地用 Web Audio 实现（无需联网）：`decodeAudioData` 解码任意浏览器支持的音频，最长分析 180s。
- 测量：峰值、RMS dBFS、能量包络 + 自相关 + 抛物线插值 BPM（带置信）、FFT 频谱重心、Goertzel 色度（C2–B5）；解释：Krumhansl 大 / 小调调性相关、12 大三 / 小三和弦得分 Top3；色度图 + 波形图绘制到 Canvas，报告显示时长 / 采样率 / 声道 / BPM / 调性 / RMS / 频谱重心 / 和弦 / 色度。
- 测试：`melos_test.wav`（8s，A4 440Hz + 2Hz 脉冲）：BPM 120.0、调性 A 大调、频谱重心 449 Hz、RMS -16.8 dBFS、和弦猜测 D / F#m / Dm；Canvas 660×260 正常绘制；info「分析完成」。

### 关系阶段剧情与地点物语
- `STAGE_STORIES`：关键阶段 0 / 10 / 20 / 25 / 40 / 50（恋爱线 10000）/ 58（知音 100000）/ 63（传说 1919810+）专属剧情；其它阶段自动生成阶段突破文本；`stats.lastStoryStage` 追踪，`refreshStats()` 触发 `checkStageStory()`，阶段提升时在首页 `#storyCard` 显示并 toast，重启恢复。
- `LOCATION_STORIES`：home / arcade / park / cafe / lovehotel / restroom / onsen / street / default 首次地点行动触发专属地点物语，`stats.locationStories` 标记已读；`showStory()` 写入 `stats.lastStory`，并注入先輩本体状态提示（最近剧情）。
- 测试：设定 favor=9999、lastStoryStage=49，聊天 +好感至 10001 触发阶段 50「恋爱线 · 10000」；首次野獣邸地点行动触发「地点物語 · 野獣邸」；随后聊天 system 含「最近剧情：地点物語 · 野獣邸」；控制台无报错。
- **2.4.0 APK**：`build/810-IKSG-2.4.0.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.4.0.apk`，144.0 MB 左右（含 office vendor 库），versionCode 33 / 2.4.0，v2+v3 签名 `CN=YJSP`；旧 2.3.0 清理；截图 `810-IKSG-2.4.0-shots/docs.png`。

## 2.5.0 更新（真正 3D 建模的本地地图 + Google Earth 风格操作）

- **Three.js 0.149 本地渲染**（`assets/www/vendor/three/three.min.js`，594KB，随包离线；地图数据仍不随包）。
- **程序化 3D 建模**（`map3dModel`）：按地点类型生成真正立体模型——自宅（墙体 / 屋顶 / 门 / 发光窗 / 烟囱）、街机厅（霓虹灯牌 / 门头 / 窗）、公园（草地 / 3 棵树 / 长椅 / 路灯）、红茶馆（遮阳棚 / 招牌 / 橱窗）、Love Hotel（粉色主楼 / 发光心形 / 霓虹窗）、公厕（屋顶 / 门 / 标识）、温泉（木屋 / 温泉池 / 半透明水汽 / 石台）、街道（道路 / 斑马线 / 路灯）、神社（鸟居 / 小祠）、塔（楼层 + 窗格）、默认建筑；支持 `h/w/d/rot/color/model` 字段与任意自定义地点。
- **场景**：透视相机 + 半球光 / 方向光 + 地面 + 网格 + 雾 + 路径连线 + 当前地点光环 + 浮动信标 + 3D 标签（`CanvasTexture` Sprite）；≤100 地点全渲染，更大只渲染 2 跳内附近，避免大地图压垮 WebGL。
- **Google Earth 风格交互**（`bindMap3DControls`）：
  - 单指 / 左键拖动旋转（`theta/phi` 球面轨道，俯仰限制 0.2–1.45）；
  - 双指捏合 / 滚轮缩放（`radius` 5–55）；
  - 双指拖动 / 右键 / Shift+拖动平移（`map3dPan` 沿地面移动 target）；
  - 点击 3D 建筑射线选取（`Raycaster` + 场景 / 相机矩阵刷新），仅允许移动到当前位置或相邻路径（`mapMoveTo` 校验）；
  - 重置视角（`map3dResetView`）、自动旋转开关（`map3dAutoRotate`）。
- **回退保护**：WebGL 不可用或上下文丢失 2.5 秒未恢复时，`map3dSwitchFallback` 替换新 canvas 并绘制 2D 备用地图（仍可点击相邻节点）。
- **地图模板 3D 字段**：野獃邸 / 街角 / 公园 / 街机厅 / 红茶馆 / Love Hotel / 公厕 / 温泉均写入 `w/d/h/rot`；`mapSdkHelp` 说明 3D 字段与模型类型；`add_location` 保留自定义 3D/扩展字段。
- **验证（Playwright v2.5.0，SwiftShader WebGL）**：
  - 模板：`__map3dInfo = {mode:'3d', ready:true, shown:8, pickables:54, labels:8}`；自定义塔楼后 shown 9 / pickables 65 / labels 9。
  - 旋转拖动：`theta -0.48`、`phi +0.12`；滚轮：radius 28.95→26.05；右键平移：target 0,0.9,0 → -1.18,0.9,1.57；双指捏合平移：radius 26.05→52.11、target 同步移动。
  - 重置视角：theta 0.85 / phi 0.92 / radius 19.9；自动旋转 350ms：theta 0.85→0.931。
  - 3D 点选：当前位置 street 时点击投影后的街机厅 → current 变为 arcade。
  - 强制失败回退：mode `2d-fallback`、hits 8、点击街角节点成功移动到 street；控制台无报错。
  - 说明：headless Chromium 的 SwiftShader 抓帧存在上下文循环丢失与像素读回限制，画面以场景绘制统计（75 calls / 3562 triangles）与交互状态验证；真机 Android WebView 使用硬件 WebGL（若设备不支持则自动走 2D 回退）。
- **2.5.0 APK**：`build/810-IKSG-2.5.0.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.5.0.apk`，141.99 MB，versionCode 34 / 2.5.0，v2+v3 签名 `CN=YJSP`；旧 2.4.0 清理。

## 2.5.1 更新（GB 级分块地图存储引擎）

- **GB 级地图架构**：地图从单个 world.json 升级为 `manifest.json` 索引 + `chunks/*.json` 区块文件：
  - `manifest.json`：`{format:'chunked', name, current, currentChunk, totalLocations, totalBytes, chunks:{id:{file,neighbors,count,bytes,bounds}}}`；
  - 每个 chunk：`{id, locations:[...], edges:[...]}`（内部保留全部 3D 建模字段与自定义扩展字段）。
- **启动按需加载**：`loadChunkedMap()` 只读取当前区块 + 最多 8 个相邻区块（`maxLoaded=9`，LRU 淘汰）；从未加载整张地图。JSON 读取上限仍 64MB/文件，但总容量通过区块数量扩展到 GB 级，只受设备存储限制；manifest 记录 `totalLocations` / `totalBytes`，UI 以 KB / MB / GB 显示（`fmtBytes`）。
- **地图 SDK 新增分块 op**：
  - `manifest_read` / `manifest_write`：读写 manifest；`chunk_read` / `chunk_write`：读写单个区块（可带 neighbors / bounds / meta，自动更新 manifest 统计）；
  - `build_chunks`：把 legacy world 按 `(x,y)/gridSize` 切分为 chunks/*.json 并写 manifest（默认 gridSize 4；删除旧 world.json；加载当前 + 相邻区块）；
  - `info` 分块模式返回 `{format:'chunked', chunks, loadedChunks, loadedIds, totalLocations, totalBytes, loadedLocations, loadedBytes}`；
  - `set_current` 分块模式支持 `chunk` 参数按需载入远处区块；`add_location / add_edge / remove_location` 在分块模式下写回对应区块文件并更新 manifest；
  - `template / set_world` 仍保留 legacy world.json 路径；`reset` 清空分块映射。
- **UI**：`#mapHint` 显示「当前：… · 分块 已加载/总区块 · 总 N 地点 · 2.00 GB」；状态行显示当前区块与已载入区块 / 地点数；3D 场景仍只渲染当前已载入区块中附近地点。
- **验证（Playwright v2.5.1）**：
  - 1200 地点 / 2330 路径的网格世界（235 KB）：`set_world` → `build_chunks gridSize=6` 生成 **300 个区块**；`info` 显示 totalLocations 1200 / totalBytes 247140 / loadedChunks 3；UI hint「分块 3/300 区块 · 总 1200 地点 · 241 KB」；旧 `world.json` 已移除。
  - 重载后 `mapRead` 仅 4 次：`manifest.json` + 3 个相邻区块（无 chunk 全量读取）。
  - 移动到相邻地点：仅写 `manifest.json`（writes=['manifest.json']，reads=[]）；`add_location` 写入当前区块后 totalLocations 1201。
  - **2GB 合成 manifest**：20000 个 chunk 条目、totalLocations 100000、totalBytes 2147483648，仅存在当前 + 1 个相邻 chunk；重载仅 3 次读取（manifest + c0 + c1），`info` 返回 chunks 20000 / loadedChunks 2 / totalBytes 2147483648，UI hint 显示「分块 2/20000 区块 · 总 100000 地点 · 2.00 GB」；控制台无报错。
- **2.5.1 APK**：`build/810-IKSG-2.5.1.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.5.1.apk`，141.99 MB，versionCode 35 / 2.5.1，v2+v3 签名 `CN=YJSP`；旧 2.5.0 清理。

## 2.5.2 更新（地图缓存归入 cacheDir + AOT GMB1 烘焙）

- **存储位置调整（用户数据权重控制）**：
  - 地图与烘焙资源全部迁到 **Android `getCacheDir()/maps`**（设置 → 存储占用里的「缓存」），不再放在 `filesDir`（用户数据）或 APK 内；旧 `filesDir/map` 与 `filesDir/cache/maps` 启动时自动 `renameTo` 迁移一次，失败则继续沿用旧目录不丢图。
  - 用户数据区只保留小型偏好 / 自改层（filesDir/self 仍由先辈用 self_* 随时改）；大体积地图数据全部走用户缓存，系统按缓存回收后先辈可用 `map_sdk` 重建 / 重新烘焙。
  - 原生新增 `mapStat()`（缓存目录 / 文件数 / 字节数）、`mapReadBase64(path,maxBytes)`、`mapWriteBase64(path,b64)`；`map_sdk` 新增 `cache_info` 返回缓存根路径 / 已加载区块 / 烘焙统计。
  - 终端「用户缓存 · 地图」卡显示缓存目录 / 文件数 / 占用 / 已加载区块 / AOT 烘焙数；可刷新、清空缓存、一键烘焙已加载区块。
- **AOT 落地烘焙策略（降低动态建模压力）**：
  - `bake_chunk {id?}` / `bake_loaded`：用当前 3D 模型把区块内所有建筑预合并为 **GMB1 二进制几何** `baked/<id>.gmb`（magic `GMB1`，索引、位置、法线、顶点色；顶点数 ≤65535 时用 Uint16 索引）。`manifest.chunks[id]` 记录 `bakedFile/bakedBytes`。
  - 运行时 `mapBakedLoad` 直接读二进制建一个 `BufferGeometry` + 一个 `Mesh`：**1 区块 1 个 Mesh / 1 次绘制调用**（测试中 12 地点场景 pickables 从 90 降到 3）；射线点选通过 `ranges`（面片起止范围 → locId）反查，烘焙后仍可点击相邻建筑移动。
  - 修改区块（`add_location / add_edge / remove_location / chunk_write / build_chunks`）自动失效旧烘焙（删除 bakedFile/bakedBytes 与内存缓存），改完可重新烘焙；旧网格几何释放。
- **验证（Playwright v2.5.2）**：
  - 1200 地点网格世界 → 300 区块；加载 3 区块后 `bake_loaded` 生成 3 个 `.gmb`（GMB1 magic 71/77/66/49，共 240132 bytes）；`scene.pickables` 90 → 3、`bakedChunks` 3；缓存卡显示 `AOT 烘焙：3/300 区块（235 KB）`。
  - 重载后只读取 manifest + 3 个 chunk + 3 个 `.gmb`（b64）；3 个烘焙网格自动加载，点选 L0_0→L0_1 成功。
  - `add_location` 写当前区块后 bakedChunks 3→2（失效旧烘焙），重新 `bake_loaded` 后回到 3，总字节 251236；点击清空地图缓存后缓存卡刷新为「0 个文件 · 0 B · 地图尚未建设」，info 返回地图尚未建设。
  - cache card 实测目录为 `.../files/cache/maps`（旧 mock 路径）；原生实际根目录为 `getCacheDir()/maps`。
  - 说明：headless SwiftShader 在加载烘焙 mesh 时会打印 `WebGLProgram ... VALIDATE_STATUS false` 的上下文丢失期警告（同样的最小顶点色 Lambert 页面在 SwiftShader 下稳定；逻辑状态与点选测试全部通过），真机 Android WebView 使用硬件 WebGL。
- **2.5.2 APK**：`build/810-IKSG-2.5.2.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.5.2.apk`，约 142 MB，versionCode 36 / 2.5.2，v2+v3 签名 `CN=YJSP`；旧 2.5.1 清理。

## 2.5.3 更新（地图迁到共享存储 /sdcard，非 root 外部可达）

- **地图根目录改为公共共享存储**：`/sdcard/Download/DSH-Go/810-map`（`Environment.getExternalStoragePublicDirectory(DIRECTORY_DOWNLOADS)/DSH-Go/810-map`），非 root 的文件管理器 / DSH / 终端可以直接查看、备份与修改；APK 内不含地图，用户数据区保持轻量。
- **权限与回退**：
  - `AndroidManifest.xml` 增加 `MANAGE_EXTERNAL_STORAGE`（API 30+）、`WRITE_EXTERNAL_STORAGE`（maxSdk 29）与 `READ_EXTERNAL_STORAGE`（maxSdk 32）。
  - 原生 `storageStatus()` 返回 `{manager, shared, sharedRoot, root, sdk}`；`requestMapStorage()` 在 API 30+ 打开「所有文件访问权限」设置页（`ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION`，回退 `ACTION_MANAGE_ALL_FILES_ACCESS_PERMISSION`），旧系统申请运行时写权限。
  - 未授权共享存储时 `mapRoot()` 回退私有 `cacheDir/maps`，终端页地图存储卡显示提示与「授权共享存储」按钮；授权后回到 App 自动刷新状态（visibilitychange），之后地图 / AOT 烘焙写入共享目录。
  - 旧 `cacheDir/maps`、`filesDir/cache/maps`、`filesDir/map` 在共享目录为空时自动迁移（renameTo 优先，失败则递归复制后清理）。
- **地图 SDK**：新增 `request_storage`；`cache_info` 扩展 `sharedStorage / sharedRoot / storageManager`；原有 `template / build_chunks / chunk_write / bake_chunk / bake_loaded` 等全部继续工作，路径由原生 `mapRoot()` 决定（共享存储优先）。
- **终端 UI**：「用户缓存 · 地图」改为「地图存储 · 共享」，显示共享存储路径 / 是否授权 / 文件数与字节数 / 已加载区块 / AOT 烘焙数；按钮：授权共享存储、刷新地图缓存、清空地图缓存、AOT 烘焙已加载区块。地图首页与 SDK 帮助同步改为共享存储路径。
- **验证（Playwright v2.5.3）**：
  - mock `storageStatus` shared=false：卡片显示「共享存储未授权：当前暂用私有目录 …cache/maps（点击「授权共享存储」）」，授权按钮可见；点击调用 `requestMapStorage` 1 次。
  - 切到 shared=true 并刷新：卡片显示「共享存储：/storage/emulated/0/Download/DSH-Go/810-map（非 root 可从外部访问）」，授权按钮隐藏；`cache_info` 返回 `sharedStorage:true, sharedRoot:...`。
  - 构建产物包含 `MANAGE_EXTERNAL_STORAGE`、`WRITE_EXTERNAL_STORAGE maxSdkVersion=29`、`READ_EXTERNAL_STORAGE maxSdkVersion=32`；页面无报错。
- **2.5.3 APK**：`build/810-IKSG-2.5.3.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.5.3.apk`，约 142 MB，versionCode 37 / 2.5.3，v2+v3 签名 `CN=YJSP`；旧 2.5.2 清理。

## 2.6.0 更新（首次安装不可跳过本地编译：成人内容包 + 默认 3D 地图）

- **首次启动引导 `#onboard`（不可跳过）**：首次安装或成人内容包校验失败时全屏弹出，无跳过 / 关闭按钮；Esc 被拦截；未授权共享存储时「开始本地编译」禁用，仅可点「授权共享存储」跳转系统设置，返回后自动刷新（visibilitychange）。只有编译完成并点击「进入 810」才隐藏。
- **本地编译步骤**：
  1. **共享存储检查 / 授权**：要求 `storageStatus().shared === true`（`/sdcard/Download/DSH-Go/810-map` 可写）。
  2. **成人内容包本地编译**：内置 6 体位 × 9 玩法 × 3 避孕 = **162 个场景** + aftercare 模板，首次本地生成含 FNV-1a hash 的 `yjsp-adult-pack-v1`，写入共享存储 `810-data/adult-pack.json` 并回读校验；包内不携带成品成人包。
  3. **默认 3D 地图本地建立 + AOT 烘焙**：调用 `map_sdk template → build_chunks(gridSize=2) → bake_loaded`，生成默认下北沢 3 区块 + 3 个 GMB1 `.gmb` 到共享存储 `810-map`。
  4. **体积预算校验**：`mapStat + dataStat ≤ 4 GB`，写入 `onboard-complete.json` 并设置 `localStorage yjsp.onboard.v1=done`；按钮变为「进入 810」。
- **成人内容非即用门槛**：
  - `adultPackReady()` 从 `810-data/adult-pack.json` 校验并加载 `ADULT_PACK`；未就绪时 `renderSexPanel` 隐藏面板、`startSexEvent()` 返回 false 并触发提示 / 引导；`/sex` 中枢命令与随机活动入口都处理失败返回，不再出现「未编译却提示已开启」。
  - 旧存档若 `stats.sex.active=true` 且包未就绪，启动时自动置为 false 并保存。成人包文件丢失或 `onboard` 标记缺失时，下次启动重新进入不可跳过的本地编译引导。
  - 暴露 `window.YJSP_ADULT = {ready, onboardingNeeded, compile, showOnboarding, pack}` 便于诊断。
- **原生数据桥**：新增共享 `810-data` 目录与 `dataStat() / dataRead(path,max) / dataWrite(path,content)`（UTF-8，路径越界拒绝），用于成人内容包与 onboard 完成标记；地图仍走 `810-map` 的 map 桥。
- **体积预算**：
  - 本体 APK：**142.01 MB**（预算 ≤ 810 MB，所有工具 / 构建流程 / Three.js / 模板都在包内；不包含成品成人内容包与地图）。
  - 默认展开：**176,095 bytes ≈ 172 KB**（成人包 34,285 bytes / 162 场景 + 默认地图 3 区块 + 3 个 GMB1 烘焙约 141,810 bytes），远小于 4 GB 预算；后续地图可在共享存储扩展到 GB 级。
- **验证（Playwright v2.6.0）**：
  - 首次加载：`#onboard display=flex`、`needed=true`、`ready=false`、start 禁用、storage「需授权」；按 Esc / 点击外部后仍保持 flex。
  - 点击授权（req=1、shared=true、派发 visibilitychange）→ storage「已授权」、start 启用；点击「开始本地编译」约 1.4s 后完成：162 场景 / 33 KB 成人包、hash `b6d47973`、地图 3 区块 / bakedChunks 3 / totalBakedBytes 139472、按钮「进入 810」、进度 100%、默认展开 172 KB / ≤4 GB。
  - `onboard-complete.json` 记录 mapBytes 141810 / dataBytes 34285 / totalBytes 176095 / maxBudgetBytes 4294967296；点击进入后 overlay 隐藏、`ready=true`。
  - 重载且成人包存在：引导保持隐藏、`needed=false`、默认分块地图与 3 个烘焙自动加载。
  - 删除成人包后重载：重新显示 `#onboard`、`needed=true`、`ready=false`（存储已授权，start 可直接点）；控制台无报错。
- **2.6.0 APK**：`build/810-IKSG-2.6.0.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.6.0.apk`，142.01 MB，versionCode 38 / 2.6.0，v2+v3 签名 `CN=YJSP`；旧 2.5.3 清理。

## 2.6.1 更新（版本更新不重复触发引导，改走终端即刻施工）

- **引导触发条件收紧**：`onboardingNeeded()` 只看首次安装完成标记 `localStorage yjsp.onboard.v1 === 'done'`；成人内容包缺失 / 版本升级都不再重新弹出启动引导。首次安装仍必须完成不可跳过的本地编译。
- **版本更新自动施工**：`init()` 对比 `localStorage yjsp.app.version` 与 `APP_VERSION (2.6.1)`；已首装完成且版本不同 → 不弹引导，700ms 后在终端 / 后台执行 `runImmediateConstruction({reason:'version_update', from, to})`，更新版本标记。
- **终端即刻施工 `runImmediateConstruction`**：
  - 成人包：`!adultPackReady()` 或 `forceAdult` 时本地重编译 162 场景并写回 `810-data/adult-pack.json`；已最新则保留。
  - 地图：完全无图才 `template → build_chunks(gridSize=2) → bake_loaded` 新建默认地图；已有 legacy 地图则转分块；已有分块地图保留不动；已加载区块缺 `bakedFile` 或 `forceBake` 才重新 AOT 烘焙。
  - 结果写入 `localStorage yjsp.construct.v1`、`810-data/construct-log.json`（保留最近 12 条），并 `addLog('CONSTRUCT', ...)` / toast 汇总；同步刷新地图卡与存储卡。
  - 入口：版本变化自动执行；终端 `map_sdk` 新增 `{op:'construct_now', forceAdult?, forceBake?}`；终端页「地图存储 · 共享」卡新增「终端即刻施工」按钮（`YJSP_ADULT.construct`）。
  - 成人内容门槛保持：`startSexEvent()` 在包缺失时提示「成人内容尚未施工：请在终端运行 map_sdk construct_now 即刻施工」，不再弹首次引导（首装未完成除外）。
- **验证（Playwright v2.6.1）**：
  - 首装：引导显示 → 授权 → 编译完成（162 场景 / 3 区块 / 3 烘焙 / 172 KB）；写入 `yjsp.app.version=2.6.1`。
  - 模拟升级（`yjsp.app.version=2.6.0`，包与地图齐全）重载：`#onboard display:none`、`needed=false`、自动施工 `{reason:'version_update', adultRebuilt:false, mapCreated:false, mapChunks:3, ok:true}`，`construct-log.json` 新增记录，地图保持 3 区块 / 3 烘焙。
  - 模拟升级且成人包缺失：不弹引导；自动施工 `adultRebuilt:true, adultScenes:162`，`ready=true`。
  - 同版本成人包缺失：不弹引导、`ready=false`；`map_sdk construct_now` 返回 `{reason:'terminal', adultRebuilt:true, adultScenes:162, ok:true}`，`ready=true`。
  - 删除首装完成标记后重载：引导重新显示（首次引导仍不可绕过）；控制台无报错。
- **2.6.1 APK**：`build/810-IKSG-2.6.1.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.6.1.apk`，约 142 MB，versionCode 39 / 2.6.1，v2+v3 签名 `CN=YJSP`；旧 2.6.0 清理。

## 2.6.2 更新（隐藏成就「先輩不会怀孕」）

- **810 设定 / 恋爱喜剧梗**：即使后辈不做避孕措施，先輩也不会怀孕；这个设定不直接明说，而是作为隐藏成就，在**累计 20 个不同日期**发生无套内射后揭晓（不是一次内射后经过 20 天；无套与避孕药都计入，只有「有套」不计）。
- **记录结构**：`sexLib.creampieDays`（`YYYY-MM-DD` 去重排序数组，兼容旧存档自动补空）；每次 `sexStep` 实际发生内射（`canCreampie`，即 `condom !== '有套'` 且体位 / 玩法允许）时调用 `recordCreampieDay()` 记当天日期；同一天多次只记 1 天。
- **隐藏成就**：`ACHIEVEMENTS` 新增 `no_pregnancy`（`hidden:true`，名称「先輩不会怀孕」）：
  - 未解锁时成就列表显示「隐藏 · ？？？ / 隐藏成就 · 达成特定条件后揭晓」，不剧透条件；
  - 第 20 个不同日期达成时解锁，显示名称与描述，并弹出特殊提示「隐藏成就解锁：先輩不会怀孕（810 是恋爱喜剧）」，写入 `ACHIEVE` / `ADULT` 日志；
  - 做爱记录库在解锁后追加「无套内射日数 N（先輩不会怀孕）」。
  - 成就总数 26（原有 25 + 隐藏 1）；`YJSP_ADULT.creampieDays()` / `markCreampieDay(day)` 可用于诊断 / 测试。
- **验证（Playwright v2.6.2）**：
  - 解锁前：`#achCount = 0 / 26`，隐藏项显示「？？？ / 隐藏成就 · 达成特定条件后揭晓」。
  - 同一天重复记录：第一次 `{isNew:true, days:1}`，第二次 `{isNew:false, days:1}`，去重有效。
  - 19 个不同日期：`days=19`，仍未解锁（`0 / 26`）。
  - 第 20 个不同日期：`days=20`，解锁成功（`1 / 26`），成就项显示「先輩不会怀孕」及完整描述，记录库出现「无套内射日数 20（先輩不会怀孕）」。
  - 第 21 个日期：`days=21`，成就计数保持 `1 / 26`；控制台无报错。
- **2.6.2 APK**：`build/810-IKSG-2.6.2.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.6.2.apk`，约 142 MB，versionCode 40 / 2.6.2，v2+v3 签名 `CN=YJSP`；旧 2.6.1 清理。

## 2.6.3 更新（隐藏成就定名）

- 隐藏成就 `no_pregnancy` 正式名称由「先輩不会怀孕」改为 **「你该不会是在期待先辈怀孕吧？」**；未解锁时仍显示「隐藏 · ？？？ / 隐藏成就 · 达成特定条件后揭晓」，第 20 个不同日期解锁后显示新名称与描述。
- 同步改名：解锁 toast（「隐藏成就解锁：你该不会是在期待先辈怀孕吧？」）、记录库「无套内射日数 N（你该不会是在期待先辈怀孕吧？）」、ADULT 日志与启动日志。
- 验证（Playwright v2.6.3）：首装引导完成；`0 / 26` 隐藏项为 ???；重复日期去重；19 天未解锁；第 20 天解锁为 `1 / 26`，成就项显示「你该不会是在期待先辈怀孕吧？」及完整描述，记录库追加对应日数；无报错。
- **2.6.3 APK**：`build/810-IKSG-2.6.3.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.6.3.apk`，约 142 MB，versionCode 41 / 2.6.3，v2+v3 签名 `CN=YJSP`；旧 2.6.2 清理。

## 2.6.4 更新（隐藏成就说明定稿）

- 隐藏成就「你该不会是在期待先辈怀孕吧？」的说明改为：**「因为怀孕了就不能和后辈SOX，先辈不想让自己怀孕，于是先辈就不会怀孕了，欸嘿~」**
- 解锁条件与行为不变：累计 20 个不同日期无套内射（无套或避孕药均计；同一天只记 1 次）；未解锁时显示「隐藏 · ？？？」。
- **2.6.4 APK**：`build/810-IKSG-2.6.4.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.6.4.apk`，约 142 MB，versionCode 42 / 2.6.4，v2+v3 签名 `CN=YJSP`；旧 2.6.3 清理。

## 2.7.0 更新（补完 v2.5 关系玩法：告白演出 / 双路线 / 记忆总结 / 地点日程）

- **三阶段告白演出 `#confess`**：
  - 聊天里说出表白（好感 ≥10000、未成为恋人、未知音）或 `/confess` 打开全屏演出弹窗，不再直接设置标记；三阶段台词 + 选择：
    1. 「告白の時間」：认真地说出口 / 先牵住先輩的手 / 等等，再准备一下（暂缓，不成立，先輩回「不急，我等你」）。
    2. 「先輩の返事」：不同前一选择显示不同反应；把心意全部说出来 / 小声补一句想一直在一起 / 还没准备好（暂缓）。
    3. 「恋人になりました」：确认接受后 `settings.confessed=true`、写入告白记忆、解锁「两情相悦」、关系进入恋人路线，并在聊天中追加先輩回复；点「进入恋人路线」触发恋人开场事件。
  - 暂缓不会把 confessed 置真；知音路线 / 好感不足时提示原因。
  - 聊天表白触发演出时跳过当次 AI 回复，避免剧情抢跑。
- **恋人 / 知音双路线差异事件**：
  - `ROUTE_EVENTS.lover` 4 个（开场独占欲 / 街机厅约会 / 红茶馆小醋意 / 留宿野獃邸），`ROUTE_EVENTS.zhiyin` 3 个（不必说出口的默契 / 深夜服务器与两杯红茶 / 公园长椅的知音）；每个事件带心情 / 性欲 / 好感提升，写入路线记忆并显示 Story 卡。
  - 触发：告白接受后的开场事件、`/route` 指令、中枢「触发路线事件」按钮；`settings.routeCursor` 按路线循环推进（强制开场后游标从下一个开始，不重复）。
  - 本地聊天回复新增 `ROUTE_REPLIES`：恋人路线的约会 / 吃醋 / 喜欢等关键词返回恋人专属台词，知音路线的谈心 / 服务器 / 陪伴等返回知音专属台词（如「後輩のことは、言葉にしなくても分かるよ。……ほら、紅茶でも飲む？」）。
  - 中枢显示 `routeState`：当前路线、进度（如 3/4）与入口提示。
- **自动记忆总结**：
  - `summarizeRecentChat()` 取最近 30 条对话，按关键词归纳话题（红茶 / 拉面 / 音游 / 服务器 / 3D 打印 / 健身 / 温泉 / 塔罗 / 跑团 / 约会 / 小动物 / 日常 / 关系）并提取用户偏好句，生成「【自动总结 YYYY-MM-DD】…」写入 `settings.memories`（最多 30 条，同时进入聊天系统提示）。
  - 自动触发：每 10 条用户聊天（`stats.talk % 10 === 0`）静默生成，签名相同不重复；手动：中枢「自动总结最近对话」按钮或 `/summary`。
- **地点日程**：
  - `scheduleFor(date)` 按星期与时段推算先輩位置：周二 / 周六为音游日（10-12、15-18、18-21 多在街机厅），其他日子 10-12 在公园 / 15-18 在家调试服务器 / 18-21 在下北沢散步；07-10 在家泡红茶与 3D 打印，21-24 在家喝红茶打游戏，00-07 睡觉 / 服务器待机。
  - 地图卡新增 `#senpaiScheduleLine`（当前可能位置、时段、活动、下一站、当前路线）与「去偶遇先輩」按钮；`renderScheduleLine` 每 60 秒刷新一次。
  - `triggerScheduleEncounter({date?, force?})`：若目标地点相邻则移动过去并触发偶遇 Story（恋人 / 知音 / 普通三套文本，好感 +3、心情 +4）；同一时段已偶遇过会去重；不相邻则提示沿路径过去。
  - 暴露 `window.YJSP_V27`：`scheduleFor / scheduleBlocks / triggerScheduleEncounter / triggerRouteEvent / summarizeMemory / startConfession` 便于诊断与测试。
- **验证（Playwright v2.7.0）**：
  - 地点日程：周二 19:00 → 街机厅（晚间音游）、周一 19:00 → 下北沢の街角、周二 10:00 → 街机厅（早场音游）、周日 10:00 → 街角公园；地图卡日程行正常渲染；周一 19:00 偶遇从 home 移动到 street 并显示「偶遇・下北沢の街角」，第二次同时段返回 `already:true`。
  - 告白演出：聊天输入「先輩、我喜欢你」弹出 `CONFESSION 1/3`，选择后进入 2/3、3/3；第三阶段 `confessed=true`，解锁 `confession`，聊天追加「……負けました。今日から、後輩は私のものだ。」；点「进入恋人路线」后 Story 显示「恋人路线・从今天起，后辈是我的了」。
  - 恋人路线循环：强制开场后连续触发为 `lover_intro → lover_arcade → lover_jealous`，进度 3/4；知音状态（favor 100000）自动触发 `zhiyin_intro`，聊天「陪我聊聊服务器」本地回复知音专属台词。
  - 自动记忆总结：手动总结生成「【自动总结 2027-01-01】最近聊到：红茶、音游、关系；后辈提到：我最喜欢喝红茶和打音游。」；发满 10 条用户消息后自动生成同格式摘要；登录期间无页面报错。
- **2.7.0 APK**：`build/810-IKSG-2.7.0.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.7.0.apk`，约 142 MB，versionCode 43 / 2.7.0，v2+v3 签名 `CN=YJSP`；旧 2.6.4 清理。

## 2.7.1 更新（行动气泡停留时间延长）

- `toast()` 停留时长由固定 1700ms 改为按文字长度自适应：`max(3600, min(7000, 3200 + 字数 * 55))` 毫秒；短句约 3.6 秒，长句最多约 7 秒，连续触发会重置计时。
- 验证（Playwright v2.7.1）：点击刷新地图触发气泡「地图加载失败：地图尚未建设」；约 2.5 秒时仍带 `show`，约 4.0 秒时按新时长自然消失。
- **2.7.1 APK**：`build/810-IKSG-2.7.1.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.7.1.apk`，约 142 MB，versionCode 44 / 2.7.1，v2+v3 签名 `CN=YJSP`；旧 2.7.0 清理。

## 2.8.0 更新（地图大扩张 + 精细模型 + 箭头行为动画 + 全行动互动对话 + 默认展开 1–4 GB）

- **默认地图大幅扩张与精细化**：
  - 默认世界从 8 地点扩到 **42 地点 / 7×6 完整街区**（2,548 路径网格 + 9 条斜向近道）；新增车站、神社、商店、拉面屋、书店、健身馆、学校、河堤步道、后巷、自动贩卖机、公寓、图书馆等类型，保留 home / cafe / street / arcade / park / lovehotel / restroom / onsen 等核心 id。
  - `map3dModel` 新增 station / shop / ramen / bookstore / gym / school / river / alley / vending / apartment 等精细模型，并加统一细节层：窗格、屋顶设备、花坛、长椅、路灯、木桶、水波、站牌、鸟居灯笼、温泉石与半透明水汽等。
  - 默认 3D 烘焙：42 地点合并为 1 个详细 GMB1 区块（实测 **1,661,488 bytes ≈ 1.58 MB**），默认地图本身比旧版更大更细。
- **默认展开预算明确为 1 GB ～ 4 GB**：
  - 新增原生 `buildDefaultExpansion(targetBytes, force)`：在共享存储 `810-map/default-expansion/` 生成 16 个 `terrain-lod-XX.bin` 默认离线地形 LOD 缓存分片 + `pack.json`（`yjsp-default-expansion-v1`），目标 **1,181,116,006 bytes ≈ 1.10 GiB**（确保高于 1 GB / 1 GiB 且低于 4 GB）。
  - 引导第 3 步在 AOT 烘焙后生成默认扩展包；第 4 步校验 `1 GiB ≤ mapStat + dataStat ≤ 4 GiB`；版本更新施工 `construct_now` 也会 `ensureDefaultExpansion`（复用已有则跳过）。
  - 实测默认展开：`mapBytes 1,182,788,518 + dataBytes 34,285 = 1,182,822,803 bytes ≈ 1.10 GB`，落在 1–4 GB；引导步骤显示「新建 · 1 区块 / 烘焙 1 / 扩展包 1.10 GB」「默认展开 1.10 GB / 1–4 GB」。
- **先辈位置指示箭头（真实移动行为）**：
  - `mapFindPath` 用当前 localMap 的路径图做 BFS 最短路；`map3dMoveSenpaiTo(targetId,{speed})` 按路径生成 waypoints 并逐段推进，`map3dUpdateSenpaiMove(dt)` 在 `map3dLoop` 中按速度推进、跨节点切换、朝向 `atan2(dx,dz)` 跟随移动方向；到达后写回 `stats.senpaiLocId` 并记录路径日志。
  - 箭头由金色四棱锥 + 粉色光环 + 底座 + 「先輩 ↓」标签组成；不是固定循环动画，目标变化时路径、长度与方向都随路径图变化。
  - `updateSenpaiSchedulePosition()` 按地点日程自动驱动箭头移动（初始化 900ms 后与每 60 秒检查）；支持 `window.YJSP_V28.moveSenpaiTo / updateSchedulePosition / findPath / arrowState`。
  - 实测：`findPath('home','river')` 返回多段路径；`moveSenpaiTo('river',{speed:120})` 后 250ms 箭头位置已从起点推进到 `{x:28.6,z:14.3}`，mid `active=true, hasArrow=true`；终点世界坐标 `(75,30)`，移动中持续更新世界坐标与朝向。
- **全部活动互动对话（【行动】+（心理））**：
  - 新增 `#activityDialogueCard` 卡片与 `ACTIVITY_DIALOGUES`：覆盖 26 个地点行动 + 11 个一般行动 + 开始 / 结束约会 = **39 个活动**，每个都有后辈与先輩双方各一句互动对话；双方行动统一用【】包裹、心理活动用（）包裹（自动去除重复括号）。
  - 地点行动 `doLocationAction`、一般行动 `doGeneralAction`、`startDate` / `endDate` 执行后自动显示并持久化 `stats.lastDialogue`，启动时恢复；显示示例：「后辈：【把泡好的红茶推到先輩面前，自己端起另一杯】先輩，尝尝这个新买的茶叶。（闻起来好香……她应该会喜欢吧。）」「先輩：【双手捧杯凑近闻了闻，眼睛弯起来】……いい香り。後輩と飲むと、もっと美味しいね。（被后辈照顾的感觉，真好。）」
  - 实测：39 个 id 全部存在，缺失 0、格式异常 0；点击地点行动「一起泡红茶」和一般行动「摸头」后卡片均显示且含【】与（）；无报错。
- **2.8.0 APK**：`build/810-IKSG-2.8.0.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.8.0.apk`，142.03 MB，versionCode 45 / 2.8.0，v2+v3 签名 `CN=YJSP`；旧 2.7.1 清理。

## 2.8.1 更新（版本更新后在终端显示「需要进行新的编译活动」）

- **修复**：`APP_VERSION` 常量此前停留在 `2.6.1`，导致版本变更判断与提示文案里的目标版本不准确；已同步为 `2.8.1`。
- **版本更新不再静默自动施工**：首装完成且 `yjsp.app.version !== APP_VERSION` 时，写入 `yjsp.compile.pending`（含 from/to/message），更新本地版本标记，并 `addLog('CONSTRUCT', ...)` + toast「终端提示：需要进行新的编译活动」，不会自动清掉提示。
- **终端可见提示**：
  - `#view-tools` 顶部新增 `#compileNotice` 卡片，标题固定为 **「需要进行新的编译活动」**，详情显示版本变化、待处理内容（成人包 / 默认 3D 地图 / AOT 烘焙 / 默认扩展包 ≥1 GB）、共享存储状态与上次失败原因（若有）。
  - 终端 Tab 新增 `#tabCompileBadge` 黄色「编译」徽标；切换终端页时刷新提示状态。
  - 按钮「开始编译活动」→ `runImmediateConstruction({reason:'terminal_update_compile'})`；「稍后处理」保留提示与徽标。
  - 先辈可通过 `map_sdk {op:'compile_status'}` 查询，`{op:'construct_now'}` 施工完成后自动清除 `yjsp.compile.pending`、隐藏提示与徽标；`window.YJSP_ADULT.compilePending()/startCompile()` 也可用。
  - 施工成功后提示消失，重载不再出现；施工失败则保留提示并记录错误到 pending.error。
- **验证（Playwright v2.8.1）**：
  - 模拟从 2.8.0 升级（首装完成、共享存储已授权）：重载后 `pending={from:'2.8.0',to:'2.8.1',message:'需要进行新的编译活动'}`，`#compileNotice display:block`，Tab 徽标显示，`construct-log.json` 尚未产生（无静默施工），`compile_status` 返回 `pending:true` + 同一提示。
  - 点击「开始编译活动」：生成 42 地点 1 区块地图 + 1 个 1.66 MB GMB1 烘焙 + 1.18 GB 默认扩展包；`construct-log` 新增 `{reason:'terminal_update_compile', from:'2.8.0', to:'2.8.1', mapCreated:true, baked:1, expansionBytes:1181116006, ok:true}`；`pending=null`、提示与徽标隐藏、`compile_status pending:false`。
  - 重载后提示保持隐藏；手动写入 pending 后调用 `map_sdk construct_now` 同样清除提示与徽标；控制台无报错。
- **2.8.1 APK**：`build/810-IKSG-2.8.1.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.8.1.apk`，约 142 MB，versionCode 46 / 2.8.1，v2+v3 签名 `CN=YJSP`；旧 2.8.0 清理。

## 2.9.0 更新（数值全面联动 + 丰富状态面板 + 资源合并 / 地图单列）

- **先辈数值体系扩展**：新增 `energy`（精力 0–100，默认 78）、`trust`（信赖 0–100，默认 35）、`possess`（占有欲 0–100，默认 18），与原有 `mood / desire / favor / talk / kusa / activity` 一起纳入 `normalizeStats` 与系统提示 `senpaiStateBlock`。
- **聊天全面影响数值**：`updateSenpaiState` 把聊天关键词映射到全部数值：
  - 夸奖 / 喜欢 / 亲吻 → 心情、性欲、好感、信赖、占有欲、精力；抱抱 / 接触另加占有欲；
  - 红茶 / 拉面 → 精力 +、信赖 +、换活动；音游 / 服务器 / 3D 打印 → 心情、好感、信赖 +，精力 -；
  - 关心 / 谢谢 / 道歉 / 约定 → 信赖 +、精力 / 心情 / 占有欲变化；健身 / 音乐 / 晚安 / 温泉各自对应精力与活动；
  - 难过 /  insult 会降低心情 / 信任 / 精力；
  - 每次聊天写入 `stats.lastEffects = {source:'聊天', parts:[...], deltas:{...}}` 并显示在面板。
- **全互动联动**：新增 `applyInteractionEffects(eff, source)`；一般行动（摸头 / 牵手 / 拥抱 / 靠肩 / 音游 / 喂红茶 / 温泉 / 有意触碰）、地点行动（home / cafe / park / hotel / onsen / arcade / street 等）、恋人 / 知音路线事件、地点日程偶遇、开始 / 结束约会、开始 / 结束做爱事件都会同步改变心情 / 性欲 / 好感 / 精力 / 信赖 / 占有欲中的对应项，并更新最近互动反馈。
- **常态状态面板丰富化**：`#senpaiStateBar` 升级为双列 6 项数值条（好感度 + 阶段进度条、心情、性欲、精力、信赖、占有欲）、正在做与剩余时间、今日训话、今日の草、当前路线、先辈位置（地点日程）、最近互动 `source + 数值变化列表`；`refreshStats` 全部实时刷新；AI 系统提示注入这些状态。
- **底部 Tab 重构**：由 6 项改为 **5 项：先輩 / 资源 / 地图 / 终端 / 設定**。
  - 原「語録 / 画廊 / 音楽」合并为「资源」页：顶部三段切换（QUOTES / GALLERY / MUSIC），原三个视图 DOM 迁移进 `#resPaneQuotes / #resPaneGallery / #resPaneMusic`，旧 `switchTab('gallery')` 等调用自动别名到资源对应分段；
  - 地图卡片从首页移到独立「地图」页 `#view-map`（`#mapPane`），`map3dLoop` 仅在地图 Tab 活跃时渲染，切到地图时重新 `renderMapCard` 以正确尺寸重绘。
- **验证（Playwright v2.9.0）**：
  - Tab：`先輩 / 资源 / 地图 / 终端 / 設定` 共 5 项；`.view` 仅 `view-home / view-resources / view-map / view-tools / view-settings`；原 `view-quotes` 已迁移移除；`#mapCard` 父节点为 `mapPane`；切资源页显示 `resPaneQuotes`，画廊 / 音乐分段正常切换；`YJSP_APP.setTab('gallery')` 自动切到资源-画廊；地图 Tab 画布可见（`info.mode=3d, shown=42, pickables=677`）。
  - 状态面板 11 个新字段全部存在；聊天「先輩，谢谢你，今天一起去健身然后泡温泉吧」后数值变化：心情 +15.7、性欲 +8.9、好感 +5、精力 +10.9、信赖 +5.9，最近互动显示「聊天：心情 +13 · 性欲 +9 · 好感 +3 · 精力 +11 · 信赖 +5」；含「喜欢你」聊天时另测占有欲 +1 且触发告白演出。
  - 一般行动「拥抱」：信赖 +2、占有欲 +3，最近互动显示「信赖 +2 · 占有欲 +3」；无报错。
- **2.9.0 APK**：`build/810-IKSG-2.9.0.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.9.0.apk`，约 142 MB，versionCode 47 / 2.9.0，v2+v3 签名 `CN=YJSP`；旧 2.8.1 清理。

## 2.9.1 更新（先辈自主行动引擎）

- **不依赖用户操作的自主行动**：新增 `AUTO_ACTIONS`（覆盖全部 25 种活动 + 默认兜底，共 27 组）与 `runSenpaiAutonomousAction(forceActivity)`；`tickSenpaiState()` 每次 tick 调用 `maybeRunSenpaiAutonomousAction(now)`，按 `stats.autoNextAt`（约 22–50 秒首次、之后 28–70 秒）随机触发当前活动的自主行为。
- **自主行为分类**：如喝红茶（自己续杯 / 给后辈留茶）、打音游（刷高分 / 偷偷练新曲）、健身、调试服务器、3D 打印、吃拉面、晒太阳、看手机、整理房间、听音乐、排队、给后辈挑礼物、胡思乱想、0721、各类后辈接触回应、约会、送后辈回家、靠怀里休息、盯着后辈、给后辈泡红茶；默认活动也有兜底行为。做爱中则自动调用 `sexStep()` 并记录「做爱中主动迎合」。
- **自主改变数值**：每次自主行动写入 `stats.lastAutoAction`、`stats.autoLog`（最近 20 条）并实际修改心情 / 性欲 / 好感 / 精力 / 信赖 / 占有欲中的对应项；面板新增「先輩自主行动」行实时显示 `【活动】行动 · 数值变化 · 文本`，并注入 AI 系统提示 `先辈最近自主行动`。
- **主动聊天**：部分行动（盯着后辈 / 给后辈挑礼物 / 约会 / 健身 / 看手机 / 胡思乱想）会以 `{auto:true}` 主动向聊天发送一条先輩消息，聊天显示「自主行动 · 先輩本体」标签。
- **调试接口**：`window.YJSP_V30 = {runAuto, tick, forceTick, lastAuto, autoLog, activityKeys, autoKeys, missing}`。
- **验证（Playwright v2.9.1）**：
  - 覆盖检查：`activityKeys` 25 项全部存在，`missing=[]`，`autoKeys=27`。
  - 定时触发（`forceTick`，无用户操作）：`自行续了一杯红茶`，数值 心情 +3、精力 +2、信赖 +1；面板显示对应自主行动文本；`autoLog` 记录 2 条。
  - 指定活动测试：打音游（心情 +4 / 性欲 +1 / 精力 -3）、健身（+2/+3/+1 信赖）、调试服务器（心情 +4 / 精力 -3 / 信赖 +1）、吃拉面（心情 +5 / 性欲 +1 / 精力 +5）、0721（心情 +3 / 性欲 -18 / 精力 -4 / 占有欲 +1）、盯着后辈（心情 +3 / 性欲 +3 / 信赖 +1 / 占有欲 +3，并主动发聊天消息）、约会等均生效；聊天窗口出现「自主行动 · 先輩本体」消息；无报错。
- **2.9.1 APK**：`build/810-IKSG-2.9.1.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.9.1.apk`，约 142 MB，versionCode 48 / 2.9.1，v2+v3 签名 `CN=YJSP`；旧 2.9.0 清理。

## 2.9.2 更新（持续活动系统：不再瞬间结束）

- **全部互动活动都有持续时间**：`ACTION_DURATION_MIN` 覆盖 37 个互动 id + 约会（共 38 项）：
  - 一般行动：摸头 5 分、牵手 / 拥抱 / 靠肩 / 喂红茶 8 分、一起打音游 20 分、泡温泉 30 分、有意触碰 6 分。
  - 地点行动：整理仪容 5 分、一起泡红茶 12 分、看 3D 打印 15 分、联机游戏 20 分、音游对战 25 分、公园散步 / 窗边聊天 20 分、温泉 20–30 分、Love Hotel 休息 20 分 / 亲密约会 30 分、街道 / 默认行动 10–20 分等；做爱与 0721 走事件 / 色欲流程，仍保留原事件面板。
  - 约会：开始约会时启动 45 分钟持续活动。
- **进行中的活动卡片 `#ongoingCard`**：显示活动名 / 当前活动、剩余分钟 / 总时长、进度条、每分钟持续影响与已进行百分比；按钮「提前结束活动」。
- **按分钟持续数值变化**：`startOngoingActivity` 记录 `stats.ongoing`（startedAt / endsAt / durationMin / perMin / tickAt）；`tickSenpaiState` 每次 tick 调用 `tickOngoingActivity`，按实际经过分钟数把 perMin 的 心情 / 性欲 / 好感 / 精力 / 信赖 / 占有欲 累加；完成后给 信赖 +1 / 好感 +1，写入 `stats.lastOngoingDone`；进行中覆盖 `stats.activity / activityUntil`，聊天 / 自主行动不会强行打断当前持续活动（`setSenpaiActivity` 有 ongoing 守卫）。
- **提前结束**：`endOngoingActivityEarly()` 结算已进行部分，记录 `{early:true}` 与完成奖励，然后回到普通活动状态。
- **调试接口**：`window.YJSP_V31 = {start, tick, endEarly, ongoing, advance, durationFor, durations}`。
- **验证（Playwright v2.9.2）**：
  - 时长覆盖：38 项齐全、缺失 0；示例 `{pat:5, arcade:20, onsen:30, date:45}`。
  - 点击「摸头」：`#ongoingCard display:block`，标题「摸头 · 被后辈摸头」，剩余 5 分钟 / 共 5 分，perMin「心情 +1.0 / 性欲 +0.4 / 精力 +0.2 / 信赖 +0.5」；瞬间效果外启动持续活动。
  - `YJSP_V31.advance(2)`：2 分钟后心情 +2、信赖 +1、精力 +0.4，进度条 40%，剩余 3 分钟；点击「提前结束活动」：卡片隐藏、`lastOngoingDone={label:'摸头', minutes:2, early:true}`。
  - 地点行动「野獃邸 · 一起泡红茶」：启动 12 分钟持续活动；`advance(20)` 后自动完成：卡片隐藏、ongoing null、`lastOngoingDone={label:'野獃邸 · 一起泡红茶', minutes:12}`，随后回到喝红茶状态；无报错。
- **2.9.2 APK**：`build/810-IKSG-2.9.2.apk` / `/sdcard/Download/DSH-Go/810-IKSG-2.9.2.apk`，约 142 MB，versionCode 49 / 2.9.2，v2+v3 签名 `CN=YJSP`；旧 2.9.1 清理。

## 3.0.0 更新（持续玩法拓展：先辈邀请 / 里程碑 / 新互动与成就）

- **先辈主动活动邀请**：
  - `INVITE_DEFS` 6 种邀请：一起喝红茶 / 一起看电影 / 一起打音游 / 一起泡温泉 / 一起散步 / 一起做饭；每条台词均用【行动】与（心理）格式。
  - 自主行动 tick 在无进行中活动、无待处理邀请时有 35% 概率发起邀请；`stats.autoInvite` 保存 5 分钟限时邀请，首页显示 `#inviteCard`（标题、台词、剩余分钟、接受 / 婉拒）。
  - 接受：清空邀请 → `startOngoingActivity` 启动对应持续活动（source=先輩邀请）→ 额外 心情 +3 / 信赖 +2 / 占有欲 +2 → 解锁「先輩の誘い」→ 显示对应互动对话；实测看电影邀请接受后开始 30 分钟持续活动、获得成就。
  - 婉拒：清空邀请 → 心情 -3 / 信赖 -1；过期邀请在 tick 时自动清理并记录日志。
  - 调试接口 `window.YJSP_V32 = {createInvite, acceptInvite, declineInvite, pendingInvite, milestone, achievements, inviteDefs}`。
- **持续活动里程碑（25% / 50% / 75%）**：
  - `fireOngoingMilestone(og, ms)` 在每个里程碑触发一次：活动专属或默认台词（含【】/（）），额外 心情 +1 / 信赖 +1 / 精力 +0.5，写入 `og.lastMilestone` 与 `stats.lastMilestone`，卡片描述显示里程碑文本。
  - 实测泡茶活动 33% 时触发 25% 里程碑：「【轻轻吹了吹杯口的热气】……後輩と飲む紅茶は、やっぱり特別だね。」并显示在 `#ongoingDesc`。
- **长期统计与 4 个新成就**（成就总数 30）：
  - `ongoing_first` 持续活动初体验（首次开始持续活动）
  - `ongoing_10` 长久陪伴（累计完成 10 次持续活动）
  - `ongoing_300` 时光收藏家（持续活动累计 300 分钟）
  - `invite_accept` 先輩の誘い（接受一次邀请）
  - `completeOngoingActivity` 维护 `ongoingDoneCount` / `ongoingTotalMin` 并写入 `lastOngoingDone`。
- **新增 4 种一般行动**（一般行动按钮从 11 增到 15）：
  - 一起看电影（30 分钟）、一起做饭（20 分钟）、帮先輩揉肩（10 分钟）、膝枕（15 分钟）；均配置互动对话（【】/（））、每分钟持续数值、自主行动条目与活动定义，`YJSP_V30.missing()` 仍为 0，互动对话覆盖 43 项。
- **验证（Playwright v3.0.0）**：
  - 覆盖：15 个一般行动按钮、43 条互动对话、30 项成就、邀请 6 项、自主行动缺失 0；4 个新行动对话格式全部通过。
  - 点击「一起看电影」：启动 30 分钟持续活动，卡片与互动对话正常。
  - 创建邀请：卡片显示「先輩の誘い · 一起看电影」与【挥了挥手里的电影票】台词；接受后邀请清空、持续活动 source=先輩邀请 / 30 分钟、mood +3 / trust +2 / possess +2、`invite_accept` 解锁；婉拒后 mood -3 / trust -1。
  - 里程碑：33% 触发 25% 日志与描述；连续完成 10 次 30 分钟约会活动：`ongoingDoneCount=10`、`ongoingTotalMin=300`，解锁 `ongoing_first / ongoing_10 / ongoing_300`，Hub 成就计数 `6 / 30` 且四项显示达成；无报错。
- **3.0.0 APK**：`build/810-IKSG-3.0.0.apk` / `/sdcard/Download/DSH-Go/810-IKSG-3.0.0.apk`，约 142 MB，versionCode 50 / 3.0.0，v2+v3 签名 `CN=YJSP`；旧 2.9.2 清理。

## 3.1.0 更新（模型接入门槛：本地模型 / API）

- **模型门槛界面 `#modelGate`**：首装引导完成后、尚未接入模型时全屏显示（不可跳过、自动隐藏开屏）；标题「接入模型后开始」，说明大部分功能需接入本地模型或 API 并验证。
  - 两种模式分段切换：**本地模型**（OpenAI 兼容本地 / 局域网地址，API Key 可留空，默认示例 `http://127.0.0.1:11434/v1` + `qwen2.5:7b`）与 **API**（Base URL + API Key + 模型名）。
  - 点击「检测并连接」向 `base/chat/completions` 发送最小 `ping` 请求；HTTP 2xx 且返回 OpenAI 兼容 JSON（choices/model/id）才算成功；失败显示具体原因（必填校验 / 超时 / HTTP 状态 / 格式错误）并保留门槛。
  - 成功后写入 `settings.modelMode / aiBase / aiKey / aiModel / aiEnabled / modelConnected / modelVerifiedAt / modelSig`；`modelSig` 由 mode+base+key+model 生成，修改任意字段后 `modelConnected()` 自动失效，需要重新检测。
  - 本地模型无 Key 也可用：`aiReady()` 在 `modelMode==='local'` 时不强制 Key；`postJson` 对本地模式发送 `Bearer local`。
- **功能锁定**：
  - `requireModelConnected()` 守卫：聊天 `submitChat`、一般行动 `doGeneralAction`、地点行动 `doLocationAction`、告白演出 `startConfessionScene`、路线事件 `triggerRouteEvent`、日程偶遇 `triggerScheduleEncounter`、开始约会 `startDate`、持续活动 `startOngoingActivity`；未接入时提示并显示门槛。
  - `tickSenpaiState()` 在未接入时直接返回：自主行动、持续活动推进、无互动衰减全部暂停；接入通过后恢复。
  - 首次本地编译引导优先（不叠加模型门槛），引导完成点击「进入 810」后显示模型门槛；默认缓存 Key 不再能绕过门槛，仍需用户确认「检测并连接」。
  - 暴露 `window.YJSP_MODEL = {connected, verify, show, mode, setMode}`。
- **验证（Playwright v3.1.0）**：
  - 未接入：`#modelGate display:flex`，标题「接入模型后开始」，`YJSP_MODEL.connected=false`；`YJSP_V31.start(...)` 返回 null，邀请不创建，`ongoing=null`（功能锁定）。
  - 本地模型：选「本地模型」、Base `http://127.0.0.1:11434/v1`、Key 留空、模型 `qwen2.5:7b` → 检测请求发往 `…/v1/chat/completions`，`Bearer local`；返回 mock 成功：门槛隐藏、`connected=true`、`modelMode=local`、modelSig 已写入；随后点「摸头」正常启动持续活动，聊天成功收到 AI 回复（posts=2）。
  - API 模式：清空 Key 时提示「连接失败：API 模式需要 API Key」；mock HTTP 401 显示「HTTP 401 · invalid key」并保持门槛；改回 200 后连接成功、门槛隐藏、`modelMode=api`；控制台无报错。
- **3.1.0 APK**：`build/810-IKSG-3.1.0.apk` / `/sdcard/Download/DSH-Go/810-IKSG-3.1.0.apk`，约 142 MB，versionCode 51 / 3.1.0，v2+v3 签名 `CN=YJSP`；旧 3.0.0 清理。

## 3.1.1 更新（模型列表拉取：卡片内联小面板，不占满屏幕）

- **原生 GET 桥**：新增 `MainActivity.httpGet(cbId, url, apiKey)`（GET、20s 连接 / 60s 读取、2MB 限制、Authorization Bearer、回调复用 `callHttp`）。
- **JS 拉取**：新增 `getJson(url, apiKey, cb, timeoutMs)`（优先 `Bridge.httpGet`，回退 fetch GET）与 `loadModelList(base, key, listEl, btn, statusEl, targetInput)`：
  - 请求 `{Base URL}/models`，解析 `data[] / models[] / 顶层数组` 中的 `id / name / model`，去重；
  - 结果渲染为输入框下方的内联 `.model-pop-list`：`max-height:150px; overflow-y:auto; width:100%`，不设 fixed 遮罩、不覆盖全屏；
  - 点击条目填入模型名并自动收起列表；失败（401 / 超时 / 非 JSON / 空列表）只更新状态文字并隐藏列表。
- **入口**：模型接入页新增「拉取模型列表」按钮（`#btnMgFetchModels` 对应 `#mgModelList`）；設定 → AI 对话的模型输入框同样新增按钮（`#btnAiFetchModels` / `#aiModelList`）。
- **验证（Playwright v3.1.1）**：
  - mock 返回 30 个模型：请求 `http://127.0.0.1:11434/v1/models`，Authorization `Bearer local`；列表显示 30 项，`display:block`、宽度 316px（卡片 354px）、高度 150px（视口 844px，不占满屏）、`overflow-y:auto` 且 scrollHeight > clientHeight（可滚动）。
  - 点击第 3 项：`#mgModel` 变为 `qwen-mock-3`，列表收起，状态「已选择模型：qwen-mock-3（共拉取 30 个）」。
  - mock 401：列表隐藏、项数 0，状态「拉取模型列表失败：HTTP 401 · unauthorized」，按钮恢复可用；无报错。
- **3.1.1 APK**：`build/810-IKSG-3.1.1.apk` / `/sdcard/Download/DSH-Go/810-IKSG-3.1.1.apk`，约 142 MB，versionCode 52 / 3.1.1，v2+v3 签名 `CN=YJSP`；旧 3.1.0 清理。

## 3.2.0 更新（异步 1.1GB 扩展包 + 模型接入中心增强）

- **默认扩展包异步生成（不再阻塞引导 UI）**：
  - 原生新增 `startDefaultExpansion(cbId, targetBytes, force)`：在后台线程 `yjsp-expansion-async` 逐分片写入 16 个 `terrain-lod-XX.bin`，每个分片通过 `callExpansion → window.__yjspExpansion(cbId,'progress',payload)` 回传 `{percent, bytes, total, shard}`；已有有效 `pack.json` 且大小达标时直接返回 `reused:true`，复用已有不重写。
  - JS 新增 `ensureDefaultExpansionAsync(force, onProgress)` Promise 封装与 `window.__yjspExpansion` 回调分发；旧原生桥缺少 `startDefaultExpansion` 时回退同步 `ensureDefaultExpansion`。
  - 首装引导第 3 步实时更新进度：`obProgress(70 + pct*0.22, '正在生成本地默认扩展包：P% · 已写 X / 1.10 GB')`，步骤 em 显示「扩展包 P%」；完成后进入第 4 步体积校验（1–4GB）。服务版本更新施工仍复用同步 `buildDefaultExpansion`。
- **模型接入中心增强**：
  - 接入页新增「已保存的模型服务预设」`#mgProviders`：读取 `settings.providers` 中以 Base URL + 模型名有效的条目，渲染为紧凑 chip；点击自动填入 Base URL / Key / 模型并切换本地 / API 模式（按地址是否 localhost / 127.0.0.1 / 内网判断），状态提示「请点检测并连接」。
  - 验证成功后自动把当前配置写入 `settings.providers`（同 base+model 去重更新，名称「本地模型」或「API」），下次可在接入页直接点选。
  - **受限浏览模式**：未接入模型时可在门槛页点「先看看资源 / 地图」→ 门槛暂时隐藏，`#modelBrowseBanner` 顶部提示条显示，资源与地图 Tab 可正常浏览；点击首页 / 终端 / 設置会被拦回并重新显示门槛；连接成功后自动清除浏览模式与提示条，恢复正常。`switchTab` 增加模型未接入时的目标校验。
- **验证（Playwright v3.2.0）**：
  - 异步扩展包：mock `startDefaultExpansion` 每 40ms 回传 25/50/75/100% → 引导进度条升至 94% 校验、最终 100%；步骤「新建 · 1 区块 / 烘焙 1 / 扩展包 1.10 GB」「默认展开 1.10 GB / 1–4 GB」；`expCalls=1`、`expBytes=1181116006`、`onboard-complete.totalBytes=1182822803`；无报错。
  - 模型预设：门禁页显示 2 个 chip「本地 Ollama · qwen2.5:7b」「远端 API · gpt-x」；点击第一个自动填入 Base/模型、Key 留空、模式 local、状态提示填入成功。
  - 浏览模式：点击「先看看资源 / 地图」→ 门禁隐藏、提示条显示、切到 `view-resources`；点地图 Tab 允许进入 `view-map`；点首页被拦回、门禁重新出现且提示条隐藏；连接本地模型成功后门禁与提示条均隐藏、预设列表保留去重后的两项；首页可正常进入；无报错。
- **3.2.0 APK**：`build/810-IKSG-3.2.0.apk` / `/sdcard/Download/DSH-Go/810-IKSG-3.2.0.apk`，约 142 MB，versionCode 53 / 3.2.0，v2+v3 签名 `CN=YJSP`；旧 3.1.1 清理。

## 3.3.0 更新（季节天气 × 礼物店 × 约会行程 + 成人内容开关）

- **季节 / 天气 / 时段**：
  - 按本地日期确定性生成 4 季（春 3–5 / 夏 6–8 / 秋 9–11 / 冬 12–2）与 10 种天气：晴 / 多云 / 小雨 / 雨 / 雷雨 / 雪 / 雾 / 大风 / 酷暑 / 晴冷；7 个时段（清晨 / 上午 / 中午 / 下午 / 傍晚 / 夜晚 / 深夜）；温度由季节基准 + 天气 + 时段 + 日期扰动得出。季节权重让雪只出现在冬天、酷暑只在夏天等；同一天同一时刻结果固定。
  - 主页 Hero 新增天气胶囊 `#heroWeatherText`，状态面板新增「天气 · 时段」`#stWeather` 与「今日氛围」`#weatherTip`，地图卡新增 `#mapWeather`，地点日程追加当前天气；终端内建 `weather` / `weather set <id>` / `weather auto`（调试与覆盖）；中枢快照加入天气行。
  - 页面叠加 `#weatherFx` 天气氛围：雨/小雨/雷雨为斜雨线（雷雨带闪电与暗紫光）、雪为飘雪点、晴为暖光、雾为灰白渐变、大风为斜向风线；`body[data-wx]` 同步，关闭動效（`body.calm`）时停止动画。
  - 天气影响地点行动：`weatherLocEffect(loc)` 按室内 / 户外与地点类型给心情与精力修正（雨天户外 -3、红茶馆 +1、温泉 +2；晴天公园 / 河堤 / 街角 +1；雪天神社 / 公园 +2；雾天神社 / 公园 +2 等），`doLocationAction` 把修正计入结果并在地点事件文本追加天气说明；`weatherStopMult(loc)` 用于约会每站奖励倍率（晴户外 1.3、雨户外 0.65、雨室内 1.2、温泉雨/雪 1.3、酷暑室内 1.25、雪神社/公园 1.1 等）。
  - 提示词：`senpaiStateBlock()` 注入当前天气与时段，`YJSP_V33.weather/weatherAt/setWeather/weatherDefs/weatherLocEffect/weatherStopMult` 可用于控制台与测试。
- **礼物店 · 下北沢百货与零花钱**：
  - 主页新增 `#giftCard`：购买礼物 / 我的礼物两个分段；13 件礼物目录（和纸信笺 120、草莓大福 180、抹茶拿铁 220、运动速干毛巾 260、陌生香水 300、拉面豪华券 380、猫耳发箍 420、限定红茶罐 480、3D 打印星空灯 560、静音机械轴 680、星空投影仪 900、音游限定手台 1200、温泉招待券 1500）。
  - 零花钱 `stats.yen`：初始 3000 円，每天首次进入 +1200 円（`refreshDaily`，同时重置今日训话 / 草 / 今日送礼计数）；约会每到达一站 +120 円、走完全程 +400 円。购买即扣款并入礼物篮；余额不足时提示还差多少。
  - 送礼（`giveGift`，需已接入模型且当前人物卡为先輩本体）：消耗 1 件，按礼物 FX 改动好感 / 心情 / 信赖 / 占有欲 / 性欲。先輩喜好的礼物（茶 / 美食 / 音游 / 技术 / 运动 / 温泉 / 浪漫）带「心动」标记并写入记忆「先輩很喜欢「…」这份礼物」；「陌生香水」属于轻浮系，心情 -4、信赖 -1、好感只 +1 并附为难台词；同一天重复送同一款，数值减半；每天最多送 5 件，超出提示留到明天。
  - 送礼物会更新 `stats.lastGift`（注入先輩状态提示）、写入互动对话卡（后辈【递礼物】+ 先輩【反应】+（数值））与 `#giftResult` 结果条，并写入日志。
  - 新成就 4 个（共 34）：送礼初体验、送到心坎里（累计 3 件心动礼物）、心意满满（累计 10 件）、行程达人（一次约会走完 3 站）。
- **约会行程（2–4 站）**：
  - 地图卡新增 `#datePlanner`：自动规划（按当前位置 BFS 距离与类型挑选 3 个不同地点）、下拉选择 + 添加一站、× 移除、清空行程；至少 2 站、最多 4 站，地点去重；未约会时自动补全 3 站，手动清空后不再自动填。
  - 开始约会后行程锁定，`#datePlanStops` 以「已到达 / 下一站 / 待前往」标记；`#btnDateGoNext` 沿 BFS 最短路径走一步（也可直接点地图 / 3D 建筑移动）；进入下一站时触发 `onDateStopReached`：按 `30 × weatherStopMult` 给好感、按倍率给心情、信赖 +2、占有欲 +1、零花钱 +120、精力按室内外 ±2，并展示带天气说明的剧情卡与奖励。
  - 走完全部站点：额外好感 +120、心情 +10、信赖 +5、占有欲 +3、零花钱 +400，写入记忆「和先輩完成了一次 N 站约会行程：A → B → C」并解锁「行程达人」，剧情卡标题「行程完成 · 约会大成功」。
  - 提前结束：已走 2 站及以上但未走完时补 40 好感并记入日志；`stats.lastDateSummary` 保存最近一次行程（站数 / 已到达 / 完整路线 / 是否完成），无进行中的约会时显示在地图卡 `#mapDateState`。意外缠绵检查保持原逻辑，并新增「当前设置：不可以色色！」与「成人内容包尚未本地编译」原因。
- **成人内容开关（設定 → 成人内容）**：
  - 两个互斥按钮：`#btnSexOff`「不可以色色！」与 `#btnSexOn`「可以色色~」，`aria-pressed` 与 `.active` 同步，`settings.sexAllowed` 持久化；默认开启（旧数据无该键也按开启处理）。状态行 `#sexGateState` 说明当前状态与影响；成人包未本地编译时提示完成后生效。
  - `sexAllowedSetting()` / `sexAllowedNow()` / `canIntimacy()`：关闭或成人包未编译时 `canIntimacy()` 为 false；`setSexAllowed(false)` 立即中止进行中的做爱事件、清除色欲状态、隐藏意外缠绵 / 性欲 / 做爱面板，成人记录库（中枢「总做爱记录 · 身体开发度」）改为显示「当前为「不可以色色！」，成人记录已隐藏。」，已有数据保留。
  - 关闭时 `startSexEvent` 拒绝并提示「不可以色色！先輩把成人内容收起来了」；`/sex` 与 `/h` 指令回复「不可以色色！」并指引到設定；`enterLustState` 直接返回；`casualIntimacyCheck` 增加原因；`renderSexPanel` 不显示粉色主题。
  - 聊天提示词新增 `adultContentBlock()`：关闭时为全年龄向规则（回避露骨性描写与情色展开、即使恋人 / 知音也以日常陪伴为主），开启时恢复按关系阶段自然回应。
  - 控制台导出：`YJSP_V33.sexGate()`、`setSexAllowed(on)`、`startSex(opts)`、`casualCheck()`、`adultBlock()`、`tryLust()`。
- **验证（Playwright v3.3.0，390×844，mock 原生桥与本地模型）**：104 项断言全部通过（pass=104 fail=0），无页面报错：
  - 天气：10 种定义、四季 / 7 时段映射、确定性、冬日出现雪、60 天样本天气 ID 全部合法；`setWeather('rain')` 后户外公园 -3 / 红茶馆 +3 / 温泉 +4，`setWeather('snow')` 后神社 -2（含雪景 +2）与温泉 +3；非法天气被拒、`auto` 恢复自动；`#heroWeatherText` / `#stWeather` / `#weatherTip` / `#mapWeather` / `body[data-wx]` 同步；终端 `weather`、`weather set snow`、`weather auto` 正常。
  - 零花钱：首次进入 3000 + 1200 = 4200 円、`dailyAllowance.amount=1200`；模拟次日重载后 4200 → 5400 円，训话 / 草 / 今日送礼计数重置。
  - 礼物：目录 13 项；购买限定红茶罐 -480 円且礼物篮 8 → 9；送礼 +26 好感 / +12 心情 / +3 信赖 / +2 占有欲、解锁送礼初体验并写入记忆；同日重复 +13 / +6 且提示惊喜减半；抹茶拿铁 +14 后累计心动 3 件解锁送到心坎里；陌生香水 -4 心情 / -1 信赖 / +1 好感；第 6 件被每日上限拦下；余额 1020 円时无法继续购买温泉券（共买到 5 张）；累计 10 件解锁心意满满；成就总数 34。
  - 约会：默认 42 地点地图自动规划 3 站（红茶馆 → 社区花园 → 本通り商店街）；添加 / 去重 / 上限 4 站 / 移除 / 自动补全 / 清空后 0 站拒绝开始均正常；晴天走完 3 站好感 +228（30 + 39 + 39 + 120）、零花钱 +760、解锁行程达人、写入记忆、剧情卡「行程完成 · 约会大成功」、`#mapDateState` 显示上次 3/3 站已完成；第二次走 2 站提前结束得 +41（含收尾 +40 与持续活动完成 +1）并标记未走完；地图卡日程行追加天气。
  - 天气地点行动：晴天公园「夜间散步」心情 40 → 51（动作 +8、天气 +3）；雨天 51 → 56（动作 +8、天气 -3）且地点事件文本含天气说明。
  - 成人开关：两个按钮文案与互斥 `.active` / `aria-pressed` 正确；默认可以色色~（`setting/effective/intimacy` 均 true）；点「不可以色色！」后保存 false、`canIntimacy` false、`startSex` 被拒、`/sex` 聊天回复「不可以色色！」、成人记录库隐藏、提示词切全年龄向、`tryLust()` 返回 null；点「可以色色~」后恢复并可开启做爱面板；活动中途切到「不可以色色！」会中止并隐藏面板 / 粉色主题；重载后开关状态保持。
- **3.3.0 APK**：`build/810-IKSG-3.3.0.apk` / `/sdcard/Download/DSH-Go/810-IKSG-3.3.0.apk`，148,970,256 字节（约 142 MB），versionCode 54 / 3.3.0，v2+v3 签名 `CN=YJSP`，SHA-256 `5c999be8214a47aa0dedd6ac15fe50be509fc7917f4229a80ebde6be03134796`；旧 3.2.0 包、旧版构建中间产物与过期的旧测试脚本已清理。

## 3.3.1 更新（API 接入修复与诊断）

- **现象排查**：内置 Bailian 聚合 API 实测可用（`GET /compatible-mode/v1/models` 200；`POST /chat/completions` + `qwen3.8-flash` 200，返回 `pong`；通过 app 自己的模型门槛与聊天流程走真实网络也成功）。因此故障多出在手动填写 API 配置的几类常见情况，本版逐项修复并强化报错：
  - **Base URL 归一化** `aiNormBase()`：去掉首尾引号 / 汉字引号 / 空格，去尾部斜杠，误填的 `/chat/completions`、`/models` 后缀自动去掉；缺协议时远端地址自动补 `https://`，`localhost / 127.0.0.1 / 0.0.0.0 / ::1 / 10.x / 192.168.x / 172.16-31.x` 自动补 `http://`。
  - **API Key 归一化** `aiNormKey()`：去掉误粘贴的 `Bearer ` / `bearer:` 前缀与首尾空白。
  - **模式自动判定**：Base URL 是远端地址但接入页停在「本地模型」时自动切到「API」并强制要求 Key（以前会用 `local` 占位 Key 直接打云端，必 401）；本地 / 内网地址继续按本地模型允许空 Key。归一化后的 Base / Key 会立刻回写到输入框。
  - **验证请求**：`ping` 的 `max_tokens` 由 4 提到 16（部分网关拒绝过小的 max_tokens）；成功判定继续接受 `choices[]` / `model` / `id` 的 OpenAI 兼容响应。
  - **HTTP → HTTPS 自动重试**：远端 `http://` 地址遇到 301/302/303/307/308 或网络错误时自动改 `https://` 重试一次；模型接入页验证成功后把 `settings.aiBase` 升级为 https 并重新签名。模型列表拉取同样自动重试。
  - **详细错误提示**：接入页与設定页按状态码给出中文建议：401/403（Key 无效、过期或与 Base 不匹配）、404（Base 或模型名不对，Base 以 /v1 结尾且不要再带 /chat/completions）、400（模型名或参数被拒）、429（限流/额度）、5xx（服务端）、-2（超时）、-1（域名/TLS/连接被拦截），并原样带出服务端错误消息（支持 `error.message` / `message` / `msg` / `detail`，HTML 错误页会剥标签）。
  - **設定页测试连接同步接入**：测试成功后写入 `aiEnabled=true`、`modelMode`（本地/API 按地址判断）、`modelConnected=true`、`modelVerifiedAt`、`modelSig` 并把配置加入模型预设，不再出现「設定页测试成功、返回首页仍被模型门槛拦住」。
  - **恢复内置 API**：接入页新增 `#btnMgRestore`，設定 → AI 对话新增 `#btnAiRestore`；一键把 Base / Key / 模型填回 `ai-cache.js` 的内置 Bailian 配置（`qwen3.8-flash`，API 模式），再点「检测并连接 / 测试连接」即可。
  - **内置 Key 自动恢复**：`applyAiCache()` 在 `aiCacheVersion` 已是最新、但 Key 为空且 Base 仍是内置地址（或为空）时自动补回内置 Key；自定义 Base 的配置保持原样。
  - **回复解析更稳**：`aiMessageText()` 支持 `content` 为字符串或 `[{type:'text',text}]` 分段数组；推理模型只返回 `reasoning_content` 时，同模型把 `max_tokens` 从 700 提到 1600 重试一次，仍无正文再回退 `deepseek-v4.1-flash-1214`；非推理错误（如 401）直接回退。
- **验证（Playwright v3.3.1）**：
  - v3.3.1 专项 47 项断言全部通过（pass=47 fail=0）：归一化用例（补 https/http、去 /chat/completions 与 /models、去引号、Bearer 前缀）、401/404/429/超时/网络错误提示、远端地址自动切 API 并拦截空 Key、401 带服务端消息、成功后 Base/Key 归一化保存 + 签名 + 预设、HTTP→HTTPS 重试（验证与模型列表两条路径）并升级 Base、設定页测试成功同步 `modelConnected / modelSig` 且门槛保持隐藏、404 失败提示、推理模型重试 700→1600、content 数组拼接、两次推理空回复后回退 deepseek、401 直接回退、恢复内置按钮（门槛与设置两处）、内置 Key 空值恢复与自定义配置不覆盖；无页面报错。
  - v3.3.0 回归 104 项断言全部通过（pass=104 fail=0）。
  - 真实网络端到端：页面模拟桥接真实 HTTP，内置配置在门槛页自动切 API 并连接成功，随后聊天收到真实模型回复（含自动中文翻译），请求 URL 为 `https://cn-beijing.maas.qianwenaiapi.com/compatible-mode/v1/chat/completions`、`max_tokens=16` 用于验证。
- **3.3.1 APK**：`build/810-IKSG-3.3.1.apk` / `/sdcard/Download/DSH-Go/810-IKSG-3.3.1.apk`，148,974,352 字节（约 142 MB），versionCode 55 / 3.3.1，v2+v3 签名 `CN=YJSP`，SHA-256 `dabf8b342e31ab15c68b61bb680878b221825e4ccd43e677e599a2a15a629e72`；旧 3.3.0 包与旧构建中间产物已清理。

## 3.4.0 更新（地图 ↔ 对话 / 活动 / 约会 / 先輩位置同步）

- **地图同步引擎**（新增 `PLACE_ALIASES` / `ACTION_VENUE` / `ACTIVITY_VENUE`、`syncMapTo` / `syncSenpaiTo` / `syncSenpaiActivity` / `syncActionVenue` / `syncActivityVenue` / `syncFromConversation` / `detectPlaceIntent` / `followSenpaiOnPlayerMove` / `clearSenpaiSync` / `mapSyncSummary`）：
  - **地点识别**：地点名 + 类型别名（如 街机厅 / 游戏厅 / ゲーセン、温泉、公园 / 公園 / 花园、红茶馆 / 咖啡厅、拉面、神社、书店、河堤、车站、公寓、Love Hotel、野獃邸 / 自宅、杂货铺等）；用户对话需要位移线索（去 / 到 / 回 / 来 / 前往 / 走到 / 出发 / 我在 / 就在 / 到了 / 回到…）或活动提议（去 / 一起 / 陪我 / 陪你 / 想 / 要 / 来 / 吧 / 走起 / 安排 / 约），例如「我们去街机厅打音游吧」「去泡温泉吧」「一起去公园散步」「我想吃拉面」「回自宅休息」；「我喜欢街机厅」「今天天气不错」不会误触发。
  - **对话 → 地图**：`updateSenpaiState` 的用户消息末尾调用 `syncFromConversation(text,'user')`，直接移动当前地点与先輩位置、写入 `lastMapSync` / `lastLocationEvent`、刷新状态与地图卡；`submitChat` 的 `pushBot` 对先輩回复调用 `syncFromConversation(text,'bot')`，仅当出现「我在… / 我去… / 先輩は…」「…にいる / に着」这类位置表达时移动先輩位置（不移动后辈）。`senpaiStateBlock` 注入「地图同步」行，聊天提示词随之携带当前地点与先輩所在地。
  - **一般行动 → 场地**：打音游 / 一起打音游 → 街机厅；泡温泉 → 温泉旅馆；喂红茶 / 一起泡红茶 → 红茶馆；一起做饭 → 野獃邸 / 公寓；摸头 / 牵手 / 拥抱 / 靠肩 / 揉肩 / 膝枕 / 有意触碰 / 看电影 → 原地（先輩同行）。`startOngoingActivity` 统一同步：一般行动移动双方、地点行动留在原地、先輩邀请按活动场地移动、约会以当前位置为集合点；全部设置 `follow` 与约 1 小时 `senpaiSync` 覆盖。
  - **先輩活动同步**：`setSenpaiActivity` 之后调用 `syncSenpaiActivity`：喝红茶 → 红茶馆；打音游 / 在街机厅排队 → 街机厅；吃拉面 → 拉面屋；健身 → 健身馆；晒太阳 → 公园 / 河堤；给后辈挑礼物 → 杂货铺；0721 → 公厕 / 旅馆；送后辈回家 → 野獃邸；约会 / 看电影 / 被后辈摸头 / 拥抱 / 靠着 / 靠在怀里 / 膝枕等 → 当前地点并同行；看手机 / 胡思乱想等无场地活动会清掉旧的先輩活动覆盖。
  - **约会同行**：`startDate` 记录 `senpaiSync(约会, follow, 95 分钟)`；`mapMoveTo` / `dateGoNextStop` 每走一步、以及约会中的聊天与 `/go` 都会让先輩同步到当前地点（source `约会同行`）；允许聊天临时改道（不改变行程进度）；走完全程与提前结束逻辑不变；`endDate` 清除约会覆盖并把先輩同步回野獃邸（source `活动·送后辈回家`，不移动后辈）。
  - **其他**：`startSexEvent` 同步先輩在场（source `与后辈做爱`，60 分钟同行）；`doLocationAction` 每次开始即同步先輩在场（source `地点行动·地点`）；手动移动地图记录 `lastMapSync(手动移动)`，若先輩当前 `follow` 或约会中则一起移动；`updateSenpaiSchedulePosition` 优先尊重 `senpaiSync` 覆盖（不加载额外分块、不把先輩拉回日程点），过期后自动恢复日程；先輩同步采用逻辑位置立即写入 + 3D 箭头直接落点。
  - **分块地图**：新增 `mapPeekChunk` 只读预览区块（不污染 LRU 缓存），`ensureMapLocation` 找到目标地点所在区块后按需加载该区块及相邻区块、重建视图；`saveLocalMap` 把新的当前地点与区块写入 manifest。`pickVenueFor` 在当前已加载地点中优先精确 id / 当前同类 / 最近同类，再回退到分块原始数据。
  - **UI / 指令**：首页状态面板新增「地图同步」`#stMapSync`；地图卡新增 `#mapSyncLine`；「先輩位置」`#stLocation` 与 `#senpaiScheduleLine` 在同步期间显示「先輩現在：地点（原因） ｜ 日程：…」；同步结果显示「当前地点 ｜ 先輩 ｜ 最近同步：来源「线索」→ 地点」。聊天新增 `/go <地点或活动>`（配 `resolveLocationArg`，支持名称 / 别名 / id / 类型）与 `/where`（地图同步摘要），`/help` 已列出。
  - **重建默认地图（42 地点）**：新增 `rebuildDefaultMapWorld()`、`map_sdk {op:'rebuild_default_map'}`、`YJSP_V34.rebuildDefaultMap()`，中枢「地图存储 · 共享」新增按钮「重建默认地图（42 地点）」（带确认弹窗）。会删除旧分块与 GMB1 烘焙文件，按当前版本重新生成 42 地点默认下北沢地图、切 1 个区块并 AOT 烘焙，再把先輩同步回 home。用于把早先 8 地点的旧默认地图升级到当前 42 地点（否则 健身馆 / 书店 / 神社 / 河堤 / 车站等场地不存在，活动同步只能原地）。
  - **控制台导出**：`window.YJSP_V34 = { syncMapTo, syncSenpaiTo, syncActivityVenue, syncActionVenue, syncSenpaiActivity, syncFromConversation, detectPlaceIntent, venueForActivity, venueForAction, planVenue, placeFromText, resolveLocation, clearSenpaiSync, rebuildDefaultMap, state(), prompt(), mapSummary() }`。
- **验证（Playwright v3.4.0，390×844，mock 原生桥与本地模型）**：v3.4.0 专项 58 项断言全部通过（pass=58 fail=0）：
  - 文本识别与别名：街机厅 / 温泉 / 公园 / 拉面 / 自宅 / Love Hotel 命中，无位移线索的闲聊不触发；先輩文本「我在街机厅」「先輩は公園にいる」命中、闲聊不触发；活动 / 行动场地映射、`resolveLocation`（温泉 / 街机厅 / onsen / 不存在）正确。
  - 对话同步：发送「我们去街机厅打音游吧」→ 当前地点与先輩位置均为 arcade、`lastMapSync.source=对话`、`lastMapSync.label=街机厅`、`senpaiSync.follow=true`、活动变为打音游、world.json 当前地点保存；`#stMapSync` / `#stLocation` / `#mapSyncLine` / `#senpaiScheduleLine` / AI 提示词全部显示街机厅同步；先輩文本「先輩は公園にいるよ」只移动先輩到 park；`/go 温泉` → 温泉旅馆 + 提示，`/where` 输出同步摘要，`/go 不存在的地方` 列出可用地点。
  - 一般行动：一起打音游 → 两者到街机厅（source `一般行动·一起打音游`）；泡温泉 → 温泉旅馆；拥抱 → 留在温泉但 `senpaiSync.reasonLabel=与后辈拥抱`；喂红茶 → 红茶馆；单独 `syncSenpaiActivity('吃拉面')` → 先輩到拉面屋而后辈留在红茶馆；`updateSchedulePosition` 在覆盖期间返回 `synced=true` 且先輩留在拉面屋，清除覆盖后恢复日程路径（home）。
  - 约会：自动规划 3 站（红茶馆 → 社区花园 → 本通り商店街）；开始后 `senpaiSync(约会, follow)`；到达第一站两者同在 cafe 且 source `约会同行`；约会中聊天「我们去神社看看吧」两者转到 shrine、行程仍为 1/3；继续走完全程时先輩跟随到最后一站；结束约会后先輩回 home（`活动·送后辈回家`，follow=false），地图卡显示「上次约会：行程 3/3 站」总结。
  - 地点行动与做爱：地点行动后 `senpaiSync.source` 为 `地点行动·红茶馆 · 红茶品鉴`、`lastLocationEvent` 与提示词显示地点；`startSexEvent` 同步先輩在 Love Hotel（source `与后辈做爱`）；切到「不可以色色！」仍会中止事件。
  - 分块地图：42 地点按 gridSize 6 切成 12 区块（初始加载 3 块）；从未加载区块取目标「街角公园」，发送「我们去街角公园吧」→ 当前地点变为 park、所在区块 g_2_0 被加载、manifest.current/currentChunk 落盘；扫描别名不把其它区块提前载入缓存。
  - 重建默认地图：12 区块旧地图 → `rebuildDefaultMap` 返回 42 地点 / 1 区块 / 烘焙 1；info 显示 42 地点 / 1 区块 / 1 个 GMB1；旧分块与烘焙文件被删除、只剩 `chunks/g_0_0.json` 与 `baked/g_0_0.gmb`；先輩同步清空并回到 home；中枢按钮存在。
  - 回归：v3.3.0 测试 104 项通过、v3.3.1 测试 47 项通过，无页面报错。
- **3.4.0 APK**：`build/810-IKSG-3.4.0.apk` / `/sdcard/Download/DSH-Go/810-IKSG-3.4.0.apk`，148,982,544 字节（约 142 MB），versionCode 56 / 3.4.0，v2+v3 签名 `CN=YJSP`，SHA-256 `655d0e903bfca01b69d96e13a83e3a8965e7b29e7347c16ca1e5fe4af3ad1c54`；旧 3.3.1 包与旧构建中间产物已清理。

## 3.5.0 更新（头像服装系统 + 真实地形 LOD 扩展包）

- **头像即服装，不同头像影响先輩状态**（設定 → 先辈头像 / 画廊头像）：
  - 12 个头像 = 6 套服装 × 立绘版（standee）/ 场景版（event）。每套 `OUTFIT_DEFS`：常服、比基尼、女仆装、兔女郎、剑道服、宅家连体衣；每套都有 `desc / scenes / perMin / switchFx / mods`。
  - **换装反应**（手动或自动更换时触发，同一头像 10 分钟冷却，`stats.outfitFxAt`）：场景版在立绘版基础上每个正向数值再 +1。常服：心情 +2 / 信赖 +1；比基尼：心情 +2 / 性欲 +5 / 占有欲 +2；女仆装：心情 +3 / 信赖 +3；兔女郎：心情 +2 / 性欲 +6 / 占有欲 +3；剑道服：心情 +2 / 信赖 +2 / 精力 +4；宅家连体衣：心情 +3 / 信赖 +2 / 精力 +2。换装记录写入 `stats.lastOutfit` 与日志 `OUTFIT`。
  - **持续状态变化**（`tickSenpaiState` 每分钟）：常服 心情 +0.15 / 信赖 +0.05；比基尼 心情 +0.08 / 性欲 +0.22 / 占有欲 +0.05；女仆装 心情 +0.10 / 信赖 +0.12 / 性欲 +0.05；兔女郎 心情 +0.06 / 性欲 +0.28 / 占有欲 +0.10；剑道服 心情 +0.06 / 信赖 +0.06 / 精力 +0.18；宅家连体衣 心情 +0.18 / 信赖 +0.08 / 精力 +0.06。
  - **互动数值加成**（`applyInteractionEffects` 自动按当前服装缩放 mood / desire / trust / possess / energy，好感 favor 不缩放；常服保持 ×1）：女仆装 心情 ×1.05 / 信赖 ×1.20；兔女郎 性欲 ×1.25 / 占有欲 ×1.15；比基尼 心情 ×1.05 / 性欲 ×1.20 / 占有欲 ×1.10；宅家连体衣 心情 ×1.15 / 信赖 ×1.10；剑道服 信赖 ×1.05 / 精力变化 ×0.80。聊天状态、一般行动、地点行动、持续活动、约会、做爱事件都会吃到加成；`senpaiStateBlock` 注入「先輩服装 / 最近换装」。
  - **场合自动换装**（`autoOutfitForContext` / `maybeAutoOutfit`，在 `syncMapTo` / `mapMoveTo` / `setSenpaiActivity` / `startOngoingActivity` / `startSexEvent` / `endDate` 后触发）：自宅 / 公寓 / 公厕 → 宅家连体衣（立绘版；公厕 0721 或公寓约会时场景版）；红茶馆 → 女仆装（场景版）；温泉 → 比基尼（场景版）；健身馆 / 学校 / 神社 → 剑道服（场景版）；Love Hotel / 做爱中 → 兔女郎（场景版）；街角 / 街机厅 / 车站 / 商店 / 拉面屋 / 书店 / 河堤 / 后巷 / 贩卖机 → 常服（场景版），其中户外酷暑 → 比基尼、户外雪 / 晴冷 / 大风 → 剑道服；其他场合按室内 / 约会选常服。自动换装只换衣不触发换装反应（避免移动刷数值），手动换装仍有完整反应。
  - **設定 UI**：先辈头像卡片新增「自动换装」开关 `#swOutfitAuto`（`settings.outfitAuto`，默认开）与 `#outfitHint` 当前服装 / 擅长场合 / 每分钟效果 / 行动加成 / 换装反应 / 自动换装状态；首页状态面板新增「先輩の服装」`#stOutfit`；`setAvatar` / 画廊「设为先輩头像」改为调用 `changeAvatar`（日志 OUTFIT + 换装反应）。
  - **控制台导出**：`window.YJSP_V35 = { outfits, current, autoTarget, maybeAuto, changeAvatar, setAvatar, setAuto, applyFx, mods, passive, modsText, applyInteractionEffects, lastOutfit, state, expansionSummary, readExpansion, apkBudgetBytes, addTerrainOverlay, terrainOverlay }`。
- **默认展开改为真实的程序化地形 LOD 扩展包（1 GB ～ 4 GB，与 APK ≤ 810 MB 包体分开计算）**：
  - 新增 `src/jp/yjsp/ikskg/TerrainLod.java`（纯 Java，无 Android 依赖，可桌面测试）：把默认扩展包从「1 MB 固定字节循环填充」替换为真正的程序化地形数据。
  - **格式 v2** `yjsp-default-expansion-v2`：16 个分片 `terrain-lod-00..15.bin`，每片 128 字节文本头（`YJSP-EXP2|<shard>|<bytes>|<seed>|<tile>|v2`）+ 连续地形瓦片。每个瓦片 64×64 采样、每采样 4 字节（小端 uint16 高度 0–65535 + uint8 生物群系 0–7 + uint8 坡度 / 环境阴影 0–255）。控制格 9×9 用多倍频值噪声（尺度 24 / 9 / 3）并在瓦片边界共享控制点，双线性插值到 64×64，跨瓦片连续；生物群系按高度 + 湿度分为 water / sand / grass / forest / hill / rock / snow / moss。
  - **元数据与校验**：`pack.json` 记录 format / version / kind / bytes / shards / seed / tileSize / sampleBytes / tiles / worldTilesX / worldRows / heightMin / heightMax / biomes / preview / `shardsMeta`（每片 bytes、tiles、heightMin/Max、CRC32）/ `fingerprint`（分片元数据 + 目标字节的 SHA-256 前 12 字节）/ builtAt；`preview.json` 为 48×48 的真实高度（0–255）+ 生物群系图 + 海平面，供 3D 地图地形叠加。
  - **生成与复用**：`TerrainLod.build(dir, targetBytes, force, listener)` 目标钳制 1 GiB ～ 4 GiB（默认 1,181,116,006 字节 ≈ 1.10 GiB）；先检查已有 pack 的 format、bytes ≥ 目标、16 个分片、preview 完整才复用；force 或校验失败时清空并重建；`startDefaultExpansion`（异步，分片进度回调）与 `buildDefaultExpansion`（同步，施工用）都改调 `TerrainLod.build`，返回 bytes / reused / shards / tiles / elapsedMs / format。
  - **真正被使用**：`map3dAddTerrainOverlay` 在 3D 地图场景里用 `preview.json` 的 48×48 高度 / 生物群系生成 2304 顶点、13254 索引的彩色地形网格叠在默认地面上；`map_sdk {op:"expansion_info"}` 返回字节 / 瓦片 / 分片 / 高度范围 / 指纹 / 预览统计；中枢「地图存储 · 共享」的 `#mapCacheState` 显示「真实地形 LOD 扩展包：1.10 GB · 72000 瓦片 · 16 分片 · 指纹 … · 预览 48×48（与 APK 包体 ≤ 810 MB 分开计算）」。`YJSP_V35.expansionSummary/readExpansion/addTerrainOverlay/terrainOverlay` 可查询。
  - **预算口径**：新增 `APK_BUDGET_BYTES = 810 MB`（独立常量，仅用于说明/记录）；`finalizeOnboarding` 改为直接校验 `expansionSummary().bytes` 必须在 1 GB ～ 4 GB（此前校验 map+data 总和，4 GB 扩展包加上地图/数据会误超）；`onboard-complete.json` 记录 expansionBytes / expansionTiles / expansionFingerprint / minExpansionBytes / maxExpansionBytes / apkBudgetBytes / apkBytesSeparate:true；引导第 4 步与日志写明「扩展包预算 1 GB ～ 4 GB，与 APK 包体 ≤ 810 MB 分开计算」；中枢说明与「关于」历史同步更新。旧版 v1 填充扩展包在升级施工时因 format 不符会被重建为 v2 真实地形数据（首次重建 1.10 GB 约需数秒，后台异步进度只用于首次引导；终端施工走同步 `buildDefaultExpansion`）。
- **验证**：
  - 桌面 Java 生成器测试（`tools/TerrainLodTest.java`，8 MB / 16 分片 + 64 MB 基准）：8 MB 精确 8,388,608 字节、512 瓦片、16 分片、耗时 229ms；首片 131,040 个采样，高度 16,992–45,092、均值 31,865，8 种生物群系出现、阴影范围 177–231、相邻高度平均差 184.9、256 种字节值全部出现、瓦片 0 与瓦片 1 有 15,671/16,384 字节不同（非重复填充）；pack.json 含 format / CRC32 / fingerprint，preview.json 48×48 + 13521 字节；二次调用复用（reused=true，4ms）；损坏 pack 后自动重建；64 MB 生成 321ms（约 199 MB/s），推算 1.10 GB 约 6–10 秒。
  - Playwright v3.5.0 头像测试 27 项 pass / 0 fail：6 套服装定义；默认立绘版常服；手动换 event_maid → 心情 +4 / 信赖 +4（场景版 +1）、UI / 提示词 / lastOutfit 更新；standee_bunny → 心情 +2 / 性欲 +6 / 占有欲 +3；10 分钟冷却内重复换装无额外数值；mods 数值（女仆信赖 1.2、兔女郎性欲 1.25 / 占有欲 1.15、比基尼 1.2 / 1.1、剑道精力 0.8、宅家 1.15 / 1.1）；applyInteractionEffects 缩放（兔女郎 性欲 +12.5 / 占有欲 +11.5，女仆 心情 +10.5 / 信赖 +12）；自动换装 home→homewear、cafe→maid、onsen→bikini、gym→kendo、lovehotel→bunny、street→casual，雪天公园→kendo、酷暑街道→bikini，自动换装不给换装反应；#swOutfitAuto 关闭后上下文变化不换装、手动仍可用、重新开启立即按场合换成 onsen→bikini；做爱开关→event_bunny。
  - Playwright v3.5.0 扩展包测试 22 项 pass / 0 fail：1.10 GB 有效扩展包引导通过，onboard-complete 写入 expansionBytes=1181116006 / tiles=72000 / fingerprint / min 1 GiB / max 4 GiB / apkBudgetBytes=849346560 / apkBytesSeparate=true；500 MB 与 5 GB 均被拒绝并提示「低于 1 GB」「超过 4 GB」；expansion_info 返回 48×48 / 2304 采样 / 高度 0–240；地形叠加 2304 顶点 / 2304 颜色 / 13254 索引；中枢文字显示 1.10 GB / 72000 瓦片 / 指纹 / 预览 48×48；construct 返回 expansionTiles=72000 / format v2 并写入 construct-log。
  - 回归：v3.4.0 58 项 pass、v3.3.1 47 项 pass、v3.3.0 104 项 pass。
- **3.5.0 APK**：`build/810-IKSG-3.5.0.apk` / `/sdcard/Download/DSH-Go/810-IKSG-3.5.0.apk`，148,994,832 字节（约 142 MB），versionCode 57 / 3.5.0，v2+v3 签名 `CN=YJSP`，SHA-256 `235c2f041d298b4e383cd8226d6a0a37be2ae0e5b4e470d208a7dd94195f56d5`；旧 3.4.0 包与旧构建中间产物已清理。

## 3.6.0 更新（视觉小说式地图底部文本框 + 文字速度）

- **文字速度设置**（設定 → 功能 → 「文字速度」`#selSubtitleSpeed`，`settings.subtitleSpeed`，默认 `normal`）：
  - 四档：`slow` 慢（15 字/秒）、`normal` 中（30 字/秒）、`fast` 快（60 字/秒）、`instant` 瞬间（立即显示）；`VN_SPEED_CPS` / `vnSpeedText()` 统一换算，地图文本框右上角 `#vnMeta` 实时显示「文字速度：中（30 字/秒）」；切换立即保存并写入日志 `VN` 与提示。
  - `setSubtitleSpeed()` / `YJSP_VN.setSpeed(key)` 可从控制台切换；持久化在 `localStorage`，重载后恢复选中项与提示。
- **地图卡底部视觉小说文本框 `#mapTextBox`**（放在地图卡最底部，3D 操作说明之后，`role=button tabindex=0`）：
  - 结构：说话人标签 `#vnSpeaker`、速度提示 `#vnMeta`、逐字文本 `#vnText`（`typing` 时带光标块动画）、底部提示 `#vnProgress`（逐字显示中 / 第 N / M 句 / 已显示完毕）。
  - 逐字渲染：`Array.from` 按字符切片，`setTimeout` 约 32ms 刷新，`cps` 决定速度；`instant` 直接整页显示；`vnNext()` 在逐字中先补全当前页，再点切到下一页，最后一页返回 `end`；支持点击与键盘 Enter / Space；`vnShowPages()` 保存 `data-source`（`story` / `dialogue` / `action` / `chat`）与 `data-title`。
  - 分页与说话人：`vnPagesFromStory()` 按换行拆页并识别 `先輩：` / `先辈：` / `后辈：` / `後輩：` 前缀；普通行说话人用标题（`物語` / `约会行程 …`）；对话用每行的 `who`。
  - **显示来源（不用回主界面看对话）**：
    - 剧情 / 地点物语 / 约会到站 / 路线事件 / 阶段故事：`showStory()` 同步写入 VN 框（`vnSayStory`，source `story`）；原 `#storyCard` / `#storyText` 仍立即显示全文。
    - 互动对话：`renderActivityDialogueLines()` 同步写入 VN 框（`vnSayDialogue`，source `dialogue`）；地点行动 / 一般行动 / 送礼的对话卡保持全文。
    - 一般行动：`doGeneralAction()` 把行动结果 `#generalActionResult`（如「摸头：先輩没有拒绝，心情 …」）与随后生成的互动对话合并为 VN 队列：`行动` → `后辈` → `先輩`（source `action`）。
    - 地点行动：`doLocationAction()` 的 `finish()` 记录新触发的地点物语、行动结果（含天气注释）与互动对话，依次进入 VN 框（source `action`）。
    - 聊天回复：`submitChat` 的 `pushBot` 与先輩自主行动发言（`runSenpaiAutonomousAction` 的 `chat`）写入 VN 框（`vnSayChat`，source `chat`，标题 `先輩の返事`，说话人 `先輩`，含译文页 `先輩 · 翻译`）。
    - 恢复：`init` 中 `vnRestoreLatest()` 比较 `stats.lastStory.at` 与 `stats.lastDialogue.at`，把较新的故事 / 对话重新显示到 VN 框（默认按当前文字速度重新逐字）。
  - **控制台导出**：`window.YJSP_VN = { speedKey, cps, meta, setSpeed, say, sayStory, sayDialogue, sayAction, sayChat, pagesFromStory, next, restoreLatest, state }`；`state()` 含 pages / index / typing / shown / chars / title / source / speaker / pageDone / all（每页 who + text）/ text。
  - 旧的 `#storyCard` 与 `#activityDialogueCard` 结构、文本均保留，供历史记录与既有测试读取。
- **WebGL 渲染保护**：`renderMapCanvas` 与 `map3dLoop` 的 `renderer.render` 加 try/catch，连续 2 次渲染异常自动切换到 2D 备用地图并记录 `MAP3D` 日志；场景重建时重置计数。
- **验证（Playwright v3.6.0，390×844，mock 原生桥与本地模型）**：v3.6.0 专项 33 项断言全部 pass（pass=33 fail=0）：
  - 设置：默认 `normal` / 30 字/秒，`#vnMeta` 为「文字速度：中（30 字/秒）」，四档 option 为 slow:慢 / normal:中 / fast:快 / instant:瞬间；切换 fast / slow / instant 后保存值、cps（60 / 15 / 0）与 `#vnMeta` 同步；预置 `subtitleSpeed=fast` 重载后 select / cps / meta 均为 fast。
  - 剧情：约会到站触发 `showStory` 后 VN 框逐字显示（typing、shown 小于全文、data-typing=1、说话人=「约会行程 1/…」、进度提示「逐字显示中」），同时 `#storyText` 已是完整全文；点击文本框补全第 1 页（shown=chars、data-typing=0、进度「第 1 / N 句」），再点切到第 2 页继续逐字，继续点到最后一页显示「已显示完毕」且 `next()` 返回 end。
  - 速度与解析：slow 220ms 只显示部分（0 < shown < chars）并最终自然完成；instant 立即整页完成、`next()` 后第 2 页立即完整；`pagesFromStory` 正确拆分 先輩 / 后辈 / 标题前缀；`sayDialogue` 按行 who 显示并在下一句切到 先輩。
  - 底部位置与行动：`#mapTextBox` 位于 `#mapCard` 内、在画布和「去偶遇先輩」按钮下方、宽度在视口内；摸头（pat）行动后对话卡仍为全文，VN 队列为 `行动`（含摸头结果）→ `后辈` → `先輩` 共 3 页，逐次点击逐页前进；切换到红茶馆执行地点行动后 VN 队列包含地点物语 / `行动`（红茶品鉴结果）/ `后辈` / `先輩` 页；主页发送聊天后 VN 框 source 变为 `chat`、标题含「返事」、说话人 `先輩`。
  - 恢复：`lastStory` 较新时 init 后 VN 框 source=story / 标题=旧故事 / 2 页 / 正在逐字；`lastDialogue` 较新时 source=dialogue / 标题=新对话 / 2 页 / 说话人=先輩。
  - 回归：v3.5.0 头像 27、扩展包 22；v3.4.0 58；v3.3.1 47；v3.3.0 104，全部 pass、0 fail（合计 291 项）。
- **3.6.0 APK**：`build/810-IKSG-3.6.0.apk` / `/sdcard/Download/DSH-Go/810-IKSG-3.6.0.apk`，148,999,004 字节（约 142 MB），versionCode 58 / 3.6.0，v2+v3 签名 `CN=YJSP`，SHA-256 `117ed1b852d8b0d73691e43a7498e351f91796e15c77096c0004b9faef0d67d7`；旧 3.5.0 包与旧构建中间产物已清理。

## 3.6.1 更新（音频按台词重命名与 inm 署名 + 终端施工异步化 + 测试入库）

- **音频全部重命名（225 个文件）**：
  - 223 条语音：`assets/audio/beast/bv000.ogg` … `bv222.ogg` → `bv<编号>_<台词>.ogg`。规则：取 `voice-lib.js` 的台词名，去掉开头的行号编号，去掉 `(online-audio-converter.com)` 残留，替换 `/ \ : * ? " < > |` 与控制字符为空格，空白合并为 `_`，超过 44 字符截断并加 `…`，保留 `bv<编号>_` 前缀保证唯一（最长文件名 54 字符 / 136 字节）。例：`bv013_やりますねえ！.ogg`、`bv139_野獣「いいよ！来いよ！胸にかけて胸に！」.ogg`、`bv143_野獣「イキスギイクゥ！…_アッ…_ンアッー！」.ogg`、`bv142_野獣「こ↑こ↓」.ogg`、`bv115_あああいきすぎいくいくいく…ああああ.ogg`、`bv222_sandstorm(途中から).ogg`。
  - 两首内置曲：`inmu-king.mp3` → `INMU-KING.mp3`、`yaju-u.mp3` → `YAJU-U.mp3`；音乐室显示 artist / album 统一为 `inm`（标题保留 `INMU KING` / `YAJU＆U`）。
  - `assets/www/voice-lib.js` 每行改为 `[id, name, seconds, filename]`（223 行）；第 115 条名称去掉 `(online-audio-converter.com)`。`app.js` 22 处 `beast/bvNNN.ogg` 引用（19 个语录音频 + 3 处聊天默认音频）改为新文件名；音声庫用 `row[3]` 播放与显示文件名，搜索也匹配文件名。
- **文件内署名统一为 inm + 站点残留清理**：
  - 223 个 Ogg Vorbis 用 mutagen 重写：vendor 由 `Xiph.Org libVorbis I 20200704 (Reducing Environment)` 改为 `inm`；`title` = 台词名；`artist / albumartist / composer / album / comment / copyright / encoder` 全部 `inm`。
  - 2 个 MP3 重写 ID3v2.3：`TPE1 / TPE2 / TCOM / TALB / TCOP / TENC / COMM` = `inm`，`TIT2` = 曲名；清除旧 `TXXX`（major_brand / minor_version / compatible_brands / com.android.version）、`TDRC`、`TSSE`。时长保持 221.856 秒 / 20.76 秒。
  - 全量扫描：225 个音频字节、Ogg vendor/标签、MP3 ID3、`voice-lib.js`、`app.js` 中无 `online-audio-converter` / `magictea` / `apkpure` / `workers.dev` 残留（`app.js` 的语录解读对话框仍保留一条 ASCII 的 `https://magictea.cc/topic/296` 参考链接，属公开出典标注，不来自音频文件）；旧文件名 `bvNNN.ogg`、`inmu-king.mp3`、`yaju-u.mp3` 已全部不存在。
  - 新增 `tests/check_audio.py` 守护：223 条语音 + 2 首曲子存在、voice-lib 四元组与文件一一对应、无旧名、无未登记文件、Ogg vendor / 标签与 MP3 标签均为 `inm`、无站点残留、`app.js` 全部 `beast/...ogg` 与 `../audio/...` 引用存在。运行结果：`AUDIO CHECK PASS`。
- **终端施工异步化**：
  - `runImmediateConstruction` 拆为 `makeConstructRes / constructPreSteps / applyExpansionResult / finishConstruct`；同步版保留给 `map_sdk {op:"construct_now"}` 与 `YJSP_ADULT.construct` / `startCompile`（旧调用方与测试继续可用）。
  - 新增 `runImmediateConstructionAsync`：步骤 1（成人包）与步骤 2（地图 / 烘焙）保持同步快操作，扩展包改为 `ensureDefaultExpansionAsync` 后台生成，进度回调写入 `#compileNoticeDetail`（「正在生成真实地形 LOD 扩展包：25% · 281.6 MB / 1.10 GB」→ 75% → 完成）；结果带 `expansionAsync: true` 并写入 `construct-log.json` 与 CONSTRUCT 日志。
  - `#btnCompileRun`（开始编译活动）与 `#btnMapConstructNow`（终端即刻施工）改走异步版：运行时按钮 `disabled` + 文案「施工中…」，完成后恢复原文案并 toast；`YJSP_ADULT.constructAsync` / `startCompileAsync` 暴露给控制台/测试。
  - 测试 `v361_construct` 15 项 pass：`constructAsync` 走 `startDefaultExpansion` 且不碰 `buildDefaultExpansion`、进度文本出现 0% / 25% / 75%、返回 expansionBytes / tiles / format / expansionAsync；`#btnCompileRun` 旧版本待办 → 点按禁用 → 进度 → 恢复并清待办；`#btnMapConstructNow` 异步；同步 `construct()` 仍用 `buildDefaultExpansion` 且结果不带 expansionAsync。
- **测试入库**：
  - `tests/test_ikskg_v330.mjs`（104）、`v331`（47）、`v340`（58）、`v350_avatar`（27）、`v350_expansion`（22）、`v360_vn`（33）、`v361_construct`（15），共 306 项断言；路径改为相对仓库解析（`ROOT`），`CHROME_PATH` / `PLAYWRIGHT_CORE` 可由环境变量覆盖；`tests/fixtures/ai-cache.test.js` 提供 116 字符假 Key + version `2026-12-31.2`，仅在 `assets/www/ai-cache.js` 缺失时临时复制并在结束时删除。
  - `tests/run.sh`：先跑 `python3 tests/check_audio.py`，再依次跑 7 套 Playwright；输出 `ALL TESTS PASSED`，本次实测 audio check pass + 306 项 pass、0 项 fail。
- **构建链修正（重要）**：
  - 发现 `aapt2 link -A assets` 会把非 ASCII 文件名按 CP437 重编码写进 APK（`bv013_やりますねえ！.ogg` 变成乱码名），导致运行时按 UTF-8 文件名找不到资源。`build.sh` 不再向 aapt2 传 `-A assets`；`tools/align_apk.py` 新增 `assets_dir` 参数，直接从文件系统按原始 UTF-8 字节写 zip 条目并为非 ASCII 名称设置 UTF-8 标志（0x0800），音频 / Vosk / lib 强制 STORED、4 字节 / 4096 字节对齐；同时修正旧脚本误设的 zip 通用标志位（原 0x0021 含 bit 5）。
  - 校验：APK 内 225 个音频条目与本地 225 个文件一一对应、UTF-8 名正确（`bv013_やりますねえ！.ogg` 存在且带 UTF-8 标志）、全部 STORED；508 个本地 assets 全部入包、`zipfile.testzip()` 无错误；apksigner v2 + v3 验证通过。
- **3.6.1 APK**：`build/810-IKSG-3.6.1.apk` / `/sdcard/Download/DSH-Go/810-IKSG-3.6.1.apk`，149,329,285 字节（约 142 MB），versionCode 59 / 3.6.1，v2+v3 签名 `CN=YJSP`，SHA-256 `808c0ce8c52463a59397ac55a1e69b483b9126397f856be556e66c2eabeb2016`；旧 3.6.0 包与旧构建中间产物已清理。

## 3.7.0 更新（节日 + 约会 2.0 + 心愿回礼 + 聊天活动联动 + 海滩/宅家服 + 暗色主题审计）

- **节日与季节小报**：按日期触发五大节日——初诣（01-01～01-03）、情人节（02-14）、夏日祭（07-20 / 07-21 / 08-15）、先輩生日（08-10）、圣诞夜（12-24～12-25）。主页新增 `#festivalBanner` 节日卡（标题 / 季节 / 天气小报 / 操作按钮），地图卡新增 `#mapFestival` 行；每个节日每日可领一次节日赠礼、一次节日限定约会、一次节日换装（映射现有 12 个头像：初诣剑道服、情人节女仆装、夏日祭比基尼、生日宅家连体衣、圣诞宅家连体衣）与初诣抽签；奖励进入状态、日志、剧情卡与地图 VN 文本框。无节日时显示当日天气小报。
- **约会 2.0**：每到一站可三选一分支（温柔陪伴 / 微甜调侃 / 合影留念，`#dateBranchRow`）；完成后按站点 / 分支 / 改道 / 夜间送回家计算 S / A / B / C 评价与分数并写入「约会回忆相册」（`stats.dateMemories`，地图卡 `#dateMemoryLine` / `#dateMemories` 可回看，点击重新显示剧情）；雨 / 雷雨 / 雪天时下一站若为户外则自动改道到室内地点（`stats.date.reroutes` + `#dateBranchInfo`）；夜间（19:00–05:00）完成记录「夜间送回家」。
- **先輩心愿与礼物图鉴**：礼物店新增每日心愿礼物（`#giftWishLine` / `#btnGiftWish`），送出心愿礼物后先輩回赠「手写书签」并追加好感 +15 / 信赖 +2（每日一次）；新增礼物图鉴收集进度（`stats.giftCodex` / `#giftCodexLine`，X / 13 种）。
- **聊天与活动联动**：聊天卡「先輩と話す」不再独立——新增情境栏 `#chatContextBar`（地点 / 进行中活动与剩余时间 / 服装 / 关系 / 约会进度 / 节日 / 心情与性欲）、动态情境短语 `#chatCtxChips`（问她在做什么 / 夸今天的服装 / 邀请一起活动 / 陪她继续当前活动 / 约会心情 / 节日祝福 / 先輩在哪 / 宅家连体衣拉链）、最近活动摘要 `#chatEventFeed`（进行中 / 地点行动 / 礼物 / 约会 / 自主行动 / 最近对话）。
  - 情境短语会在聊天中生成真实对话并同步影响数值与持续活动：夸服装 好感 +4 / 心情 +3；邀请直接开始 15 分钟持续活动（来源「聊天邀请」）；陪她继续使活动剩余时间 -45 秒并加心情 / 信赖；节日祝福、约会心情等均写入好感 / 心情与 VN 文本框。
  - 普通聊天时若存在持续活动，也会缩短剩余时间 45 秒并追加心情 +1 / 信赖 +1（`stats.lastChatBoost`）。
- **海滩地图（43 地点）**：默认地图在 42 地点基础上新增第 43 号地点「海滩」（`type: beach`，连接商店街 / 河堤 / 露天温泉），海滩有 4 个专属地点行动（海边散步 / 海水里嬉戏 / 沙滩垫上休息 / 给先輩拍照）与 4 段互动对话；地图移动到海滩 / 温泉 / 夏日祭自动换场景版比基尼，海滩行动穿比基尼额外追加「海滩比基尼契合：好感 +2 · 性欲 +2」；Love Hotel 保持自动换兔女郎。
- **宅家连体衣（拉链）**：`homewear` 描述改为内里不穿内衣裤、前襟拉链可从领口一下拉到底；追加每分钟性欲 +0.14 / 占有欲 +0.04、互动加成 性欲 ×1.15 / 占有欲 ×1.10。在家穿宅家连体衣并处于「胡思乱想」（地点行动「一起发呆」/ 自主行动 / 聊天提到拉链或连体衣 / 聊天情境短语「提一下连体衣拉链」）时触发两种幻想（`stats.lastOutfitFantasy`）：① 想象后辈从前面拉开拉链与自己做爱（性欲 +8 / 占有欲 +3 / 心情 +2）；② 想象自己拉开拉链给后辈乳交（性欲 +10 / 占有欲 +2 / 心情 +3）。8 分钟冷却，受成人内容开关限制；幻想文本以剧情卡 + 地图 VN 文本框显示并写日志。
- **暗色主题与可读性审计**：默认黑黄主题全站去除浅色 / 白色面板（状态面板、地图卡、地点按钮、成就、一般行动、故事卡、文档查看器、梅洛斯面板、礼物 / 约会 / 节日等全部改为深色面板），成人主题由粉白改为暗粉黑底；文字与背景对比度全部达标。新增 `tests/test_ikskg_theme.mjs` 自动审计（遍历 5 个 Tab / 子页 / 隐藏卡片展开 / 成人主题）：`white=0 lowContrast=0 errors=0`。
- **验证（经仓库 `tests/run.sh`）**：音频守卫通过；主题审计通过；Playwright 8 套共 348 项断言全部 pass、0 fail——v330 104、v331 47、v340 58、v350_avatar 27、v350_expansion 22、v360_vn 33、v361_construct 15、v370_festival 42。v370 覆盖节日日期/赠礼/约会/换装/抽签、约会分支/评分/回忆相册、雨天天改道、心愿回礼（`~70` 项子检查）、聊天情境栏与快捷联动（问话 / 夸服装 / 邀请 / 陪伴 / 节日祝福 / 普通聊天加速活动）、43 地点海滩与比基尼加成、宅家连体衣两种幻想与冷却、Love Hotel 兔女郎。
- **3.7.0 APK**：`build/810-IKSG-3.7.0.apk` / `/sdcard/Download/DSH-Go/810-IKSG-3.7.0.apk`，149,341,573 字节（约 142 MB），versionCode 60 / 3.7.0，v2+v3 签名 `CN=YJSP`，SHA-256 `86c7d2f7d40d7468a63b2d35ed79d6d1af02aaeb84eed7647bfe99e37181227d`；旧 3.6.1 包已清理。

## 3.8.0 更新（性欲阶段 + 即刻/持续行动分类 + 高潮/余韵/意外缠绵）

- **行动分类（即刻 vs 持续）**：所有一般行动（摸头 / 牵手 / 拥抱 / 情绪 / 敏感带触碰等）与地点行动都标记 `mode: instant`（即刻行动），按钮带 `data-mode="instant"`；新增 5 个 `mode: ongoing`（持续行动）并由 `YJSP_V38.modes()` 统一查询：把玩胸部 / 逗弄乳头 / 揉捏臀部（各 10 分钟）、爱抚阴部（10 分钟）、轻柔爱抚（5 分钟）。持续行动复用 `startOngoingActivity` 按分钟累积效果并显示进行中进度条。
- **性欲阶段**（性欲上限提高到 300，新增 `#lustProgressCard` 面板与 `window.YJSP_V38`）：
  - 性欲超过 100 后，下一次用即刻行动触碰敏感带（有意碰胸口 / 摸臀 / 摸大腿 / 碰腿间，或普通行动中的无意触碰）→ `stats.lustPlay.instantUnlocked = true`，解锁把玩胸部 / 逗弄乳头 / 揉捏臀部（持续行动）；面板显示解锁按钮与「先触碰敏感带解锁」提示。
  - 性欲超过 150 → 额外解锁「爱抚阴部」。
  - 性欲超过 200 → 爱抚阴部时可能触发先輩高潮（`stats.lustPlay.state = orgasming`，持续 10 秒，`orgasmUntil`）；高潮中与随后的余韵休息（30–60 秒，`restUntil`）期间，只允许「轻柔爱抚」，其它持续行动返回 `orgasm_only_gentle` / `rest_only_gentle`。
  - 休息完毕：按 `orgasms + 日期` 确定性掷骰 65% 概率进入 `pleading`（先輩希望后辈继续往下做）；面板出现「同意，继续往下做」（直接 `startSexEvent({casual:true})` 进入意外缠绵、粉色主题）与「先让她休息」（回到 idle、心情 -2）。
  - 成人内容关闭时面板隐藏、`onSensitive` 返回 null、`unlocked` 返回空、持续行动返回 `sex_off`。
- **验证**：仓库 `tests/run.sh` 全部通过——音频守卫 pass；主题审计 white=0 / lowContrast=0 / errors=0；Playwright 9 套共 366 项 pass、0 fail（v330 104、v331 47、v340 58、v350_avatar 27、v350_expansion 22、v360_vn 33、v361_construct 15、v370_festival 42、v380_lust 18）。v380 覆盖行动分类、100/150/200 阈值与解锁、持续行动创建、高潮 10 秒计时、休息 30–60 秒倒计时、仅轻柔爱抚限制、pleading 同意/拒绝、意外缠绵进入与成人开关拦截。
- **音频与仓库**：音频已按台词重命名 / 统一 `inm` 署名 / 清除站点残留（见 3.6.1），本地与 APK 内完整包含；远端 GitHub 音频大文件因上传网络多次 408 / 断连尚未到达，代码与文档已推送，音频可稍后重试推送或从 APK 内提取。
- **3.8.0 APK**：`build/810-IKSG-3.8.0.apk` / `/sdcard/Download/DSH-Go/810-IKSG-3.8.0.apk`，149,349,765 字节（约 142 MB），versionCode 61 / 3.8.0，v2+v3 签名 `CN=YJSP`，SHA-256 `d39ee66fd5e4828942084cd57eadf3cb35778ced6ea226f05657646b98e855c8`；旧 3.7.0 包已清理。

## 3.9.0 更新（模型健康检查 + 存档/地图导入导出 + 性欲阶段自动计时打磨）

- **模型中心健康检查**：設定 → AI 接入新增「健康检查 / 延迟」按钮（`#btnModelHealth` / `#modelHealthResult`），发送最小 chat 请求并记录延迟、是否成功、模型名与错误提示到 `settings.lastHealth`；`YJSP_V39.health()` 可直接调用。
- **存档导出 / 导入**：設定顶部新增「模型健康 & 存档 / 地图」卡（`#dataCard`）。导出存档 `YJSP_V39.exportSave()` 输出 `yjsp-save-v1` JSON（settings / stats / chat / codex），自动清空 `aiKey` 与所有 providers key 并写入 `810-data/save-export-日期.json`；导入 `importSave(raw)` 校验格式、恢复状态与聊天，存档中 key 为空时保留本地原有 API Key。
- **地图导出 / 导入**：`exportMap()` 把当前地图（分块或 legacy）合并为完整 world JSON（43 地点），`importMap(raw)` 校验并 set_world + save；界面按钮 `#btnMapExport` / `#btnMapImport` 与文本框 `#saveIoText` 可复制粘贴。
- **性欲阶段打磨**：新增 500ms 倒计时刷新 `startLustCountdown()`，高潮 10 秒 / 余韵 30–60 秒期间面板每秒刷新剩余时间；`YJSP_V38.scheduleTick()` 用于自动计时切换；v390 测试验证无人工操作下 orgasm → resting → pleading/idle 自动流转。
- **验证**：仓库 `tests/run.sh` 全部通过——音频检查 pass；主题审计 white=0 / lowContrast=0 / errors=0；Playwright 10 套共 372 项 pass、0 fail（v330 104、v331 47、v340 58、v350_avatar 27、v350_expansion 22、v360_vn 33、v361_construct 15、v370_festival 42、v380_lust 18、v390_health 6）。
- **3.9.0 APK**：`build/810-IKSG-3.9.0.apk` / `/sdcard/Download/DSH-Go/810-IKSG-3.9.0.apk`，149,349,765 字节（约 142 MB），versionCode 62 / 3.9.0，v2+v3 签名 `CN=YJSP`，SHA-256 `49b730e24307e76197fbf843f93bf1022935a408c8f793f08ad97d39bf7880c2`；旧 3.8.0 包已清理。

## 已验证

- 1.5.0 APK：`build/810-IKSG-1.5.0.apk` / `/sdcard/Download/DSH-Go/810-IKSG-1.5.0.apk`，约 39 MB，versionCode 6 / versionName 1.5.0；签名 v2/v3 通过，证书 `CN=YJSP, OU=810-IKSG, O=YJSP, L=INMU, ST=Tokyo, C=JP`；225 个音频全部 STORED 且 4 字节对齐；APK 内 gallery 12 个 WebP、avatars 12 个 WebP、ai-cache.js 均在；旧 1.4.0 包已从 DSH-Go 清理（1.5.0 及更早的截图已在美术清理中移除）。

- 390×844 无头 Chromium（1.4.0）：打開后 AI 默认开启，`#inpAiModel` = `qwen3.8-flash`，缓存 Key 已填入（长度 116，输入框为圆点）；聊天请求先发 `qwen3.8-flash`，模拟 403 后自动改发 `deepseek-v4.1-flash-1214` 并成功显示回复，气泡标签为 `AI · deepseek-v4.1-flash-1214`；「测试连接」失败文案带自动回退提示；39 张語録 / 13 个「解读」/ 223 行音声库仍正常，控制台无报错。
- 語録、音声库、音乐室与 AI 成功/失败回退沿用 1.3.0 的测试（全部通过）。
- 透明立绘（萌系重绘）：5 张均 qwen-image-3.0-pro 生成 + rembg isnet-anime 抠图，1152×1536 RGBA，深色底预览边缘干净。
- APK：225 个音频全部 STORED 且 4 字节对齐，`resources.arsc` 首位对齐；v2/v3 签名通过；证书主体 `CN=YJSP, OU=810-IKSG, O=YJSP, L=INMU, ST=Tokyo, C=JP`。

## 说明

- 本地音乐通过 `<input type="file" accept="audio/*" multiple>` 选择，由 `MainActivity.onShowFileChooser` 转发系统文件选择器；仅本次会话保留。
- TTS 使用系统语音引擎，装有日语语音包时优先日语；缺语音包时退回系统默认语言。
- 常驻通知需 Android 13+ 通知权限，首次开启时由原生层申请。
- AI 对话需要 INTERNET 权限；默认 HTTPS，明文 `http://` 会被 Android 网络策略拦截。
