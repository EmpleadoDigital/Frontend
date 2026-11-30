import { NavLink } from 'react-router-dom';
import { cn } from '@/shared/lib/utils';
import type { NavItem } from '@/shared/layout/nav-items';

interface MobileNavProps {
  items: NavItem[];
  escalationsCount?: number;
}

export function MobileNav({ items, escalationsCount = 0 }: MobileNavProps) {
  const visibleItems = items.slice(0, 5);

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-[#D9DADC] bg-[#2B2D31] px-2 py-1.5 text-white lg:hidden">
      {visibleItems.map((item) => {
        const Icon = item.icon;
        const isInbox = item.to === '/inbox';
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'relative flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1.5 text-[10px] font-medium transition-colors',
                isActive
                  ? 'text-[#FFC93C]'
                  : 'text-[#D9DADC]/80 hover:text-white',
              )
            }
          >
            <Icon className="h-4 w-4" />
            <span className="truncate max-w-[64px]">{item.label.split(' ')[0]}</span>
            {isInbox && escalationsCount > 0 && (
              <span className="absolute right-1 top-0.5 h-2 w-2 rounded-full bg-red-500" />
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}
