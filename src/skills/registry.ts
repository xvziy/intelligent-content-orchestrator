import { ExecutionContext, Skill, SkillId, SkillOutput } from '../types/index';

// ============================================================
// All skill implementations
// Each skill encapsulates a specific capability in the chain.
// In production, these would call real APIs (LLM, Pexels, ElevenLabs, etc.)
// ============================================================

function ok(skillId: SkillId, data: unknown, durationMs = 0): SkillOutput {
  return { skillId, success: true, data, metrics: { durationMs } };
}

function err(skillId: SkillId, error: string): SkillOutput {
  return { skillId, success: false, data: null, error };
}

// ---- Fetching & Extraction ----

export const fetchWebpageSkill: Skill = {
  id: SkillId.FETCH_WEBPAGE,
  name: '抓取网页',
  description: 'Fetch webpage content from URL',
  producesOutput: true,
  estimatedDuration: 3000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const url = ctx.request.rawInput.match(/https?:\/\/[^\s]+/)?.[0];
    if (!url) return err(SkillId.FETCH_WEBPAGE, 'No URL found in input');
    // In production: axios.get(url) → cheerio/jSDOM
    ctx.sharedState.set('fetchedUrl', url);
    return ok(SkillId.FETCH_WEBPAGE, { url, title: '(fetched title)', html: '<html>…</html>' }, 1500);
  },
};

export const extractContentSkill: Skill = {
  id: SkillId.EXTRACT_CONTENT,
  name: '提取正文',
  description: 'Extract article body from HTML, PDF, or raw text',
  producesOutput: true,
  estimatedDuration: 2000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const raw = ctx.artifacts.get(SkillId.FETCH_WEBPAGE);
    const text = ctx.sharedState.get('rawText') || (raw?.data as any)?.html || ctx.request.rawInput;
    // In production: LLM call to extract structured content
    const cleanText = text.replace(/<[^>]*>/g, '').substring(0, 10000);
    ctx.sharedState.set('cleanText', cleanText);
    return ok(SkillId.EXTRACT_CONTENT, { text: cleanText, wordCount: cleanText.split(/\s+/).length }, 1000);
  },
};

export const rewriteArticleSkill: Skill = {
  id: SkillId.REWRITE_ARTICLE,
  name: '改写文章',
  description: 'Rewrite content for target style and tone',
  producesOutput: true,
  estimatedDuration: 8000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const text = ctx.sharedState.get('cleanText') as string || '';
    // In production: LLM call
    const rewritten = `# ${ctx.sharedState.get('title') || '改写文章'}\n\n${text.substring(0, 500)}\n\n[AI 改写完成]`;
    ctx.sharedState.set('rewrittenText', rewritten);
    return ok(SkillId.REWRITE_ARTICLE, { content: rewritten }, 5000);
  },
};

export const formatOutputSkill: Skill = {
  id: SkillId.FORMAT_OUTPUT,
  name: '格式排版',
  description: 'Apply formatting, styling, and export to target format',
  producesOutput: true,
  estimatedDuration: 2000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const text = ctx.sharedState.get('rewrittenText') as string || ctx.sharedState.get('cleanText') as string || '';
    const formatted = `---\ntitle: ${ctx.sharedState.get('title') || '无标题'}\n---\n\n${text}\n\n---\n排版引擎 · Intelligent Content Orchestrator\n`;
    ctx.sharedState.set('formattedOutput', formatted);
    return ok(SkillId.FORMAT_OUTPUT, { content: formatted, format: 'markdown' }, 500);
  },
};

// ---- Image-related ----

export const analyzeContentSkill: Skill = {
  id: SkillId.ANALYZE_CONTENT,
  name: '内容分析',
  description: 'Analyze content to extract themes, keywords, and visual suggestions',
  producesOutput: true,
  estimatedDuration: 5000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const input = ctx.request.rawInput.substring(0, 2000);
    const themes = ['technology', 'nature', 'business', 'lifestyle']; // In production: LLM extract
    ctx.sharedState.set('themes', themes);
    ctx.sharedState.set('keywords', ['AI', 'automation', 'content']);
    return ok(SkillId.ANALYZE_CONTENT, { themes, keywords: ['AI', 'automation'] }, 3000);
  },
};

