# Codex：Prompting with Visual Examples

本节通过构建 **Mission Control**，演示如何结合真实或模拟数据、Mood Board、插件 Skills 和浏览器验证，让 Codex 完成一个可持续使用的工作日 Dashboard，并通过视觉反馈反复改进界面。

## 1. Mission Control：从数据到工作台

Mission Control 是一个个人工作日仪表盘，用来集中查看当天需要关注的事项：

- 今日优先级（Top priorities）
- 需要回复的消息
- 日程安排
- 正在等待他人处理的事项
- 截止日期
- 任务看板：`Urgent`、`To do`、`Blocked`、`Backlog`、`Done`

### 数据来源：Fixtures 或真实工具

工作坊提供了 `fixtures`，其中包含模拟的 Calendar、Gmail、Slack 和任务数据。使用模拟数据便于公开演示，也不需要连接真实账户。

实际使用时，可以通过 Codex Plugins 安装并授权 Gmail、Slack、Linear 等工具，再在 Prompt 中指定数据来源，例如：

- 使用我的 Slack 消息，重点查看某个频道；
- 查看最近两周的 Gmail 消息。

在 Codex 中也可以通过 `@Gmail`、`@Slack` 等方式引用已连接的插件。应明确数据范围和关注重点，而不是笼统地要求读取所有信息。

<blockquote>
使用真实工作数据时，要留意隐私。演示或公开分享网站前，确认页面没有暴露邮件、消息或其他个人信息。
</blockquote>
### 数据持久化与手动任务

这个 Dashboard 不只是展示数据，还需要支持日常操作：创建手动任务、修改任务状态、筛选来源、查看任务详情。Prompt 特别要求使用 Sites 的持久化数据能力，使任务在刷新页面后仍然存在。

需要区分两类数据：

- **Fixture 数据**：由示例数据提供，可以重新刷新。
- **手动维护的数据**：用户自己创建或修改的任务，刷新 Fixture 时不能被覆盖。

同时提供重置演示数据的操作。这样才能让数据刷新、用户修改和页面重载之间的行为保持可预期。

## 2. 用 Mood Board 提供视觉方向

单纯描述“做一个现代、漂亮的 Dashboard”，容易让模型回到常见的默认设计。Mood Board 可以直接提供颜色、材质、形状、留白和整体氛围，帮助 Codex 建立更明确的视觉方向。

本节使用 `assets/mission-control-moodboard.png`。Prompt 要求 Codex **提取 Mood Board 的视觉语言，而不是照搬它的布局**，例如：

- 颜色与材质质感；
- 柔和的形状和充足的间距；
- 活泼的 Bento 布局风格；
- 将这些视觉元素转化为实用、清晰的工作界面。

Mood Board 不一定要自己制作。可以让 Codex 根据文字描述生成，也可以提供已有品牌素材、参考图片或设计灵感。

### 先确定视觉方向，再开始实现

讲师指出，Sites 插件包含相关 Skills，可以引导 Codex 在正式开发前先用图像生成探索视觉方向。Build Web Apps 插件也可以提供类似能力。没有使用这些插件时，可以直接在 Prompt 中要求 Codex：先暂停编码，生成视觉方向方案，确认方向后再构建。

对于尚未确定的设计方向，可以先让 Codex 生成多个概念供选择，而不是一开始就要求它写完整页面。视觉方向明确后，再进入实现阶段。

## 3. 让 Codex 构建并验证页面

本节的任务比简单 Landing Page 更复杂，因此讲师使用了 **High reasoning effort**。这体现了一个实用选择：任务涉及多个数据源、交互、持久化和响应式布局时，可以提高推理强度；简单任务则不一定需要。

Prompt 没有强制指定前端框架。讲师说明：

- 使用 Sites 时有默认框架，但本段没有具体说明默认框架是什么；也可以指定自己希望使用的框架。
- 不使用 Sites 插件构建普通网站时，Codex 通常默认使用 **React + Vite**。需要 Next.js 等框架时，可以在 Prompt 中明确提出。

### Browser Use 与 Picture-in-Picture

构建过程中，Codex 会通过 Browser Use 打开网站、点击界面、调整窗口尺寸，并检查不同断点（例如移动端）。Picture-in-Picture 会把这些浏览器操作展示出来，让开发者看到 Agent 正在如何检查页面。

Sites 或 Build Web Apps 等插件包含相关 Skills，会指导 Codex 使用 Browser Use 和执行前端调试。模型本身也越来越擅长前端构建与调试，因此很多时候不需要逐项告诉它该怎么检查。

如果没有使用这些插件，而且发现 Codex 没有主动验证，可以补充一句：

> Please debug the website and make sure it works correctly before you finish.

需要注意：这段演示主要说明了浏览器中的界面检查、响应式断点验证和调试，并没有保证每个项目都会自动执行完整的 Unit Tests 或 End-to-End Tests。对于有明确测试要求的项目，仍应在任务中指定测试范围和验收条件。

### Browser Use 的 Token 成本

Browser Use 和其他工具调用一样会消耗 Token，也会向上下文加入信息；具体成本取决于项目和 Prompt。讲师没有给出固定比例或节省量。她的观点是，直接让 Agent 打开页面观察并点击，有时比用大量文字描述视觉问题更有效率，因为 Agent 能看到真实页面状态。

## 4. 通过视觉反馈迭代

