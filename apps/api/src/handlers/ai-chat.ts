import { Server, Socket } from 'socket.io';
import { createLLMServiceFromEnv, LLMService } from '../services/llm/llm-service';
import { SocketEvent } from '@agentic-church/shared/src/types';
import { prisma } from '@agentic-church/database';

let llmService: LLMService | null = null;

function getLLMService(): LLMService {
  if (!llmService) {
    llmService = createLLMServiceFromEnv();
  }
  return llmService;
}

export interface AIRequestPayload {
  roomId: string;
  userId: string;
  message: string;
  translation?: string;
}

/**
 * Handle AI chat requests via Socket.IO
 */
export function setupAIChatHandlers(io: Server, socket: Socket) {
  socket.on(SocketEvent.AI_REQUEST, async (payload: AIRequestPayload) => {
    const { roomId, userId, message, translation = 'KJV' } = payload;

    try {
      // Verify user is in the room
      const membership = await prisma.roomMember.findUnique({
        where: {
          roomId_userId: {
            roomId,
            userId,
          },
        },
      });

      if (!membership) {
        socket.emit(SocketEvent.AI_ERROR, {
          error: 'User is not a member of this room',
        });
        return;
      }

      // Get recent conversation history (last 10 messages)
      const recentMessages = await prisma.message.findMany({
        where: { roomId },
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: {
          content: true,
          messageType: true,
        },
      });

      const conversationHistory = recentMessages
        .reverse()
        .map(msg => ({
          role: msg.messageType === 'user' ? ('user' as const) : ('assistant' as const),
          content: msg.content,
        }))
        .filter(msg => msg.role === 'user' || msg.role === 'assistant');

      // Send start event
      socket.emit(SocketEvent.AI_RESPONSE_START, {
        roomId,
      });

      // Stream the response
      const service = getLLMService();
      const response = await service.streamChat(
        message,
        conversationHistory,
        (chunk) => {
          if (!chunk.done) {
            // Stream content chunks
            socket.emit(SocketEvent.AI_RESPONSE_CHUNK, {
              roomId,
              content: chunk.content,
            });
          } else {
            // Final chunk with citations
            socket.emit(SocketEvent.AI_RESPONSE_END, {
              roomId,
              citations: chunk.citations,
            });
          }
        }
      );

      // Save the AI message with citations
      await service.saveMessageWithCitations(
        roomId,
        userId, // Using the requesting user's ID for the AI message
        response.content,
        response.citations,
        response.metadata,
        translation
      );

      // Broadcast the complete message to all room members
      io.to(roomId).emit(SocketEvent.MESSAGE_RECEIVED, {
        roomId,
        message: {
          content: response.content,
          messageType: 'ai',
          citations: response.citations,
          createdAt: new Date(),
        },
      });

    } catch (error) {
      console.error('AI chat error:', error);
      socket.emit(SocketEvent.AI_ERROR, {
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      });
    }
  });
}
