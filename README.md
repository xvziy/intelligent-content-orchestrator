# 智能内容编排引擎 (Intelligent Content Orchestrator)

AI 驱动的内容全链路编排系统。核心是**意图识别路由器**，能自动判断用户输入的 **14 种创作场景**，动态编排子技能链完成端到端交付。

## 核心逻辑流

```
用户输入 → 意图分类 → 技能链路编排 → 并行/串行多Agent执行 → 结果聚合
```

## 架构

```
┌──────────────────────────────────────────────┐
│                 API Layer                      │
├──────────────────────────────────────────────┤
│          Intent Recognition Router            │
│    (LLM 分类器 + 关键词回退分类器)               │
├──────────────────────────────────────────────┤
│          Skill Chain Orchestrator             │
│    (DAG 依赖图 → 分层并行执行计划)               │
├──────────────────────────────────────────────┤
│         Multi-Agent Execution Engine           │
│    ┌─────────┐  ┌─────────┐  ┌─────────┐     │
│    │ Agent 1 │  │ Agent 2 │  │ Agent 3 │     │
│    └─────────┘  └─────────┘  └─────────┘     │
├──────────────────────────────────────────────┤
│            Result Aggregator                   │
├──────────────────────────────────────────────┤
│         Output Formatters & Distributors       │
└──────────────────────────────────────────────┘
```

## 14 种创作场景及技能链

| # | 场景 | 技能链 | 模式 |
|---|------|--------|------|
| 1 | **网页转文章** | 抓取网页 → 提取正文 → 改写 → 排版 | 串行 |
| 2 | **图文配图** | 内容分析 → 搜索图片 → 匹配 → 合成 | 串行 |
| 3 | **小红书种草** | 分析 → 文案 → 配图 → 版面 → 标签 → 排版 | ⚡并行 |
| 4 | **多平台分发** | 获取内容 → 适配 → 优化 → 发布 | 串行 |
| 5 | **论文→播客** | 下载PDF → 提取 → 摘要 → 播客稿 → TTS + 配图 → 排版 | ⚡并行 |
| 6 | **视频脚本** | 话题分析 → 脚本生成 → 版面 → 排版 | 串行 |
| 7 | **社交媒体文案** | 分析 → 文案 → 标签 → 格式适配 | ⚡并行 |
| 8 | **邮件通讯** | 分析 → 文案 → 模板 → 排版 | 串行 |
| 9 | **SEO文章** | 关键词研究 → 组织 → 写作 → 排版 | 串行 |
| 10 | **产品描述** | 分析 → 文案 → 配图 → 排版 | ⚡并行 |
| 11 | **新闻聚合** | 抓取 → 提取要点 → 摘要 → 排版 | ⚡并行 |
| 12 | **访谈转文章** | 转写 → 提取 → 组织 → 改写 → 排版 | 串行 |
| 13 | **数据可视化** | 分析 → 图表 → 文案 → 合成 → 排版 | ⚡并行 |
| 14 | **互动内容** | 定义 → 脚本 → 配图 → 打包 | ⚡并行 |

## 快速开始

```bash
# 安装
npm install

# 配置环境变量
cp .env.example .env
# 编辑 .env 填入你的 API Key

# 构建
npm run build

# 运行示例
npm run example:basic

# 论文→播客 全链路演示
npm run example:paper
```

## 编程使用

```typescript
import { ContentOrchestrator } from 'intelligent-content-orchestrator';

const orchestrator = new ContentOrchestrator({
  enableTTS: true,
  enableImageGen: true,
});

// 一行调用，全链路自动编排
const report = await orchestrator.create(
  '帮我解读这篇论文 https://arxiv.org/pdf/2301.00001.pdf 并生成播客对话',
);

console.log(report.summary.title);
console.log(`质量评分: ${report.summary.quality.score}/100`);
console.log(`总耗时: ${report.summary.totalTime}`);
```

## 关键特性

- **意图识别**: LLM + 关键词双引擎分类器，14 种场景自动路由
- **DAG 编排**: 自动构建依赖图，最大化并行执行效率
- **多 Agent 执行**: 每个技能独立执行，支持超时 + 自动重试
- **结果聚合**: 多模态输出合并，质量评分，分发状态追踪
- **可扩展**: 新增场景只需定义技能链，无需修改引擎核心

## 配置

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `LLM_PROVIDER` | LLM 供应商 (`openai` / `anthropic`) | `openai` |
| `OPENAI_API_KEY` | OpenAI API Key | - |
| `ANTHROPIC_API_KEY` | Anthropic API Key | - |
| `MAX_CONCURRENCY` | 最大并行数 | `3` |
| `ENABLE_TTS` | 启用语音合成 | `false` |
| `ENABLE_IMAGE_GEN` | 启用图片生成 | `true` |

## 项目结构

```
src/
├── index.ts                    # 主入口 ContentOrchestrator
├── types/
│   ├── index.ts                # 核心类型定义
│   ├── scenarios.ts            # 14 种场景 + 技能链定义
│   └── skills.ts               # Skill → 实现映射
├── router/
│   ├── intent-router.ts        # 意图识别路由器
│   └── classifiers/
│       ├── llm-classifier.ts   # LLM 分类器
│       └── keyword-classifier.ts # 关键词回退分类器
├── orchestrator/
│   ├── skill-chain.ts          # 技能链编排器
│   └── dependency-graph.ts     # DAG 依赖图构建器
├── engine/
│   ├── execution-engine.ts     # 多智能体执行引擎
│   └── agents/
│       └── base-agent.ts       # Agent 包装器 (超时+重试)
├── skills/
│   └── registry.ts             # 30+ 技能实现
├── aggregator/
│   └── result-aggregator.ts    # 结果聚合器
└── utils/
    ├── config.ts
    └── logger.ts
```
