// src/pages/Dashboard/MobileOverlay.tsx
import { SidebarOpen } from 'lucide-react';

interface MobileOverlayProps {
  isMobile: boolean;
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
}

export default function MobileOverlay({ isMobile, isSidebarCollapsed, onToggleSidebar }: MobileOverlayProps) {
  return (
    <>
      {/* Mobile Sidebar Toggle Button - Positioned to avoid header overlap */}
      {isMobile && isSidebarCollapsed && (
        <button
          onClick={onToggleSidebar}
          className="fixed top-20 right-4 z-50 w-10 h-10 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-lg flex items-center justify-center transition-all duration-200"
          title="Open Menu"
        >
          <SidebarOpen className="w-5 h-5" />
        </button>
      )}

      {/* Mobile Sidebar Overlay */}
      {isMobile && !isSidebarCollapsed && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={onToggleSidebar}
        />
      )}
    </>
  );
}
