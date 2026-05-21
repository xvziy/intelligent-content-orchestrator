import {
  ExecutionContext,
  ExecutionPlan,
  OrchestrationResult,
  OrchestratorConfig,
  UserRequest,
  IntentResult,
  DEFAULT_CONFIG,
  SkillId,
} from '../types/index';
import { executeSkillNode, AgentResult } from './agents/base-agent';

// ============================================================
// Multi-Agent Execution Engine
//
// Executes a layered execution plan:
// - All nodes within a layer run in PARALLEL (no dependencies between them)
// - Layers run in SERIAL (layer N must complete before layer N+1 starts)
// - Each skill node has timeout + retry built in
// ============================================================

export class ExecutionEngine {
  private config: OrchestratorConfig;

  constructor(config: Partial<OrchestratorConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * Execute a full plan and return aggregated results.
   */
  async execute(
    plan: ExecutionPlan,
    request: UserRequest,
    intent: IntentResult,
  ): Promise<OrchestrationResult> {
    const startTime = Date.now();

    const context: ExecutionContext = {
      requestId: plan.requestId,
      request,
      intent,
      artifacts: new Map(),
      config: this.config,
      sharedState: new Map(),
    };

    const results: AgentResult[] = [];

    console.log(`\n[Engine] Executing plan: ${plan.nodes.length} skills, ${plan.layers.length} layers`);
    console.log(`[Engine] Max concurrency: ${this.config.maxConcurrency}\n`);

    // Execute layer by layer
    for (let i = 0; i < plan.layers.length; i++) {
      const layer = plan.layers[i];
      console.log(`[Engine] Layer ${i}/${plan.layers.length - 1} (${layer.length} skill(s))`);

      if (layer.length === 1) {
        // Serial execution
        const result = await executeSkillNode(layer[0], context);
        results.push(result);
      } else {
        // Parallel execution (with concurrency limit)
        const concurrency = Math.min(this.config.maxConcurrency, layer.length);
        const chunks = chunkArray(layer, concurrency);

        for (const chunk of chunks) {
          const chunkResults = await Promise.all(
            chunk.map(node => executeSkillNode(node, context)),
          );
          results.push(...chunkResults);
        }
      }
    }

    const totalDuration = Date.now() - startTime;

    // Determine primary output — last successful non-empty output
    const primaryOutput = this.extractPrimaryOutput(context);

    // Check for distribution results
    const distributionStatus = context.sharedState.get('publishResults') as any[] | undefined;

    const success = results.some(r => r.success);

    console.log(`\n[Engine] Done in ${totalDuration}ms`);
    console.log(`[Engine] ${results.filter(r => r.success).length}/${results.length} skills succeeded`);

    return {
      requestId: plan.requestId,
      scenario: intent.scenario,
      success,
      totalDurationMs: totalDuration,
      primaryOutput,
      artifacts: context.artifacts,
      distributionStatus: distributionStatus?.map((d: any) => ({
        platform: d.platform,
        success: d.success,
        url: d.url,
      })),
    };
  }

  private extractPrimaryOutput(context: ExecutionContext): string {
    // Prefer formatted output
    const formatted = context.sharedState.get('formattedOutput') as string;
    if (formatted) return formatted;

    const post = context.sharedState.get('formattedPost') as string;
    if (post) return post;

    const article = context.sharedState.get('composedArticle') as string;
    if (article) return article;

    const copy = context.sharedState.get('copyText') as string;
    if (copy) return copy;

    // Fallback: concatenate all text artifact content
    let combined = '';
    for (const [, output] of context.artifacts) {
      if (output.success && typeof output.data === 'object' && output.data !== null) {
        const d = output.data as Record<string, unknown>;
        if (typeof d.content === 'string') combined += d.content + '\n\n';
      }
    }
    return combined || '内容生产完成（无文本输出）';
  }
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    result.push(arr.slice(i, i + size));
  }
  return result;
}
