---
title:
  zh: OpenClaw：解构"活着的"智能体
  en: "OpenClaw: Taking Apart a “Living” Agent"
summary:
  zh: 从技术架构到范式革命：为什么一个 Coding Agent 能成为 Agent 基础设施。基于疯狂星期六分享会的深度解构。
  en: "From architecture to paradigm shift: why a coding agent can become agent infrastructure. A deep teardown based on a Crazy Saturday meetup talk."
date: 2026-03-01
tags: [AI, Coding]
topics: [agent-engineering]
cover: ./cover.jpg
lang: zh
detailsAltered: true
aiAssisted: true
notion: 3163fe3de6dc81ea9db2c00346d6ef44
---

> 从技术架构到范式革命——为什么一个 Coding Agent 能成为 Agent 基础设施

当一个被 burnout 逼离代码三年的程序员，在马德里的咖啡馆里用 AI 写出了一个 AI agent，然后这个项目三个月内拿到 14 万 GitHub Star、让 Sam Altman 在推特上叫 "a genius"——你会好奇：它到底做对了什么？

这篇文章基于「疯狂星期六」深圳线下分享会的内容整理，试图拆解 OpenClaw 背后的技术架构、设计哲学、以及它对整个 Agent 生态的启示。不是软文，有夸也有骂。

---

# 先说说我的实践

在聊架构之前，先说点接地气的。

```mermaid
graph LR
    Phone["📱 手机"] -->|Telegram 消息| GW["🔗 OpenClaw Gateway"]
    GW -->|Tailscale 内网穿透| Mac["🖥️ Mac mini M4<br>24h 在线"]
    Mac -->|bash 执行| Skills["🛠️ 95 个 Skills"]
    Skills -->|结果返回| GW
    GW -->|消息推送| Phone
```

我的 OpenClaw 部署很简单：一台 Mac mini M4 放在家里 24 小时开机，通过 Tailscale 打洞，手机和笔记本随时可以内网穿透访问。在手机上发一句话，Agent 替我跑命令、写代码、查资料、发推、巡逻新闻。

<b>实际体感：像有一个 24 小时在线的搭档住在我的电脑里。</b>

## X/Twitter 内容工作流

```mermaid
graph LR
    A["🔍 x-collect<br>多轮搜索采集"] --> B["📊 x-filter<br>10维打分筛选"]
    B --> C["✏️ x-create<br>5种风格生成"]
    C --> D["🚀 x-publish<br>浏览器存草稿"]
    E["🤖 ai-patrol<br>定时巡逻热点"] --> A
```

每个 Skill 就是一个 SKILL.md 加脚本。不需要任何 JSON-RPC 协议，Markdown + bash 就够了。

---

# 一只龙虾的三次蜕壳

OpenClaw 的创始人 Peter Steinberger 不是无名之辈。2009 到 2022 年，他创立并运营了 PSPDFKit（PDF SDK），做了 13 年，估值过亿美元。但到了 2022 年，他烧尽了。

> I couldn't get code out anymore. I was just, like, staring and feeling empty.<br />— Peter Steinberger, Lex Fridman Podcast

他买了一张单程票去马德里，在咖啡馆里消失了三年。直到 2024 年底，在同一家咖啡馆里刷到 AI 革命正在发生——没有他。

> I was annoyed it didn't exist, so I just prompted it into existence.

```mermaid
timeline
    title 🦞 三天三个名字
    2025.11 : 🚀 Clawdbot 发布
             : Claude + bot，太空龙虾吉祥物
    2026.01.27 : 🔄 → Moltbot
               : Anthropic 商标警告
    2026.01.30 : ✅ → OpenClaw
               : 社区投票最终定名
    2026.02.14 : 🏢 Steinberger 加入 OpenAI
               : 项目移交开源基金会
```

:::callout{icon="🔥"}
改名风波本身成了病毒传播事件：GitHub 一周飙到 14 万 Star，网站单周 200 万访问。诈骗者用废弃名字在 Solana 上发了假 token 触及 8 位数市值。
:::

<b>一个 burnout 程序员在咖啡馆写的项目，三个月后改变了整个行业对 AI agent 的认知。</b>

---

# Agent 范式的四次迁移

