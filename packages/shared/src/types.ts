import { z } from 'zod';

// ============================================
// Bible Reference Types
// ============================================

export const BibleReferenceSchema = z.object({
  book: z.string(),
  chapter: z.number(),
  verse: z.number().optional(),
  endVerse: z.number().optional(),
});

export type BibleReference = z.infer<typeof BibleReferenceSchema>;

export const NormalizedReferenceSchema = z.string().regex(/^[A-Z0-9]{3}\.\d+\.\d+(-\d+)?$/);
export type NormalizedReference = z.infer<typeof NormalizedReferenceSchema>;

// ============================================
// Message Types
// ============================================

export const MessageTypeSchema = z.enum(['user', 'ai', 'system']);
export type MessageType = z.infer<typeof MessageTypeSchema>;

export const ChatMessageSchema = z.object({
  id: z.string(),
  roomId: z.string(),
  userId: z.string(),
  content: z.string(),
  messageType: MessageTypeSchema,
  citations: z.array(z.object({
    reference: NormalizedReferenceSchema,
    translation: z.string(),
  })).optional(),
  createdAt: z.date(),
});

export type ChatMessage = z.infer<typeof ChatMessageSchema>;

// ============================================
// Room Types
// ============================================

export const RoomSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  isPublic: z.boolean(),
  memberCount: z.number().optional(),
});

export type Room = z.infer<typeof RoomSchema>;

// ============================================
// Socket Event Types
// ============================================

export enum SocketEvent {
  // Connection
  CONNECT = 'connect',
  DISCONNECT = 'disconnect',

  // Room events
  JOIN_ROOM = 'room:join',
  LEAVE_ROOM = 'room:leave',
  ROOM_JOINED = 'room:joined',
  ROOM_LEFT = 'room:left',

  // Message events
  MESSAGE_SEND = 'message:send',
  MESSAGE_RECEIVED = 'message:received',

  // AI events
  AI_REQUEST = 'ai:request',
  AI_RESPONSE_START = 'ai:response:start',
  AI_RESPONSE_CHUNK = 'ai:response:chunk',
  AI_RESPONSE_END = 'ai:response:end',
  AI_ERROR = 'ai:error',

  // Presence
  USER_TYPING = 'user:typing',
  USER_STOPPED_TYPING = 'user:stopped_typing',
}
