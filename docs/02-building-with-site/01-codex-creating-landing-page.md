# Codex：Creating a Landing Page

## 1. 准备项目与工作环境

讲师建议先克隆工作坊仓库 `katia-openai/master-dev-workshop`。仓库中包含：

- 示例 prompts，方便直接参考或修改；
- 后续示例会用到的 fixtures、虚拟数据和视觉素材；
- 后续练习使用的 starter project；
- 两个用于约束生成结果的 Skills。

这两个 Skills 分别解决不同问题：

- **Practical copy**：让网站文案更自然、实用，避免 LLM 常见的夸张表达、宏大措辞，以及过多短句加句号的写法。
- **Design UI with restraint**：控制界面信息量，避免添加对最终用户没有帮助的说明。例如，使用虚拟数据时，不要擅自在页面上加入“This is fictional data”等不必要提示。

在 Codex 中打开克隆后的项目文件夹，再创建新的 conversation / task。课程示例会在独立的 Git worktree 中运行，让不同练习的工作区彼此分开。简单的 Landing Page 任务使用 **Medium** reasoning effort 即可。

## 2. Prompt 不必完美，但要说清关键意图

讲师不希望把课程变成 Prompt Engineering 教程。实际使用时，她经常直接通过语音描述需求，表达可以比较口语化，也不必提前整理成完美的提示词。仓库里的 prompt 主要用于提供灵感和展示思路。

一个建站请求通常可以包含以下信息：

| 信息     | 需要说明的内容                                              |
| -------- | ----------------------------------------------------------- |
| 项目位置 | 在当前项目中创建，或指定新目录，例如 `lp-example`           |
| 网站目标 | 网站服务什么业务、面向什么场景，例如社区植物店              |
| Skills   | 明确要求使用项目中已有的相关 Skills                         |
| 视觉方向 | 网站希望呈现的氛围、材质、色彩和整体风格                    |
| 页面内容 | 需要展示的信息，例如 Hero、在售植物、营业时间               |
| 交付要求 | 响应式、可访问、整体完善；课程示例还要求通过 Sites 私密发布 |

**视觉方向尤其重要。** 如果没有给出设计方向，模型容易回到默认的通用网页风格。不同开发者都使用相似的默认描述，最终页面也容易变得相似。即使只提供一个简短方向，也能帮助模型做出更有辨识度的设计。

例如，植物店可以描述成“伦敦冬日花园”：温室、起雾的玻璃、做旧砖墙，并给出希望使用的色彩。无需把每个组件和区块都规定死；只要提供必须呈现的信息，页面结构可以交给模型决定。若你已经有明确布局，再逐项指定区块也可以。

## 3. 不确定设计方向时，先和 Codex 一起探索

还没有想好视觉风格时，不必急着让 Codex 开始写页面。可以先通过两种方式探索：

1. **Voice Mode**：像与 ChatGPT 对话一样实时讨论，描述初步想法、补充偏好，并来回调整视觉方向。
2. **生成多个视觉概念**：描述业务背景和内容需求，再要求 Codex 提供多个不同方向。例如，为海边的地中海餐厅生成三种概念：海滨氛围、优雅高级、自然材质与居家感。通过对比概念，再选择最喜欢的方向进入开发。

Codex 可以在这个讨论过程中生成视觉概念图。讲师使用 Canvas view 查看生成的概念，并选择其中一个作为后续实现依据。

