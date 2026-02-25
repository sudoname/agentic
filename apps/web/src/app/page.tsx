import WorkspaceSidebar from '@/components/WorkspaceSidebar';
import RoomList from '@/components/RoomList';
import ChatArea from '@/components/ChatArea';
import StudyTools from '@/components/StudyTools';

export default function Home() {
  return (
    <div className="flex h-screen overflow-hidden">
      {/* Workspace Sidebar - Left */}
      <WorkspaceSidebar />

      {/* Room List - Middle Left */}
      <RoomList />

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Chat Stream - Center */}
        <ChatArea />

        {/* Study Tools Panel - Right */}
        <StudyTools />
      </div>
    </div>
  );
}