export const searchImagesSkill: Skill = {
  id: SkillId.SEARCH_IMAGES,
  name: '搜索图片',
  description: 'Search stock photo libraries for relevant images',
  producesOutput: true,
  estimatedDuration: 3000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const keywords = ctx.sharedState.get('keywords') as string[] || ['nature'];
    // In production: Pexels API / Unsplash API
    const images = keywords.map((kw, i) => ({
      url: `https://images.pexels.com/photos/${1000 + i}/pexels-photo-${1000 + i}.jpeg`,
      alt: kw,
      id: `${1000 + i}`,
    }));
    ctx.sharedState.set('imageCandidates', images);
    return ok(SkillId.SEARCH_IMAGES, { images, source: 'pexels' }, 2000);
  },
};

export const matchImagesSkill: Skill = {
  id: SkillId.MATCH_IMAGES,
  name: '图片匹配',
  description: 'Match the best images to content sections',
  producesOutput: true,
  estimatedDuration: 2000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const images = ctx.sharedState.get('imageCandidates') as any[] || [];
    const matched = images.map((img, i) => ({ ...img, section: `section-${i}`, confidence: 0.85 }));
    ctx.sharedState.set('matchedImages', matched);
    return ok(SkillId.MATCH_IMAGES, { matches: matched }, 1000);
  },
};

export const generateImageSkill: Skill = {
  id: SkillId.GENERATE_IMAGE,
  name: '生成图片',
  description: 'Generate custom images via AI (DALL-E / Stable Diffusion / Gemini)',
  producesOutput: true,
  estimatedDuration: 10000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const themes = ctx.sharedState.get('themes') as string[] | undefined;
    const prompt = themes?.[0] || 'a beautiful landscape';
    // In production: call image generation API
    const imageUrl = `https://images.pexels.com/photos/1100/pexels-photo-1100.jpeg`;
    ctx.sharedState.set('generatedImage', imageUrl);
    return ok(SkillId.GENERATE_IMAGE, { url: imageUrl, prompt }, 8000);
  },
};

export const designLayoutSkill: Skill = {
  id: SkillId.DESIGN_LAYOUT,
  name: '版面设计',
  description: 'Design visual layout for posts (cover, card, carousel)',
  producesOutput: true,
  estimatedDuration: 3000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const images = ctx.sharedState.get('matchedImages') as any[] || [];
    const layout = { type: 'carousel', slides: images.length, template: 'grace-theme' };
    ctx.sharedState.set('layout', layout);
    return ok(SkillId.DESIGN_LAYOUT, layout, 1500);
  },
};

// ---- Text/LLM Skills ----

export const summarizeTextSkill: Skill = {
  id: SkillId.SUMMARIZE_TEXT,
  name: '文本摘要',
  description: 'Generate concise summary of long text',
  producesOutput: true,
  estimatedDuration: 6000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const text = ctx.sharedState.get('cleanText') as string || ctx.request.rawInput.substring(0, 5000);
    const summary = `【摘要】\n${text.substring(0, 300)}...\n\n核心要点：\n1. AI 驱动的内容编排\n2. 多智能体并行执行\n3. 全链路自动化交付`;
    ctx.sharedState.set('summary', summary);
    return ok(SkillId.SUMMARIZE_TEXT, { summary, keyPoints: ['AI orchestration', 'multi-agent', 'automation'] }, 4000);
  },
};

export const writeCopySkill: Skill = {
  id: SkillId.WRITE_COPY,
  name: '文案创作',
  description: 'Write compelling copy in target style',
  producesOutput: true,
  estimatedDuration: 8000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const themes = ctx.sharedState.get('themes') as string[] || [];
    const copy = `# ${themes[0] || '内容'} 的魅力\n\n在这个数字化时代，${themes.join('、')}正在改变我们的生活方式...\n\n[AI 生成的文案内容]`;
    ctx.sharedState.set('copyText', copy);
    return ok(SkillId.WRITE_COPY, { content: copy, tone: 'professional' }, 5000);
  },
};

export const generateScriptSkill: Skill = {
  id: SkillId.GENERATE_SCRIPT,
  name: '生成脚本',
  description: 'Generate video/storyboard script',
  producesOutput: true,
  estimatedDuration: 7000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const themes = ctx.sharedState.get('themes') as string[] | undefined;
    const topic = themes?.[0] || 'general';
    const script = {
      title: `${topic} 探索之旅`,
      scenes: [
        { time: '0:00-0:15', type: '开场', content: '引人入胜的开场白', duration: 15 },
        { time: '0:15-1:00', type: '主体', content: '核心内容展开', duration: 45 },
        { time: '1:00-1:15', type: '结尾', content: '总结与行动号召', duration: 15 },
      ],
    };
    ctx.sharedState.set('script', script);
    return ok(SkillId.GENERATE_SCRIPT, script, 5000);
  },
};

