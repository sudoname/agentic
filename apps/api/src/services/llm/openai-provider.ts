import OpenAI from 'openai';
import {
  ILLMProvider,
  LLMCompletionRequest,
  LLMCompletionResponse,
  LLMStreamChunk,
  LLMConfig,
} from '@agentic-church/shared/src/llm-types';
import { extractReferences } from '@agentic-church/shared';

export class OpenAIProvider implements ILLMProvider {
  private client: OpenAI;
  private config: LLMConfig;

  constructor(config: LLMConfig) {
    this.config = config;
    this.client = new OpenAI({
      apiKey: config.apiKey,
      baseURL: config.baseUrl,
    });
  }

  async complete(request: LLMCompletionRequest): Promise<LLMCompletionResponse> {
    const { messages, maxTokens, temperature } = request;

    const response = await this.client.chat.completions.create({
      model: this.config.model,
      messages: messages.map(msg => ({
        role: msg.role,
        content: msg.content,
      })),
      max_tokens: maxTokens || this.config.maxTokens || 2048,
      temperature: temperature ?? this.config.temperature ?? 0.7,
      stream: false,
    });

    const content = response.choices[0]?.message?.content || '';
    const citations = extractReferences(content);

    return {
      content,
      citations,
      metadata: {
        model: response.model,
        tokensUsed: response.usage?.total_tokens,
        finishReason: response.choices[0]?.finish_reason,
      },
    };
  }

  async streamComplete(
    request: LLMCompletionRequest,
    onChunk: (chunk: LLMStreamChunk) => void
  ): Promise<LLMCompletionResponse> {
    const { messages, maxTokens, temperature } = request;

    const stream = await this.client.chat.completions.create({
      model: this.config.model,
      messages: messages.map(msg => ({
        role: msg.role,
        content: msg.content,
      })),
      max_tokens: maxTokens || this.config.maxTokens || 2048,
      temperature: temperature ?? this.config.temperature ?? 0.7,
      stream: true,
    });

    let fullContent = '';
    let model = this.config.model;
    let finishReason: string | undefined;

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta;
      const content = delta?.content || '';

      if (content) {
        fullContent += content;
        onChunk({
          content,
          done: false,
        });
      }

      if (chunk.choices[0]?.finish_reason) {
        finishReason = chunk.choices[0].finish_reason;
      }

      if (chunk.model) {
        model = chunk.model;
      }
    }

    // Final chunk
    const citations = extractReferences(fullContent);
    onChunk({
      content: '',
      done: true,
      citations,
    });

    return {
      content: fullContent,
      citations,
      metadata: {
        model,
        finishReason,
        // Note: OpenAI streaming doesn't provide token counts
        // You'd need to estimate or use tiktoken library
      },
    };
  }
}
