# 810 IKSG 换机迁移完整包（3.30.0）

换机迁移完整包是把「本机个人数据」打包成一个 ZIP，供新手机在完成首次本地编译后一次恢复。默认地图、1.2GB 真实地形 LOD 扩展包、成人内容包与 APK 自带音频 / 场景卡不进入 ZIP，新设备会自动重建。

## ZIP 结构

```
810-IKSG-migration-export-YYYY-M-D.zip
├── manifest.json            格式、版本、导出时间、计数、排除项、自改文件清单
├── save.json                yjsp-save-v1 存档对象（settings / stats / chat / codex）
├── map.json                 当前地图 world（49 地点与自定义改动）
├── prefs.json               本机偏好：终端、画质、任务刷新、codex 会话、自改状态
└── self/                    自改层 filesDir/self 文件（custom.css / custom.html / custom.js / packages.json 等）
    ├── custom.css
    ├── custom.js
    ├── packages.json
    └── ...
```

`manifest.json` 的 `format` 固定为 `yjsp-migration-v1`，`prefs.json` 的 `format` 固定为 `yjsp-migration-prefs-v1`。

## 包含内容

- `save.json`：`settings`、`stats`、`chat`、`codex`。导出时调用 `sanitizeSettingsForExport()`，清空 `settings.aiKey` 与 `settings.providers[].key`，去掉 `lastHealth`。
- `map.json`：通过 `mapExportRaw()` 导出的地图 world，包含当前地点、49 个默认地点、自定义地点、道路边与地点元数据。包含地图分块配置，但不包含 LOD 分片二进制。
- `prefs.json`：以下本机 localStorage 键的原样字符串值：
  - `yjsp.term.v1`：终端 cwd 与历史命令
  - `yjsp.mapQuality.v1`：地图画质 auto / high / medium / low
  - `yjsp.taskAuto.v1`：任务自动刷新开关
  - `yjsp.codex.store.v1`：终端 codex 会话列表、当前会话与消息
  - `yjsp.selfPkgDisabled`、`yjsp.selfPkgErrors`：自改包停用与错误累计状态
  - `yjsp.safeMode`：自改安全模式开关
- `self/`：递归枚举 `filesDir/self` 下的文本文件。单个文件超过 300,000 字符、读取截断或整包自改内容超过 8 MiB 时跳过，并写入 `manifest.selfSkipped` 与 `manifest.counts.selfSkipped`。

## 不包含内容

- 模型 API Key 与各模型服务预设的 Key。
- `default-expansion/` 1.2GB 真实地形 LOD 扩展包；新设备首次编译 / 施工自动重建。
- APK 自带的 229 个音频、角色立绘、场景卡、代码与 3D 模型。
- `810-data/adult-pack.json` 成人内容包；新设备本地编译生成。
- 温度以外的系统文件、应用缓存与设备相关的绝对路径。
- 本地存档自动备份轮换 `yjsp.backups.v1`；它在当前设备保留，导入迁移包前还会自动创建一份「迁移导入前自动备份」。

## 导出流程

1. 設定 →「模型健康 & 存档 / 地图」→「换机迁移完整包」→「导出迁移包」。
2. 前端用 JSZip 生成 ZIP，压缩后转 Base64。
3. 调用原生桥 `YJSP.dataWriteBase64(path, base64)`，把 ZIP 写入 `810-data/migration-export-YYYY-M-D.zip`，即 `/sdcard/Download/DSH-Go/810-data/migration-export-YYYY-M-D.zip`。
4. 页面显示字节数、地点数、自改文件数、偏好项数与写入路径；终端日志记录 `MIGRATION` 条目。

## 导入流程

1. 新设备安装同版 APK，完成首次引导（默认地图、成人包、LOD 扩展包自动生成）。
2. 把迁移 ZIP 放到新设备可访问的位置，設定 →「换机迁移完整包」→「导入迁移包」，在系统文件选择器选择 ZIP。Android WebView 的文件选择已按 `accept` 支持 `application/zip`。
3. 前端先用 JSZip 读取并校验 `manifest.json` / `save.json` / `map.json` / `prefs.json` / `self/` 路径，全部通过后才开始写入。
4. 导入时强制清空导入存档里的 `settings.aiKey` 与 `providers[].key`，当前设备已有 API Key 保留；匹配 `providers[].id` 的模型预设也保留当前设备 Key。
5. 创建「迁移导入前自动备份」，再依次恢复存档、地图、自改层与偏好。
6. 自改层恢复会调用 `selfReset()` 清空当前自改目录，再逐个写入 ZIP 中的 `self/*` 文件，然后调用 `window.__yjspApplySelf()` 重新应用。
7. 偏好恢复后刷新终端历史 / 状态、地图画质、任务自动刷新与 codex 会话；默认 LOD 与成人包仍由新设备本地编译生成。

## 校验与错误处理

- `manifest.json` 的 `format` 必须为 `yjsp-migration-v1`。
- `save.json` 必须为 `yjsp-save-v1`。
- `map.json` 通过 `mapValid()` 校验，要求 locations 非空且 current 合法。
- `prefs.json` 必须为 `yjsp-migration-prefs-v1`，只接收白名单内的字符串键。
- `self/` 路径去掉开头斜杠与反斜杠，拒绝空段、`.`、`..` 与 NUL；单个导入文件超过 2 MiB 拒绝。
- 校验失败时立即返回并显示「迁移包导入失败」，当前存档、地图、自改层与 API Key 保持原样。

## 原生桥与文件选择

- `MainActivity$Bridge.dataWriteBase64(path, base64)`：把 Base64 解码为字节并写入 `810-data/`，路径限制在数据根目录内。
- `MainActivity.onShowFileChooser`：按页面 `<input accept>` 的 MIME 类型选择系统文件选择器；ZIP、JSON、PNG、PDF、Office、文本、音频分别映射，多类型时传 `EXTRA_MIME_TYPES`，不传时使用 `*/*`。

## 控制台接口

`window.YJSP_V330`：

- `format`：`yjsp-migration-v1`
- `storageKeys()`：迁移白名单键数组
- `summary()`：`{ selfFiles, selfSkipped, prefsKeys, keys }`
- `exportPackage()`：生成并写入迁移包，返回 `{ ok, path, bytes, base64, manifest, error }`
- `importPackage(input)`：接受 Base64、`ArrayBuffer`、`Uint8Array` 或 `{ base64 }`，返回恢复结果
- `importBase64(base64)`：Base64 导入别名
- `importFile(file)`：从浏览器 `File` 对象导入
- `last()`：最近一次导入结果

## 测试

`tests/test_ikskg_v3300_migration.mjs` 覆盖：

- 设置页迁移区块、按钮、隐藏文件输入与说明文案
- 迁移包 ZIP 结构、manifest 计数、排除项、无 API Key / 无 LOD / 无成人包
- 导出按钮写入 `migration-export-YYYY-MM-DD.zip` 与结果文案
- 导入恢复存档、地图、自改层与 7 项偏好，保留当前设备 API Key，创建导入前备份
- 真实文件输入 `setInputFiles` 导入并清空当前孤立自改文件
- 非法迁移包拒绝且不改动当前状态
- 页面无脚本错误
