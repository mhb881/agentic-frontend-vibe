# Codex：使用入口、Remote、Plugins 与 Skills

## 1. Codex 的使用入口

Codex 提供多种使用入口，适合不同的开发习惯：

- **CLI**：在终端中使用 Codex。
- **IDE Extension**：在 IDE 中使用 Codex。
- **Desktop App**：在桌面应用中使用 Codex。本次工作坊主要使用这一入口。

讲师尤其推荐前端开发者使用 Desktop App，因为它可以作为管理多个项目的工作中心，支持并行处理多个项目，并原生支持 **Git worktrees**，便于在不同工作分支或任务之间切换。

## 2. Codex Remote：用手机操作本地电脑上的 Codex

Codex Remote 允许用户通过手机连接自己的笔记本，并在远离电脑时发起和管理任务。

它与云端任务的关键区别在于**任务运行的位置和可访问的环境不同**：

- **Codex Remote**：任务运行在自己的笔记本上，因此 Codex 可以访问本地文件、电脑环境和已安装的应用，也可以通过计算机操作能力点击界面、下载文件或填写网页表单。
- **Cloud Tasks**：任务运行在云端环境中，不等同于远程控制自己的笔记本。

例如，用户外出时可以通过手机让 Codex 在家中的笔记本上处理行政事务：访问邮件、下载附件、在本地查找文件，再打开网站填写表单。

```mermaid
flowchart LR
    P[手机] -->|远程连接 / 发起任务| L[自己的笔记本]
    L --> C[Codex]
    C --> F[本地文件]
    C --> A[已安装的应用]
    C --> B[浏览器与界面操作]
```

Remote 的价值不只是“用手机聊天”，而是**通过手机调度一个能够使用本地电脑环境的 Agent**。使用前需要按照 Codex 文档完成 Remote 配置。

## 3. Plugins、Apps、MCP Servers 与 Skills

Codex 的 **Plugin（插件）** 可以看作一个功能包，将完成某类工作所需的能力组合起来。根据课程介绍，一个 Plugin 可以包含三类组件：

| 组件            | 作用                                                         | 示例或形式                                 |
| --------------- | ------------------------------------------------------------ | ------------------------------------------ |
| **Apps**        | 连接用户日常使用的外部应用，并通过授权让 Codex 代表用户访问相关数据 | GitHub、Slack、Notion、Gmail、Google Drive |
| **MCP Servers** | 向 Codex 暴露可调用的工具，让 Agent 能与外部服务交互         | 查询客户、任务、商品，读取服务日志等       |
| **Skills**      | 为特定工作流程提供可遵循的操作说明和专业知识                 | 前端开发规范、调试流程、项目构建步骤       |

三者解决的问题不同：Apps 负责连接应用和数据；MCP Servers 负责提供可调用的操作接口；Skills 负责指导 Agent 如何完成工作。

### MCP Server：把服务能力变成 Agent 可调用的工具

假设一家 SaaS 产品希望 Coding Agent 能够查询客户、任务和商品信息。服务方可以通过 MCP Server 暴露相应工具，并定义调用方式。

Agent 只需要知道工具的名称、参数和调用方式，不必了解服务内部如何实现。具体业务逻辑和底层系统由服务方负责。

```mermaid
flowchart LR
    A[Codex / Agent] -->|调用工具| M[MCP Server]
    M -->|执行请求| S[SaaS 后端服务]
    S -->|返回结果| M
    M -->|工具结果| A
```

MCP Server 的核心价值是：**把外部系统的能力封装成 Agent 可以使用的工具接口**。

### Skills：把工作方法沉淀下来

Skill 是 Agent 在特定工作流程中可以遵循的指令。它可以很简单，也可以包含更完整的资源：

- **文本说明**：例如一个文本文件，写明任务应该按什么步骤完成。
- **Assets**：工作流程需要参考的素材或资源。
- **Scripts**：可以辅助执行流程的脚本。

Skills 的主要作用是减少重复说明，并让 Agent 在反复执行同类任务时遵循相对一致的方法。它沉淀的是“应该如何做”，而不只是一次性的任务描述。

