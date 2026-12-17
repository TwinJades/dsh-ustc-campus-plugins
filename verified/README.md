# 作者已审核（Verified）

本目录收录由 [**`dsh-ustc-campus`**](https://github.com/TwinJades/dsh-ustc-campus) 主工作台维护者进行过源码审计与基础实测的独立 DSH 扩展插件。

## 防篡改规则（必须锁定版本与 SHA-256）

为防止插件在“通过审核合入后再修改上游代码/重传安装包”的供应链攻击：

1. `verified/<id>/manifest.json` **必须** 同时包含已审计版本的 `version`、`tgzUrl`（仅允许 GitHub Releases `https://` 地址）与 64 位小写十六进制 `sha256`。
2. `dsh-ustc-campus` 客户端在安装 `verified` 插件时，**只允许下载钉死的 `tgzUrl` 并强制校验文件真实 SHA-256**；校验不匹配会立刻中止安装并报警，绝不回退到未审计的最新源码。
3. 作者后续发新版时，只需就新旧版本提交一次升级 PR（更新 `version`、`tgzUrl` 与 `sha256` 并附上变更说明），维护者核对版本间差异后即可合入。

- **外部开发者首次提报 PR 时请勿直接向 `verified/` 新增目录**：请统一提交到 [`../community/`](../community/)（`"tier": "community"`），详见 [贡献指南](../CONTRIBUTING.md)。
