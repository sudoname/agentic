'use client';

export default function WorkspaceSidebar() {
  return (
    <div className="w-[72px] bg-discord-darkest flex flex-col items-center py-3 gap-2">
      {/* Workspace Icon */}
      <div className="relative group">
        <div className="w-12 h-12 rounded-2xl bg-discord-accent hover:rounded-xl transition-all duration-200 flex items-center justify-center cursor-pointer">
          <span className="text-xl font-bold">AC</span>
        </div>
        {/* Tooltip */}
        <div className="absolute left-full ml-2 px-2 py-1 bg-black text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          Agentic Church
        </div>
      </div>

      {/* Separator */}
      <div className="w-8 h-[2px] bg-discord-gray rounded-full"></div>

      {/* Add Workspace */}
      <button className="w-12 h-12 rounded-2xl bg-discord-darker hover:bg-discord-accent hover:rounded-xl transition-all duration-200 flex items-center justify-center group">
        <svg
          className="w-6 h-6"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" />
        </svg>
      </button>
    </div>
  );
}
