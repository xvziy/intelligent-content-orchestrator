import { ScenarioType, UserRequest, IntentResult } from '../types/index';
import { classifyByLLM } from './classifiers/llm-classifier';
import { classifyByKeyword } from './classifiers/keyword-classifier';

// ============================================================
// Intent Recognition Router
//
// Strategy: Try LLM first (if configured), fall back to keyword
// matching, then to a default if both fail.
// ============================================================

export class IntentRouter {
  /**
   * Classify user input into one of 14 creation scenarios.
   * Returns the best-guess scenario with confidence score.
   */
  async classify(request: UserRequest): Promise<IntentResult> {
    // Strategy 1: LLM classification (highest accuracy)
    if (process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY) {
      try {
        const llmResult = await classifyByLLM(request);
        if (llmResult && llmResult.confidence >= 0.6) {
          console.log(`[Router] LLM classified: ${llmResult.scenario} (confidence: ${llmResult.confidence})`);
          return llmResult;
        }
      } catch (e) {
        console.warn('[Router] LLM classification failed, falling back to keywords');
      }
    }

    // Strategy 2: Keyword-based classification (no LLM needed)
    const keywordResult = classifyByKeyword(request);
    if (keywordResult && keywordResult.confidence >= 0.3) {
      console.log(`[Router] Keyword classified: ${keywordResult.scenario} (confidence: ${keywordResult.confidence})`);
      return keywordResult;
    }

    // Strategy 3: Default fallback
    console.log('[Router] No strong match, defaulting to webpage_to_article');
    return {
      scenario: ScenarioType.WEBPAGE_TO_ARTICLE,
      confidence: 0.3,
      input: request,
      extractedParams: {},
      classificationMethod: 'default',
    };
  }

  /**
   * Batch classify multiple requests
   */
  async batchClassify(requests: UserRequest[]): Promise<IntentResult[]> {
    return Promise.all(requests.map(r => this.classify(r)));
  }
}
