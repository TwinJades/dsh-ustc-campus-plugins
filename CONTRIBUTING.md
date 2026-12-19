# 提交与开发校园插件指南（Contributing）

欢迎向 `dsh-ustc-campus-plugins` 提交你的 DSH 校园插件！

## 一、如何提交插件到本市场（PR 流程）

我们采用**“清单索引 + 保留插件自带 README”**的方式收录（不把你的源码仓库整个复制进来，方便你继续在自己的 GitHub 仓库独立发版与维护）：

1. Fork 本仓库。
2. 在 **`community/`** 目录下新建子目录 `community/<你的插件id>/`（`<id>` 需与仓库 `package.json` 的 `name` 一致，仅限小写字母、数字和短横线，2–48 位；外部 PR 请勿直接修改 `verified/` 或 `builtin/`）。
3. 在 `community/<你的插件id>/` 下放置两个文件：
   - `manifest.json`（格式见 [`schema/plugin.schema.json`](schema/plugin.schema.json)）：
     ```json
     {
       "id": "your-plugin-id",
       "name": "你的插件中文名",
       "summary": "一句话说明它能做什么",
       "tier": "community",
       "category": "教务",
       "author": "your-github-handle",
       "repo": "your-github-handle/your-plugin-repo",
       "repoUrl": "https://github.com/your-github-handle/your-plugin-repo",
       "installUrl": "https://github.com/your-github-handle/your-plugin-repo",
       "api": "^1",
       "tab": "optional-tab-id"
     }
     ```
     - 若你已在 GitHub Releases 发布了 `.tgz` 并希望锁定版本防篡改，可额外附带成对的 `version`、`tgzUrl` 与 `sha256`（64 位小写十六进制）；`verified/` 分区强制要求此三项，作者发新版时通过 PR 更新这三项并审核版本差异即可。
   - `README.md`：**直接放入你插件自己的完整 `README.md`**，保留安装方式、功能介绍与署名。
4. 运行 `node scripts/build-registry.mjs` 自动将 `verified/`、`community/` 与 [`blocked.json`](blocked.json) 汇总生成根目录 [`registry.json`](registry.json)（社区 PR 请固定填写 `"tier": "community"`；`"verified"` 分区仅由维护者在深入代码审计后调入）。
5. **【强烈建议 / 必做】给你的插件 GitHub 仓库打上 Topic 标签：`dsh-ustc-campus-plugin`**（注意是**单数 `plugin`**，非 `plugins`）：
   - 网页操作：打开你自己的插件仓库首页右侧 **About → ⚙️ → Topics**，添加 **`dsh-ustc-campus-plugin`** 并保存。
   - 命令行操作：`gh repo edit <owner/repo> --add-topic dsh-ustc-campus-plugin`。
   - 这样定时发现工作流（`tagged.yml`）与校园工作台「插件 → GitHub 发现」即可实时自动检测到你的插件，无需等待人工索引。
6. 提报 PR（从你的 Fork 分支向本仓库 `main` 发起）。通过自动化脚本 `node scripts/validate.mjs` 校验且维护者粗略复核无明显安全风险后，即可合并！

---

## 二、与主工作台的联动能力速查（Campus Plugin API v1）

