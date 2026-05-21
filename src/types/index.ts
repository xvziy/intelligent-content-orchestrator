// ============================================================
// Core Type Definitions for Intelligent Content Orchestration
// ============================================================

/**
 * 14 creation scenario identifiers
 */
export enum ScenarioType {
  WEBPAGE_TO_ARTICLE = 'webpage_to_article',
  TEXT_IMAGE_PAIRING = 'text_image_pairing',
  XIAOHONGSHU_GROWTH = 'xiaohongshu_growth',
  MULTI_PLATFORM_DISTRIBUTION = 'multi_platform_distribution',
  PAPER_SUMMARY_PODCAST = 'paper_summary_podcast',
  VIDEO_SCRIPT = 'video_script',
  SOCIAL_MEDIA_COPY = 'social_media_copy',
  EMAIL_NEWSLETTER = 'email_newsletter',
  SEO_ARTICLE = 'seo_article',
  PRODUCT_DESCRIPTION = 'product_description',
  NEWS_AGGREGATION = 'news_aggregation',
  INTERVIEW_TO_ARTICLE = 'interview_to_article',
  DATA_VISUALIZATION_ARTICLE = 'data_visualization_article',
  INTERACTIVE_CONTENT = 'interactive_content',
}

/** Chinese labels for each scenario (used for display & keyword matching) */
export const SCENARIO_LABELS: Record<ScenarioType, string> = {
  [ScenarioType.WEBPAGE_TO_ARTICLE]: '网页转文章',
  [ScenarioType.TEXT_IMAGE_PAIRING]: '图文配图',
  [ScenarioType.XIAOHONGSHU_GROWTH]: '小红书种草',
  [ScenarioType.MULTI_PLATFORM_DISTRIBUTION]: '多平台分发',
  [ScenarioType.PAPER_SUMMARY_PODCAST]: '论文摘要播客',
  [ScenarioType.VIDEO_SCRIPT]: '视频脚本',
  [ScenarioType.SOCIAL_MEDIA_COPY]: '社交媒体文案',
  [ScenarioType.EMAIL_NEWSLETTER]: '邮件通讯',
  [ScenarioType.SEO_ARTICLE]: 'SEO文章',
  [ScenarioType.PRODUCT_DESCRIPTION]: '产品描述',
  [ScenarioType.NEWS_AGGREGATION]: '新闻聚合',
  [ScenarioType.INTERVIEW_TO_ARTICLE]: '访谈转文章',
  [ScenarioType.DATA_VISUALIZATION_ARTICLE]: '数据可视化文章',
  [ScenarioType.INTERACTIVE_CONTENT]: '互动内容',
};

// ============================================================
// Skill identifiers
// ============================================================

export enum SkillId {
  // Core skills
  FETCH_WEBPAGE = 'fetch_webpage',
  EXTRACT_CONTENT = 'extract_content',
  REWRITE_ARTICLE = 'rewrite_article',
  FORMAT_OUTPUT = 'format_output',

  // Image-related
  ANALYZE_CONTENT = 'analyze_content',
  SEARCH_IMAGES = 'search_images',
  MATCH_IMAGES = 'match_images',
  GENERATE_IMAGE = 'generate_image',
  DESIGN_LAYOUT = 'design_layout',

  // Text/LLM
  SUMMARIZE_TEXT = 'summarize_text',
  WRITE_COPY = 'write_copy',
  GENERATE_SCRIPT = 'generate_script',
  KEYWORD_RESEARCH = 'keyword_research',
  EXTRACT_KEY_POINTS = 'extract_key_points',
  ORGANIZE_CONTENT = 'organize_content',

  // Specialized
  DOWNLOAD_PDF = 'download_pdf',
  GENERATE_PODCAST = 'generate_podcast',
  TTS_SYNTHESIS = 'tts_synthesis',
  TRANSRIBE_AUDIO = 'transcribe_audio',
  ANALYZE_DATA = 'analyze_data',
  GENERATE_CHARTS = 'generate_charts',

  // Distribution
  ADAPT_FORMAT = 'adapt_format',
  PLATFORM_OPTIMIZE = 'platform_optimize',
  PUBLISH_CONTENT = 'publish_content',

