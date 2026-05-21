import { ContentOrchestrator } from '../src/index';
import * as dotenv from 'dotenv';
dotenv.config();

// ============================================================
// Paper → Podcast: the full multi-modal chain
//
// Logic flow:
//   PDF URL → download_pdf → extract_content → summarize_text
//   → generate_podcast → tts_synthesis + generate_image → format_output
//
// This demonstrates the most complex scenario — mixing
// long-text understanding, TTS, and image generation.
// ============================================================

async function main() {
  const orchestrator = new ContentOrchestrator({
    enableTTS: true,
    enableImageGen: true,
  });

  const paperUrl = process.argv[2] || 'https://arxiv.org/pdf/2301.00001.pdf';

  console.log('🎯 论文 → 播客 全链路演示');
  console.log(`📄 论文: ${paperUrl}\n`);

  const startTime = Date.now();

  // Step 1: Preview the chain
  const preview = orchestrator.previewScenario('paper_summary_podcast');
  console.log('📋 技能链路:');
  preview.chain.forEach((node, i) => {
    const indent = node.dependencies.length > 0 ? '  └─ ' : '  ├─ ';
    console.log(`${indent}${node.skillId}${node.dependencies.length > 0 ? ` (依赖: ${node.dependencies.join(', ')})` : ''}`);
  });
  console.log(`\n⏱ 预估: ${preview.estimatedSeconds}s, ${preview.layers.length} 层并行\n`);

  // Step 2: Execute
  const report = await orchestrator.create(paperUrl, {
    metadata: { source: 'arxiv', format: 'pdf' },
  });

  // Step 3: Summary
  const totalTime = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log('\n═══════════════════════════════════════');
  console.log('  全链路执行完成');
  console.log(`  总耗时: ${totalTime}s`);
  console.log(`  质量评分: ${report.summary.quality.score}/100`);
  console.log('═══════════════════════════════════════\n');

  console.log(`📝 输出预览: ${report.summary.title}`);
  console.log(report.summary.skillsBreakdown.map(s => `  ${s.status} ${s.name} (${s.duration})`).join('\n'));
}

main().catch(console.error);
