# 项目待办

> 下面只列还没做完或没验收的事，每条写清完成标准；验收通过后移除。本仓库只保存插件清单索引与说明，不放插件源码、构建产物或安装包。

## 当前状态与边界

- **内置目录**：[`builtin/released.json`](../builtin/released.json) 对齐主工作台正式版 `v1.1.0` 的 16 项模块。更新时以正式安装包为准，同步两份内置表和涉及重复功能的独立插件说明。
- **市场与主工作台的分工**：主工作台内置模块以自身发布包内的 `src/builtin-plugins.mjs` 为准，直接随主工作台提供，在「校园 → 插件」页开启；市场里的内置表只用于说明与离线校验，内置模块不生成 manifest、不进 `registry.json`/安装清单、不占外部 tier。外部插件才通过 `verified/`、`community/` 收录，经 `build-registry.mjs` 汇总进 `registry.json` v1；`tagged.json` 与 Topic `dsh-ustc-campus-plugin` 只用于未审核的 GitHub 发现，不能提升等级或绕过 `blocked.json` 下架。主工作台消费者见 `dsh-ustc-campus` 的 `src/plugin-market.mjs` 与 `src/client/PluginsView.jsx`。

