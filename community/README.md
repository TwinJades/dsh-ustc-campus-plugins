# 社区自荐 · 未审核（Community）

> [!WARNING]
> 本目录下的插件由社区开发者通过 PR 自主提报，维护者仅进行基本格式、Schema 规范与表面合规初筛，**未经完整逐行安全审计**。安装前请务必先打开原仓库查看源码与 README；若作者未在清单中锁定 `tgzUrl` 与 `sha256`，工作台将拉取作者仓库当前的 Release `.tgz`（或仓库地址）。若后续发现恶意改动，该插件将被立即下架并写入 [`../blocked.json`](../blocked.json)。

## 如何在此目录添加插件

1. Fork 本仓库并克隆到本地，用 AI 编程工具打开仓库后直接说：**“把我的插件 `<仓库地址或名字>` 加进去”**（已由 [`../AGENTS.md`](../AGENTS.md) 规范化）。
2. 或者手动在本目录下新建 `community/<你的插件id>/`：
   - 放入 `manifest.json`（固定 `"tier": "community"`，格式见 [`../schema/plugin.schema.json`](../schema/plugin.schema.json)；推荐同时附上发布好的 `version`、`tgzUrl` 与 `sha256` 以便用户核对并锁定版本）。
   - 放入你插件自己的完整 `README.md`。
3. 运行 `node scripts/build-registry.mjs` 更新根目录 `registry.json`，并运行 `node scripts/validate.mjs` 确认校验通过。
4. 别忘了给你的独立插件仓库打上 GitHub Topic：**`dsh-ustc-campus-plugin`**（注意是单数 `plugin`）。
