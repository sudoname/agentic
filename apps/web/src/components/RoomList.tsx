'use client';

import { useChatStore } from '@/stores/useChatStore';

const rooms = [
  { id: 'general-study-room', name: 'General Study', unread: 0 },
  { id: 'new-testament-room', name: 'New Testament', unread: 0 },
];

export default function RoomList() {
  const { currentRoomId, setCurrentRoom } = useChatStore();

  return (
    <div className="w-60 bg-discord-darker flex flex-col">
      {/* Workspace Header */}
      <div className="h-12 px-4 shadow-md flex items-center justify-between border-b border-discord-darkest">
        <h2 className="font-semibold text-white">Bible Study Community</h2>
        <button className="hover:text-white">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path d="M6 10a2 2 0 11-4 0 2 2 0 014 0zM12 10a2 2 0 11-4 0 2 2 0 014 0zM16 12a2 2 0 100-4 2 2 0 000 4z" />
          </svg>
        </button>
      </div>

      {/* Rooms List */}
      <div className="flex-1 overflow-y-auto scrollbar-thin pt-4">
        {/* Text Channels Section */}
        <div className="px-2 mb-2">
          <div className="px-2 py-1 text-xs font-semibold text-discord-textMuted uppercase tracking-wide flex items-center gap-1">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
            Study Rooms
          </div>

          {rooms.map((room) => (
            <button
              key={room.id}
              onClick={() => setCurrentRoom(room.id)}
              className={`w-full px-2 py-1.5 rounded flex items-center gap-2 group ${
                currentRoomId === room.id
                  ? 'bg-discord-gray text-white'
                  : 'text-discord-textMuted hover:bg-discord-gray hover:text-discord-text'
              }`}
            >
              <span className="text-discord-textMuted">#</span>
              <span className="flex-1 text-left text-sm truncate">{room.name}</span>
              {room.unread > 0 && (
                <span className="bg-white text-discord-dark text-xs font-bold px-1.5 rounded-full">
                  {room.unread}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* User Bar */}
      <div className="h-14 px-2 bg-discord-darkest flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-discord-accent flex items-center justify-center">
          <span className="text-sm font-bold">JD</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-white truncate">john_doe</div>
          <div className="text-xs text-discord-textMuted">#1234</div>
        </div>
        <button className="hover:text-white p-1">
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
    </div>
  );
}
