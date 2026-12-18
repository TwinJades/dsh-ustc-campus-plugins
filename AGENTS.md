# `dsh-ustc-campus-plugins` · Agent 协作与一键提报指南

本仓库是 [**科大校园工作台（`dsh-ustc-campus`）**](https://github.com/TwinJades/dsh-ustc-campus) 的社区插件目录与自动发现索引库。

> **定位铁律**：本仓库**只存放插件清单索引与各插件自带的 `README.md`**。**严禁**将插件源代码、构建产物（`dist/`、`lib/`）、`node_modules/`、`.tgz` 安装包或 `.sha256` 校验文件放入本仓库；作者应在各自独立的 GitHub 仓库开发与发版。

---

## 一、一键提报流程（Fork 后对 AI 说一句即可）

当用户 Fork 本仓库后说**“把我的插件 `<仓库地址或名字>` 加进去”**时，Agent 应尽量自动采集信息并独立完成全套改动，减少反复追问：

1. **自动采集插件元数据**：
   - 根据用户给出的 GitHub 仓库（`owner/repo` 或 URL）或本地插件目录，直接读取目标插件的 `package.json`、`README.md` 与 GitHub 仓库信息。
   - 自动提取并生成以下字段：`id`（取自 `package.json` 的 `name`）、`name`、`summary`、`author`、`repo`、`repoUrl`、`installUrl`、`readmeUrl`、`api`、`tab`。
   - 仅当目标仓库缺少中文展示名或无法可靠推断 `category` 时，再简短向用户确认，其余一律自动补全。
2. **创建插件目录与文件**：
   - 在 `community/<id>/` 下新建 `manifest.json`（严格符合 [`schema/plugin.schema.json`](schema/plugin.schema.json)，`"tier"` 必须为 `"community"`）。
   - 新建 `community/<id>/README.md`（保留原插件完整 README 与署名；如原 README 内有相对路径链接或图片，改写为指向原仓库的 `https://` 绝对链接，防止在目录页断链）。
3. **同步更新根目录索引与展示页**：
   - 运行 `node scripts/build-registry.mjs` 自动根据 `verified/` 与 `community/` 生成根目录 [`registry.json`](registry.json)（确保新增条目只进入 `"community"` 数组，且与 `community/<id>/manifest.json` 逐字段全等）。
   - 更新根目录 [`README.md`](README.md) 的「三、社区自荐 · 未审核（Community）」区块：如果当前仍是占位提示语，将其替换为标准 Markdown 表格并填入新插件行；如果已有表格，直接追加一行。
4. **运行强制校验**：
   - 在仓库根目录先后执行 `node scripts/build-registry.mjs` 与 `node scripts/validate.mjs`。
   - 必须看到 `Validated N plugin(s) cleanly (...).` 且退出码为 `0` 后才能收尾。
5. **分支与 Topic 交付检查（必做）**：
   - 在基于 `main` 新拉取的短期分支（如 `feat/add-<id>`）提交改动，按 GitHub Flow 发起 Fork PR。
   - **必须提醒作者**到**自己的插件仓库主页** **About → Topics** 添加 GitHub Topic **`dsh-ustc-campus-plugin`**（注意是单数 `plugin`，非 `plugins`）；若当前环境拥有该插件仓库的 `gh` 写权限且用户同意，也可主动协助运行 `gh repo edit <owner/repo> --add-topic dsh-ustc-campus-plugin`，确保自动发现能检测到它。

---

## 二、写死的硬规则（Hard Rules，严禁违反）

1. **社区 PR 固定归入 `community/` 目录**：
   - 新增插件必须放在 `community/<id>/` 下，`tier` 字段写死为 `"community"`，且只能添加到 `registry.json` 的 `"community"` 数组与 `README.md` 的「社区自荐」区。
   - **禁止修改** `builtin/`、`verified/`（包括其中已有插件目录）、`community/` 下他人已有的目录、`blocked.json`、`tagged.json`、`schema/`、`scripts/` 以及 `.github/workflows/`。
2. **ID 与目录命名强一致**：
   - 目录名 `community/<id>/`、`manifest.json` 的 `id`、原插件 `package.json` 的 `name` 三者必须完全一致。
   - 匹配正则 `^[a-z0-9][a-z0-9-]{1,47}$`（仅小写字母、数字和短横线，长度 2–48）。
   - 不得与已有插件或主工作台保留 ID：`agenda`、`feed`、`services`、`plugins`、`campus`、`ustc-campus`、`core`、`builtin`、`system` 冲突，也不得提交已被 `blocked.json` 封禁的插件。
3. **Schema 严格校验（`additionalProperties: false`）**：
   - 不得在 `manifest.json` 中添加 [`schema/plugin.schema.json`](schema/plugin.schema.json) 未定义的额外字段。
   - **必填字段**：
     - `id`：插件 ID。
     - `name`：中文/展示名，1–80 字符。
     - `summary`：一句话功能摘要，1–240 字符。
     - `tier`：社区提交固定 `"community"`。
     - `category`：分类名，1–32 字符（推荐：`教务`、`资讯`、`生活`、`工具`、`学习`）。
     - `author`：作者或团队名，1–80 字符。
     - `repo`：`owner/repo` 格式。
     - `repoUrl`：插件源码仓库 `https://` 地址。
     - `installUrl`：供 DSH 安装的 `https://` 地址。
     - `api`：兼容的 Campus Plugin API 版本范围，匹配 `^\^?\d+(?:\.\d+)?$`（对接 v1 写 `"^1"`）。
   - **可选字段**：`readmeUrl`（`https://` 地址）、`tab`（注册的顶层 Tab ID，无顶层 Tab 时省略即可）、`version`、`tgzUrl`（GitHub Releases `.tgz` `https://` 地址）与 `sha256`（64 位小写十六进制；`community` 设置 `tgzUrl` 或 `sha256` 时两者必须成对出现，`verified` 则强制三项齐备）。
   - **URL 安全规则**：所有 `https://` 链接不得嵌入用户名或密码（如 `https://user:pass@...`）。
4. **`registry.json` 与 `manifest.json` 必须全等**：
   - [`scripts/validate.mjs`](scripts/validate.mjs) 使用 `assert.deepEqual` 对比两者对象结构与字段值，任何偏差都会导致 CI 失败。
5. **安全与合规红线（触发即拒绝收录）**：
   - 禁止收录要求修改 DSH 宿主源码的插件。
   - 禁止收录尝试绕过、读取或窃取主工作台 `school.mjs` 统一身份认证、凭据库、Cookie 或 MFA 会话的插件。
   - 禁止收录含硬编码凭据/密钥、恶意行为或不可审查的混淆二进制文件。

---

## 三、如果用户想“从零开发一个新插件再提报”

1. 先引导其参考主工作台开发文档：[`docs/plugin-development.md`](https://github.com/TwinJades/dsh-ustc-campus/blob/work/campus-100-beta1/docs/plugin-development.md)。
2. 插件源码应建在**作者自己的独立 GitHub 仓库**中（切勿把插件业务代码写进本市场仓库）。
3. 编写客户端界面时，建议配合以下两个前端规范 Skill 以保持与主工作台一致的工程质量与 Material Design 3 体验（此时应该询问用户对于前端风格的意见，不愿意前端风格一致也完全接受）：
   - Google Chrome `modern-web-guidance`：<https://github.com/GoogleChrome/modern-web-guidance>
   - Material Design 3（`material-3`）：<https://github.com/hamen/material-3-skill>
4. 插件独立仓库完成并推送到 GitHub（且添加 Topic **`dsh-ustc-campus-plugin`**）后，再回到本仓库执行「一键提报流程」完成收录 PR。

---

## 四、Git 分支规范（GitHub Flow）

本仓库采用标准 **GitHub Flow**：

1. `main` 为唯一长期主干，始终保持 `node scripts/validate.mjs` 校验通过并可直接用于工作台索引。
2. 所有修改一律从 `main` 拉取短期分支（如 `feat/add-<id>`、`fix/...`、`docs/...`），禁止向公共主分支直接推送未经校验的改动。
3. 通过 `node scripts/validate.mjs` 后以 PR 合入 `main`，合并后删除短期分支。