export const keywordResearchSkill: Skill = {
  id: SkillId.KEYWORD_RESEARCH,
  name: '关键词研究',
  description: 'Research and extract SEO keywords from topic',
  producesOutput: true,
  estimatedDuration: 4000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const input = ctx.request.rawInput.substring(0, 500);
    const keywords = {
      primary: ['content orchestration', 'AI content', 'automation'],
      secondary: ['multi-agent', 'workflow automation', 'content pipeline'],
      longTail: ['how to automate content creation', 'AI content orchestration platform'],
    };
    ctx.sharedState.set('seoKeywords', keywords);
    return ok(SkillId.KEYWORD_RESEARCH, keywords, 2500);
  },
};

export const extractKeyPointsSkill: Skill = {
  id: SkillId.EXTRACT_KEY_POINTS,
  name: '提取要点',
  description: 'Extract key points and insights from text',
  producesOutput: true,
  estimatedDuration: 4000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const text = ctx.sharedState.get('cleanText') as string || ctx.request.rawInput.substring(0, 5000);
    const points = [
      { priority: 'high', content: text.substring(0, 100) },
      { priority: 'medium', content: 'Second key observation...' },
    ];
    ctx.sharedState.set('keyPoints', points);
    return ok(SkillId.EXTRACT_KEY_POINTS, { points }, 3000);
  },
};

export const organizeContentSkill: Skill = {
  id: SkillId.ORGANIZE_CONTENT,
  name: '内容组织',
  description: 'Organize scattered content into a logical structure',
  producesOutput: true,
  estimatedDuration: 4000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const points = ctx.sharedState.get('keyPoints') as any[] || [];
    const outline = [
      { section: '引言', content: '背景介绍' },
      { section: '主体', content: points.map((p: any) => p.content).join('\n') },
      { section: '结论', content: '总结与展望' },
    ];
    ctx.sharedState.set('outline', outline);
    return ok(SkillId.ORGANIZE_CONTENT, { outline }, 3000);
  },
};

// ---- Specialized Skills ----

export const downloadPdfSkill: Skill = {
  id: SkillId.DOWNLOAD_PDF,
  name: '下载PDF',
  description: 'Download PDF from URL and extract text',
  producesOutput: true,
  estimatedDuration: 5000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const url = ctx.request.rawInput.match(/https?:\/\/[^\s]+\.pdf/i)?.[0] ||
                ctx.request.rawInput.match(/https?:\/\/[^\s]+/)?.[0];
    if (!url) return err(SkillId.DOWNLOAD_PDF, 'No PDF URL found');
    // In production: download PDF → pdf-parse → extract text
    const mockPdfText = `Abstract: This paper presents a novel approach to content orchestration...\n\nIntroduction\n...\n\nConclusion\n...`;
    ctx.sharedState.set('pdfText', mockPdfText);
    ctx.sharedState.set('title', 'A Novel Approach to Content Orchestration');
    return ok(SkillId.DOWNLOAD_PDF, { url, pages: 10, text: mockPdfText }, 3000);
  },
};

export const generatePodcastSkill: Skill = {
  id: SkillId.GENERATE_PODCAST,
  name: '生成播客',
  description: 'Generate podcast dialogue script from summary content',
  producesOutput: true,
  estimatedDuration: 8000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const summary = ctx.sharedState.get('summary') as string || '';
    const podcast = {
      title: '论文深读',
      host: 'AI 主持人',
      guests: ['AI 嘉宾'],
      dialogue: [
        { speaker: '主持人', text: `欢迎收听本期节目，今天我们来聊聊：${summary.substring(0, 100)}` },
        { speaker: '嘉宾', text: '这是一个非常有意思的课题，我来分享一些深入见解。' },
        { speaker: '主持人', text: '听起来很棒，让我们深入探讨一下核心发现。' },
      ],
    };
    ctx.sharedState.set('podcastScript', podcast);
    return ok(SkillId.GENERATE_PODCAST, podcast, 6000);
  },
};

export const ttsSynthesisSkill: Skill = {
  id: SkillId.TTS_SYNTHESIS,
  name: '语音合成',
  description: 'Convert text to natural speech using TTS',
  producesOutput: true,
  estimatedDuration: 15000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const podcast = ctx.sharedState.get('podcastScript') as any;
    if (!podcast) return err(SkillId.TTS_SYNTHESIS, 'No podcast script available');
    // In production: ElevenLabs / OpenAI TTS API
    const audioUrl = 'https://example.com/generated-podcast.mp3';
    ctx.sharedState.set('audioUrl', audioUrl);
    return ok(SkillId.TTS_SYNTHESIS, { url: audioUrl, duration: 360, format: 'mp3' }, 10000);
  },
};