初始版本完成后，不必重新写一大段抽象描述。可以直接在页面上定位问题，再让 Codex 修改。

### Annotations：针对具体组件反馈

Annotation 模式允许点击页面中的具体元素并添加评论。Codex 能知道反馈指向哪个组件，因此不必反复解释“页面右上角第二张卡片”之类的位置描述。

例如：

- 更换 Logo；
- 将日期移到标题下方；
- 把背景调亮，并增加玻璃质感；
- 让卡片整体更透明；
- 调整某个指定区域的颜色。

多个 Annotation 可以一次提交，让 Codex 集中处理多个局部调整。也可以配合语音描述自己不喜欢的地方。

### Screenshot 与 Appshot

两者的主要区别是提供给 Codex 的上下文多少：

| 方式       | 提供的信息                                          | 适用情况                                    |
| ---------- | --------------------------------------------------- | ------------------------------------------- |
| Screenshot | 页面图像本身                                        | 页面和目标元素已经足够明确时                |
| Appshot    | 截图，以及应用上下文，例如当前 URL 和页面的其他信息 | 需要 Codex 理解截图所在应用或更多页面背景时 |

Appshot 不只是截取一张图，而是带上当前应用环境的信息，便于 Codex 判断截图对应哪个页面、当前处于什么位置。讲师演示的 Mac 快捷键是 `Command + Command`，并说明快捷键可以自定义；字幕没有明确给出 Windows 的默认快捷键。

如果已经在正在开发的页面中使用 Annotation，通常可以直接定位组件并给出反馈，不一定还需要 Appshot。

另外，讲师表示，在外部 Chrome 标签页使用 Browser Use，与使用 ChatGPT/Codex 应用内浏览器，在 Browser Use 的工作方式和 Token 使用上没有本质区别；应用内浏览器主要是操作更方便，可以减少工具切换。

## 5. 本节 Prompt 的结构

下面是工作坊使用的完整 Prompt。它可以拆成几个相互关联的要求：项目位置、产品目标、数据与视觉素材、页面内容、交互行为、持久化和质量要求。

```text
Create a new folder called `mission-control` and build a site there using Sites.

Build a responsive personal workday dashboard called Mission Control. Use the fictional data in `fixtures/mission-control-fixtures/` and use `assets/mission-control-moodboard.png` as the visual direction. Translate its colours, tactile materials, soft shapes, generous spacing and playful bento composition into a practical interface; use it as art direction, not as a layout to copy.

Include a day-at-a-glance overview with top priorities, messages needing a response, schedule, items waiting on someone else and deadlines. Add a task board with Urgent, To do, Blocked, Backlog and Done columns. Let people filter by source, open task details, create manual tasks, update task status, refresh the fixture data without overwriting manual changes and reset the demo data.

Keep the interface focused, with one clear title per section and no redundant labels or explanatory chrome. Use durable Sites data so tasks persist across reloads. The site must work entirely from the fictional fixtures without real accounts or integrations.

Make it responsive, accessible and polished, then publish it privately with Sites.
```

整体工作流可以概括为：

```mermaid
flowchart TD
    A[准备 Fixtures、Mood Board 与项目目录] --> B[明确 Dashboard 目标和交互]
    B --> C[选择数据来源：模拟数据或授权插件]
    C --> D[先生成并确认视觉方向]
    D --> E[Codex 构建页面与数据操作]
    E --> F[Browser Use 检查页面和响应式断点]
    F --> G[Annotation / Screenshot / Appshot 提供反馈]
    G --> H[Codex 修改并再次验证]
    H --> I[使用 Sites 私有发布]
```

## 核心理解

本节的重点不是某一种 Dashboard 的页面结构，而是展示如何给 Coding Agent 提供足够的**上下文和可验证的反馈**：数据来源决定它能展示什么，Mood Board 决定视觉方向，明确的交互与持久化要求决定它是否真正可用，而 Browser Use 和 Annotation 则让结果能够被观察、定位和持续改进。

对于实际项目，可以把任务拆成“数据与需求 → 视觉方向 → 实现 → 浏览器验证 → 定点反馈 → 再次验证”这条循环，而不是只发出一次 Prompt 后就接受最终页面。

---

## Questions

What is the default framework Codex uses when building a website without the Sites plugin?

Codex defaults to using React in Vite when building a website without the Sites plugin. You can specify a different framework like Next if desired.

How can you provide visual direction to Codex when building a website without detailed specifications?

You can provide a **mood board** with colors, design elements, and visual inspiration. Instead of describing all the design details, you can share images that represent the aesthetic you want, and Codex will use that as visual direction.

What is the purpose of the picture-in-picture feature when Codex is building a website?

The picture-in-picture feature shows Codex testing the website by opening it in a browser and clicking around, testing different breakpoints (like mobile), and verifying that everything looks good. This allows Codex to debug and adjust the site automatically.

How can you give targeted feedback to Codex when iterating on a web design?

You can use the annotation tool to click on specific UI elements you want to change and provide feedback directly on those components. This way, Codex knows exactly which elements you're referring to without needing detailed written descriptions.

What is an appshot and how is it different from a regular screenshot?

An appshot is a screenshot that includes the context of the application, such as the URL and the rest of the page. It provides more context than a regular screenshot, making it more efficient for Codex to understand what needs to be updated. You can take an appshot using a custom hotkey (Command+Command on Mac).

