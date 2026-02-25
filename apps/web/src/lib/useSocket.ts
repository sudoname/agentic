import { useEffect } from 'react';
import { getSocket, connectSocket, disconnectSocket } from './socket';
import { useChatStore } from '@/stores/useChatStore';
import { SocketEvent } from '@agentic-church/shared/src/types';
import { fetchMessages } from './api';

export function useSocket(roomId: string | null) {
  const { addMessage, setConnected, setAiResponding, setMessages } = useChatStore();

  useEffect(() => {
    if (!roomId) {
      console.log('⚠️ No roomId provided, skipping socket connection');
      return;
    }

    console.log('🔌 Attempting to connect socket for room:', roomId);
    const socket = getSocket();

    // Connect socket
    connectSocket();
    console.log('🔌 Socket connect called, current status:', socket.connected);

    // Load message history
    fetchMessages(roomId, 50)
      .then((response) => {
        const messages = response.messages.map((msg) => ({
          id: msg.id,
          userId: msg.userId,
          username: msg.username,
          avatar: msg.avatar,
          content: msg.content,
          messageType: msg.messageType as 'user' | 'ai' | 'system',
          timestamp: new Date(msg.timestamp),
          citations: msg.citations,
        }));
        setMessages(roomId, messages);
        console.log(`📜 Loaded ${messages.length} messages for room ${roomId}`);
      })
      .catch((error) => {
        console.error('Failed to load message history:', error);
        // Initialize with empty array if fetch fails
        setMessages(roomId, []);
      });

    // Join room
    socket.emit('room:join', roomId);

    // Listen for connection status
    const handleConnect = () => {
      setConnected(true);
      console.log('Connected to room:', roomId);
    };

    const handleDisconnect = () => {
      setConnected(false);
    };

    // Listen for messages
    const handleMessage = (data: any) => {
      addMessage(roomId, {
        id: data.message.id || Date.now().toString(),
        userId: data.userId || 'unknown',
        username: data.username || 'Unknown User',
        avatar: data.avatar || 'U',
        content: data.message.content,
        messageType: data.message.messageType || 'user',
        timestamp: new Date(data.message.createdAt),
        citations: data.message.citations,
      });
    };

    // Listen for AI responses
    const handleAiResponseStart = () => {
      setAiResponding(true);
    };

    const handleAiResponseChunk = (data: any) => {
      // Handle streaming AI response chunks
      console.log('AI chunk:', data.content);
    };

    const handleAiResponseEnd = (data: any) => {
      setAiResponding(false);
      console.log('AI response complete, citations:', data.citations);
    };

    const handleAiError = (data: any) => {
      setAiResponding(false);
      console.error('AI error:', data.error);
    };

    // Attach listeners
    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on(SocketEvent.MESSAGE_RECEIVED, handleMessage);
    socket.on(SocketEvent.AI_RESPONSE_START, handleAiResponseStart);
    socket.on(SocketEvent.AI_RESPONSE_CHUNK, handleAiResponseChunk);
    socket.on(SocketEvent.AI_RESPONSE_END, handleAiResponseEnd);
    socket.on(SocketEvent.AI_ERROR, handleAiError);

    // Cleanup
    return () => {
      socket.emit('room:leave', roomId);
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off(SocketEvent.MESSAGE_RECEIVED, handleMessage);
      socket.off(SocketEvent.AI_RESPONSE_START, handleAiResponseStart);
      socket.off(SocketEvent.AI_RESPONSE_CHUNK, handleAiResponseChunk);
      socket.off(SocketEvent.AI_RESPONSE_END, handleAiResponseEnd);
      socket.off(SocketEvent.AI_ERROR, handleAiError);
    };
  }, [roomId, addMessage, setConnected, setAiResponding, setMessages]);

  return { socket: getSocket() };
}
