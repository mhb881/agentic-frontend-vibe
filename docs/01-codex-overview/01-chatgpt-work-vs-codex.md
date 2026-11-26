# Codex：ChatGPT Work 与 Codex 模式

## 1. Codex 的定位：从编程 Agent 扩展为通用任务 Agent

Codex 最初是 OpenAI 面向软件开发的 Coding Agent，主要承担编程和软件工程任务。随着模型能力提升，用户开始把它用于更多工作，例如制作演示文稿、构建电子表格，以及处理其他需要 Agent 执行的任务。

因此，Codex 的定位逐渐从“编程助手”扩展为能够处理多种复杂任务的 Agent。它的核心价值不再局限于生成代码，而是能够理解目标、调用工具并执行一连串工作。

## 2. AI 开发工作流的变化：从辅助到委托

讲师将 AI 参与软件开发的方式概括为几个阶段：

| 阶段 | 人与 AI 的协作方式 | 开发者的主要工作 |
|---|---|---|
| 2024：Chat | 在 ChatGPT 等对话界面提问，获取代码后复制到 IDE | 提出问题、理解答案、手动整合代码 |
| 2025：IDE 协作 | AI 进入 IDE，提供自动补全，也能承担一部分开发任务 | 与 AI 一起完成具体代码工作 |
| 任务委托阶段 | 将相对完整的任务交给 Agent，由 Agent 推进执行 | 描述目标、提供必要约束、检查结果并反馈 |

变化的关键不只是 AI 能写更多代码，而是**工作流程的主导权逐渐从开发者逐项操作，转向开发者设定目标、Agent 负责推进任务**。

```mermaid
%%{init: {"flowchart": {"curve": "stepAfter", "nodeSpacing": 60, "rankSpacing": 40, "htmlLabels": true}}}%%
flowchart TD
    %% 定义节点样式
    classDef default fill:#eef5ff,stroke:none,color:#004c99,font-weight:bold,rx:12px,ry:12px;
    classDef decision fill:#eef5ff,stroke:#a9c9f2,stroke-width:1px,stroke-dasharray: 4 4,color:#004c99,font-weight:bold,rx:12px,ry:12px;
    classDef edgeLabel fill:#fff,stroke:#a9c9f2,stroke-width:1px,color:#004c99,font-weight:bold;

    %% 节点定义
    A("明确目标与约束") --> B("将任务委托给 Agent")
    B --> C("Agent 制定执行步骤")
    C --> D("调用工具并修改项目")
    D --> E("检查执行结果")
    E --> F("是否达到目标？")
    F -- "是" --> H("开发者验收与审查")
    F -- "否" --> G("开发者提供反馈或补充约束")
    G --> C

    %% 应用判断框样式
    class F decision;
```

讲师把这种状态称为 **full delegation mode（充分委托模式）**：开发者不再需要亲自驱动每一个文件修改，而是像安排团队成员一样，把任务交给一个或多个 Agent。必要时再通过代码审查检查改动。

这不代表开发者可以完全不关心代码或结果。委托改变的是执行工作的分工，并没有取消目标定义、结果验证和责任审查。

## 3. 什么是 Harness？为什么它很重要？

**Harness 是围绕模型运行的 Agent 执行框架**。它帮助模型决定接下来要做什么、应该使用哪些工具，以及在多轮交互过程中如何继续执行任务。

可以把模型理解为负责理解和生成决策的核心，而 Harness 为它提供完成任务所需的执行环境与流程支持。仅有模型并不等于拥有完整的 Agent 工作能力；还需要工具调用、任务执行和多轮过程管理等机制。

在这节课程中，讲师特别强调：Codex 的能力不仅来自模型本身，也来自它所使用的 Harness。OpenAI 希望让原本主要用于问答的 ChatGPT 用户，也能使用这套更适合执行 Agentic Tasks 的能力，因此将 ChatGPT 与 Codex 整合到同一个应用中。

## 4. ChatGPT Work 与 Codex：相同底层能力，不同使用界面

在整合后的 ChatGPT 应用中，用户可以根据任务选择 ChatGPT Work 或 Codex。按照讲师的介绍，两者使用相同的底层 Harness，主要区别在于面向的用户和界面呈现方式。

| 对比 | ChatGPT Work | Codex |
|---|---|---|
| 主要面向 | 不希望处理太多开发细节的用户 | 开发者及需要深入控制开发过程的用户 |
| 信息呈现 | 抽象掉较多工程细节 | 展示更多开发相关信息 |
| 关注重点 | 任务目标和最终产出 | 代码、Git 操作及开发过程 |
| 典型使用者 | 非技术团队，例如业务或财务团队 | 软件工程师、前端和其他开发者 |

非开发者可能不关心 Git 分支、代码差异（diff）或 Pull Request 等信息。如果界面频繁展示这些内容，反而会让他们觉得工具只适合开发者。

因此，ChatGPT Work 更强调任务本身，减少工程术语和代码细节的干扰；Codex 则保留开发者需要的技术信息和功能。

需要区分的是：**两者不是两套完全不同的 Agent 核心，而是同一套底层 Harness 的不同产品体验。**

```mermaid
%%{init: {
  "flowchart": {
    "curve": "stepAfter",
    "nodeSpacing": 50,
    "rankSpacing": 60,
    "htmlLabels": true
  },
  "themeVariables": {
    "lineColor": "#b0c4de",
    "edgeLabelBackground": "#f4f9ff"
  }
}}%%
flowchart TD
    %% 定义全局节点样式：浅蓝背景，无边框，深蓝粗体，大圆角
    classDef default fill:#eef5ff,stroke:none,color:#004c99,font-weight:bold,rx:12px,ry:12px;

    A("ChatGPT 应用") --> B("ChatGPT Work")
    A --> C("Codex")
    
    B --> D("相同的底层 Harness")
    C --> D
    
    D --> E("模型理解与决策")
    D --> F("工具调用与任务执行")

    %% 使用引号包裹标签并设置虚线
    B -. "隐藏或简化" .-> G("Git、代码差异等工程细节")
    C -. "提供更多" .-> H("Git、代码差异等开发信息")

    %% 单独定制虚线的样式（颜色和虚线间距）
    linkStyle 6,7 stroke:#b0c4de,stroke-width:1.5px,stroke-dasharray: 4 4;
```

本次前端工作坊会使用 ChatGPT 应用中的 **Codex**，因为课程涉及构建、检查和调试前端项目，需要开发者相关的界面与功能。

## 核心理解

这节课最重要的区别是把三个层次分开理解：

- **模型（Model）**：提供理解、推理和生成能力。
- **Harness**：组织 Agent 的执行过程，让模型能够选择工具、推进多轮任务。
- **产品界面（ChatGPT Work / Codex）**：决定用户以什么方式与这套能力交互，以及看到多少底层工程细节。

Codex 从编程 Agent 扩展为通用任务 Agent，而 ChatGPT Work 与 Codex 则是在统一底层能力之上，为不同用户提供不同的工作体验。对开发者来说，Codex 的价值在于把工作重心从逐项编写和修改代码，逐渐转向任务委托、过程监督与结果验收。

> 注：阶段划分和产品定位依据本节讲师的讲解整理；“充分委托”描述的是工作方式的趋势，并不意味着所有任务都适合无人审查地交给 Agent。
