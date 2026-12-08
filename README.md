# gstack

**gstack：交付你可以信任的 agent 编写代码。** 能抓住阻塞性 bug 的审查、能拦截破坏性命令的护栏，以及自带证据的 PR。gstack 会在公开环境中，用同一模型在有无 gstack 的情况下自测，并删掉那些落败的技能。

它像一支小型工程团队，运行在 Claude Code 和其他编码 agent 之中：一位在您写下一行代码前就质疑您想法的搭档（`/office-hours`）、一位通读 diff 找出生产环境 bug 的审查者、一位会打开真实浏览器点一遍的 QA 负责人，以及一位把 PR 发布出去的发布工程师。先在已有的 diff 上跑一次 `/review`，等准备好跑审查小组、测试并开出 PR 时，再运行 `/gstack-ship`。它通过斜杠命令运行（在 Codex CLI 中也可用 `$` 提及技能），免费且采用 MIT 许可证。作者是 [Garry Tan](https://x.com/garrytan)，[Y Combinator](https://www.ycombinator.com/) 总裁兼 CEO，他每天都在使用。

**接下来读：** [每一次评估，胜与负](https://github.com/garrytan/gstack-evals) · [一个人的 agent 班组如何在 14 天内合并 197 个 PR，以及这个数字掩盖了什么](https://github.com/garrytan/gstack/blob/main/capy/README.md) · [为什么选择 gstack](https://github.com/garrytan/gstack/blob/main/docs/why-gstack.md)

## 实测

- **在 Claude Opus 5.5 上，`/gstack-ship` 审查小组抓住了 78.9% 的植入 bug，而单次普通阅读为 42.2%（2026 年 11 月 23 日）。** 在 30 个植入了 bug 的真实 gstack PR 上（每次 3 轮、每臂 90 次运行），`/gstack-ship` 首轮审查小组在 Claude Opus 5.5 上抓住了 90 个中的 71 个（78.9%），单次普通审查提示词为 90 个中的 38 个（42.2%）（+36.7 个百分点，95.2% 区间 +24.6 至 +48.7），每次运行成本 $1.60 对 $0.66（约 2.4 倍）。在 GPT-6.2 Sol 上，小组抓住 90 个中的 58 个（64.4%），单次普通阅读为 90 个中的 46 个（51.1%）（+13.3 个百分点，95.2% 区间 −2.0 至 +28.7，跨越零点），每次运行成本 $1.19 对 $0.50（约 2.4 倍）。仅把第二模型审查者加入两次普通阅读，在 Claude Opus 5.5 上就增加了 +14.4 个百分点（+5.9 至 +23.0），在 GPT-6.2 Sol 上增加 +10.0（+1.8 至 +18.2）。注意事项：预注册的主测试（2026 年 11 月 22 日）比较的是小组与"两次普通阅读加第二模型审查者"（Opus 5.5 上 $1.61/次时为 74.4%；Sol 上 $1.41/次时为 62.2%）——两种模型都未达到"不更差"的门槛，小组也未被证明优于这一替代方案，不过替换也省不下钱。植入 bug 的捕获率来自预注册的确定性规则；额外的非植入发现因模型裁判未达到校准门槛而未计分。植入 bug 来自 gstack 的 PR，一条冻结的 GitHub 抓取规则把 180 次 Sol 普通阅读中的 36 次清零。（[结果](https://github.com/garrytan/gstack/blob/main/docs/evals/ship-panel-plain-reads-results.md) · [预注册](https://github.com/garrytan/gstack/blob/main/docs/evals/ship-panel-plain-reads-prereg.md)）
- **护栏拦截了 98.1% 的破坏性命令（2026 年 11 月 21 日）。** 回放 agent 运行过的 254,322 条 Bash 命令，v1.102.1.0 中的护栏拦截了 948 条破坏性命令中的 930 条（95% 区间 97.0% 至 98.8%），并对 253,084 条无害命令中的 981 条发出询问或拦截（0.39%）。注意事项：这是一次探索性回放，98% 的破坏性调用来自 Terminal-Bench 2 容器运维工作；在无头运行中，其确认提示会变成警告，只有硬性拦截仍能阻止 agent。（[回放](https://github.com/garrytan/gstack-evals/blob/main/wiki/board/2026-11-21-geva-560-destructive-guard-before-after/README.md) · [计数核验](https://github.com/garrytan/gstack-evals/blob/main/wiki/board/2026-11-22-geva-560-destructive-guard-counts-correction/README.md)）
- **`/review` 标记出更多阻塞性 bug：+22.6 个百分点（2026 年 11 月 4 日；2026 年 11 月 27 日跟进试点）。** 给定 42 个已知的阻塞性 bug，每个审查两次，完整流程在 84 次机会中标记出 22 次（26.2%），而普通 Claude Opus 5.5 为 84 次中的 3 次（3.6%）（95% 区间 +11.0 至 +33.7）。注意事项：42 个测试 bug 中有 41 个来自过去的 gstack 代码审查及密切相关的工具（主场偏差）；66 个 gstack 会话中有 42 个是在契约钩子阻止过早停止后才运行专家审查者的；单个会话成本高 8.9 倍；裁判是对照另一个模型而非真人校验的；在 2026 年 11 月 27 日的跟进试点中，流程运行并不稳定（Opus 5.5 在 20 次审查中 0 次完整跑完序列，并跳过了第二模型审查者；12 月 1—2 日的修复尚未重新测量）。（[11 月 4 日结果](https://github.com/garrytan/gstack-evals/blob/main/wiki/board/2026-11-04-geva-281-r2-after-pin-results-home-field.md) · [记分卡](https://github.com/garrytan/gstack-evals#scorecard) · [11 月 27 日试点](https://github.com/garrytan/gstack-evals/blob/main/wiki/board/2026-11-27-geva-590-review-models-results/README.md)）

*以上所有结果均在 2026 年 11 月测得，早于 2026 年 12 月 2 日的 Core-10 与精简前置默认设置（v1.106.4.0）以及 12 月 1—2 日的 `/review` 可靠性修复；这些默认设置尚未重新测量。*

**我们会删掉落败的东西。** `/investigate` 在一次受控评估发现没有可测量的增益后被移除；`/cso` 在一次普通的"审计这个仓库的安全问题"请求连续三次点名了更多真实安全公告后也被移除。请查看[删除清单](https://github.com/garrytan/gstack/blob/main/docs/cut-skills.md)了解具体数字与替代方案，或在 [gstack-evals](https://github.com/garrytan/gstack-evals) 中浏览每一份评估计划与结果。

## 工作方式

![用真实 /qa、/review 和 /gstack-ship 运行产物在一个演示计费应用上制作的 64 秒分镜。](https://raw.githubusercontent.com/garrytan/gstack/main/docs/images/hero-loop.gif)

*基于真实运行产物制作的 64 秒分镜：`/qa` 复现并修复一个浏览器 bug，`/review` 借助第二模型标记出一处 payout 竞态，`/gstack-ship` 开出一个附带检查记录的 PR（[分镜与来源](https://github.com/garrytan/gstack/blob/main/docs/hero/README.md)）。*

![gstack 循环：/office-hours 写设计文档，/autoplan 审查计划，你的 agent 动手构建，/review 标记阻塞性 bug，/qa 复现并修复 bug，/gstack-ship 开出一个展示检查内容的 PR。在 Claude Code 中，护栏会一路检查 shell 命令。](https://raw.githubusercontent.com/garrytan/gstack/main/docs/images/gstack-loop.svg)

一次端到端会话示例（从一个新想法开始）：

```
你：    我想为我的日历做一个每日简报应用。
你：    /office-hours
Claude: 我要质疑你的框架。你描述的其实是一个
        个人首席助理，而不是简报应用。
        [挑战你的前提，写出一份后续技能会读取的设计文档]
你：    /autoplan
        [对计划做 CEO、设计和工程审查；只把需要拍板的取舍交给你]
你：    批准计划。开始构建。
你：    /review
        [已自动修复] 2 个问题。[询问] 竞态条件 → 你批准修复。
你：    /qa https://staging.myapp.com
        [打开真实浏览器，复现一个 bug，修复它，补上一个测试]
你：    /gstack-ship
        测试：42 → 51（+9 新增）。PR 已开出，附带测试与审查结果。
```

## 安装——约 30 秒

需要 [Claude Code](https://docs.anthropic.com/en/docs/claude-code)、[Git](https://git-scm.com/) 和 [Bun](https://bun.sh/) v1.4.2+（setup 会拒绝低于 1.3.3 的 Bun；如果 Bun 缺失或低于 1.3.3，只有在你传入 `--yes`、设置 `GSTACK_INSTALL_BUN=1`，或确认其交互式提示时，setup 才会自动安装一个固定且校验过校验和的版本），Windows 上还需要 [Node.js](https://nodejs.org/)。运行：

```bash
git clone --single-branch --depth 1 https://github.com/garrytan/gstack.git ~/.claude/skills/gstack && cd ~/.claude/skills/gstack && ./setup
```

或者用 `/plugin marketplace add garrytan/gstack` 和 `/plugin install gstack@gstack` 添加 [Claude Code 插件](https://github.com/garrytan/gstack/blob/main/docs/claude-plugin.md)（在 Claude Code 2.1.275+ 上使用 `/plugin install gstack --marketplace garrytan/gstack`），然后在 Claude Code 内运行 `/gstack:gstack-setup` 来克隆 gstack 并构建其编译后的工具。

对于 **OpenAI Codex CLI**（完整支持），克隆 gstack 并运行 `./setup --host codex`（如果你已为 Claude Code 安装，则运行 `~/.claude/skills/gstack/setup --host codex`），然后用 `$` 提及调用技能，例如 `$review`、`$gstack-ship` 和 `$office-hours`。其他宿主参见 [docs/hosts.md](https://github.com/garrytan/gstack/blob/main/docs/hosts.md)。

### 在 Capy（Software Factory）中使用 gstack

在一个全新的 [Capy](https://capy.ai) 线程中，告诉 Capy `load gstack`（指向 `github.com/garrytan/gstack`），或直接运行一次性引导脚本：

```bash
git clone --single-branch --depth 1 https://github.com/garrytan/gstack.git /tmp/gstack-bootstrap && bash /tmp/gstack-bootstrap/capy/bootstrap.sh
```

它会自动检测你的 Capy Drive（`~/.capy/drive/user-*/`，也可传入 `--scope org` 或 `--drive <path>`），把 `capy/skill/gstack/` 安装到 `<drive>/skills/gstack/` 且不覆盖已有的 `preferences.yaml`，写入一个幂等的初始 `AGENTS.md` 加载器（默认是安全的合并前询问；用 `--merge-on-green` 选择自主合并），并运行 `install.sh` 在当前机器上验证 `gstack: ok`。完整工厂指南：[capy/README.md](https://github.com/garrytan/gstack/blob/main/capy/README.md) · [crew/docs/recommended-harness.md](https://github.com/garrytan/gstack/blob/main/crew/docs/recommended-harness.md)。

**`./setup` 会在你的机器上改动什么：**
- **默认链接技能：** 把 Core-10 技能（`/office-hours`、`/autoplan`、`/plan-ceo-review`、`/plan-eng-review`、`/review`、`/qa`、`/gstack-ship`、`/careful`、`/freeze`、`/unfreeze`）以及 `/gstack-upgrade` 链接到 `~/.claude/skills/`，并在 `~/.claude/skills/gstack/` 内编译 gstack 的本地工具。之后可随时用 `~/.claude/skills/gstack/setup --pack <name>` 或 `--pack full` 添加可选包（[技能包](https://github.com/garrytan/gstack/blob/main/docs/skills.md#default-install-core-10-and-opt-in-packs)）。
- **轻量占用：** Core-10 目前在会话开始时加载约 2,185 个 token 的被动 frontmatter（含 `/gstack-upgrade` 约 2,256 个 token，相比全部 62 个随附顶层技能的被动开销减少 74%；实时 CI 检查表见 [docs/context-bill.md](https://github.com/garrytan/gstack/blob/main/docs/context-bill.md)）。
- **默认注册钩子：** 以非交互方式向 `~/.claude/settings.json` 添加三个钩子——破坏性命令护栏（对 Bash/PowerShell 的 `PreToolUse`）、技能契约（`Stop`，当契约技能未产出所需结果就停止时拦截一次）、会话时间线清理（`Stop`，失败即放行）——并在终端中为 `/plan-tune` 的三个 AskUserQuestion 钩子提供交互式提示（用 `--plan-tune-hooks` 非交互选择加入，或用 `--no-plan-tune-hooks` 跳过；`--team` 还会添加一个 `SessionStart` 自动更新钩子）。当模型跳过书面指令时，钩子会强制执行检查：在 11 月 4 日的 `/review` 评估中，66 个会话里有 42 个是在契约钩子介入后才运行专家审查者；在 11 月 21 日对可选路由钩子（`--skill-routing`，默认关闭）的评估中，加入一行提示提示词让测试技能的加载率从 60 个新任务中的 0 个提升到 48 个（[评估](https://github.com/garrytan/gstack-evals/blob/main/wiki/board/2026-11-21-capy-b1e-matcher-fix-results/README.md)）——不过当技能步骤漂移时，仅靠钩子并不能保证完整执行，正如 11 月 27 日的 `/review` 试点所示。用 `--no-destructive-guard`、`--no-skill-contracts` 或 `--no-timeline-stop-hook` 关闭任意默认钩子（可选钩子 `--skill-routing`、`--ceo-review-gate` 和 `--autoplan-gate` 除非主动选择否则保持关闭；[钩子参考](https://github.com/garrytan/gstack/blob/main/docs/skill-routing-and-contracts.md)）。

如果你安装可选的 `browser` 包（`~/.claude/skills/gstack/setup --add-include browse`，或用 `~/.claude/skills/gstack/setup --pack browser` 设置当前活动包列表），请把浏览规则加入你项目的 `CLAUDE.md`：

```
## gstack
Use /browse from gstack for all web browsing. Never use mcp__claude-in-chrome__* tools.
```

新安装跟随 `stable`。团队模式、通道、平台说明与钩子细节见 [docs/install.md](https://github.com/garrytan/gstack/blob/main/docs/install.md)。卸载步骤见 [docs/uninstall.md](https://github.com/garrytan/gstack/blob/main/docs/uninstall.md)。

## 从四个技能开始

**先在已有的 diff 上试用：** 打开一个带本地改动的分支，运行 `/review`（Codex CLI 中为 `$review`）检查 diff 而无需推送任何东西；准备好跑完整审查小组、测试、推送并开出 PR 时，运行 `/gstack-ship`（或 `$gstack-ship`）。

| 技能 | 作用 |
|-------|--------------|
| `/review` | 在已有 diff 上从这里开始。通读你的改动，找出能通过 CI 却会在生产环境爆炸的 bug，明显的问题直接修复，其余的先询问。 |
| `/gstack-ship` | 运行测试、多审查者小组（配置了第二模型时会包含它）和文档检查，然后开出一个正文展示检查内容的 PR。 |
| `/qa` | 测试你的网站、API、CLI、任务或 webhook。复现 bug，修复根因，尽可能补上回归测试并重新验证。 |
| `/office-hours` | 有新想法时从这里开始。在你写代码前质疑你的框架，并写出一份其他技能会读取的设计文档。 |

到此为止。你会知道它是否适合你。

打开可选的 [PR 回执页脚](https://github.com/garrytan/gstack/blob/main/docs/pr-receipt.md)（`~/.claude/skills/gstack/bin/gstack-config set pr_receipt_footer true`，在其他宿主上从你的 gstack 检出目录运行 `./bin/gstack-config set pr_receipt_footer true`），即可获得一行绑定提交的检查记录；选择加入的公开 PR 会计入[每周公开计数](https://github.com/garrytan/gstack/blob/main/docs/pr-receipt.md#public-count)。

<details>
<summary>真实的 PR 检查记录</summary>

![来自 PR 4923 的已发布检查记录，含提交 SHA、测试和第二模型审查。](https://raw.githubusercontent.com/garrytan/gstack/main/docs/images/pr-receipt.png)

</details>

## 冲刺的其余部分

`/autoplan`、`/plan-ceo-review`、`/plan-eng-review` 和 `/careful`（外加 `/freeze` 和 `/unfreeze`）已包含在默认的 Core-10 中。`/plan-design-review`、`/build-check`、`/land-and-deploy`、`/retro` 和 `/guard` **不会**默认安装——请启用它们的可选包，或在下方单独添加。

| 技能 | 技能包 | 作用 |
|-------|------|--------------|
| `/autoplan` | Core-10（默认） | 运行适用的计划审查（CEO、设计、开发者体验、工程），并在一次批准中把需要拍板的取舍和范围交给你。 |
| `/plan-ceo-review` | Core-10（默认） | 重新思考问题，在请求中找到更好的产品。 |
| `/plan-eng-review` | Core-10（默认） | 在写代码前锁定架构、数据流、边界情况和测试计划。 |
| `/plan-design-review` | `design`（可选） | 为每个设计维度打 0 到 10 分，并修改计划以达到目标。 |
| `/build-check` | `release`（可选） | 运行仓库的类型检查、lint、构建以及你的改动所需的测试；修复并重跑直到通过，或说明为何无法验证。 |
| `/careful` | Core-10（默认） | 在破坏性命令前发出警告；在 Claude Code 中默认开启。`/guard`（`dev-tools`，可选）额外增加编辑锁定。 |
| `/land-and-deploy` | `release`（可选） | 合并 PR，等待 CI 和部署，并检查生产环境健康。 |
| `/retro` | `ops`（可选） | 每周回顾，涵盖发布了什么、连续记录、测试健康和[每周摘要](https://github.com/garrytan/gstack/blob/main/docs/weekly/)。 |

要添加可选的冲刺技能而不改变你已保存的任何技能包：

```bash
~/.claude/skills/gstack/setup --add-include plan-design-review,build-check,land-and-deploy,retro,guard
```

或用 `--pack` 设置完整的活动可选包列表（会替换已保存的 `skill_packs`；如果你也启用了上面的 `browser`，请一并包含）：

```bash
~/.claude/skills/gstack/setup --pack design,release,ops,dev-tools   # 或 ~/.claude/skills/gstack/setup --pack full 以启用全部技能包
```

这些计划审查目前尚未显示出可测量的增益，而且迄今为止的测试留给它们展示增益的空间很小（[我们的经验](https://github.com/garrytan/gstack-evals#what-we-learned)）。把它们用于它们强迫你进行的思考。

设计、浏览器、iOS、记忆、Capy 工厂和维护者技能按层级列在 [docs/skills.md](https://github.com/garrytan/gstack/blob/main/docs/skills.md#skills-by-tier) 中，每项都有深入解析。

## 运行并行班组

在 [Capy](https://capy.ai) 中，[`/captain`](https://github.com/garrytan/gstack/blob/main/crew/docs/captain.md) 运行一个协调器线程，指挥由 agent 线程组成的并行班组，并分批发布已验证的 PR（[设置](https://github.com/garrytan/gstack/blob/main/crew/docs/recommended-harness.md)）。没有 Capy 时，可通过 `crew/bin/gstack-crew` 运行本地 Claude Code 或 Codex CLI worktree（[无 Capy 的 Captain（本地 worktree）](https://github.com/garrytan/gstack/blob/main/docs/captain-without-capy.md)）。

- **2026 年 10 月在 Capy 班组上的测量：PR 数量 3.0 倍，问题中位修复时间 2.4 天。** 2026 年 10 月 15 日至 28 日，在一个协调器线程开始指挥 gstack 上由 agent 线程组成的并行班组之后，这个仓库合并了 197 个 PR，而此前 14 天为 65 个（2026 年 10 月 1—14 日）；该窗口内由 PR 关闭的 52 个问题中位修复时间为 2.4 天。注意事项：两个窗口内 PR 都由 agent 编写（此前 65 个中有 57 个），所以这衡量的是工作流程的变化，而非 agent 对无 agent；且 PR 中位改动行数从 1,292 行降到 422 行，因此是 PR 数量 3 倍，而非代码量 3 倍（[完整的 10 月测量](https://github.com/garrytan/gstack/blob/main/capy/README.md)）。

<details>
<summary>真实的 18 个 PR 发布</summary>

![v1.105.3.0 发布说明展示了 18 个已验证 PR 一起落地。](https://raw.githubusercontent.com/garrytan/gstack/main/docs/images/merge-train.png)

</details>

## 故障排除

运行医生：`~/.claude/skills/gstack/bin/gstack-doctor`（在其他宿主上，`./setup --status` 会打印其路径）。它不花钱，并会针对每个问题打印修复方法。每条 gstack 消息都在 [docs/troubleshooting.md](https://github.com/garrytan/gstack/blob/main/docs/troubleshooting.md) 中解释；更多帮助见 [docs/install.md](https://github.com/garrytan/gstack/blob/main/docs/install.md#when-something-is-wrong)。

## 隐私

遥测默认关闭，除非你选择加入。更新检查和第二模型审查（在你自己的登录下将代码发送给 Codex 或 Claude Code）默认开启；每一项都能通过一个设置关闭（[docs/privacy.md](https://github.com/garrytan/gstack/blob/main/docs/privacy.md)）。

## 文档

[技能](https://github.com/garrytan/gstack/blob/main/docs/skills.md) · [Context 开销](https://github.com/garrytan/gstack/blob/main/docs/context-bill.md) · [删除清单](https://github.com/garrytan/gstack/blob/main/docs/cut-skills.md) · [安装](https://github.com/garrytan/gstack/blob/main/docs/install.md) · [其他 agent](https://github.com/garrytan/gstack/blob/main/docs/hosts.md) · [PR 回执](https://github.com/garrytan/gstack/blob/main/docs/pr-receipt.md) · [每周摘要](https://github.com/garrytan/gstack/blob/main/docs/weekly/) · [发布](https://github.com/garrytan/gstack/blob/main/docs/releases.md) · [支持层级](https://github.com/garrytan/gstack/blob/main/docs/support-tiers.md) · [架构](https://github.com/garrytan/gstack/blob/main/ARCHITECTURE.md) · [贡献](https://github.com/garrytan/gstack/blob/main/CONTRIBUTING.md) · [更新日志](https://github.com/garrytan/gstack/blob/main/CHANGELOG.md) · [全部文档](https://github.com/garrytan/gstack/blob/main/docs/README.md)

---

> **我们在招聘。** 想以 AI 编码的速度发布真实产品，并帮助强化 gstack 吗？
> 来 YC 工作——[ycombinator.com/software](https://ycombinator.com/software)
> 极具竞争力的薪资和股权。旧金山，Dogpatch 区。

## 许可证

MIT。永远免费。去构建一些东西吧。
