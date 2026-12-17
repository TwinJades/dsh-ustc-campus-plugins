# 提交与开发校园插件指南（Contributing）

欢迎向 `dsh-ustc-campus-plugins` 提交你的 DSH 校园插件！

## 一、如何提交插件到本市场（PR 流程）

我们采用**“清单索引 + 保留插件自带 README”**的方式收录（不把你的源码仓库整个复制进来，方便你继续在自己的 GitHub 仓库独立发版与维护）：

1. Fork 本仓库。
2. 新建目录 `plugins/<你的插件id>/`（`<id>` 需与仓库 `package.json` 的 `name` 一致，仅限小写字母、数字和短横线，2–48 位）。
3. 在该目录下放置两个文件：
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
   - `README.md`：**直接放入你插件自己的完整 `README.md`**，保留安装方式、功能介绍与署名。
4. 同步把上述摘要条目的 `verified`/`community` 数组更新进根目录 [`registry.json`](registry.json) 的 **`community`** 列表中（社区 PR 请固定填写 `"tier": "community"`；`"verified"` 分区仅由维护者在深入代码审计后调入）。
5. 建议也在你自己的插件仓库添加 GitHub Topic **`dsh-ustc-campus-plugin`**。
6. 提报 PR。通过自动化脚本 `node scripts/validate.mjs` 校验且维护者粗略复核无明显安全风险后，即可合并！

---

## 二、开发接口与前端协作建议

- **完整后端/前端扩展开发文档**：请阅读主仓库的 [`docs/plugin-development.md`](https://github.com/TwinJades/dsh-ustc-campus/blob/work/campus-100-beta1/docs/plugin-development.md)。
- **核心安全红线**：主工作台的 `school.mjs`（统一身份认证、凭据库、Cookie 与浏览器页面）保持核心黑盒，不向外部插件开放。
- **建议配合使用的前端 Skill**（保持工程质量与 Material Design 3 体验一致）：
  - **Google Chrome `modern-web-guidance`**：<https://github.com/GoogleChrome/modern-web-guidance>
    `npx skills add GoogleChrome/modern-web-guidance`
  - **Material Design 3 (`material-3`)**：<https://github.com/hamen/material-3-skill>
    `npx skills add hamen/material-3-skill --skill material-3 -y`
- **设计共创欢迎**：非常欢迎大家为主工作台或新插件提出更好的视觉风格、排版方案甚至整体界面重设计建议，也欢迎结合审美强的模型（如 Claude Opus 5.5 等）一起打造更漂亮的校园工作台！
