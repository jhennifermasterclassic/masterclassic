import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { MAIA } from "@/components/dashboard/MAIA";

export function Layout() {
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);

  // Global keyboard shortcut for MAIA
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault();
        setIsCopilotOpen(prev => !prev);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-background dark:bg-gray-900">
      <Header />
      <div className="flex w-full pt-16">
        <Sidebar />
        <main className="flex-1 overflow-auto transition-all duration-300 lg:ml-64 bg-background dark:bg-gray-900">
          <Outlet />
        </main>
      </div>
      
      {/* MAIA Assistant */}
      <MAIA
        floating
        isOpen={isCopilotOpen}
        onToggle={() => setIsCopilotOpen(!isCopilotOpen)}
      />
    </div>
  );
}