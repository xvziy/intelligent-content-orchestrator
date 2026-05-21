import { SkillId, SkillNode, ExecutionPlan } from '../types/index';
import { ScenarioDefinition, SkillChainEntry } from '../types/scenarios';

// ============================================================
// DAG-based dependency graph builder
// Takes a scenario definition and produces a layered execution plan.
// Skills with no inter-dependencies are grouped for parallel execution.
// ============================================================

export function buildExecutionPlan(
  requestId: string,
  scenarioDef: ScenarioDefinition,
): ExecutionPlan {
  const nodes = buildNodes(scenarioDef.skillChain);
  const layers = topSortLayers(nodes);
  const allNodes = Array.from(nodes.values());
  const totalEstimated = allNodes.reduce((sum, n) => sum + estimateDuration(n.skillId), 0);

  return {
    requestId,
    scenario: scenarioDef.type,
    nodes: Array.from(nodes.values()),
    layers,
    totalEstimatedDuration: totalEstimated,
  };
}

function buildNodes(chain: SkillChainEntry[]): Map<string, SkillNode> {
  const nodes = new Map<string, SkillNode>();

  for (const entry of chain) {
    const id = entry.skillId;
    if (nodes.has(id)) continue;

    // Build dependency lists from the chain definition
    const deps = entry.dependsOn || [];

    const node: SkillNode = {
      id,
      skillId: entry.skillId,
      dependencies: deps,
      mode: deps.length === 0 ? 'parallel' : 'serial',
      retryCount: entry.importance === 'required' ? 2 : 0,
      timeoutMs: entry.importance === 'required' ? 120_000 : 60_000,
    };

    nodes.set(id, node);
  }

  return nodes;
}

/**
 * Topological sort into layers for parallel execution.
 * Layer 0 = no dependencies (roots)
 * Layer N = depends on at least one node in layer N-1
 */
function topSortLayers(nodes: Map<string, SkillNode>): SkillNode[][] {
  const layers: SkillNode[][] = [];
  const added = new Set<string>();

  // eslint-disable-next-line no-constant-condition
  while (added.size < nodes.size) {
    const layer: SkillNode[] = [];

    for (const [, node] of nodes) {
      if (added.has(node.id)) continue;

      const allDepsAdded = node.dependencies.every(depId => added.has(depId));
      if (allDepsAdded) {
        layer.push(node);
      }
    }

    if (layer.length === 0) {
      // Circular dependency or unreachable node — break to avoid infinite loop
      console.warn('[DAG] Warning: unprocessable nodes remain', Array.from(nodes.keys()).filter(k => !added.has(k)));
      break;
    }

    for (const n of layer) added.add(n.id);
    layers.push(layer);
  }

  return layers;
}

/** In production, estimate duration from historical metrics */
function estimateDuration(skillId: SkillId): number {
  const estimates: Record<string, number> = {
    [SkillId.FETCH_WEBPAGE]: 3000,
    [SkillId.EXTRACT_CONTENT]: 2000,
    [SkillId.REWRITE_ARTICLE]: 8000,
    [SkillId.FORMAT_OUTPUT]: 2000,
    [SkillId.ANALYZE_CONTENT]: 5000,
    [SkillId.SEARCH_IMAGES]: 3000,
    [SkillId.MATCH_IMAGES]: 2000,
    [SkillId.GENERATE_IMAGE]: 10000,
    [SkillId.DESIGN_LAYOUT]: 3000,
    [SkillId.SUMMARIZE_TEXT]: 6000,
    [SkillId.WRITE_COPY]: 8000,
    [SkillId.GENERATE_SCRIPT]: 7000,
    [SkillId.KEYWORD_RESEARCH]: 4000,
    [SkillId.EXTRACT_KEY_POINTS]: 4000,
    [SkillId.ORGANIZE_CONTENT]: 4000,
    [SkillId.DOWNLOAD_PDF]: 5000,
    [SkillId.GENERATE_PODCAST]: 8000,
    [SkillId.TTS_SYNTHESIS]: 15000,
    [SkillId.TRANSRIBE_AUDIO]: 12000,
    [SkillId.ANALYZE_DATA]: 5000,
    [SkillId.GENERATE_CHARTS]: 4000,
    [SkillId.ADAPT_FORMAT]: 3000,
    [SkillId.PLATFORM_OPTIMIZE]: 3000,
    [SkillId.PUBLISH_CONTENT]: 5000,
    [SkillId.COMPOSE_ARTICLE]: 3000,
    [SkillId.FORMAT_POST]: 2000,
    [SkillId.ANALYZE_TOPIC]: 4000,
    [SkillId.GENERATE_HASHTAGS]: 2000,
    [SkillId.DESIGN_TEMPLATE]: 4000,
    [SkillId.DEFINE_INTERACTION]: 4000,
    [SkillId.PACKAGE_CONTENT]: 3000,
  };
  return estimates[skillId] || 5000;
}
