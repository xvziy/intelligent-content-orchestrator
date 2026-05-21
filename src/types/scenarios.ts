import { ScenarioType, SkillId } from './index';

// ============================================================
// Scenario definitions: each scenario maps to a skill chain
// ============================================================

export interface ScenarioDefinition {
  type: ScenarioType;
  label: string;
  description: string;
  /** Keywords for rule-based fallback classification */
  keywords: string[];
  /** The ordered skill chain (with dependency info) */
  skillChain: SkillChainEntry[];
  /** Whether this scenario can run in parallel mode */
  supportsParallel: boolean;
  /** Typical output format */
  outputFormat: 'article' | 'post' | 'audio' | 'video_script' | 'email' | 'interactive' | 'mixed';
}

export interface SkillChainEntry {
  skillId: SkillId;
  dependsOn?: SkillId[];
  /** 'required' = chain fails without this, 'optional' = best-effort */
  importance?: 'required' | 'optional';
}

// ============================================================
// All 14 scenario definitions
// ============================================================

export const SCENARIO_DEFINITIONS: ScenarioDefinition[] = [
  // 1. 网页转文章
  {
    type: ScenarioType.WEBPAGE_TO_ARTICLE,
    label: '网页转文章',
    description: '将网页链接转换为排版精美的公众号文章',
    keywords: ['网页', '链接', 'url', 'http', '文章', '公众号', '转载', '网页转'],
    skillChain: [
      { skillId: SkillId.FETCH_WEBPAGE, dependsOn: [] },
      { skillId: SkillId.EXTRACT_CONTENT, dependsOn: [SkillId.FETCH_WEBPAGE] },
      { skillId: SkillId.REWRITE_ARTICLE, dependsOn: [SkillId.EXTRACT_CONTENT] },
      { skillId: SkillId.FORMAT_OUTPUT, dependsOn: [SkillId.REWRITE_ARTICLE] },
    ],
    supportsParallel: false,
    outputFormat: 'article',
  },

  // 2. 图文配图
  {
    type: ScenarioType.TEXT_IMAGE_PAIRING,
    label: '图文配图',
    description: '为文章自动匹配高质量图片并完成图文混排',
    keywords: ['配图', '插图', '图片', '封面', '图文', '排版', '视觉'],
    skillChain: [
      { skillId: SkillId.ANALYZE_CONTENT, dependsOn: [] },
      { skillId: SkillId.SEARCH_IMAGES, dependsOn: [SkillId.ANALYZE_CONTENT] },
      { skillId: SkillId.MATCH_IMAGES, dependsOn: [SkillId.SEARCH_IMAGES] },
      { skillId: SkillId.COMPOSE_ARTICLE, dependsOn: [SkillId.MATCH_IMAGES] },
    ],
    supportsParallel: false,
    outputFormat: 'article',
  },

  // 3. 小红书种草
  {
    type: ScenarioType.XIAOHONGSHU_GROWTH,
    label: '小红书种草文案',
    description: '生成小红书风格的种草文案 + 配图设计 + 话题标签',
    keywords: ['小红书', '种草', '测评', '好物', '分享', 'red', 'xhs'],
    skillChain: [
      { skillId: SkillId.ANALYZE_CONTENT, dependsOn: [] },
      { skillId: SkillId.WRITE_COPY, dependsOn: [SkillId.ANALYZE_CONTENT] },
      { skillId: SkillId.GENERATE_IMAGE, dependsOn: [SkillId.WRITE_COPY], importance: 'optional' },
      { skillId: SkillId.DESIGN_LAYOUT, dependsOn: [SkillId.WRITE_COPY] },
      { skillId: SkillId.GENERATE_HASHTAGS, dependsOn: [SkillId.WRITE_COPY] },
      { skillId: SkillId.FORMAT_POST, dependsOn: [SkillId.DESIGN_LAYOUT, SkillId.GENERATE_HASHTAGS] },
    ],
    supportsParallel: true,
    outputFormat: 'post',
  },

  // 4. 多平台分发
  {
    type: ScenarioType.MULTI_PLATFORM_DISTRIBUTION,
    label: '多平台分发',
    description: '一篇文章适配多平台格式并自动发布',
    keywords: ['分发', '发布', '多平台', '同步', '一键', '推广', '矩阵'],
    skillChain: [
      { skillId: SkillId.FETCH_WEBPAGE, dependsOn: [] },
      { skillId: SkillId.EXTRACT_CONTENT, dependsOn: [SkillId.FETCH_WEBPAGE] },
      { skillId: SkillId.ADAPT_FORMAT, dependsOn: [SkillId.EXTRACT_CONTENT] },
      { skillId: SkillId.PLATFORM_OPTIMIZE, dependsOn: [SkillId.ADAPT_FORMAT] },
      { skillId: SkillId.PUBLISH_CONTENT, dependsOn: [SkillId.PLATFORM_OPTIMIZE], importance: 'optional' },
    ],
    supportsParallel: false,
    outputFormat: 'mixed',
  },

  // 5. 论文摘要播客
  {
    type: ScenarioType.PAPER_SUMMARY_PODCAST,
    label: '论文摘要 → 播客对话',
    description: '下载论文PDF → 全文摘要 → 生成播客对话稿 → TTS语音合成 → 配图生成',
    keywords: ['论文', 'paper', 'pdf', '学术', '研究', '期刊', '播客', 'podcast', '摘要'],
    skillChain: [
      { skillId: SkillId.DOWNLOAD_PDF, dependsOn: [] },
      { skillId: SkillId.EXTRACT_CONTENT, dependsOn: [SkillId.DOWNLOAD_PDF] },
      { skillId: SkillId.SUMMARIZE_TEXT, dependsOn: [SkillId.EXTRACT_CONTENT] },
      { skillId: SkillId.GENERATE_PODCAST, dependsOn: [SkillId.SUMMARIZE_TEXT] },
      { skillId: SkillId.TTS_SYNTHESIS, dependsOn: [SkillId.GENERATE_PODCAST], importance: 'optional' },
      { skillId: SkillId.GENERATE_IMAGE, dependsOn: [SkillId.SUMMARIZE_TEXT], importance: 'optional' },
      { skillId: SkillId.FORMAT_OUTPUT, dependsOn: [SkillId.GENERATE_PODCAST] },
    ],
    supportsParallel: true,
    outputFormat: 'mixed',
  },

  // 6. 视频脚本
  {
    type: ScenarioType.VIDEO_SCRIPT,
    label: '视频脚本',
    description: '生成短视频/中长视频拍摄脚本、分镜稿',
    keywords: ['视频', '脚本', '分镜', '短视频', 'vlog', '拍摄', '镜头'],
    skillChain: [
      { skillId: SkillId.ANALYZE_TOPIC, dependsOn: [] },
      { skillId: SkillId.GENERATE_SCRIPT, dependsOn: [SkillId.ANALYZE_TOPIC] },
      { skillId: SkillId.DESIGN_LAYOUT, dependsOn: [SkillId.GENERATE_SCRIPT], importance: 'optional' },
      { skillId: SkillId.FORMAT_OUTPUT, dependsOn: [SkillId.GENERATE_SCRIPT] },
    ],
    supportsParallel: false,
    outputFormat: 'video_script',
  },

  // 7. 社交媒体文案
  {
    type: ScenarioType.SOCIAL_MEDIA_COPY,
    label: '社交媒体文案',
    description: '生成适配微博、Twitter、 LinkedIn等平台的社交文案',
    keywords: ['社交', '文案', '微博', 'twitter', 'linkedin', '朋友圈', '社交媒体'],
    skillChain: [
      { skillId: SkillId.ANALYZE_CONTENT, dependsOn: [] },
      { skillId: SkillId.WRITE_COPY, dependsOn: [SkillId.ANALYZE_CONTENT] },
      { skillId: SkillId.GENERATE_HASHTAGS, dependsOn: [SkillId.WRITE_COPY] },
      { skillId: SkillId.ADAPT_FORMAT, dependsOn: [SkillId.WRITE_COPY] },
    ],
    supportsParallel: true,
    outputFormat: 'post',
  },

  // 8. 邮件通讯
  {
    type: ScenarioType.EMAIL_NEWSLETTER,
    label: '邮件通讯',
    description: '编写邮件通讯稿 + HTML模板设计',
    keywords: ['邮件', 'newsletter', '通讯', '订阅', '邮件营销', 'email'],
    skillChain: [
      { skillId: SkillId.ANALYZE_CONTENT, dependsOn: [] },
      { skillId: SkillId.WRITE_COPY, dependsOn: [SkillId.ANALYZE_CONTENT] },
      { skillId: SkillId.DESIGN_TEMPLATE, dependsOn: [SkillId.WRITE_COPY] },
      { skillId: SkillId.FORMAT_OUTPUT, dependsOn: [SkillId.DESIGN_TEMPLATE] },
    ],
    supportsParallel: false,
    outputFormat: 'email',
  },

  // 9. SEO文章
  {
    type: ScenarioType.SEO_ARTICLE,
    label: 'SEO优化文章',
    description: '基于关键词研究生成搜索引擎优化文章',
    keywords: ['seo', '搜索引擎', '关键词', '排名', '优化', '流量', '谷歌', '百度'],
    skillChain: [
      { skillId: SkillId.KEYWORD_RESEARCH, dependsOn: [] },
      { skillId: SkillId.ORGANIZE_CONTENT, dependsOn: [SkillId.KEYWORD_RESEARCH] },
      { skillId: SkillId.WRITE_COPY, dependsOn: [SkillId.ORGANIZE_CONTENT] },
      { skillId: SkillId.FORMAT_OUTPUT, dependsOn: [SkillId.WRITE_COPY] },
    ],
    supportsParallel: false,
    outputFormat: 'article',
  },

  // 10. 产品描述
  {
    type: ScenarioType.PRODUCT_DESCRIPTION,
    label: '产品描述',
    description: '生成电商产品详情页文案、卖点提炼、多版本描述',
    keywords: ['产品', '商品', '详情', '描述', '电商', '卖点', 'taobao', '京东'],
    skillChain: [
      { skillId: SkillId.ANALYZE_CONTENT, dependsOn: [] },
      { skillId: SkillId.WRITE_COPY, dependsOn: [SkillId.ANALYZE_CONTENT] },
      { skillId: SkillId.GENERATE_IMAGE, dependsOn: [SkillId.WRITE_COPY], importance: 'optional' },
      { skillId: SkillId.FORMAT_OUTPUT, dependsOn: [SkillId.WRITE_COPY] },
    ],
    supportsParallel: true,
    outputFormat: 'article',
  },

  // 11. 新闻聚合
  {
    type: ScenarioType.NEWS_AGGREGATION,
    label: '新闻聚合',
    description: '多源新闻抓取 → 关键信息提取 → 摘要汇总 → 格式排版',
    keywords: ['新闻', '资讯', '聚合', '热点', '时事', '快讯', '日报'],
    skillChain: [
      { skillId: SkillId.FETCH_WEBPAGE, dependsOn: [] },
      { skillId: SkillId.EXTRACT_KEY_POINTS, dependsOn: [SkillId.FETCH_WEBPAGE] },
      { skillId: SkillId.SUMMARIZE_TEXT, dependsOn: [SkillId.EXTRACT_KEY_POINTS] },
      { skillId: SkillId.FORMAT_OUTPUT, dependsOn: [SkillId.SUMMARIZE_TEXT] },
    ],
    supportsParallel: true,
    outputFormat: 'article',
  },

  // 12. 访谈转文章
  {
    type: ScenarioType.INTERVIEW_TO_ARTICLE,
    label: '访谈转文章',
    description: '音频/文字访谈记录 → 提炼核心观点 → 成文排版',
    keywords: ['访谈', '采访', '对话', '笔录', '录音', '语音转', 'interview'],
    skillChain: [
      { skillId: SkillId.TRANSRIBE_AUDIO, dependsOn: [], importance: 'optional' },
      { skillId: SkillId.EXTRACT_CONTENT, dependsOn: [SkillId.TRANSRIBE_AUDIO] },
      { skillId: SkillId.ORGANIZE_CONTENT, dependsOn: [SkillId.EXTRACT_CONTENT] },
      { skillId: SkillId.REWRITE_ARTICLE, dependsOn: [SkillId.ORGANIZE_CONTENT] },
      { skillId: SkillId.FORMAT_OUTPUT, dependsOn: [SkillId.REWRITE_ARTICLE] },
    ],
    supportsParallel: false,
    outputFormat: 'article',
  },

  // 13. 数据可视化文章
  {
    type: ScenarioType.DATA_VISUALIZATION_ARTICLE,
    label: '数据可视化文章',
    description: '数据分析 → 图表生成 → 数据解读 → 报告排版',
    keywords: ['数据', '图表', '可视化', '分析', '报告', '统计', 'dashboard'],
    skillChain: [
      { skillId: SkillId.ANALYZE_DATA, dependsOn: [] },
      { skillId: SkillId.GENERATE_CHARTS, dependsOn: [SkillId.ANALYZE_DATA] },
      { skillId: SkillId.WRITE_COPY, dependsOn: [SkillId.ANALYZE_DATA] },
      { skillId: SkillId.COMPOSE_ARTICLE, dependsOn: [SkillId.GENERATE_CHARTS, SkillId.WRITE_COPY] },
      { skillId: SkillId.FORMAT_OUTPUT, dependsOn: [SkillId.COMPOSE_ARTICLE] },
    ],
    supportsParallel: true,
    outputFormat: 'article',
  },

  // 14. 互动内容
  {
    type: ScenarioType.INTERACTIVE_CONTENT,
    label: '互动内容',
    description: '生成测验/投票/问卷等互动型内容',
    keywords: ['互动', '测验', '投票', '问卷', 'quiz', 'survey', 'h5'],
    skillChain: [
      { skillId: SkillId.DEFINE_INTERACTION, dependsOn: [] },
      { skillId: SkillId.GENERATE_SCRIPT, dependsOn: [SkillId.DEFINE_INTERACTION] },
      { skillId: SkillId.GENERATE_IMAGE, dependsOn: [SkillId.DEFINE_INTERACTION], importance: 'optional' },
      { skillId: SkillId.PACKAGE_CONTENT, dependsOn: [SkillId.GENERATE_SCRIPT] },
    ],
    supportsParallel: true,
    outputFormat: 'interactive',
  },
];

/** Lookup helper */
export function getScenarioDefinition(type: ScenarioType): ScenarioDefinition {
  const def = SCENARIO_DEFINITIONS.find(s => s.type === type);
  if (!def) throw new Error(`Unknown scenario: ${type}`);
  return def;
}
