import { Skill } from './index';
import {
  fetchWebpageSkill,
  extractContentSkill,
  rewriteArticleSkill,
  formatOutputSkill,
  analyzeContentSkill,
  searchImagesSkill,
  matchImagesSkill,
  generateImageSkill,
  designLayoutSkill,
  summarizeTextSkill,
  writeCopySkill,
  generateScriptSkill,
  keywordResearchSkill,
  extractKeyPointsSkill,
  organizeContentSkill,
  downloadPdfSkill,
  generatePodcastSkill,
  ttsSynthesisSkill,
  transcribeAudioSkill,
  analyzeDataSkill,
  generateChartsSkill,
  adaptFormatSkill,
  platformOptimizeSkill,
  publishContentSkill,
  composeArticleSkill,
  formatPostSkill,
  analyzeTopicSkill,
  generateHashtagsSkill,
  designTemplateSkill,
  defineInteractionSkill,
  packageContentSkill,
} from '../skills/registry';
import { SkillId } from './index';

/**
 * Map SkillId → Skill implementation.
 * All skills are registered here so the orchestrator can look them up at runtime.
 */
export const SKILL_IMPLEMENTATIONS: Record<SkillId, Skill> = {
  [SkillId.FETCH_WEBPAGE]: fetchWebpageSkill,
  [SkillId.EXTRACT_CONTENT]: extractContentSkill,
  [SkillId.REWRITE_ARTICLE]: rewriteArticleSkill,
  [SkillId.FORMAT_OUTPUT]: formatOutputSkill,
  [SkillId.ANALYZE_CONTENT]: analyzeContentSkill,
  [SkillId.SEARCH_IMAGES]: searchImagesSkill,
  [SkillId.MATCH_IMAGES]: matchImagesSkill,
  [SkillId.GENERATE_IMAGE]: generateImageSkill,
  [SkillId.DESIGN_LAYOUT]: designLayoutSkill,
  [SkillId.SUMMARIZE_TEXT]: summarizeTextSkill,
  [SkillId.WRITE_COPY]: writeCopySkill,
  [SkillId.GENERATE_SCRIPT]: generateScriptSkill,
  [SkillId.KEYWORD_RESEARCH]: keywordResearchSkill,
  [SkillId.EXTRACT_KEY_POINTS]: extractKeyPointsSkill,
  [SkillId.ORGANIZE_CONTENT]: organizeContentSkill,
  [SkillId.DOWNLOAD_PDF]: downloadPdfSkill,
  [SkillId.GENERATE_PODCAST]: generatePodcastSkill,
  [SkillId.TTS_SYNTHESIS]: ttsSynthesisSkill,
  [SkillId.TRANSRIBE_AUDIO]: transcribeAudioSkill,
  [SkillId.ANALYZE_DATA]: analyzeDataSkill,
  [SkillId.GENERATE_CHARTS]: generateChartsSkill,
  [SkillId.ADAPT_FORMAT]: adaptFormatSkill,
  [SkillId.PLATFORM_OPTIMIZE]: platformOptimizeSkill,
  [SkillId.PUBLISH_CONTENT]: publishContentSkill,
  [SkillId.COMPOSE_ARTICLE]: composeArticleSkill,
  [SkillId.FORMAT_POST]: formatPostSkill,
  [SkillId.ANALYZE_TOPIC]: analyzeTopicSkill,
  [SkillId.GENERATE_HASHTAGS]: generateHashtagsSkill,
  [SkillId.DESIGN_TEMPLATE]: designTemplateSkill,
  [SkillId.DEFINE_INTERACTION]: defineInteractionSkill,
  [SkillId.PACKAGE_CONTENT]: packageContentSkill,
};

export function getSkill(id: SkillId): Skill {
  const skill = SKILL_IMPLEMENTATIONS[id];
  if (!skill) throw new Error(`Skill not found: ${id}`);
  return skill;
}