```mermaid
%%{init: {
  "flowchart": {
    "curve": "stepAfter",
    "nodeSpacing": 40,
    "rankSpacing": 50,
    "htmlLabels": true
  },
  "themeVariables": {
    "lineColor": "#b0c4de",
    "edgeLabelBackground": "#ffffff"
  }
}}%%
flowchart TD
    %% 定义通用节点样式：浅蓝背景，无边框，深蓝粗体，大圆角，宽内边距
    classDef default fill:#eef5ff,stroke:none,color:#004c99,font-weight:bold,rx:12px,ry:12px\;
    %% 定义判断节点样式：带浅蓝色虚线边框
    classDef decision fill:#eef5ff,stroke:#a9c9f2,stroke-width:1px,stroke-dasharray: 4 4,color:#004c99,font-weight:bold,rx:12px,ry:12px,padding:24px;

    A("描述业务与页面目标") --> B("视觉方向是否明确？")
    
    %% 应用虚线样式给判断节点
    class B decision;
    
    B -- "不明确" --> C("Voice Mode<br>讨论，或生成多个视觉概念")
    B -- "明确" --> D("把视觉方向写入建站请求")
    
    C --> E("在 Canvas 中比较并选择")
    E --> D
    
    D --> F("Codex 构建 Landing Page")
    F --> G("检查结果并继续迭代")

    %% 调整连线样式使其更柔和
    linkStyle default stroke:#b0c4de,stroke-width:1.5px;
```

## 4. 图片风格、Skills 调用与结果迭代

如果希望网页使用照片，而不是插画，需要在请求中明确写出图片风格。讲师给出的例子是 **realistic editorial photography**。如果没有指定，模型在需要插画时可能生成 SVG 风格的图形，因此应根据网站希望呈现的视觉效果明确说明。

项目中的 Skills 不一定会自动被模型选用。若某个工作流明确需要它们，最好在 prompt 中直接写出 Skill 名称。Codex 中也可以输入 `$`，从列表中查看并选择可用 Skills，包括个人级、系统级和项目级 Skills。

完成初始页面后，先查看实际构建结果，再继续提出修改要求。讲师展示的植物店页面通过一次 prompt 就得到较完整的落地页；随后，她选定餐厅的第三个视觉概念，并要求 Codex 在新目录 `Beach Club Vibes` 中实现它。

需要注意：模型可能会主动查看可用的其他 worktree 或项目内容来完成任务。讲师发现相同 prompt 生成的结果与另一个 worktree 中的页面比较相似。因此，若本次任务要求完全从零开始，可以明确告诉 Codex：不要查看其他 worktree，从空白状态开始实现。

## 核心要点

- **不必追求完美 Prompt**：自然语言或语音描述都可以，重点是把真实意图表达出来。
- **给出视觉方向**：颜色、氛围、材质和参考风格能减少默认模板感，让页面更有个性。
- **先探索，再实现**：不确定方向时，通过 Voice Mode 讨论或生成多个视觉概念，选定后再构建。
- **显式调用 Skills**：需要项目中的特定规范时，在 prompt 中点名 Skill，或使用 `$` 选择。
- **明确图片风格与边界**：例如指定 realistic editorial photography；需要干净的新实现时，也要明确要求不要参考其他 worktree。

---

## Questions

What are two common LLM writing patterns that should be avoided when generating website copy?

LLMs tend to use grandiose phrases and exaggerated language, and they often produce very short sentences separated by dots. These patterns can make websites feel obviously AI-generated rather than naturally written.

How can you reference project-specific skills in a Codex prompt?

You can mention skills by name directly in your prompt, or you can press the dollar sign ($) in Codex to see a list of all available skills, including personal-level skills, system skills, and project-specific skills. You can then select the skills you want to use from this list.

Why is it important to provide visual direction when prompting an LLM to build a website?

Without visual direction, models default to generic designs that look like any other website. Since everyone using default prompts will get similar results, providing specific visual direction ensures your site has an original appearance. You can describe colors, aesthetics, materials, or moods to guide the design away from the default style.

What are two ways to brainstorm ideas with Codex when you're uncertain about design direction?

You can use voice mode to have a real-time conversation with Codex, similar to ChatGPT, allowing you to share ideas and brainstorm interactively. Alternatively, you can ask Codex to generate multiple visual concepts (for example, three different design directions) and then choose which one you prefer before proceeding with development.

How can you ensure that image generation produces photographic images rather than SVG illustrations?

You should specify the style explicitly in your prompt, such as "generate realistic editorial photography." Without this specification, the model might default to creating SVG illustrations instead of photographic images.