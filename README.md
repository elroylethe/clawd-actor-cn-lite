# clawd-actor-cn-lite

> 基于 [clawd-actor](https://github.com/BrianHuang813/clawd-actor) 0.10.0 的非官方社区定制版。
> An unofficial community fork of [clawd-actor](https://github.com/BrianHuang813/clawd-actor) 0.10.0.

Clawd（Claude Code 的橙色像素吉祥物）住在输入框上方，用 [clawd-400](https://github.com/khiqwq/clawd-400) 的 98 个像素动画表演 Claude 正在做的事。
Clawd, Claude Code's orange pixel mascot, lives above the prompt and acts out what Claude is doing, animated with 98 pixel-art animations from Clawd 400.

## 功能 / Features

- **动画舞台 / Animated stage**：按 Claude 正在使用的工具或加载词播放动画；适配中文加载词（配合中文界面语言包）。
- **空闲三部曲 / Idle cycle**：静止站立 → 3 分钟后打哈欠 → 10 分钟后睡着。
- **互动 / Actions**：`/clawd pet`、`/clawd feed`、`/clawd wave`（或 `hi`、`hello`）。
- **视图切换 / View controls**：
  - 位置：`/clawd left`、`/clawd right`、`/clawd hide`（或 `左上`、`右上`、`隐去`）
  - 大小：`/clawd size small|medium|large`（或 `小/中/大`、`40/60/80`）
- **聊天 / Chat**：`/clawd <任意文字>` 用气泡回答（调用一次模型，不写入主对话）。
- **配置 / Config**：`animate`（关闭后 Claude 工作时 Clawd 不表演）。

## 安装 / Install

### 从插件市场 / From the marketplace

```text
/plugin marketplace add elroylethe/clawd-actor-cn-lite
/plugin install clawd-actor-cn-lite --marketplace clawd-actor-cn-lite
```

### 本地开发 / Local development

```bash
claude --plugin-dir /path/to/clawd-actor-cn-lite
```

或把整个目录复制到 `~/.claude/skills/clawd-actor-cn-lite/`。

## 版本要求 / Requirements

- 需要支持 function-hook mods 的 Claude Code：**2.1.296+**（推荐 **2.1.299+**；在 **2.1.339** 上实测）。
- 仅 **VS Code 聊天面板 / Desktop Code tab** 显示舞台；终端、`claude -p`、cloud sessions 不显示。
- 终端下 `/clawd <文字>` 仍会调用模型，但看不到气泡——请注意用量。

## 命令 / Commands

| 命令 / Command | 效果 / Effect |
|---|---|
| `/clawd pet` | 抚摸 / pet |
| `/clawd feed` | 喂饼干 / feed a cookie |
| `/clawd wave`（`hi`、`hello`） | 挥手 / wave |
| `/clawd left` / `right` / `hide` | 位置切换 / position |
| `/clawd size small` / `medium` / `large` | 大小切换 / size |
| `/clawd <text>` | 聊天 / chat with Clawd |

## 与上游 0.10.0 的差异 / Differences from upstream 0.10.0

- 用 98 个 clawd-400 动画替换原有字符场景（仅面板/桌面端；终端舞台移除）。
  Replaced the original character scenes with 98 clawd-400 animations (panel/desktop only; terminal stage removed).
- 移除笔记、待办、提醒、笔记本面板、徽章，以及 `dance`、`shift`、`67` 指令。
  Removed notes, todos, reminders, notebook pane, badges, and the `dance` / `shift` / `67` actions.
- 新增位置/大小切换、中文加载词匹配、空闲睡眠周期、工具动画专用映射。
  Added view/size controls, Chinese spinner-word matching, idle sleep cycle, and dedicated tool animation mapping.

## 隐私 / Privacy

- `/clawd <text>` 会把你的文字、当前加载词和正在运行的工具名发送给模型以生成回复；回复只显示在气泡里，不写入主对话，但会消耗模型用量。
- 本 mod 不访问文件、不执行命令、不发送遥测。
- `/clawd` chat sends your text and a short status (spinner word / running tool) to the model. The reply stays in Clawd's bubble, is not written to the main conversation, and consumes model usage. The mod does not access files, run commands, or send telemetry.

## 致谢与许可 / Credits & Licenses

- **代码 / Code**：MIT。上游 [clawd-actor](https://github.com/BrianHuang813/clawd-actor) by Brian Huang；本地修改由本项目贡献者完成。见 `LICENSE`。
- **动画素材 / Art**：**Clawd 400** by 风花叶 (khiqwq)，**CC BY 4.0**。见 `LICENSE-ART` 与 `NOTICE.md`。任何使用（不只商用）都必须署名、附许可链接并注明修改。
- Clawd 形象与 Claude 商标属于 Anthropic；本项目为非官方同人作品，与 Anthropic 无关联。
- The Clawd character and Claude marks belong to Anthropic. This is an unofficial fan project, not affiliated with or endorsed by Anthropic.

## 免责声明 / Disclaimer

本项目按“原样”提供，不提供任何担保。使用风险自负。
Provided "as is", without warranty of any kind.
