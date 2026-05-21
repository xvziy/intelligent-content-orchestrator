import { ExecutionContext, SkillNode, SkillOutput } from '../../types/index';
import { getSkill } from '../../types/skills';

// ============================================================
// Base Agent
// Wraps a single skill execution with timeout, retry, metrics.
// ============================================================

export interface AgentResult {
  nodeId: string;
  skillId: string;
  success: boolean;
  output: SkillOutput;
  durationMs: number;
  retries: number;
}

export async function executeSkillNode(
  node: SkillNode,
  context: ExecutionContext,
): Promise<AgentResult> {
  const skill = getSkill(node.skillId);
  const start = Date.now();
  let lastError: Error | undefined;

  for (let attempt = 0; attempt <= node.retryCount; attempt++) {
    try {
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(`Timeout after ${node.timeoutMs}ms`)), node.timeoutMs),
      );

      const output = await Promise.race([
        skill.execute(context),
        timeoutPromise,
      ]);

      const duration = Date.now() - start;

      // Store in artifacts
      context.artifacts.set(node.skillId, output);

      console.log(`[Agent] ${node.skillId} → ${output.success ? 'OK' : 'FAIL'} (${duration}ms, attempt ${attempt + 1})`);

      return {
        nodeId: node.id,
        skillId: node.skillId,
        success: output.success,
        output,
        durationMs: duration,
        retries: attempt,
      };
    } catch (error) {
      lastError = error as Error;
      console.warn(`[Agent] ${node.skillId} attempt ${attempt + 1} failed: ${(error as Error).message}`);

      if (attempt < node.retryCount) {
        const backoff = Math.pow(2, attempt) * 1000;
        await new Promise(r => setTimeout(r, backoff));
      }
    }
  }

  const duration = Date.now() - start;
  const errorOutput: SkillOutput = {
    skillId: node.skillId,
    success: false,
    data: null,
    error: lastError?.message || 'Unknown error',
    metrics: { durationMs: duration },
  };
  context.artifacts.set(node.skillId, errorOutput);

  return {
    nodeId: node.id,
    skillId: node.skillId,
    success: false,
    output: errorOutput,
    durationMs: duration,
    retries: node.retryCount,
  };
}
