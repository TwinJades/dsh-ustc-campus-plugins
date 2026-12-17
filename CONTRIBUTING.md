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

## 二、开发接口与前端协作建议

- **完整后端/前端扩展开发文档**：请阅读主仓库的 [`docs/plugin-development.md`](https://github.com/TwinJades/dsh-ustc-campus/blob/work/campus-100-beta1/docs/plugin-development.md)。
- **发布建议（避免 `pnpm allowBuilds` 拦截）**：建议通过 `npm pack` 将构建产物（如 `lib/client.js`）打包为 `.tgz` 并附在 GitHub Release（工作台一键安装会优先下载并校验 Release `.tgz`，无需运行构建脚本）；如果仓库内已提交构建产物，建议在 `package.json` 使用 `prepack` 而非 `prepare` 脚本，否则直接从 Git URL 安装时会被 DSH 的 `pnpm` 构建白名单拦截。
- **核心安全红线**：主工作台的 `school.mjs`（统一身份认证、凭据库、Cookie 与浏览器页面）保持核心黑盒，不向外部插件开放。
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
