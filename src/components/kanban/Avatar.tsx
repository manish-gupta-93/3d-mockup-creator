import type { Member } from '../../types/kanban';
import { initials } from '../../lib/kanban';

interface AvatarProps {
  member: Member;
  size?: 'sm' | 'md';
}

export function Avatar({ member, size = 'sm' }: AvatarProps) {
  const sizing = size === 'sm' ? 'h-6 w-6 text-[10px]' : 'h-8 w-8 text-xs';
  return (
    <span
      title={`${member.name} — ${member.role}`}
      aria-label={member.name}
      className={`${sizing} inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white border-2 select-none`}
      style={{
        backgroundColor: `hsl(${member.color})`,
        borderColor: 'hsl(var(--card))',
      }}
    >
      {initials(member.name)}
    </span>
  );
}

interface AvatarStackProps {
  members: Member[];
  max?: number;
  size?: 'sm' | 'md';
}

export function AvatarStack({ members, max = 3, size = 'sm' }: AvatarStackProps) {
  if (members.length === 0) return null;
  const shown = members.slice(0, max);
  const rest = members.length - shown.length;
  return (
    <div className="flex -space-x-1.5">
      {shown.map((member) => (
        <Avatar key={member.id} member={member} size={size} />
      ))}
      {rest > 0 && (
        <span
          className={`${size === 'sm' ? 'h-6 w-6 text-[10px]' : 'h-8 w-8 text-xs'} inline-flex items-center justify-center rounded-full font-semibold border-2 select-none`}
          style={{
            backgroundColor: 'hsl(var(--muted))',
            color: 'hsl(var(--muted-foreground))',
            borderColor: 'hsl(var(--card))',
          }}
        >
          +{rest}
        </span>
      )}
    </div>
  );
}