  // Meta
  COMPOSE_ARTICLE = 'compose_article',
  FORMAT_POST = 'format_post',
  ANALYZE_TOPIC = 'analyze_topic',
  GENERATE_HASHTAGS = 'generate_hashtags',
  DESIGN_TEMPLATE = 'design_template',
  DEFINE_INTERACTION = 'define_interaction',
  PACKAGE_CONTENT = 'package_content',
}

// ============================================================
// Data structures
// ============================================================

/** User's original input */
export interface UserRequest {
  id: string;
  rawInput: string;
  mediaUrls?: string[];
  platformTargets?: string[];
  metadata?: Record<string, unknown>;
}

/** Result of intent classification */
export interface IntentResult {
  scenario: ScenarioType;
  confidence: number;
  input: UserRequest;
  extractedParams: Record<string, unknown>;
  classificationMethod: 'llm' | 'keyword' | 'default';
}

/** A single skill execution unit */
export interface Skill {
  id: SkillId;
  name: string;
  description: string;
  /** Whether this skill produces output used by downstream skills */
  producesOutput: boolean;
  /** Estimated execution time (ms), used for scheduling */
  estimatedDuration: number;
  execute: (context: ExecutionContext) => Promise<SkillOutput>;
}

/** Input/output data flowing between skills */
export interface SkillOutput {
  skillId: SkillId;
  success: boolean;
  data: unknown;
  error?: string;
  metrics?: {
    durationMs: number;
    tokenCount?: number;
    cost?: number;
  };
}

/** Execution context passed through the entire chain */
export interface ExecutionContext {
  requestId: string;
  request: UserRequest;
  intent: IntentResult;
  /** Accumulated outputs from completed skills */
  artifacts: Map<SkillId, SkillOutput>;
  config: OrchestratorConfig;
  /** Shared state for cross-skill communication */
  sharedState: Map<string, unknown>;
}

/** Node in the skill dependency graph */
export interface SkillNode {
  id: string;
  skillId: SkillId;
  dependencies: SkillId[];
  /** Execution mode relative to dependencies */
  mode: 'serial' | 'parallel';
  retryCount: number;
  timeoutMs: number;
}

/** Execution plan produced by the orchestrator */
export interface ExecutionPlan {
  requestId: string;
  scenario: ScenarioType;
  nodes: SkillNode[];
  /** Topologically sorted layers for parallel execution */
  layers: SkillNode[][];
  totalEstimatedDuration: number;
}

/** Final orchestration result */
export interface OrchestrationResult {
  requestId: string;
  scenario: ScenarioType;
  success: boolean;
  totalDurationMs: number;
  primaryOutput: string;
  artifacts: Map<SkillId, SkillOutput>;
  distributionStatus?: DistributionStatus[];
  error?: string;
}

export interface DistributionStatus {
  platform: string;
  success: boolean;
  url?: string;
  error?: string;
}

export interface OrchestratorConfig {
  maxConcurrency: number;
  defaultTimeoutMs: number;
  maxRetries: number;
  enableTTS: boolean;
  enableImageGen: boolean;
  llmProvider: 'openai' | 'anthropic' | 'azure';
  llmModel: string;
}

export const DEFAULT_CONFIG: OrchestratorConfig = {
  maxConcurrency: 3,
  defaultTimeoutMs: 120_000,
  maxRetries: 2,
  enableTTS: false,
  enableImageGen: true,
  llmProvider: 'openai',
  llmModel: 'gpt-4o',
};

// ============================================================
// Platform definitions
// ============================================================

export enum Platform {
  WECHAT = 'wechat',
  XIAOHONGSHU = 'xiaohongshu',
  DOUYIN = 'douyin',
  BILIBILI = 'bilibili',
  ZHIHU = 'zhihu',
  TOUTIAO = 'toutiao',
  WEIBO = 'weibo',
  LINKEDIN = 'linkedin',
  SUBSTACK = 'substack',
  MEDIUM = 'medium',
}

export const PLATFORM_LABELS: Record<Platform, string> = {
  [Platform.WECHAT]: '微信公众号',
  [Platform.XIAOHONGSHU]: '小红书',
  [Platform.DOUYIN]: '抖音',
  [Platform.BILIBILI]: 'B站',
  [Platform.ZHIHU]: '知乎',
  [Platform.TOUTIAO]: '今日头条',
  [Platform.WEIBO]: '微博',
  [Platform.LINKEDIN]: 'LinkedIn',
  [Platform.SUBSTACK]: 'Substack',
  [Platform.MEDIUM]: 'Medium',
};
