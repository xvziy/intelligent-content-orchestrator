import { v4 as uuid } from 'uuid';

import { IntentRouter } from './router/intent-router';
import { SkillChainOrchestrator } from './orchestrator/skill-chain';
import { ExecutionEngine } from './engine/execution-engine';
import { ResultAggregator } from './aggregator/result-aggregator';
import { loadConfig } from './utils/config';

import {
  UserRequest,
  IntentResult,
  ExecutionPlan,
  OrchestrationResult,
  OrchestratorConfig,
  ScenarioType,
  SCENARIO_LABELS,
} from './types/index';
import { AggregatedReport } from './aggregator/result-aggregator';

// ============================================================
// ContentOrchestrator — the main entry point
//
// Full workflow:
//   UserInput → IntentRouter.classify() → SkillChainOrchestrator.plan()
//   → ExecutionEngine.execute() → ResultAggregator.aggregate()
// ============================================================

export class ContentOrchestrator {
  private router: IntentRouter;
  private orchestrator: SkillChainOrchestrator;
  private engine: ExecutionEngine;
  private aggregator: ResultAggregator;

  constructor(config?: Partial<OrchestratorConfig>) {
    const resolvedConfig = config || loadConfig();
    this.router = new IntentRouter();
    this.orchestrator = new SkillChainOrchestrator();
    this.engine = new ExecutionEngine(resolvedConfig);
    this.aggregator = new ResultAggregator();
  }

  /**
   * End-to-end: classify → plan → execute → aggregate
   */
  async create(rawInput: string, options?: {
    mediaUrls?: string[];
    platformTargets?: string[];
    metadata?: Record<string, unknown>;
  }): Promise<AggregatedReport> {
    console.log('='.repeat(60));
    console.log('  智能内容编排引擎 v1');
    console.log('='.repeat(60));

    const request: UserRequest = {
      id: uuid(),
      rawInput,
      mediaUrls: options?.mediaUrls,
      platformTargets: options?.platformTargets,
      metadata: options?.metadata,
    };

    console.log(`\n📝 输入: "${rawInput.substring(0, 80)}${rawInput.length > 80 ? '...' : ''}"\n`);

    // Step 1: Intent Recognition
    console.log('── Step 1/4: 意图识别 ──');
    const intent = await this.router.classify(request);
    console.log(`  → 场景: ${SCENARIO_LABELS[intent.scenario]} (${intent.classificationMethod}, 置信度: ${(intent.confidence * 100).toFixed(0)}%)\n`);

    // Step 2: Skill Chain Orchestration
    console.log('── Step 2/4: 技能链路编排 ──');
    const plan = this.orchestrator.plan(request.id, intent.scenario);

    // Step 3: Execution
    console.log('── Step 3/4: 多智能体执行 ──');
    const result = await this.engine.execute(plan, request, intent);

    // Step 4: Result Aggregation
    console.log('── Step 4/4: 结果聚合 ──');
    const report = this.aggregator.aggregate(result);

    console.log('\n' + '='.repeat(60));
    console.log(`  ✅ 生产完成 | 耗时: ${report.summary.totalTime}`);
    console.log(`  质量评分: ${report.summary.quality.score}/100`);
    console.log('='.repeat(60) + '\n');

    return report;
  }

  /**
   * Preview the skill chain for a scenario without executing
   */
  previewScenario(scenario: ScenarioType) {
    return this.orchestrator.preview(scenario);
  }
}

// ---- CLI entry point ----
if (require.main === module) {
  const input = process.argv.slice(2).join(' ') || '帮我写一篇关于AI内容编排的公众号文章';
  const orchestrator = new ContentOrchestrator();

  orchestrator.create(input).then(report => {
    console.log(report.summary.title);
    console.log('编排完成，详细报告:', JSON.stringify(report.summary, null, 2));
  }).catch(err => {
    console.error('Orchestration failed:', err);
    process.exit(1);
  });
}

// ---- Exports ----
export {
  IntentRouter,
  SkillChainOrchestrator,
  ExecutionEngine,
  ResultAggregator,
  AggregatedReport,
};
export * from './types/index';
export * from './types/scenarios';
