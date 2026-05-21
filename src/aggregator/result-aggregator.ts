import { OrchestrationResult, SkillId, Platform, PLATFORM_LABELS } from '../types/index';

// ============================================================
// Result Aggregator
//
// Post-processes execution results:
// - Merges multi-agent outputs
// - Generates human-readable summaries
// - Prepares distribution packages
// - Calculates quality metrics
// ============================================================

export interface AggregatedReport {
  result: OrchestrationResult;
  summary: {
    title: string;
    totalTime: string;
    skillsBreakdown: Array<{ name: string; status: '✅' | '❌' | '⏭️'; duration: string }>;
    quality: { score: number; warnings: string[] };
  };
  distributionReady: boolean;
  log: string[];
}

export class ResultAggregator {
  aggregate(result: OrchestrationResult): AggregatedReport {
    const log: string[] = [];

    log.push(`📦 聚合结果: request=${result.requestId}`);

    // Build skill breakdown
    const skillsBreakdown = Array.from(result.artifacts.entries()).map(([skillId, output]) => {
      const status: '✅' | '❌' | '⏭️' = output.success ? '✅' : '❌';
      const duration = output.metrics?.durationMs
        ? `${(output.metrics.durationMs / 1000).toFixed(1)}s`
        : '-';
      return { name: skillId, status, duration };
    });

    // Quality scoring
    const total = result.artifacts.size;
    const succeeded = Array.from(result.artifacts.values()).filter(o => o.success).length;
    const qualityScore = total > 0 ? Math.round((succeeded / total) * 100) : 0;

    const warnings: string[] = [];
    if (qualityScore < 80) warnings.push('部分技能执行失败，建议检查日志重试');
    if (result.totalDurationMs > 120_000) warnings.push('执行时间超过2分钟，考虑优化技能并行度');
    if (!result.distributionStatus?.length && this.shouldHaveDistribution(result)) {
      warnings.push('未执行分发步骤（可能未配置分发目标）');
    }

    // Determine title
    const title = this.extractTitle(result);

    log.push(`✓ 技能执行: ${succeeded}/${total}`);
    log.push(`⏱ 总耗时: ${(result.totalDurationMs / 1000).toFixed(1)}s`);
    log.push(`📊 质量评分: ${qualityScore}/100`);

    return {
      result,
      summary: {
        title,
        totalTime: formatDuration(result.totalDurationMs),
        skillsBreakdown,
        quality: { score: qualityScore, warnings },
      },
      distributionReady: !!result.distributionStatus?.some(d => d.success),
      log,
    };
  }

  /**
   * Generate a markdown report of the orchestration result.
   */
  toMarkdown(report: AggregatedReport): string {
    const { summary, result } = report;
    const lines: string[] = [];

    lines.push(`# 内容编排报告\n`);
    lines.push(`**${summary.title}**\n`);
    lines.push(`- 场景: ${result.scenario}`);
    lines.push(`- 总耗时: ${summary.totalTime}`);
    lines.push(`- 质量评分: ${summary.quality.score}/100\n`);

    lines.push(`## 技能执行明细\n`);
    lines.push(`| 技能 | 状态 | 耗时 |`);
    lines.push(`|------|------|------|`);
    for (const s of summary.skillsBreakdown) {
      lines.push(`| ${s.name} | ${s.status} | ${s.duration} |`);
    }
    lines.push('');

    if (summary.quality.warnings.length > 0) {
      lines.push(`## ⚠️ 警告\n`);
      for (const w of summary.quality.warnings) {
        lines.push(`- ${w}`);
      }
      lines.push('');
    }

    if (result.distributionStatus && result.distributionStatus.length > 0) {
      lines.push(`## 分发状态\n`);
      for (const d of result.distributionStatus) {
        const icon = d.success ? '✅' : '❌';
        const platformLabel = PLATFORM_LABELS[d.platform as Platform] || d.platform;
        lines.push(`- ${icon} ${platformLabel}: ${d.url || '失败'}`);
      }
      lines.push('');
    }

    // Include primary content summary
    if (result.primaryOutput) {
      const preview = result.primaryOutput.substring(0, 500);
      lines.push(`## 内容预览\n`);
      lines.push(preview);
      lines.push('\n...\n');
    }

    return lines.join('\n');
  }

  private extractTitle(result: OrchestrationResult): string {
    // Try to find a title from the output
    const firstLine = result.primaryOutput.split('\n')[0];
    if (firstLine.startsWith('# ')) return firstLine.replace(/^#\s*/, '');
    if (firstLine.startsWith('title:')) return firstLine.replace(/^title:\s*/, '');
    return `${result.scenario} - 内容生产结果`;
  }

  private shouldHaveDistribution(result: OrchestrationResult): boolean {
    return !!result.distributionStatus || result.scenario === 'multi_platform_distribution';
  }
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)}s`;
  const m = Math.floor(ms / 60_000);
  const s = Math.round((ms % 60_000) / 1000);
  return `${m}m${s}s`;
}
