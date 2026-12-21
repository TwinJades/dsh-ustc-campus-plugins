# 项目待办

> 下面只列还没做完或没验收的事，每条写清完成标准；验收通过后移除。本仓库只保存插件清单索引与说明，不放插件源码、构建产物或安装包。

## 当前状态与边界

- **内置目录已对齐主工作台正式版 `v1.0.0`**：[`builtin/released.json`](../builtin/released.json) 固定 10 项 `{id, name, entries}` 基线；[`README.md`](../README.md) 与 [`builtin/README.md`](../builtin/README.md) 的内置表均带稳定 ID、适用版本与总数；[`scripts/check-builtins.mjs`](../scripts/check-builtins.mjs) 已接入 [`scripts/validate.mjs`](../scripts/validate.mjs)，`test/builtin-list.test.mjs` 覆盖表校验与现有分级规则。`node scripts/validate.mjs` 当前通过（4 verified、2 community）。
- **市场与主工作台的分工**：主工作台内置模块以自身发布包内的 `src/builtin-plugins.mjs` 为准，直接随主工作台提供，在「校园 → 插件」页开启；市场里的内置表只用于说明与离线校验，内置模块不生成 manifest、不进 `registry.json`/安装清单、不占外部 tier。外部插件才通过 `verified/`、`community/` 收录，经 `build-registry.mjs` 汇总进 `registry.json` v1；`tagged.json` 与 Topic `dsh-ustc-campus-plugin` 只用于未审核的 GitHub 发现，不能提升等级或绕过 `blocked.json` 下架。主工作台消费者见 `dsh-ustc-campus` 的 `src/plugin-market.mjs` 与 `src/client/PluginsView.jsx`。

## 内置目录维护

- [ ] **主工作台发布下一个正式版后重新核对内置表**：主工作台 `v1.0.1-beta.1` 已把 `campus-guides` 迁出内置（预发布包内只剩 9 项，指南改为独立插件 `dsh-ustc-campus-guides`），但市场按正式版 `v1.0.0` 固定 10 项，暂不提前改表。待新的正式版发布后，用 `gh release view <正式标签> --repo TwinJades/dsh-ustc-campus --json tagName,isDraft,isPrerelease,assets` 与公开 `.tgz` 内的 `package/package.json`、`package/src/builtin-plugins.mjs` 核对版本、ID、名称、入口与摘要；确认变化后同步更新 `builtin/released.json` 与两份内置表，并核对 GuideSkill 相关说明不再与内置状态冲突。验收：两份表与实际发布包一致，`node --test test/builtin-list.test.mjs` 与 `node scripts/validate.mjs` 通过；若发布包缺失或只有预发布改动，保留 `v1.0.0` 基线。