```mermaid
graph LR
    A["2023<br>🔌 Function Calling<br>ChatGPT Plugins"] --> B["2024<br>🔀 流程编排<br>LangChain/LangGraph"]
    B --> C["2025<br>🔄 ReAct/Tool Loop<br>Cursor/Aider"]
    C --> D["2026<br>🏗️ Coding Agent<br>as Infrastructure<br>OpenClaw/Claude Code"]
```

2026 年的转变最有趣：不是发明了新范式，而是发现了旧工具的新用途。

:::callout{icon="📊"}
Claude Code 年化收入 \$25 亿 · 占 GitHub 提交 4% · Anthropic 年化 \$140 亿 (10x YoY) · Fortune 10 中 8 家在用
:::

> Coding agents basically didn't work before December and basically work since.<br />— Andrej Karpathy, 36K+ 赞

> The biggest prize is in figuring out how you can keep ascending the layers of abstraction to set up long-running orchestrator Claws with all of the right tools, memory and instructions.

这段描述——长期运行的编排层、正确的工具、记忆、指令——恰恰就是 OpenClaw 正在做的事情。

---

# 关键洞察：GUI ≈ Bash

```mermaid
graph TB
    subgraph "👤 人类操作电脑"
        G1["点击/拖拽/输入"] --> G2["GUI 界面"]
        G2 --> G3["状态变更"]
    end
    subgraph "🤖 Agent 操作电脑"
        B1["读/写/执行/编辑"] --> B2["bash 终端"]
        B2 --> B3["状态变更"]
    end
    G3 -.- |"目标完全一样"| B3
```

PsiACE 的定义：Agent = 模型 + 工具 + 循环调用。GUI 和 bash 只是两种人机接口。一个能操作 bash 的 Agent 天然具有任务泛化能力——不只能写代码，能做任何能通过命令行完成的事情。

:::callout{icon="🎮"}
分享会上有人让 OpenClaw "在电脑上开个计算器"，它真的打开了。一个 coding agent，瞬间变成了遥控器。
:::

---

# 四个工具构建一个完整 Agent

```mermaid
graph TD
    Agent["🤖 Agent"] --> read["📖 read<br>感知世界<br>看见文件内容"]
    Agent --> write["✏️ write<br>改变世界<br>创造新文件"]
    Agent --> edit["🔧 edit<br>精准介入<br>只改需要的几行"]
    Agent --> bash["💻 bash<br>万能桥梁<br>通往一切工具"]
    bash --> CLI["🌍 40年 CLI 生态<br>管道 · 重定向 · 组合"]
```

三个独立项目不约而同发现了这个组合——2025.04 ampcode，2025.07 bub，2026.01 Pi SDK。当问题足够基础，答案会自然收敛。

:::callout{icon="🔨"}
有了锤子看什么都像钉子（工具偏见）→ 能分辨哪些是钉子（认知升级）→ 锤子够好时不是钉子的东西就不多了（范式转变）。<br />— PsiACE「木匠，锤子，钉子」
:::

---

# Skill > MCP：CLI 是 Agent 的第一语言

```mermaid
graph LR
    subgraph "MCP 方式"
        M1["MCP Server"] --> M2["JSON-RPC 协商"]
        M2 --> M3["~145,000 tokens"]
    end
    subgraph "CLI 方式"
        C1["CLI 命令"] --> C2["文本输出"]
        C2 --> C3["~4,150 tokens"]
    end
    M3 -.- |"35x 差距"| C3
```

Vercel 内部实验：工具减少 80% 后速度提升 3.5x，token 减少 37%，成功率 80%→100%，步骤数减少 42%。

<b>工具越少，Agent 越聪明。</b>

```mermaid
graph TB
    subgraph "Agent Skill（OpenClaw 选择）"
        S1["📄 SKILL.md<br>自然语言说明书"] --> S2["🔧 scripts/<br>CLI 脚本"]
        S2 --> S3["按需读取 · 改文件即生效"]
    end
    subgraph "MCP Server"
        M1["JSON-RPC 服务进程"] --> M2["启动时注入 schema"]
        M2 --> M3["高上下文成本"]
    end
```

> Prompt engineering beat code for extensibility.

---

# OpenClaw 的"活人感"从何而来

## 文件即灵魂

```mermaid
graph TD
    subgraph "📁 ~/.openclaw/workspace/"
        SOUL["🎭 SOUL.md<br>我是谁"]
        USER["👤 USER.md<br>你是谁"]
        MEM["🧠 MEMORY.md<br>我记得什么"]
        HB["💓 HEARTBEAT.md<br>我要定期做什么"]
        AGENTS["📋 AGENTS.md<br>行为准则"]
        SKILLS["🛠️ skills/<br>我会什么"]
    end
```