export const transcribeAudioSkill: Skill = {
  id: SkillId.TRANSRIBE_AUDIO,
  name: '音频转写',
  description: 'Transcribe audio to text (Whisper / other ASR)',
  producesOutput: true,
  estimatedDuration: 12000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const mediaUrl = ctx.request.mediaUrls?.[0];
    if (!mediaUrl) return err(SkillId.TRANSRIBE_AUDIO, 'No audio URL provided');
    const transcript = '这是语音转写的文本内容... 今天我们来讨论一个重要的话题。';
    ctx.sharedState.set('transcript', transcript);
    return ok(SkillId.TRANSRIBE_AUDIO, { transcript, duration: 300 }, 8000);
  },
};

export const analyzeDataSkill: Skill = {
  id: SkillId.ANALYZE_DATA,
  name: '数据分析',
  description: 'Analyze structured data and extract insights',
  producesOutput: true,
  estimatedDuration: 5000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const insights = {
      metrics: { total: 1000, growth: '15%', avg: 42 },
      trends: ['增长趋势', '季节性波动', '用户偏好变化'],
      recommendations: ['优化A', '改进B', '扩展C'],
    };
    ctx.sharedState.set('dataInsights', insights);
    return ok(SkillId.ANALYZE_DATA, insights, 3500);
  },
};

export const generateChartsSkill: Skill = {
  id: SkillId.GENERATE_CHARTS,
  name: '生成图表',
  description: 'Generate data visualization charts (ECharts / Vega-Lite)',
  producesOutput: true,
  estimatedDuration: 4000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const insights = ctx.sharedState.get('dataInsights') as any || {};
    const charts = [
      { type: 'bar', title: '增长趋势', data: [10, 20, 30, 40, 50], spec: '{}' },
      { type: 'pie', title: '分布情况', data: [{ name: 'A', value: 30 }, { name: 'B', value: 70 }] },
    ];
    ctx.sharedState.set('charts', charts);
    return ok(SkillId.GENERATE_CHARTS, { charts }, 2000);
  },
};

// ---- Distribution Skills ----

export const adaptFormatSkill: Skill = {
  id: SkillId.ADAPT_FORMAT,
  name: '格式适配',
  description: 'Adapt content format for different platforms',
  producesOutput: true,
  estimatedDuration: 3000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const text = ctx.sharedState.get('rewrittenText') as string || '';
    const targets = ctx.request.platformTargets || ['wechat', 'xiaohongshu'];
    const adapted: Record<string, string> = {};
    for (const t of targets) {
      adapted[t] = `[${t} 适配版]\n${text.substring(0, 300)}`;
    }
    ctx.sharedState.set('adaptedContent', adapted);
    return ok(SkillId.ADAPT_FORMAT, { platforms: targets, adapted }, 2000);
  },
};

export const platformOptimizeSkill: Skill = {
  id: SkillId.PLATFORM_OPTIMIZE,
  name: '平台优化',
  description: 'Optimize content per platform algorithm best practices',
  producesOutput: true,
  estimatedDuration: 3000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const adapted = ctx.sharedState.get('adaptedContent') as Record<string, string> || {};
    const optimized: Record<string, string> = {};
    for (const [platform, content] of Object.entries(adapted)) {
      optimized[platform] = `${content}\n\n[${platform} SEO 优化标签]`;
    }
    ctx.sharedState.set('optimizedContent', optimized);
    return ok(SkillId.PLATFORM_OPTIMIZE, { platforms: Object.keys(optimized) }, 1500);
  },
};

export const publishContentSkill: Skill = {
  id: SkillId.PUBLISH_CONTENT,
  name: '内容发布',
  description: 'Publish content to target platforms via API',
  producesOutput: true,
  estimatedDuration: 5000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const optimized = ctx.sharedState.get('optimizedContent') as Record<string, string> || {};
    const results = Object.keys(optimized).map(platform => ({
      platform,
      success: true,
      url: `https://${platform}.com/published/123`,
    }));
    ctx.sharedState.set('publishResults', results);
    return ok(SkillId.PUBLISH_CONTENT, { results }, 3000);
  },
};

// ---- Composition & Meta Skills ----

