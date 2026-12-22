<p align="center">
  <img src="docs/images/readme-cover.svg" alt="你负责训练，AI 负责复盘。窗边晨光照在卧推架上。" width="1120">
</p>

<h1 align="center">AI × Notion 健身系统</h1>

<p align="center"><strong>你已经记了很多次训练。下一次，到底该怎么练？</strong></p>
<p align="center">用训记打勾，或直接告诉 AI 你练了什么。每次复盘给出一个具体目标，下次再看它有没有用。</p>

<p align="center">
  <a href="https://quashy.github.io/notion-fitness-ai/"><strong>在线体验</strong></a>　·　
  <a href="#quick-start"><strong>让 AI 帮我搭建</strong></a>　·　
  <a href="https://github.com/Quashy/notion-fitness-ai/releases/latest/download/notion-fitness-ai.zip"><strong>下载空白模板与技能包</strong></a>
</p>

## 💬 如果你也遇到过这些问题

### 卧推一个月没加重量，我卡住了吗？

![50 kg 卧推四组总次数从 29 到 38，后三组多做了 7 次](docs/images/demo-chat-progress.svg)

<details>
<summary>展开看四次训练，差距出在哪一组？</summary>

| 日期 | 重量 | 第 1 组 | 第 2 组 | 第 3 组 | 第 4 组 | 合计 |
|---|---:|---:|---:|---:|---:|---:|
| 11/03 | 50 kg | 8 | 8 | 7 | 6 | 29 |
| 11/10 | 50 kg | 9 | 8 | 8 | 7 | 32 |
| 11/17 | 50 kg | 10 | 9 | 8 | 8 | 35 |
| 11/24 | 50 kg | 10 | 10 | 9 | 9 | 38 |

光看最高重量，这个月是一条水平线。看相同重量的四组，你多做了 9 次，其中 7 次来自后三组。

上次建议试 10、9、9、8，这次实际完成了 10、10、9、9。下次试 10、10、10、9。第三组动作开始变形就停在 9 次。下次复盘会再来检查这一步。

[查看单次复盘](examples/workout-review.md)

</details>

### 今天赶时间，少做了一组引体向上呢？

![共同前三组从 21 到 23 次。今天第四组没有尝试，单独记录。](docs/images/demo-chat-review.svg)

<details>
<summary>为什么总次数少了，前三组却进步了？</summary>

上一次是 7、7、7、5，共 26 次。这次是 8、8、7，共 23 次。少做第四组，整场总量下降。只比较两次都做过的前三组，你反而多做了 2 次。补一句“今天赶时间”，Agent 会把原因记回这一场，后面分析时一起参考。

</details>

### 周日晚上，看看这一周练得怎么样

![本周 3 天 118 分钟，卧推比上周多了 3 次，下周检验第三组。](docs/images/demo-chat-weekly.svg)

支持定时任务的 Agent 可以按约定自动复盘。[单次复盘](examples/workout-review.md) 帮你决定下一次试什么，[周报](examples/weekly-report.md) 检验上周建议，[月报](examples/monthly-report.md) 把训练频率和单场表现分开看。

> 对话、图表和报告都来自同一套虚构样例。在线体验是独立网页，个人训练数据留在你授权的服务中。

<a id="quick-start"></a>

## 🚀 一句话开始

把这段话发给能使用 Notion 的 AI 助理。

```text
请按这份指南在我的私人空间搭建训练观察室。先检查现有连接和页面，避免重复建库。
https://raw.githubusercontent.com/Quashy/notion-fitness-ai/main/docs/AI_SETUP.md
```

Agent 会根据连接权限和可用图表额度搭建。你可以从最简单的一步开始。

| 你想怎么用 | 从这里开始 |
|---|---|
| 先看看 | [打开在线演示](https://quashy.github.io/notion-fitness-ai/)，无需登录，切换卧推的最高重量和总次数 |
| 只用 Notion | 取用 [空白模板](template/README.md)，手动记录或让 Agent 建库 |
| 直接对话 | “帮我记今天引体 8、8、7 次，赶时间没做第四组。下次先试什么？” |
| 已经在用训记 | [只读接入训记](docs/XUNJI.md)，核对一天再按需导入历史 |
| 想自动收到复盘 | 把 [定时任务提示词](docs/AUTOMATION.md) 交给已授权的 Dot 或其他支持调度的 Agent |

模板以可重建的数据库和视图定义交付。下载解压后，在本地打开 `docs/index.html` 即可离线体验。搭建真实工作区需要你自己的 Notion 权限。脚本只负责计算和生成参数，读写与调度由你选择的 Agent 执行。

## 🏋️ 从今天这组，到下一次训练

| 时间 | 你做什么 | AI 做什么 |
|---|---|---|
| 训练前 | 看上次建议，选一个小目标 | 找回上一次同动作的结果 |
| 训练中 | 正常打勾，按实际重量和次数记录 | 只计算完成的正式组，热身单独看 |
| 训练后 | 可选给最后一组填 RPE，或补一句感受 | 对照最近 3–5 次同动作，指出变化发生在哪几组 |
| 下次训练 | 尝试建议，没做也如实记录 | 区分达成、部分达成和未尝试，修正建议 |

没有 RPE 也可以复盘。出差中断、只练一组或换了器械，都有对应的比较办法。详见 [完整使用流程](docs/TRAINING.md) 与 [分析方法](docs/METHODOLOGY.md)。

## 📊 打开看板

[![交互演示首页，11 月训练 12 场、547 分钟、71 个正式组](docs/images/demo-home.png)](https://quashy.github.io/notion-fitness-ai/)

<details>
<summary>切换重量、次数、容量，看清动作趋势</summary>

![动作趋势，点选每个训练日可以看当日逐组表现](docs/images/demo-trends.png)

有负重的动作可以切换最高重量、总次数和容量。自重引体看总次数和单组最佳。对照时还要核实器械、重量和组数。

</details>

<details>
<summary>查看目标、训练建议和原场次</summary>

![演示版目标与 AI 复盘](docs/images/demo-review.png)

每个动作都可以有自己的里程碑。单次复盘关联原训练，周报和月报独立保存。真实的 Notion 副本里，训练日志还可以切换到日历。

</details>

完整版在 Notion 里用四个原库和九个展示区。免费方案可按[图表额度](https://www.notion.com/help/charts)选单图版或纯表格版。配图取自本项目交互演示，Notion 的控件和配色会有差异。

## 🧩 给想自己改的人

[Agent 搭建指南](docs/AI_SETUP.md) · [模板定义](template/workspace.json) · [fitness-coach 技能](skills/fitness-coach/SKILL.md) · [隐私说明](docs/PRIVACY.md)

Node.js 20+，无需安装依赖。在仓库根目录运行。

```sh
npm test
node scripts/setup.cjs lite
node skills/fitness-coach/scripts/sets.cjs examples/training-data.json
node skills/fitness-coach/scripts/reports.cjs examples/training-data.json 2025-11-30 周报
```

修改虚构样例后运行 `npm run demo` 更新静态演示数据，提交前执行 `npm run check`。请勿把真实导出或授权信息放进仓库。第三方账号和定时平台需自行授权。项目无内置云端同步服务。

[MIT](LICENSE) · 同系列 [AI × Notion 财务系统](https://github.com/Quashy/notion-finance-ai)