所有插件都建议采用**“可选增强 · 优雅降级”**设计：插件本身作为独立 DSH 插件运行，当检测到 `ustcCampusExt` 或 `dsh-ustc-campus.ui.v1` 存在时自动开启联动，主工作台未安装时仍可正常独立使用（完整示范见 [`Enthusjast/dsh-ustc-notifai`](https://github.com/Enthusjast/dsh-ustc-notifai)）。

### 1. 后端联动能力（Cordis 可选注入 `ustcCampusExt`）

通过 `ctx.inject(['ustcCampusExt'], (scope) => ...)` 按需获取，不会阻塞插件自身启动：

| 接口 | 具体方法 / 签名 | 说明 |
| --- | --- | --- |
| `registerPlugin` | `registerPlugin(manifest, setup)` | 注册插件元数据与生命周期（`setup(api)` 内支持 `onDispose` / `contribute`），并显示在工作台已连接插件列表 |
| `schoolData`（只读） | `timetable`、`exams`、`grades`、`gradeTerms`、`trainingPlan`、`bbCourses`、`bbAssignments`、`youthActivities`、`youthDetail`、`youthCredits`、`transit` | 只读查询当前学期课表、考试、成绩与学期列表、培养方案、Blackboard 课程与作业、二课活动/详情/五育学分、校车时刻 |
| `schoolRequest`（API 1.1，按能力开放） | `request({ url, method?, form?, json?, accept? })` | 插件清单声明 `capabilities: ['school-authenticated-request']` 后可用；宿主在校内学校会话中访问 HTTPS `*.ustc.edu.cn`，返回受限的 `{ ok, status, location, contentType, body, error }`，不暴露 Cookie、凭据、原始会话或 `withSchoolRequest` |
| `localAgenda` | `mutateItem`、`findItems`、`findTodo`、`revision`、`onChange` | 读写本地待办、便笺与活动并监听变更（建议在 `id` 中加插件专属前缀，避免冲突） |
| `agendaSources` | `register({ id, label, requiresSchoolAccount, maxAge, load })` | 注册外部日程/待办源，自动同步进桌面周历与 AI 综合日程工具 `campus_agenda` |
| `feedSources` | `register({ id, label, category, kind, maxAge, load })` | 注册自定义资讯源，自动融入「资讯」页的筛选、收藏与排序 |
| `profile` | `read`、`rank`、`filterVisible`、`version`、`recordFeedback`、`recordSearch`、`getRecommendationContext`、`registerSourceLabels`、`allSourceLabels` | 读写完整脱敏本地推荐画像（学籍特征、常驻校区、五育缺口、兴趣/屏蔽词），复用排序引擎并上报反馈与来源中文名 |
| `account`（非敏感） | `status`、`currentEpoch`、`onVerified`、`onRecovered`、`onInvalidated`、`onBeforeReplace` | 订阅登录核实、会话恢复、退出/换号清场与热更新前释放事件，用于安全清理插件自身的个人缓存 |

### 2. 前端工作台联动（`globalThis[Symbol.for('dsh-ustc-campus.ui.v1')]`）

注册表与加载顺序无关；外部组件会被自动包裹在 `PluginErrorBoundary` 中，并接收共享的 MD3 组件库（`kit`）与主题/日程上下文（`campus`）：

| 方法 | 签名 | 说明 |
| --- | --- | --- |
| `registerTab` | `registerTab({ id, pluginId, label, subtitle, icon, order, Component })` | 在主工作台新增顶层页签（Tab）；同步在 `manifest.json` 的 `tab` 字段声明该 ID |
| `registerServiceCard` | `registerServiceCard({ id, pluginId, title, area, order, Component })` | 在「校务」页挂载功能卡片（`area` 为 `'main'` 或 `'aside'`） |
| `registerQuickLink` | `registerQuickLink({ id, pluginId, title, url, mark, icon, order })` | 在常用网站区域添加校内/学习快捷入口 |
| `registerDeepLink` / `dispatchDeepLink` | `registerDeepLink(pluginId, handler)` / `dispatchDeepLink(pluginId, subpath, query)` | 支持应用内 `/ext/<pluginId>/...` 深链跳转与参数传递 |

### 3. 不开放的安全红线

- **统一身份认证与会话层（`school.mjs`）不开放**：学号凭据库、浏览器 Profile、Cookie、MFA 以及 `withSchoolRequest` / `withSchoolPage` 等登录实现与原始会话保持黑盒，严禁尝试读取、篡改或绕过。
- **使用登录态必须走宿主受控能力**：只读数据用 `schoolData`；需要带登录态访问其他校内接口时，声明 `school-authenticated-request` 并使用 `schoolRequest`（API 1.1 / 宿主 `1.0.0-beta.6` 及以上），不要尝试自行读取 Cookie 或实现绕过宿主的认证流程。
- **日程页局部菜单与右侧叠卡不开放**：「更多选项」菜单与右侧叠卡不提供外部插件插槽，以保持日程页简洁一致。

### 4. 常见联动场景示例

- **学习 / 刷题 / 错题类插件**：只读调用 `schoolData.timetable` / `schoolData.exams` 自动匹配当前学期课程与近期考试；通过 `agendaSources.register` 或 `localAgenda` 将间隔复习计划推入工作台周历与 AI 综合日程；按需挂一个顶层 Tab 或校务页卡片作为快捷入口。
- **通知 / 资讯聚合类插件**：通过 `registerTab` 提供独立浏览页，用 `profile.rank` 复用兴趣画像排序，用 `localAgenda.mutateItem` 一键转入待办，或通过 `feedSources.register` 直接融入「资讯」页。
- **校务效率 / 工具类插件**：通过 `registerServiceCard` 在校务页提供轻量卡片、`registerQuickLink` 添加常用入口，并监听 `account.onInvalidated` 在换号/退出时清理个人缓存。

### 5. 最小可选联动示例

后端（`src/host.mjs`）：

```js
export function apply(ctx) {
  // 独立功能照常启动；检测到主工作台时按需开启联动
  ctx.inject(['ustcCampusExt'], (scope) => {
    const ext = scope.ustcCampusExt;
    const reg = ext.registerPlugin(
      {
        id: 'my-campus-plugin',
        name: '我的校园插件',
        version: '0.1.0',
        api: '^1',
        description: '可选联动示例',
        repository: 'https://github.com/yourname/my-campus-plugin'
      },
      (api) => {
        api.onDispose(api.agendaSources.register({
          id: 'my-plugin-agenda',
          label: '我的插件日程',
          requiresSchoolAccount: false,
          load: async ({ from, through }) => ({ entries: [], tasks: [], complete: true })
        }));
        api.onDispose(api.account.onInvalidated(() => {
          // 退出或换号时清理本插件的个人缓存
        }));
      }
    );
    return () => reg.dispose();
  });
}
```

前端（`src/client.mjs`）：

```js
const UI_SYMBOL = Symbol.for('dsh-ustc-campus.ui.v1');

export function apply(ctx) {
  ctx.effect(() => {
    const ui = globalThis[UI_SYMBOL];
    if (!ui) return undefined;
    return ui.registerTab({
      id: 'my-tab',
      pluginId: 'my-campus-plugin',
      label: '示例页',
      subtitle: '社区扩展页签',
      order: 60,
      Component: MyTabView
    });
  });
}
```

### 6. 更多文档、发布建议与前端协作 Skill

- **完整开发文档**：请阅读主仓库的 [`docs/plugin-development.md`](https://github.com/TwinJades/dsh-ustc-campus/blob/work/campus-100-beta1/docs/plugin-development.md)。
- **发布建议（避免 `pnpm allowBuilds` 拦截）**：建议通过 `npm pack` 将构建产物（如 `lib/client.js`）打包为 `.tgz` 并附在 GitHub Release（工作台一键安装会优先下载并校验 Release `.tgz`，无需运行构建脚本）；如果仓库内已提交构建产物，建议在 `package.json` 使用 `prepack` 而非 `prepare` 脚本，否则直接从 Git URL 安装时会被 DSH 的 `pnpm` 构建白名单拦截。
- **建议配合使用的前端 Skill**（保持工程质量与 Material Design 3 体验一致）：
  - **Google Chrome `modern-web-guidance`**：<https://github.com/GoogleChrome/modern-web-guidance>
    `npx skills add GoogleChrome/modern-web-guidance`
  - **Material Design 3 (`material-3`)**：<https://github.com/hamen/material-3-skill>
    `npx skills add hamen/material-3-skill --skill material-3 -y`
- **设计共创欢迎**：非常欢迎大家为主工作台或新插件提出更好的视觉风格、排版方案甚至整体界面重设计建议，也欢迎结合审美强的模型（如 Claude Opus 5.5 等）一起打造更漂亮的校园工作台！

---

## 三、分支与协作规范（GitHub Flow）

本仓库采用标准 **GitHub Flow**：

1. **`main` 是唯一长期主分支**：始终保持 `node scripts/validate.mjs` 校验通过、可直接被校园工作台客户端拉取索引的稳定状态。
2. **从 `main` 拉取短期分支**：任何新增插件收录、修改清单或完善文档，都先基于最新 `main` 创建功能/修复分支（如 `feat/add-<plugin-id>`、`fix/...`、`docs/...`）。
3. **提 PR 合并后删除分支**：完成改动并本地跑通 `node scripts/validate.mjs` 后向 `main` 发起 PR；CI 校验与维护者审核通过并合入 `main` 后，删除该短期分支。
