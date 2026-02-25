import Anthropic from '@anthropic-ai/sdk';
import {
  ILLMProvider,
  LLMCompletionRequest,
  LLMCompletionResponse,
  LLMStreamChunk,
  LLMConfig,
} from '@agentic-church/shared/src/llm-types';
import { extractReferences } from '@agentic-church/shared';

export class AnthropicProvider implements ILLMProvider {
  private client: Anthropic;
  private config: LLMConfig;

  constructor(config: LLMConfig) {
    this.config = config;
    this.client = new Anthropic({
      apiKey: config.apiKey,
    });
  }

  async complete(request: LLMCompletionRequest): Promise<LLMCompletionResponse> {
    const { messages, maxTokens, temperature } = request;

    // Separate system message from conversation
    const systemMessage = messages.find(m => m.role === 'system');
    const conversationMessages = messages.filter(m => m.role !== 'system');

    const response = await this.client.messages.create({
      model: this.config.model,
      max_tokens: maxTokens || this.config.maxTokens || 2048,
      temperature: temperature ?? this.config.temperature ?? 0.7,
      system: systemMessage?.content,
      messages: conversationMessages.map(msg => ({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content,
      })),
    });

    const content = response.content[0].type === 'text' ? response.content[0].text : '';
    const citations = extractReferences(content);

    return {
      content,
      citations,
      metadata: {
        model: response.model,
        tokensUsed: response.usage.input_tokens + response.usage.output_tokens,
        finishReason: response.stop_reason || undefined,
      },
    };
  }

  async streamComplete(
    request: LLMCompletionRequest,
    onChunk: (chunk: LLMStreamChunk) => void
  ): Promise<LLMCompletionResponse> {
    const { messages, maxTokens, temperature } = request;

    // Separate system message from conversation
    const systemMessage = messages.find(m => m.role === 'system');
    const conversationMessages = messages.filter(m => m.role !== 'system');

    const stream = await this.client.messages.stream({
      model: this.config.model,
      max_tokens: maxTokens || this.config.maxTokens || 2048,
      temperature: temperature ?? this.config.temperature ?? 0.7,
      system: systemMessage?.content,
      messages: conversationMessages.map(msg => ({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content,
      })),
    });

    let fullContent = '';
    let inputTokens = 0;
    let outputTokens = 0;
    let model = this.config.model;
    let finishReason: string | undefined;

    for await (const event of stream) {
      if (event.type === 'content_block_delta') {
        if (event.delta.type === 'text_delta') {
          const content = event.delta.text;
          fullContent += content;

          onChunk({
            content,
            done: false,
          });
        }
      } else if (event.type === 'message_start') {
        inputTokens = event.message.usage.input_tokens;
        model = event.message.model;
      } else if (event.type === 'message_delta') {
        outputTokens = event.usage.output_tokens;
        finishReason = event.delta.stop_reason || undefined;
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
        tokensUsed: inputTokens + outputTokens,
        finishReason,
      },
    };
  }
}
