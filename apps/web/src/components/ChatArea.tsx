'use client';

import { useState, useEffect, useRef } from 'react';
import { useChatStore } from '@/stores/useChatStore';
import { useSocket } from '@/lib/useSocket';
import { SocketEvent } from '@agentic-church/shared/src/types';

export default function ChatArea() {
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { currentRoomId, messages, isConnected, isAiResponding } = useChatStore();
  const { socket } = useSocket(currentRoomId);

  const currentMessages = currentRoomId ? messages[currentRoomId] || [] : [];

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentMessages]);

  const handleSend = () => {
    if (!message.trim() || !currentRoomId) return;

    // Send message via Socket.IO
    socket.emit(SocketEvent.MESSAGE_SEND, {
      roomId: currentRoomId,
      userId: 'user1', // TODO: Get from auth context
      content: message,
    });

    setMessage('');
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  return (
    <div className="flex-1 flex flex-col bg-discord-dark">
      {/* Room Header */}
      <div className="h-12 px-4 shadow-md flex items-center gap-2 border-b border-discord-darkest">
        <span className="text-discord-textMuted">#</span>
        <h2 className="font-semibold text-white">
          {currentRoomId === 'general-study-room' ? 'General Study' : 'New Testament'}
        </h2>
        <div className="ml-auto flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-xs text-discord-textMuted">
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-4">
        {currentMessages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-discord-textMuted">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          <>
            {currentMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 mb-4 hover:bg-discord-darker px-2 py-1 rounded ${
                  msg.messageType === 'ai' ? 'bg-discord-darker/50' : ''
                }`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                  msg.messageType === 'ai' ? 'bg-purple-600' : 'bg-discord-accent'
                }`}>
                  <span className="text-sm font-bold">{msg.avatar}</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-white">{msg.username}</span>
                    {msg.messageType === 'ai' && (
                      <span className="text-xs bg-purple-600 px-2 py-0.5 rounded">AI</span>
                    )}
                    <span className="text-xs text-discord-textMuted" suppressHydrationWarning>
                      {formatTime(msg.timestamp)}
                    </span>
                  </div>
                  <p className="text-discord-text whitespace-pre-wrap">{msg.content}</p>
                  {msg.citations && msg.citations.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {msg.citations.map((citation, idx) => (
                        <span
                          key={idx}
                          className="text-xs bg-discord-gray px-2 py-1 rounded text-discord-accent cursor-pointer hover:bg-discord-darkest"
                        >
                          {citation}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isAiResponding && (
              <div className="flex gap-3 mb-4 px-2 py-1">
                <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-bold">AI</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-white">AI Assistant</span>
                    <span className="text-xs bg-purple-600 px-2 py-0.5 rounded">AI</span>
                  </div>
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-discord-accent rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-discord-accent rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-discord-accent rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Message Input */}
      <div className="p-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
            placeholder={`Message #${currentRoomId === 'general-study-room' ? 'General Study' : 'New Testament'}`}
            className="flex-1 bg-discord-gray text-discord-text px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-discord-accent placeholder-discord-textMuted"
            disabled={!isConnected}
          />
          <button
            onClick={handleSend}
            disabled={!isConnected || !message.trim()}
            className="px-6 py-3 bg-discord-accent hover:bg-blue-600 text-white rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
