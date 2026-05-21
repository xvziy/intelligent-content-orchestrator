import { ScenarioType, UserRequest, IntentResult, SCENARIO_LABELS } from '../../types/index';
import { SCENARIO_DEFINITIONS, ScenarioDefinition } from '../../types/scenarios';

// ============================================================
// Keyword-based fallback classifier
// Works without any LLM dependency — pure pattern matching
// ============================================================

/** Compute a relevance score for a scenario against user input */
function scoreScenario(def: ScenarioDefinition, input: string): number {
  const lower = input.toLowerCase();
  let score = 0;

  for (const kw of def.keywords) {
    if (lower.includes(kw.toLowerCase())) {
      score += 10;
    }
  }

  // URL detection bonuses
  if (lower.includes('http') || lower.includes('.com') || lower.includes('.org') || lower.includes('.pdf')) {
    if (def.type === ScenarioType.WEBPAGE_TO_ARTICLE || def.type === ScenarioType.PAPER_SUMMARY_PODCAST) {
      score += 5;
    }
  }

  // Platform name bonuses
  const platformSignals: Record<string, ScenarioType[]> = {
    '小红书': [ScenarioType.XIAOHONGSHU_GROWTH],
    '公众号': [ScenarioType.WEBPAGE_TO_ARTICLE, ScenarioType.MULTI_PLATFORM_DISTRIBUTION],
    '抖音': [ScenarioType.VIDEO_SCRIPT],
    '微博': [ScenarioType.SOCIAL_MEDIA_COPY],
    '知乎': [ScenarioType.SOCIAL_MEDIA_COPY],
    '播客': [ScenarioType.PAPER_SUMMARY_PODCAST],
    '邮件': [ScenarioType.EMAIL_NEWSLETTER],
  };

  for (const [signal, scenarios] of Object.entries(platformSignals)) {
    if (lower.includes(signal) && scenarios.includes(def.type)) {
      score += 8;
    }
  }

  return score;
}

export function classifyByKeyword(request: UserRequest): IntentResult | null {
  const input = request.rawInput;

  const scored = SCENARIO_DEFINITIONS
    .map(def => ({
      def,
      score: scoreScenario(def, input),
    }))
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) return null;

  const best = scored[0];
  const totalScore = scored.reduce((sum, s) => sum + s.score, 0);

  return {
    scenario: best.def.type,
    confidence: totalScore > 0 ? Math.min(best.score / totalScore, 0.85) : 0,
    input: request,
    extractedParams: {
      matchedKeywords: best.def.keywords.filter(kw => input.toLowerCase().includes(kw.toLowerCase())),
    },
    classificationMethod: 'keyword',
  };
}
