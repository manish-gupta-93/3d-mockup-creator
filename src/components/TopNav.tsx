import { NavLink } from 'react-router-dom';
import { Box, SquareKanban } from 'lucide-react';

const links = [
  { to: '/', label: 'Mockup Editor', icon: Box, end: true },
  { to: '/board', label: 'Project Board', icon: SquareKanban, end: false },
];

export function TopNav() {
  return (
    <nav
      className="glass flex h-14 shrink-0 items-center gap-6 border-b px-5"
      style={{ borderColor: 'hsl(var(--border))' }}
    >
      <span className="text-base font-bold text-gradient">3D Mockup Studio</span>
      <div className="flex items-center gap-1">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors hover:bg-[hsl(var(--muted))]"
            style={({ isActive }) =>
              isActive
                ? {
                    backgroundColor: 'hsl(var(--primary) / 0.1)',
                    color: 'hsl(var(--primary))',
                  }
                : { color: 'hsl(var(--muted-foreground))' }
            }
          >
            <Icon size={15} /> {label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