## 4. 常见 Plugin 类型与 Builder Workflows

课程介绍了几类常见插件用途：

| 类型              | 用途或示例                                                  |
| ----------------- | ----------------------------------------------------------- |
| 工作上下文与沟通  | 连接 Slack、Google Drive、Gmail，检索工作信息并据此执行任务 |
| 源代码管理与审查  | 例如 GitHub，用于代码仓库和代码审查相关工作                 |
| 项目跟踪          | 例如 Linear，访问项目与任务信息                             |
| 部署与托管        | 例如 Vercel、Cloudflare、Render、Convex，辅助部署和排查问题 |
| 后端服务          | 例如 Supabase、Neon，访问服务信息或日志，帮助定位问题       |
| Builder Workflows | 面向特定应用类型，打包相关 Skills、集成和 MCP Server        |

**Builder Workflows** 值得前端开发者特别关注。这类插件由熟悉相应开发流程的专家构建，不只是提供连接器，还会带来特定领域的开发经验，例如推荐合适的库、采用适当的开发方式，以及如何调试对应类型的应用。

课程提到的例子包括：

- **Build web apps**：帮助构建前端 Web 应用。
- **iOS / macOS**：面向 Apple 平台应用开发。
- **React Native**：面向跨平台移动应用，并可集成 Expo。
- **Web data visualization**：面向 Web 数据可视化。
- **Games**：面向游戏开发。

因此，开发某一类应用时，可以优先检查是否存在对应的 Builder Workflow Plugin，借助其中封装的 Skills 和工具集成，减少重复配置与探索。

## 核心理解

这一节介绍的是如何扩展 Codex 的工作环境与专业能力：

- **使用入口**决定从哪里与 Codex 协作；Desktop App 适合集中管理多个项目。
- **Remote**让用户通过手机调度运行在本地笔记本上的 Codex，并利用本地文件和应用。
- **Plugin**把相关能力组合起来；其中 Apps 连接外部应用，MCP Servers 提供可调用工具，Skills 指导 Agent 按特定流程工作。
- **Builder Workflows**将特定开发领域的 Skills 与集成打包，帮助 Agent 更有效地完成某类应用开发。

可以用一句话记住它们的分工：**Apps 提供连接，MCP Servers 提供工具，Skills 提供做事的方法，Plugins 将这些能力组合起来。**

---

## Questions:

What are the three types of components that plugins can bundle together in Codex?

Plugins are packages that can bundle three types of components:

1. Skills - instructions that Codex can follow for specific workflows
2. Apps - connectors like GitHub, Slack, or Notion that allow authentication so Codex can access them
3. MCP servers - expose tools to Codex, allowing coding agents to interact with various services without needing to know implementation details

What is the purpose of MCP servers in the context of Codex plugins?

MCP servers expose tools to Codex and other coding agents. For example, a SaaS business can expose tools to list customers, list tasks, or list products. The coding agents can call these tools without needing to know the implementation details behind them. The service provider handles the backend logic while exposing a clean interface for the coding agent to interact with.

How does Codex remote differ from running tasks in the cloud?

When using Codex remote, tasks run on your local laptop rather than in the cloud. This means Codex has access to your local files and your computer itself. You can control your laptop from your phone while away, and Codex can interact with your computer as you would - clicking around, accessing local files, and using installed applications - all remotely from your phone.

What types of plugins are available in the "builder workflows" category?

Builder workflows plugins include:

- Build web apps plugin for frontend applications
- iOS development plugin
- macOS development plugin
- React Native plugin (includes Expo integration)
- Web data visualization plugin
- Games plugin

These plugins are built by experts in those workflows and contain skills, integrations, and MCP servers specific to each type of application development.

What are skills in Codex, and what formats can they take?

Skills are instructions that Codex and other coding agents can follow for specific workflows. They can be as simple as a text file explaining steps to follow, or they can be more complex and include assets and scripts. Skills provide a way to avoid repeating instructions and to standardize how coding agents perform specific tasks.