export const composeArticleSkill: Skill = {
  id: SkillId.COMPOSE_ARTICLE,
  name: '文章合成',
  description: 'Compose final article from multiple components',
  producesOutput: true,
  estimatedDuration: 3000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const text = ctx.sharedState.get('rewrittenText') as string || ctx.sharedState.get('copyText') as string || '';
    const images = ctx.sharedState.get('matchedImages') as any[] || [];
    let article = text;
    if (images.length > 0) {
      article += '\n\n## 配图\n\n';
      for (const img of images) {
        article += `![${img.alt}](${img.url})\n\n`;
      }
    }
    ctx.sharedState.set('composedArticle', article);
    return ok(SkillId.COMPOSE_ARTICLE, { content: article }, 1500);
  },
};

export const formatPostSkill: Skill = {
  id: SkillId.FORMAT_POST,
  name: '帖子排版',
  description: 'Format post with layout, tags, and visual structure',
  producesOutput: true,
  estimatedDuration: 2000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const copy = ctx.sharedState.get('copyText') as string || '';
    const layout = ctx.sharedState.get('layout') as any || {};
    const hashtags = ctx.sharedState.get('hashtags') as string[] || [];
    const post = `${copy}\n\n${hashtags.map(t => `#${t}`).join(' ')}\n\n[排版: ${layout.template || 'default'}]`;
    ctx.sharedState.set('formattedPost', post);
    return ok(SkillId.FORMAT_POST, { content: post }, 1000);
  },
};

export const analyzeTopicSkill: Skill = {
  id: SkillId.ANALYZE_TOPIC,
  name: '话题分析',
  description: 'Analyze topic for angles, audience, and content strategy',
  producesOutput: true,
  estimatedDuration: 4000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const analysis = {
      topic: ctx.request.rawInput.substring(0, 100),
      angles: ['技术视角', '用户视角', '行业视角'],
      targetAudience: ['开发者', '产品经理', '内容创作者'],
      recommendedFormat: 'tutorial',
    };
    ctx.sharedState.set('topicAnalysis', analysis);
    return ok(SkillId.ANALYZE_TOPIC, analysis, 2500);
  },
};

export const generateHashtagsSkill: Skill = {
  id: SkillId.GENERATE_HASHTAGS,
  name: '生成标签',
  description: 'Generate trending and relevant hashtags',
  producesOutput: true,
  estimatedDuration: 2000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const tags = ['AI', '内容创作', '自动化', '效率提升', '技术分享', '数字化转型'];
    ctx.sharedState.set('hashtags', tags);
    return ok(SkillId.GENERATE_HASHTAGS, { hashtags: tags }, 1000);
  },
};

export const designTemplateSkill: Skill = {
  id: SkillId.DESIGN_TEMPLATE,
  name: '模板设计',
  description: 'Design email or document template',
  producesOutput: true,
  estimatedDuration: 4000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const template = {
      name: 'newsletter-grace',
      html: '<!DOCTYPE html><html><head><style>body{font-family:sans-serif;line-height:1.8}</style></head><body>{{content}}</body></html>',
      preview: 'Grace newsletter template',
    };
    ctx.sharedState.set('template', template);
    return ok(SkillId.DESIGN_TEMPLATE, template, 2000);
  },
};

export const defineInteractionSkill: Skill = {
  id: SkillId.DEFINE_INTERACTION,
  name: '定义互动',
  description: 'Define interactive content structure (quiz, poll, survey)',
  producesOutput: true,
  estimatedDuration: 4000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const interaction = {
      type: 'quiz',
      title: '知识测验',
      questions: [
        { id: 'q1', text: '什么是内容编排？', options: ['A', 'B', 'C', 'D'], answer: 'A' },
        { id: 'q2', text: 'AI 如何帮助内容创作？', options: ['A', 'B', 'C', 'D'], answer: 'B' },
      ],
    };
    ctx.sharedState.set('interaction', interaction);
    return ok(SkillId.DEFINE_INTERACTION, interaction, 2500);
  },
};

export const packageContentSkill: Skill = {
  id: SkillId.PACKAGE_CONTENT,
  name: '内容打包',
  description: 'Package interactive content for delivery (HTML5 bundle)',
  producesOutput: true,
  estimatedDuration: 3000,
  async execute(ctx: ExecutionContext): Promise<SkillOutput> {
    const interaction = ctx.sharedState.get('interaction') as any || {};
    const pkg = {
      format: 'html5',
      bundle: `<div class="interactive">${JSON.stringify(interaction)}</div>`,
      size: '45kb',
    };
    ctx.sharedState.set('package', pkg);
    return ok(SkillId.PACKAGE_CONTENT, pkg, 2000);
  },
};
