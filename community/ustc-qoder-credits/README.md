# Qoder 共享额度（`ustc-qoder-credits`）

科大校园工作台的社区插件：自动检查并领取 [Qoder 共享额度](https://tokenworks.ustc.edu.cn/qoder/) 中**已经完成**的任务奖励。

- 只领取已完成的任务，**不会代做任务**：不刷校园卡、不连 iWan、不登录 App、不绑定 NFC，也不填写邀请码。
- 每日可领取的任务包括签到，以及当天用蜗壳码或 NFC 消费过一笔的「刷一次校园卡」（`card`）；有已完成的奖励时会一并尝试领取。
- Qoder 共享额度通常要求账户总额度使用率达到 **85%** 才可领取；未达到门槛时会记录“暂不可领”，等待下次检查。
- 插件只在校园工作台运行期间执行检查；关闭期间不会补做。重新打开后会按正常启动流程检查一次。

## 需要什么

- DeepSeek Harness（DSH）与已安装、启用的「科大校园工作台（`dsh-ustc-campus`）」。
- 校园工作台版本需提供受控校方请求能力（Campus Plugin API `1.1` / 宿主 `1.0.0-beta.6` 及以上，清单声明 `school-authenticated-request`）。旧版工作台不会暴露该能力，插件卡片会提示「需要升级校园工作台」。
- 已登录学校账号（统一身份认证）。插件复用校园工作台的学校会话完成 Qoder 共享额度登录，不读取或保存你的密码、Cookie 或 CSRF。

## 安装

在校园工作台插件市场搜索「Qoder 共享额度」安装，或从 [GitHub Releases](https://github.com/TwinJades/ustc-qoder-credits/releases) 下载 `.tgz` 后在 DSH 中本地安装。

安装并启用后，打开校园工作台的「校务」页，可以看到「Qoder 共享额度」卡片。

## 使用

卡片会显示最近一次检查结果、下次检查时间、登录状态和当前开关：

- **自动领取**：开启后，插件在启动几秒后检查一次，之后每 4 小时检查一次；学校账号重新核实或会话恢复后也会补查一次。只有学校账号处于已连接状态时才会执行。
- **立即检查**：立即尝试领取一次。如果已经开启自动领取，本次检查后会重新按 4 小时周期安排下一次检查。
- 每次检查按以下顺序尝试所有任务，某个任务领取成功后继续尝试其余任务：

  1. 每日签到（`checkin`）
  2. 蜗壳码 / NFC 消费（`card`）
  3. 入驻任务（`tokenworks`）
  4. iWan 任务（`iwan`）
  5. 科大 App 任务（`ustcapp`）
  6. NFC 任务（`nfc`）
  7. 找卡任务（`findcard`）

- 当天签到成功，或服务端返回「今日已签到 / 已领取」后，当天后续检查会跳过 `checkin`，继续尝试其余已完成任务。
- 单个任务未完成（`not_done`）、名额已空（`slots_gone`）等会继续尝试下一项；门槛未达、任务源暂不可用、额度池冻结、每日上限、预算用完或未知原因会停止本次检查，等待下一次 4 小时检查。若停止前已成功领取，本次结果仍记为「已领取」。
- 切换学校账号或退出登录后，插件会清空本地的最近结果与当天签到标记。

## 隐私与本地状态

插件只在自己的 profile 目录下保存 `ustc-qoder-credits/state.json`，内容仅包括：

- 自动领取开关；
- 当前账号会话序号（用于换号时清空状态）；
- 最近一次脱敏后的检查结果；
- 当天是否已处理签到（北京时间日期）。

- 不保存任何凭据、Cookie 或原始网页内容；领取所需的 CSRF 仅在当次请求流程内使用。Qoder 共享额度请求通过校园工作台的受控校方请求能力 `schoolRequest`（`school-authenticated-request`）发出，由宿主在学校会话中访问 `https://*.ustc.edu.cn`；插件拿不到 Cookie、凭据或 `withSchoolRequest`。

## 开发

```sh
npm install
npm run build
npm test
```

`npm run build` 会用 esbuild 打包 `src/client.mjs` 到 `lib/client.js`。发布前请确保 `lib/client.js` 已构建，并将 `.tgz` 附在 GitHub Release 中。

作者：TwinJades · 仓库：<https://github.com/TwinJades/ustc-qoder-credits>
