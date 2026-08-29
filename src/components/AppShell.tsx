import { Outlet } from 'react-router-dom';
import { TopNav } from './TopNav';

export function AppShell() {
  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <TopNav />
      <div className="min-h-0 flex-1">
        <Outlet />
      </div>
    </div>
  );
}
