import { prisma } from '@agentic-church/database';
import {
  ILLMProvider,
  LLMConfig,
  LLMCompletionRequest,
  LLMCompletionResponse,
  LLMStreamChunk,
  BIBLE_STUDY_SYSTEM_PROMPT,
} from '@agentic-church/shared/src/llm-types';
import { normalizeReference, parseReference } from '@agentic-church/shared';
import { AnthropicProvider } from './anthropic-provider';
import { OpenAIProvider } from './openai-provider';

export interface CitationValidationResult {
  reference: string;
  normalized: string;
  valid: boolean;
  exists: boolean;
  verseText?: string;
}

export class LLMService {
  private provider: ILLMProvider;
  private config: LLMConfig;

  constructor(config: LLMConfig) {
    this.config = config;
    this.provider = this.createProvider(config);
  }

  private createProvider(config: LLMConfig): ILLMProvider {
    switch (config.provider) {
      case 'anthropic':
        return new AnthropicProvider(config);
      case 'openai':
        return new OpenAIProvider(config);
      default:
        throw new Error(`Unsupported LLM provider: ${config.provider}`);
    }
  }

  /**
   * Generate a completion with Bible study system prompt
   */
  async chat(
    userMessage: string,
    conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }> = []
  ): Promise<LLMCompletionResponse> {
    const messages = [
      { role: 'system' as const, content: BIBLE_STUDY_SYSTEM_PROMPT },
      ...conversationHistory,
      { role: 'user' as const, content: userMessage },
    ];

    const request: LLMCompletionRequest = {
      messages,
      maxTokens: this.config.maxTokens,
      temperature: this.config.temperature,
    };

    return await this.provider.complete(request);
  }

  /**
   * Generate a streaming completion with Bible study system prompt
   */
  async streamChat(
    userMessage: string,
    conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }> = [],
    onChunk: (chunk: LLMStreamChunk) => void
  ): Promise<LLMCompletionResponse> {
    const messages = [
      { role: 'system' as const, content: BIBLE_STUDY_SYSTEM_PROMPT },
      ...conversationHistory,
      { role: 'user' as const, content: userMessage },
    ];

    const request: LLMCompletionRequest = {
      messages,
      maxTokens: this.config.maxTokens,
      temperature: this.config.temperature,
      stream: true,
    };

    return await this.provider.streamComplete(request, onChunk);
  }

  /**
   * Validate Bible citations against the database
   */
  async validateCitations(
    citations: string[],
    translation: string = 'KJV'
  ): Promise<CitationValidationResult[]> {
    const results: CitationValidationResult[] = [];

    for (const citation of citations) {
      try {
        // Parse and normalize the reference
        const parsed = parseReference(citation);
        const normalized = normalizeReference(citation);

        // Check if verses exist in database
        const verses = await prisma.bibleVerse.findMany({
          where: {
            translation,
            bookCode: parsed.book,
            chapter: parsed.chapter,
            ...(parsed.verse && {
              verse: {
                gte: parsed.verse,
                lte: parsed.endVerse || parsed.verse,
              },
            }),
          },
          orderBy: {
            verse: 'asc',
          },
        });

        const exists = verses.length > 0;
        const verseText = verses.map(v => v.text).join(' ');

        results.push({
          reference: citation,
          normalized,
          valid: true,
          exists,
          verseText: exists ? verseText : undefined,
        });
      } catch (error) {
        results.push({
          reference: citation,
          normalized: '',
          valid: false,
          exists: false,
        });
      }
    }

    return results;
  }

  /**
   * Save AI message with citations to database
   */
  async saveMessageWithCitations(
    roomId: string,
    userId: string,
    content: string,
    citations: string[],
    metadata: any,
    translation: string = 'KJV'
  ) {
    // Validate citations
    const validatedCitations = await this.validateCitations(citations, translation);

    // Create message
    const message = await prisma.message.create({
      data: {
        roomId,
        userId,
        content,
        messageType: 'ai',
        aiMetadata: metadata,
      },
    });

    // Create citations
    for (const citationResult of validatedCitations) {
      if (!citationResult.valid || !citationResult.exists) {
        continue; // Skip invalid citations
      }

      try {
        const parsed = parseReference(citationResult.reference);

        await prisma.citation.create({
          data: {
            messageId: message.id,
            reference: citationResult.normalized,
            translation,
            startVerse: citationResult.normalized.split('-')[0], // e.g., "JHN.3.16"
            endVerse: citationResult.normalized.includes('-')
              ? citationResult.normalized.split('-')[1]
              : undefined,
          },
        });
      } catch (error) {
        console.error(`Failed to save citation: ${citationResult.reference}`, error);
      }
    }

    return message;
  }

  /**
   * Get verse text for citations
   */
  async getVerseText(
    reference: string,
    translation: string = 'KJV'
  ): Promise<string | null> {
    try {
      const parsed = parseReference(reference);

      const verses = await prisma.bibleVerse.findMany({
        where: {
          translation,
          bookCode: parsed.book,
          chapter: parsed.chapter,
          ...(parsed.verse && {
            verse: {
              gte: parsed.verse,
              lte: parsed.endVerse || parsed.verse,
            },
          }),
        },
        orderBy: {
          verse: 'asc',
        },
      });

      if (verses.length === 0) {
        return null;
      }

      return verses.map(v => v.text).join(' ');
    } catch (error) {
      console.error(`Failed to get verse text for ${reference}:`, error);
      return null;
    }
  }
}

/**
 * Create LLM service from environment variables
 */
export function createLLMServiceFromEnv(): LLMService {
  const provider = (process.env.LLM_PROVIDER || 'anthropic') as 'openai' | 'anthropic';
  const apiKey = process.env.LLM_API_KEY;
  const model = process.env.LLM_MODEL || 'claude-3-sonnet-20240229';

  if (!apiKey) {
    throw new Error('LLM_API_KEY environment variable is required');
  }

  const config: LLMConfig = {
    provider,
    apiKey,
    model,
    baseUrl: process.env.LLM_BASE_URL,
    maxTokens: parseInt(process.env.LLM_MAX_TOKENS || '2048', 10),
    temperature: parseFloat(process.env.LLM_TEMPERATURE || '0.7'),
    stream: process.env.LLM_STREAM === 'true',
  };

  return new LLMService(config);
}
