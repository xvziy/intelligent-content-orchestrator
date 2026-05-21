import { ScenarioType, ExecutionPlan, SkillNode } from '../types/index';
import { getScenarioDefinition } from '../types/scenarios';
import { buildExecutionPlan } from './dependency-graph';

// ============================================================
// Skill Chain Orchestrator
//
// Maps an IntentResult to an execution plan by:
// 1. Looking up the scenario definition
// 2. Building the DAG dependency graph
// 3. Producing a layered execution plan for the engine
// ============================================================

export class SkillChainOrchestrator {
  /**
   * Generate an execution plan from a scenario type.
   */
  plan(requestId: string, scenario: ScenarioType): ExecutionPlan {
    const def = getScenarioDefinition(scenario);
    const plan = buildExecutionPlan(requestId, def);

    console.log(`[Orchestrator] Built plan for "${def.label}":`);
    console.log(`  → ${plan.nodes.length} skills in ${plan.layers.length} layers`);
    console.log(`  → Estimated duration: ${(plan.totalEstimatedDuration / 1000).toFixed(1)}s`);
    plan.layers.forEach((layer, i) => {
      const skillNames = layer.map(n => n.skillId).join(', ');
      const mode = layer.length > 1 ? '⚡ parallel' : '→ serial';
      console.log(`  Layer ${i} (${mode}): ${skillNames}`);
    });

    return plan;
  }

  /**
   * Previews the skill chain without executing.
   */
  preview(scenario: ScenarioType): { chain: SkillNode[]; layers: SkillNode[][]; estimatedSeconds: number } {
    const def = getScenarioDefinition(scenario);
    const plan = buildExecutionPlan('preview', def);
    return {
      chain: Array.from(plan.nodes.values()),
      layers: plan.layers,
      estimatedSeconds: Math.round(plan.totalEstimatedDuration / 1000),
    };
  }
}
