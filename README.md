# 科大校园工作台 · 插件市场（`dsh-ustc-campus-plugins`）

这里是 [**科大校园工作台（`dsh-ustc-campus`）**](https://github.com/TwinJades/dsh-ustc-campus) 的社区插件目录与发现仓库（架构设计参考 [`yetone/magpie`](https://github.com/yetone/magpie) 与 `magpie-community/plugins`）。

[内置模块](builtin/README.md)随主工作台提供，在「校园 → 插件」页开启，无需另装。外部插件需单独安装：在 DSH 桌面端 **「插件 → 添加插件」** 中粘贴插件仓库地址或 `.tgz` 路径，也可在「校园 → 插件」页浏览、检索和复制安装指令。

---

## 快速提报（Fork 后让 AI 自动完成）

本仓库内置了 [`AGENTS.md`](AGENTS.md)，已写好清单格式、Schema 校验与安全红线，日常协作遵循 **GitHub Flow**（详见 [`CONTRIBUTING.md`](CONTRIBUTING.md#三分支与协作规范github-flow)）：

1. **Fork** 本仓库并克隆到本地，用你的 AI 编程工具打开仓库目录。
2. 直接对 AI 说一句：**“把我的插件 `<你的 GitHub 仓库地址或插件名>` 加到插件市场”**。
3. AI 会自动读取你的插件仓库，在 **`community/<id>/`** 下生成 `manifest.json` 与独立 `README.md`，汇总更新 `registry.json` 与本页列表并跑通 `node scripts/validate.mjs`，你确认无误后提交 PR 即可。

> [!IMPORTANT]
> **请务必给你的插件仓库打上 GitHub Topic：`dsh-ustc-campus-plugin`**（注意是单数 `plugin`，不是 `plugins`）！
> 到你自己插件仓库的 GitHub 主页右侧 **About → ⚙️ → Topics** 填入 `dsh-ustc-campus-plugin`（或运行 `gh repo edit <owner/repo> --add-topic dsh-ustc-campus-plugin`）。打上该标签后，即使 PR 还在审核或暂未提交市场清单，本仓库定时扫描与主工作台「插件 → GitHub 发现」也能自动检测到你的插件。

---

## 插件分级说明（目录即分层）

本仓库在顶层目录中直接按信任层级划分为三个文件夹，GitHub 首页即可一眼看清分级：

1. **[`builtin/`](builtin/) — 内置模块（Builtin）**：已直接内置于 `dsh-ustc-campus` 主插件的基础校园能力，无需单独安装。
2. **[`verified/`](verified/) — 作者已审核（Verified）**：由主工作台维护者进行过代码审计与基础实测，并**在清单中钉死已审计版本的 `.tgz` 下载地址与 `SHA-256` 哈希**的独立插件（外部 PR 不可直接合入此目录；升级版本需提交 diff 审核 PR，防止过审后上游悄悄替换包内容）。
3. **[`community/`](community/) — 社区自荐 · 未审核（Community）**：社区开发者通过 PR 自主提交收录的插件（只能新增至 `community/<id>/`）。维护者仅作基本格式与合规初筛，**未做逐行安全审计**（支持可选填写 `tgzUrl` + `sha256` 锁定版本；未锁定时将安装作者仓库最新 Release `.tgz`），安装前请自行查看源码与 README。
4. **GitHub 发现（Topic: `dsh-ustc-campus-plugin`）**：任何公开 GitHub 仓库只要打上 **`dsh-ustc-campus-plugin`** Topic，就会被本仓库定时工作流（[`tagged.yml`](.github/workflows/tagged.yml)）自动索引到 [`tagged.json`](tagged.json)，并在主工作台「插件 → GitHub 发现」展示（均标为未审核）。
5. **紧急下架名单（[`blocked.json`](blocked.json)）**：若发现已收录插件存在后续投毒、窃取凭据或严重安全风险，维护者会立即将其从目录移除并写入 [`blocked.json`](blocked.json)，主工作台客户端将阻断新安装并提示已安装用户立刻卸载。

---

## 插件可以与主工作台怎么联动？（可选增强）

外部插件作为**独立的 DSH 插件**运行。与 [**科大校园工作台（`dsh-ustc-campus`）**](https://github.com/TwinJades/dsh-ustc-campus) 同时安装时，可按需接入 **Campus Plugin API v1**：

| 联动方向 | 能做到什么 |
| --- | --- |
| 工作台界面与入口 | 在主工作台新增顶层页签（Tab）、校务页功能卡、常用网站快捷入口或应用内深链，并共享主题与组件库 |
| 只读校务数据 | 按需只读读取课表、考试、成绩、培养方案、Blackboard 课程与作业、二课活动与学分、校车时刻 |
| 本地待办与便笺 | 读写本地待办、便笺与活动并监听变更（例如把通知或复习任务一键加入待办） |
| 外部周历日程源 | 把插件自己的日程/提醒同步进工作台周历与 AI 综合日程工具 `campus_agenda` |
| 自定义资讯源 | 把外部通知或资讯流接入「资讯」页，自动支持筛选、收藏与排序 |
| 本地兴趣画像与排序 | 读写脱敏后的学籍/校区/兴趣/屏蔽词画像，复用主工作台的推荐排序与反馈能力 |
| 账号状态与清场信号 | 监听登录核实、会话恢复、退出/换号清场与热更新释放，安全清理插件自身的个人缓存 |
| 受控校方请求（API 1.1） | 插件声明 `school-authenticated-request` 后，通过 `schoolRequest` 由宿主学校会话访问 HTTPS `*.ustc.edu.cn`，不暴露 Cookie、凭据或 `withSchoolRequest` |

> **安全边界**：主工作台的核心登录实现、学号凭据库、Cookie、MFA 会话与 `withSchoolRequest` / `withSchoolPage` 始终保持黑盒，**不向任何外部插件暴露**；外部插件只能使用宿主开放的结构化能力（只读 `schoolData`，或 API 1.1 声明 `school-authenticated-request` 的受控 `schoolRequest`）使用登录态，不能读取或篡改登录流程。

- 开发者查看完整接口表、示例场景与最小代码模板：[`CONTRIBUTING.md`](CONTRIBUTING.md#二与主工作台的联动能力速查campus-plugin-api-v1)
- AI 编程工具查规则与联动速查：[`AGENTS.md`](AGENTS.md)

---

## 一、内置模块（Builtin）

随[主工作台正式版](https://github.com/TwinJades/dsh-ustc-campus/releases/tag/v1.1.0) `v1.1.0` 提供，共 16 项。在「校园 → 插件 → 我的插件」中按需开关，无需另装。[查看内置目录](builtin/README.md)

| 模块 | 能力摘要 | 对应入口 |
| --- | --- | --- |
| 蜗壳助手（Personal Agent） <!-- id:personal-agent --> | 校园变化提醒、晨报与对话，在校务中管理自动任务 | 蜗壳助手 / 校务 |
| 个人长期记忆 <!-- id:memory --> | 管理目标、偏好、规则和事实，供助手与对话使用 | 校务 / 对话 |
| 日程与本地待办 <!-- id:agenda --> | 北京时间周历、`.ics` 导入、本地待办与便笺、AI 综合日程规划 | 日程 |
| 校园资讯与推荐 <!-- id:feed --> | 校园资讯精选、收藏、自定义订阅和兴趣推荐 | 资讯 |
| 教务与个人学业 <!-- id:academics --> | 课表、成绩与 GPA、培养方案、考试安排、课程目录及研究生学业查询 | 校务 |
| Blackboard 课程作业 <!-- id:blackboard --> | 查看课程、课件与公告，同步作业截止时间，核对提交状态与提交附件 | 日程 / 校务 |
| 青春科大第二课堂 <!-- id:youth --> | 二课活动检索、五育学时、报名/取消与作品提交、青春科大直达 | 资讯 / 校务 |
| 西区与高新图书馆 <!-- id:library --> | 学习空间分类、实时占用查询与研讨室预约/取消、双馆入口直达 | 校务 |
| 校园班车时刻 <!-- id:transit --> | 各校区及高新/先研院/太湖路班车时刻、节假日年表与换乘建议 | 校务 |
| 也西书架 <!-- id:materials --> | 检索公开课程资料，直达也西书架 | 校务 |
| 评课社区 <!-- id:reviews --> | 查询课程公开评分与点评，直达 USTC 评课社区 | 校务 |
| 学校邮箱 <!-- id:mail --> | 查看邮件与附件，经本人确认后标记已读、未读或发送邮件 | 校务 / 对话 |
| 校园办事指南与网站导航 <!-- id:campus-guides --> | 搜索办事指南与校园网站，在对话中查询办事流程和网址 | 校务 / 对话 |
| 空闲教室 <!-- id:classrooms --> | 按校区和时段查空闲教室，登录后可对照个人课表 | 校务 / 对话 |
| 校园生活服务 <!-- id:campus-life --> | 查询校园卡交易、财务服务、学籍与门户目录 | 校务 |
| 网络与科研服务 <!-- id:computing --> | 查看 107 算力、Vlab 虚拟机和云盘公告 | 校务 |

---

## 二、作者已审核（Verified）

| 插件 | 简介 | 分类 | 仓库与详情 |
| --- | --- | --- | --- |
| **NotifAI 全校公开通知** (`dsh-ustc-notifai`) | 聚合全校 137 个公开来源通知与北京时间截止日，本机 SQLite 缓存、Markdown 正文、收藏、转入日程待办与独立 MCP 工具 | 资讯 | [独立仓库](https://github.com/Enthusjast/dsh-ustc-notifai) · [插件说明](verified/dsh-ustc-notifai/README.md) |
| **科大体育场馆** (`dsh-ustc-sports`) | 离线检索 32 个场馆条目、开放时间与校方预约入口，不代预约。 | 生活 | [独立仓库](https://github.com/TwinJades/dsh-ustc-sports) · [插件说明](verified/dsh-ustc-sports/README.md) |
| **空闲教室** (`dsh-ustc-classrooms`) | 按校区与时段查询公开使用记录，支持对照课表。结果为排课推断，不代表现场占用。 | 教务 | [独立仓库](https://github.com/TwinJades/dsh-ustc-classrooms) · [插件说明](verified/dsh-ustc-classrooms/README.md) |
| **校园办事指南与网站导航（GuideSkill）** (`dsh-ustc-campus-guides`) | 独立 DSH 技能与校务页搜索目录。工作台 v1.1.0 已内置办事指南和网站导航，无需重复安装。 | 工具 | [独立仓库](https://github.com/TwinJades/dsh-ustc-campus-guides) · [插件说明](verified/dsh-ustc-campus-guides/README.md) |
| **dsh-study 学习工作台** (`dsh-study`) | 通用双通道刷题、错题复盘与试卷/PPT 生成插件，支持零模型一键出卷、`/study` 协作、本地题库与错题本、LaTeX PDF 与讲评 PPT 导出 | 学习 | [独立仓库](https://github.com/DDNdles/dsh-study) · [插件说明](verified/dsh-study/README.md) |

---

## 三、社区自荐 · 未审核（Community）

> [!WARNING]
> 本分区由社区开发者自行提报，仅经过基础格式与表面安全初筛，**未经完整代码审计**，安装前请务必自行核对源码。

| 插件 | 简介 | 分类 | 仓库与详情 |
| --- | --- | --- | --- |
| **Qoder 共享额度** (`ustc-qoder-credits`) | 自动切换到像素校园，逐项领取当前可领的 Qoder 共享额度奖励，不代做任务 | 工具 | [独立仓库](https://github.com/TwinJades/ustc-qoder-credits) · [插件说明](community/ustc-qoder-credits/README.md) |
