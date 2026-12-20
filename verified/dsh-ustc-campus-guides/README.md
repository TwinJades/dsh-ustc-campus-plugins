# 校园办事指南与网站导航（GuideSkill）

在 DSH 对话中查中国科大办事流程和常用网址。可独立安装，不要求绑定学校账号。配合科大校园工作台，可在「校务」页搜索事项、网站名或域名。

**已用主工作台 1.0.0？** 该版本仍内置办事指南。只用原有对话功能无需另装；需要可搜索的目录可安装本插件。如不想让 AI 同时看到两组相似技能，请在工作台「插件」页关闭内置的「校园办事指南与网站导航」。本插件不自动更改你的设置。

## 使用

1. 从 [GitHub Releases](https://github.com/TwinJades/dsh-ustc-campus-guides/releases) 下载安装包，在 DSH「插件 → 添加插件」中选择该文件。
2. 在对话中问「本科生缓考怎么办？请给出校方依据」或「给我学校邮箱和 WebVPN 的入口」。
3. 在「校务」卡片输入「成绩单」等关键词，或展开办事指南、网站导航浏览。标注「社区」的网站不是校方服务。

插件注册两个独立技能：`ustc-campus-guide-procedures` 和 `ustc-campus-guide-links`。目录随安装包提供，来源参考[公开工作台 1.0.0 的办事与网站目录](https://github.com/TwinJades/dsh-ustc-campus/blob/v1.0.0/src/skills.mjs)、[本科生办事指南](https://www.teach.ustc.edu.cn/service/svc-student/)和[网络信息中心服务指南](https://ustcnet.ustc.edu.cn/fwznw/list.htm)。

办事要求应以最新校方通知为准。核对正文需要 DSH 的网页读取工具和网络连接；无法读取时请打开原文核对。插件不读取个人记录、不接收凭据，不代办或提交申请。
