# Codex 前端开发工具

本节介绍 Codex 桌面应用中支持前端开发的工具，以及如何通过仓库级指令和 Skills 让 Agent 更好地理解项目、重复执行工作流。

## 1. Codex 桌面应用：把开发工具放在同一个工作流里

讲师推荐使用 Codex 桌面应用进行前端开发。它的主要价值不只是提供一个与 Agent 对话的界面，而是把浏览器、调试能力、代码审查、终端和图像生成等功能整合起来，减少在不同工具之间切换的成本。

| 功能                                | 作用                                                         | 对前端开发的帮助                                             |
| ----------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------ |
| **In-app Browser**                  | 内置浏览器，支持标签页、导航历史，并可导入常规浏览器的数据（例如 Chrome 中保存的密码） | 让 Codex 可以直接打开并操作正在开发的网站，也方便开发者在应用内查看页面 |
| **Browser Use**                     | 让 Codex 在浏览器中导航和操作页面                            | Agent 可以实际访问页面、检查交互，而不只依赖代码推测结果     |
| **Annotations**                     | 在页面上选中具体位置并添加评论，也可以直接调整部分视觉样式，例如字体、背景 | 将“这里看起来不对”转化为针对具体元素的反馈，减少描述歧义     |
| **Chrome DevTools Protocol（CDP）** | 提供浏览器调试信息访问能力                                   | Codex 可以获取 Console 日志、Network 请求等信息，辅助定位问题 |
| **Pull Request Review**             | 在应用内查看 GitHub PR，例如自己被标记的组织 PR              | 在同一工作环境中检查代码变更和协作进度                       |
| **Integrated Terminal**             | 在 Codex 应用内运行终端命令                                  | 可以直接在当前项目或 Git worktree 对应的目录执行命令，不必切换到外部终端重新定位目录 |
| **Image Generation**                | 在 Codex 中调用图像生成能力，使用账户订阅，而不是通过开发者 API 调用 | 为网页生成视觉素材，也可以在正式开发前探索产品概念和视觉方向 |

### 先确定视觉方向，再进入实现

图像生成不只是为了补充网页素材。课程还介绍了一种先探索设计方向、再开始编码的工作方式：让 Codex 提出产品概念或视觉方案，开发者先检查并确认方向，然后再让它据此构建页面。

```mermaid
flowchart TD
    A[描述产品想法与目标] --> B[Codex 探索视觉方向]
    B --> C[查看概念稿与视觉素材]
    C --> D{方向是否符合预期？}
    D -- 否 --> E[调整要求并重新探索]
    E --> B
    D -- 是 --> F[开始构建前端]
    F --> G[在内置浏览器中检查页面]
    G --> H[通过标注或调试信息反馈问题]
    H --> F
```

这里的关键是把视觉方向的确认提前：先确认“要做成什么样”，再投入更多精力实现，可以减少开发过程中方向反复变化带来的返工。

## 2. 让 Codex 理解项目：AGENTS.md 与 Skills

每次开启新任务时，如果都要重新解释项目结构、编码规范、测试命令和协作约定，会产生重复沟通。课程介绍了两种将这些知识沉淀下来的方式：仓库级指令文件和 Skills。

### AGENTS.md：项目长期适用的工作说明

`AGENTS.md` 是 Coding Agent 常用的一种仓库级约定文件。Codex 会读取其中的内容，作为在该仓库中工作的背景指引。它通常包含：

- **项目结构与边界**：哪些目录需要关注，哪些目录应该忽略。
- **代码修改约定**：如何组织代码、遵循哪些项目规范。
- **开发与验证方式**：如何运行项目、执行测试或检查代码。
- **协作约定**：例如创建 Pull Request 时需要遵循的规则。

这样，开发者不必在每次任务中重复提供相同的项目背景和约束。课程示例中的指令文件很简单：要求 Codex 忽略存放提示词的目录，并明确指出实际需要修改的部分。真实项目中的文件则通常会包含更完整的开发约定。

### Skills：封装可重复执行的工作流

Skills 用来告诉 Codex 如何完成某一类特定任务。它可以包含简单的文字指令，也可以附带资源文件和脚本。与每次临时描述任务步骤相比，Skill 可以把成熟、重复使用的做法封装起来。

Skills 可以通过插件获得，也可以直接保存在项目仓库中。对于项目特有、需要反复执行的流程，可以将对应 Skill 放进仓库，让 Codex 在相关任务中复用。

两者的侧重点不同：`AGENTS.md` 提供整个仓库都适用的背景规则；Skill 则封装某项具体工作流的操作方法。

```mermaid
flowchart TD
    A[Codex 接收项目任务] --> B[读取仓库指令 AGENTS.md]
    B --> C[理解项目约束与通用规则]
    C --> D{任务是否匹配某个 Skill？}
    D -- 是 --> E[使用 Skill 中的流程、资源或脚本]
    D -- 否 --> F[依据仓库指令完成任务]
    E --> G[执行与验证]
    F --> G
    G --> H[交付结果]
```

## 核心理解

本节可以归纳为两个互补的方向：

1. **把工具整合到开发闭环中**：通过内置浏览器、Annotations、CDP、PR Review 和终端，让 Codex 能够参与页面检查、问题定位和代码审查，而不只是生成代码。
2. **把项目知识沉淀下来**：用 `AGENTS.md` 保存仓库通用规则，用 Skills 封装可重复的任务流程，减少重复说明，并让 Agent 按项目约定工作。

对前端开发而言，一个有效的协作循环是：明确视觉方向 → 构建页面 → 在浏览器中检查 → 用标注或调试信息指出问题 → 迭代实现；仓库指令和 Skills 则为这个循环提供稳定的项目上下文与操作规范。

> 注：以上内容按照课程字幕整理。字幕中的文件名写作 `agents.md`；这里采用更常见的 `AGENTS.md` 大小写形式，实际使用时应以工具所识别的文件约定及项目配置为准。

---

## Questions

What is the purpose of the `agents.md` file in a repository when working with coding agents like Codex?

`agents.md` is a convention file that coding agents read to understand how to work with a repository. It typically contains instructions about how to edit code, handle pull requests, which folders to ignore, and other repo-specific guidance. This allows the agent to follow project-specific practices without requiring repeated instructions for each task.

What browser feature in the Codex desktop app allows you to visually identify and provide feedback on specific UI issues?

Annotations. This feature lets you pinpoint specific visual issues by clicking on elements and adding comments directly. You can also modify CSS properties like fonts and backgrounds directly through the annotation tool, similar to using Chrome DevTools.

What protocol does Codex use to access browser debugging information like logs and network issues?

Chrome DevTools Protocol (CDP). This protocol provides access to everything that can help debug web applications, including console logs and network request information.

What capability does Codex have for importing browser data into its in-app browser?

Codex can import data from your regular browser, such as saved passwords and other settings from Google Chrome. This allows the in-app browser to function like your regular browser with your existing preferences and credentials.

What is the primary advantage of using the integrated terminal in the Codex desktop app?

The integrated terminal allows developers to stay in the app and maintain their workflow without switching to external terminal applications. It automatically operates in the correct directory context, such as the current git worktree, eliminating the need to navigate to the right location manually.