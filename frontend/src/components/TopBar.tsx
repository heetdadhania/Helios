import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, MessageSquare, User as UserIcon } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { NotificationBell } from './shared/NotificationBell';
import { ContactSupportButton } from './client/ContactSupportButton';
import { useAuth } from '@/hooks/useAuth';
import { useBasePath } from '@/hooks/useBasePath';

interface TopBarProps {
  title: string;
  onMenuClick?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ title, onMenuClick }) => {
  const { user, logout } = useAuth();
  const basePath = useBasePath();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase()
    : user?.email
    ? user.email.substring(0, 2).toUpperCase()
    : 'HE';

  const roleLabel =
    user?.role === 'smb_owner'
      ? 'Organization Owner'
      : user?.role === 'admin'
      ? 'System Administrator'
      : 'Operations Team';

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const handleNavigate = (path: string) => {
    setMenuOpen(false);
    navigate(path);
  };

  return (
    <header className="h-14 px-4 sm:px-6 flex items-center justify-between border-b border-border bg-background/95 backdrop-blur-sm sticky top-0 z-20">
      {/* Left: Mobile Menu Trigger + Page Context */}
      <div className="flex items-center gap-3 min-w-0">
        {onMenuClick && (
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
            className="md:hidden w-8 h-8 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary border border-border transition-colors"
          >
            <Menu className="w-4 h-4" />
          </button>
        )}
        <h1 className="text-[15px] sm:text-base font-semibold tracking-tight text-foreground truncate">
          {title}
        </h1>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {user?.role === 'smb_owner' && <ContactSupportButton variant="navbar" />}

        <NotificationBell />

        <ThemeToggle />

        {/* Profile Dropdown */}
        <div className="relative pl-1" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label="Account menu"
            className="flex items-center gap-2 h-8 pl-1 pr-2 rounded-md hover:bg-secondary border border-transparent hover:border-border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="w-6 h-6 rounded-sm bg-accent/15 text-accent border border-accent/25 flex items-center justify-center text-[11px] font-semibold">
              {initials}
            </span>
            <span className="hidden sm:inline text-xs font-medium text-foreground max-w-[140px] truncate">
              {user?.name || user?.email}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-muted-foreground hidden sm:inline" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              aria-label="User account actions"
              className="absolute right-0 mt-1.5 w-64 py-1.5 rounded-lg bg-popover text-popover-foreground border border-border shadow-lg z-50"
            >
              <div className="px-3.5 py-2.5 border-b border-border">
                <p className="text-xs font-semibold text-foreground truncate">
                  {user?.name || user?.email}
                </p>
                <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                  {user?.email}
                </p>
                <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-sm bg-secondary text-secondary-foreground border border-border">
                    {roleLabel}
                  </span>
                  {user?.business_name && (
                    <span className="text-[10px] font-medium text-muted-foreground truncate max-w-[130px]">
                      {user.business_name}
                    </span>
                  )}
                </div>
              </div>

              <div className="py-1">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleNavigate(`${basePath}/profile`)}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-foreground hover:bg-secondary transition-colors"
                >
                  <UserIcon className="w-3.5 h-3.5 text-muted-foreground" />
                  <span>Profile information</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleNavigate(`${basePath}/support`)}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-foreground hover:bg-secondary transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-muted-foreground" />
                  <span>{user?.role === 'smb_owner' ? 'Support' : 'Support inbox'}</span>
                </button>
              </div>

              <div className="border-t border-border pt-1">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
