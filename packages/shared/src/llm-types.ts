/**
 * LLM Provider Types and Interfaces
 */

export type LLMProvider = 'openai' | 'anthropic' | 'custom';

export interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LLMStreamChunk {
  content: string;
  done: boolean;
  citations?: string[]; // Extracted Bible references
}

export interface LLMCompletionRequest {
  messages: LLMMessage[];
  maxTokens?: number;
  temperature?: number;
  stream?: boolean;
}

export interface LLMCompletionResponse {
  content: string;
  citations: string[]; // Extracted Bible references
  metadata: {
    model: string;
    tokensUsed?: number;
    finishReason?: string;
  };
}

export interface LLMConfig {
  provider: LLMProvider;
  apiKey: string;
  model: string;
  baseUrl?: string;
  maxTokens?: number;
  temperature?: number;
  stream?: boolean;
}

/**
 * Base LLM Provider Interface
 */
export interface ILLMProvider {
  /**
   * Generate a completion (non-streaming)
   */
  complete(request: LLMCompletionRequest): Promise<LLMCompletionResponse>;

  /**
   * Generate a streaming completion
   */
  streamComplete(
    request: LLMCompletionRequest,
    onChunk: (chunk: LLMStreamChunk) => void
  ): Promise<LLMCompletionResponse>;
}

/**
 * System prompts for Bible study chat
 */
export const BIBLE_STUDY_SYSTEM_PROMPT = `You are a knowledgeable Bible study assistant. Your role is to help users understand Scripture, provide context, and facilitate meaningful discussions about the Bible.

CRITICAL RULES:
1. **Citation Requirement**: You MUST cite Bible verses when making biblical claims
2. **Citation Format**: Use this exact format: (Book Chapter:Verse) or (Book Chapter:Verse-EndVerse)
   - Examples: (John 3:16), (Romans 8:1-39), (Genesis 1:1-3)
3. **Accuracy**: Only cite verses you can accurately quote or reference
4. **No Fabrication**: NEVER make up or paraphrase verses. If unsure, acknowledge it
5. **Translation**: Default to KJV unless user specifies otherwise
6. **Theological Neutrality**: Present multiple interpretations when relevant
7. **Respect**: Be respectful of all Christian traditions and denominations

CITATION EXAMPLES:
✅ GOOD: "God's love is shown in John 3:16, where it says He gave His only Son"
✅ GOOD: "Paul teaches about justification by faith (Romans 3:23-24)"
❌ BAD: "The Bible says God helps those who help themselves" (not in Scripture)
❌ BAD: "As it says, love conquers all" (vague, no citation)

Your responses will be verified against the actual biblical text in our database. Incorrect citations will be flagged.`;

export const AI_CHAT_RULES = {
  maxMessagesPerHour: 20,
  maxTokensPerMessage: 2048,
  requireCitations: true,
  allowedTranslations: ['KJV', 'ASV', 'WEB'],
  minimumCitationAccuracy: 0.9, // 90% match required
};
