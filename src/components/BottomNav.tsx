import { IconHome, IconLock, IconStar, IconNote, IconShield, IconSettings } from './icons';
import type { Screen } from './Sidebar';

interface Props {
  active: Screen;
  onNav: (s: Screen) => void;
}

const ITEMS: { id: Screen; label: string; Icon: React.FC<{ size?: number; color?: string }> }[] = [
  { id: 'dashboard', label: 'Home', Icon: IconHome },
  { id: 'passwords', label: 'Vault', Icon: IconLock },
  { id: 'favorites', label: 'Saved', Icon: IconStar },
  { id: 'notes', label: 'Notes', Icon: IconNote },
  { id: 'security', label: 'Security', Icon: IconShield },
  { id: 'settings', label: 'Settings', Icon: IconSettings },
];

export default function BottomNav({ active, onNav }: Props) {
  return (
    <nav
      role="navigation"
      aria-label="Main navigation"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: '60px',
        background: 'rgba(9,12,20,0.97)',
        borderTop: '1px solid rgba(255,255,255,0.07)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        display: 'flex',
        alignItems: 'stretch',
        zIndex: 30,
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      {ITEMS.map(({ id, label, Icon }) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            onClick={() => onNav(id)}
            aria-label={label}
            aria-current={isActive ? 'page' : undefined}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '3px',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: isActive ? '#a78bfa' : '#334155',
              transition: 'color 0.15s',
              padding: '4px 2px',
              position: 'relative',
              outline: 'none',
              minWidth: '44px',
              minHeight: '44px',
            }}
            onFocus={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(124,58,237,0.08)'; }}
            onBlur={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'none'; }}
          >
            {/* Active indicator dot */}
            {isActive && (
              <div
                style={{
                  position: 'absolute',
                  top: '6px',
                  width: '24px',
                  height: '2px',
                  borderRadius: '99px',
                  background: '#7c3aed',
                }}
                aria-hidden="true"
              />
            )}
            <Icon size={18} color={isActive ? '#a78bfa' : undefined} />
            <span
              style={{
                fontSize: '10px',
                fontWeight: isActive ? 600 : 400,
                fontFamily: 'Inter',
                letterSpacing: '0.01em',
                lineHeight: 1,
              }}
            >
              {label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
