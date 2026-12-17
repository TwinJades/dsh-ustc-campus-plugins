# NotifAI 校园通知插件（`dsh-ustc-notifai`）

面向中国科大同学的 **NotifAI** 全校公开通知桌面端插件，适配 **DeepSeek Harness（DSH）** 与 [**科大校园工作台（`dsh-ustc-campus`）**](https://github.com/TwinJades/dsh-ustc-campus)。

## 功能亮点

- **全校 137 个公开来源通知与截止**：本机 SQLite 持久化缓存近 180 天公开通知与北京时间日历日截止；列表、分组筛选与搜索均在本地完成。
- **正文、收藏与待办联动**：安全渲染 Markdown 正文、附件和校方原文链接；支持阅读收藏，配合 `dsh-ustc-campus` 主工作台时支持 **加入待办** 与共用本机 **兴趣画像** 推荐排序。
- **独立 AI 对话工具（MCP）**：通过独立 stdio MCP 服务注册 `notifai_search` 与 `notifai_detail`（`on-demand` 按需加载），可独立在对话中检索公开通知和截止日期。
- **老版本无损迁移**：从 `dsh-ustc-campus@0.6.x` 升级后首次启动时，自动从旧配置目录安全迁移 `notifai.sqlite`，保留已有缓存、收藏与待办关联。

## 安装方式

在 DSH 桌面端进入 **「插件 → 添加插件」**，粘贴本仓库网址或下载 Releases 中的 `.tgz` 安装包路径：

```text
https://github.com/Enthusjast/dsh-ustc-notifai
```

- **配合 `dsh-ustc-campus`（推荐）**：安装并启用后，工作台左侧导航栏会自动出现 **NotifAI** 页签，共享明暗主题、8 套 MD3 配色、兴趣画像与日程待办联动。
- **单独安装**：不装主工作台时，仍可在 AI 对话中直接使用 `notifai_search` 与 `notifai_detail` 查询全校公开通知。

## 数据来源与致谢

- 上游公开通知数据源由中国科大少年班学院 25 级 **崔俊熙、雷章越、杜思成** 维护的 [**NotifAI**](https://github.com/NotifAI-USTC/NotifAI) 项目提供。
- 本插件与 NotifAI 上游接口保持严格隐私边界：搜索词、学习反馈、学号、Cookie 与个人画像绝不发给上游服务器。
- 本插件原为 `dsh-ustc-campus` 内置模块，自 `1.0.0-beta.1` 起独立拆分并移交至 [`Enthusjast/dsh-ustc-notifai`](https://github.com/Enthusjast/dsh-ustc-notifai)，仓库暂未预置许可证，交由 NotifAI 原团队自主选定并维护。
