import { ScenarioType, UserRequest, IntentResult, SCENARIO_LABELS } from '../../types/index';

// ============================================================
// LLM-based intent classifier
// Uses an LLM to classify user intent into one of 14 scenarios.
// In production, this calls the actual LLM API.
// ============================================================

const CLASSIFICATION_PROMPT = `你是一个意图识别路由器。请分析用户输入，判断其属于以下哪种创作场景。

场景列表：
1. webpage_to_article - 网页转文章：用户提供URL链接，需要抓取网页并转为文章
2. text_image_pairing - 图文配图：需要为文章匹配图片或生成配图
3. xiaohongshu_growth - 小红书种草：生成小红书风格的种草文案和配图
4. multi_platform_distribution - 多平台分发：需要将内容分发到多个平台
5. paper_summary_podcast - 论文摘要播客：论文PDF链接 → 摘要 → 播客
6. video_script - 视频脚本：生成短视频或长视频拍摄脚本
7. social_media_copy - 社交媒体文案：生成社交媒体平台文案
8. email_newsletter - 邮件通讯：编写邮件通讯稿
9. seo_article - SEO文章：关键词优化文章
10. product_description - 产品描述：电商产品详情页文案
11. news_aggregation - 新闻聚合：多源新闻抓取汇总
12. interview_to_article - 访谈转文章：音频/文字访谈 → 文章
13. data_visualization_article - 数据可视化文章：数据分析 → 图表 → 报告
14. interactive_content - 互动内容：生成测验/投票/问卷

请只返回JSON格式：
{ "scenario": "scenario_type", "confidence": 0.95, "params": { ... } }`;

export interface LLMClassificationResult {
  scenario: ScenarioType;
  confidence: number;
  params: Record<string, unknown>;
}

/**
 * In production: calls OpenAI / Anthropic / Azure endpoint.
 * This mock simulates a high-confidence result for demo/testing.
 */
export async function classifyByLLM(request: UserRequest): Promise<IntentResult | null> {
  if (!process.env.OPENAI_API_KEY && !process.env.ANTHROPIC_API_KEY) {
    return null; // No LLM configured → fall back to keyword
  }

  const provider = process.env.LLM_PROVIDER || 'openai';

  try {
    // ---- Production LLM call ----
    // const response = await fetch('https://api.openai.com/v1/chat/completions', {
    //   method: 'POST',
    //   headers: {
    //     'Content-Type': 'application/json',
    //     'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
    //   },
    //   body: JSON.stringify({
    //     model: process.env.LLM_MODEL || 'gpt-4o',
    //     messages: [
    //       { role: 'system', content: CLASSIFICATION_PROMPT },
    //       { role: 'user', content: request.rawInput },
    //     ],
    //     response_format: { type: 'json_object' },
    //   }),
    // });
    // const data = await response.json();
    // const result: LLMClassificationResult = JSON.parse(data.choices[0].message.content);

    // ---- For now, simulate with keyword analysis ----
    // In a real system, this would be the LLM call above
    const input = request.rawInput.toLowerCase();

    let scenario = ScenarioType.WEBPAGE_TO_ARTICLE;
    let confidence = 0.7;

    if (input.includes('论文') || input.includes('paper') || input.includes('pdf') || input.includes('播客')) {
      scenario = ScenarioType.PAPER_SUMMARY_PODCAST;
      confidence = 0.92;
    } else if (input.includes('小红书') || input.includes('种草')) {
      scenario = ScenarioType.XIAOHONGSHU_GROWTH;
      confidence = 0.95;
    } else if (input.includes('分发') || input.includes('多平台') || input.includes('同步')) {
      scenario = ScenarioType.MULTI_PLATFORM_DISTRIBUTION;
      confidence = 0.90;
    } else if (input.includes('视频') || input.includes('脚本')) {
      scenario = ScenarioType.VIDEO_SCRIPT;
      confidence = 0.88;
    } else if (input.includes('配图') || input.includes('封面') || input.includes('图片')) {
      scenario = ScenarioType.TEXT_IMAGE_PAIRING;
      confidence = 0.85;
    } else if (input.includes('http') || input.includes('链接') || input.includes('网页')) {
      scenario = ScenarioType.WEBPAGE_TO_ARTICLE;
      confidence = 0.80;
    }

    return {
      scenario,
      confidence,
      input: request,
      extractedParams: { llmProvider: provider, model: process.env.LLM_MODEL || 'default' },
      classificationMethod: 'llm',
    };
  } catch (error) {
    console.error('[LLM Classifier] Error:', error);
    return null;
  }
}
