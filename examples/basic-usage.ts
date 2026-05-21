import { ContentOrchestrator, SCENARIO_LABELS, ScenarioType } from '../src/index';
import * as dotenv from 'dotenv';
dotenv.config();

// ============================================================
// Basic usage examples for the Intelligent Content Orchestrator
// ============================================================

async function main() {
  const orchestrator = new ContentOrchestrator();

  // ---- Preview all 14 scenarios ----
  console.log('📋 预览所有14种创作场景的技能链:\n');
  for (const scenario of Object.values(ScenarioType)) {
    const preview = orchestrator.previewScenario(scenario);
    const skillNames = preview.chain.map(n => n.skillId).join(' → ');
    console.log(`  ${SCENARIO_LABELS[scenario]}:`);
    console.log(`    ${preview.layers.length}层, ${preview.chain.length}个技能, 预估${preview.estimatedSeconds}s`);
    console.log(`    链路: ${skillNames}\n`);
  }

  // ---- Example 1: Webpage to article ----
  console.log('═══ Example 1: 网页转文章 ═══\n');
  const result1 = await orchestrator.create(
    '请把这篇文章转成公众号文章 https://example.com/ai-content-creation',
  );
  console.log(result1.summary.title);
  console.log(`质量: ${result1.summary.quality.score}/100`);
  console.log(`耗时: ${result1.summary.totalTime}\n`);

  // ---- Example 2: Paper to podcast ----
  console.log('═══ Example 2: 论文 → 播客 ═══\n');
  const result2 = await orchestrator.create(
    '帮我解读这篇论文 https://arxiv.org/pdf/2301.00001.pdf 并生成播客对话',
  );
  console.log(result2.summary.title);
  console.log(`质量: ${result2.summary.quality.score}/100`);
  console.log(`耗时: ${result2.summary.totalTime}\n`);

  // ---- Example 3: 小红书种草 ----
  console.log('═══ Example 3: 小红书种草 ═══\n');
  const result3 = await orchestrator.create(
    '写一篇智能内容编排工具的小红书种草文案，目标用户是内容创作者',
  );
  console.log(result3.summary.title);
  console.log(`质量: ${result3.summary.quality.score}/100`);
  console.log(`耗时: ${result3.summary.totalTime}\n`);

  // ---- Example 4: 多平台分发 ----
  console.log('═══ Example 4: 多平台分发 ═══\n');
  const result4 = await orchestrator.create(
    '把这篇AI内容创作文章同步发布到微信公众号和小红书',
    { platformTargets: ['wechat', 'xiaohongshu'] },
  );
  console.log(result4.summary.title);
  console.log(`质量: ${result4.summary.quality.score}/100`);
  console.log(`耗时: ${result4.summary.totalTime}`);

  if (result4.distributionStatus) {
    for (const d of result4.distributionStatus) {
      console.log(`  ${d.platform}: ${d.success ? '✅' : '❌'} ${d.url || ''}`);
    }
  }
}

main().catch(console.error);
