import { OrchestratorConfig, DEFAULT_CONFIG } from '../types/index';

// Simple config loader — reads from environment variables
export function loadConfig(): OrchestratorConfig {
  return {
    maxConcurrency: parseInt(process.env.MAX_CONCURRENCY || String(DEFAULT_CONFIG.maxConcurrency), 10),
    defaultTimeoutMs: parseInt(process.env.DEFAULT_TIMEOUT_MS || String(DEFAULT_CONFIG.defaultTimeoutMs), 10),
    maxRetries: parseInt(process.env.MAX_RETRIES || String(DEFAULT_CONFIG.maxRetries), 10),
    enableTTS: process.env.ENABLE_TTS === 'true' || DEFAULT_CONFIG.enableTTS,
    enableImageGen: process.env.ENABLE_IMAGE_GEN !== 'false', // default true
    llmProvider: (process.env.LLM_PROVIDER as OrchestratorConfig['llmProvider']) || DEFAULT_CONFIG.llmProvider,
    llmModel: process.env.LLM_MODEL || DEFAULT_CONFIG.llmModel,
  };
}