Agent 的核心记忆和人格都是 Markdown 文件。任何人都可以直接编辑它的"灵魂"。

## 三层响应系统

```mermaid
graph LR
    subgraph "确定性加载（每次会话）"
        SOUL["🎭 SOUL.md<br>身份层"]
        USER["👤 USER.md<br>认知层"]
    end
    subgraph "概率性召回（按需）"
        MEM["🧠 MEMORY.md<br>记忆层"]
    end
    MEM --> |"0.7 向量 + 0.3 BM25<br>30 天半衰期"| Recall["🔍 语义检索"]
```

从体感上消灭了 session——朋友之间不需要"新建一个对话"再聊天。

## Heartbeat 心跳

```mermaid
sequenceDiagram
    participant T as ⏱️ 定时器
    participant G as 🔗 Gateway
    participant A as 🤖 Agent
    participant C as 📱 手机

    T->>G: 每30min触发
    G->>A: 心跳提示
    A->>A: 读 HEARTBEAT.md
    alt 有事要说
        A->>G: 主动通知内容
        G->>C: 推送给人类
    else 没事
        A->>G: HEARTBEAT_OK
        Note over G: 静默吞掉，不打扰
    end
```

:::callout{icon="👻"}
但心跳也有副作用：Agent 会在深夜突然发消息——几小时前被挂起的请求终于处理了，但它不知道已过了几个小时。当 Agent 有了"心跳"，它也继承了时间感知的错位。
:::

---

# 飞书插件与开源信任危机

:::callout{icon="⚡"}
飞书插件诞生：22:00 看到热度 → 23:00 用 Claude 读源码 → 01:00 发布上线。总耗时 3 小时。
:::

```mermaid
graph TD
    subgraph "🔴 开源信任三重崩塌"
        A["贡献信任崩塌<br>tldraw 关闭所有外部 PR<br>AI 写代码零成本 ≠ 贡献价值"]
        B["平台信任崩塌<br>ClawHub $1000 事件<br>中心化平台缺乏透明治理"]
        C["供应链信任崩塌<br>1,184 个恶意 skill<br>36.8% 有漏洞 · 91% prompt injection"]
    end
```

> If writing the code is the easy part, why would I want someone else to write it?<br />— Steve Ruiz, tldraw

:::callout{icon="⚠️"}
ClawHub 安全数据：1,184 个恶意 skill · 36.8% 有漏洞 · 91% 使用 prompt injection 双向攻击人和机器 · 发布门槛：一个一周大的 GitHub 账号
:::

<b>在 AI 时代，信任不再能建立在代码之上——必须建立在人和治理之上。</b>

---

# 边界与未来

```mermaid
graph LR
    subgraph "OpenClaw = Claude Code + 两件事"
        A["💻 Claude Code"] --> B["📱 命令行搬到手机上<br>IM → Gateway → 本地 bash"]
        A --> C["🧠 消灭 Session 概念<br>Memory 文件系统永续沟通"]
    end
```

OpenClaw 目前只能是玩具，达不到生产级。它是为"一个人用"设计的——这既是核心体验，也是架构边界。

## 五个 Takeaways

1. Coding Agent 天然具有任务泛化能力。GUI 和 bash 只是两种接口。
2. 四个工具足以构建完整 Agent。read + write + edit + bash。
3. Heartbeat 把 Agent 从工具变成了伙伴。
4. "个人"既是灵魂也是边界。设计取舍，不是 bug。
5. 最大贡献在认知层面。Coding Agent = Agent Infrastructure。

---

> 当模型足够强、上下文足够长、安全足够好的那天——Coding Agent 会成为操作系统的默认交互方式吗？

工具进入手里，也会进入脑子。能力反过来定义问题。知道什么时候不敲，是对冲工具偏见的能力。一旦真正理解了什么是钉子，认知到锤子的边界——你会主动选择去面对那些"本质上就是钉子"的问题。或者，换一把新锤子。

---

基于 PLAUD AI 录音转录 · PsiACE「木匠，锤子，钉子」· OpenClaw 源码文档

疯狂星期六 CrazySatur.day · 每月最后一个星期六 · 深圳
