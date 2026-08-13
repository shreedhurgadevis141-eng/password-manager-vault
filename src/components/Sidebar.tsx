import { useState } from 'react';
import {
  IconHome,
  IconLock,
  IconStar,
  IconNote,
  IconShield,
  IconSettings,
  IconLogout,
  IconMenu,
  IconChevronRight,
} from './icons';

export type Screen =
  | 'dashboard'
  | 'passwords'
  | 'favorites'
  | 'notes'
  | 'security'
  | 'settings';

interface Props {
  active: Screen;
  onNav: (s: Screen) => void;
  onLock: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  profileName?: string;
  profileInitials?: string;
}

const NAV: { id: Screen; label: string; Icon: React.FC<{ size?: number; color?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', Icon: IconHome },
  { id: 'passwords', label: 'Passwords', Icon: IconLock },
  { id: 'favorites', label: 'Favorites', Icon: IconStar },
  { id: 'notes', label: 'Secure Notes', Icon: IconNote },
  { id: 'security', label: 'Security', Icon: IconShield },
  { id: 'settings', label: 'Settings', Icon: IconSettings },
];

export default function Sidebar({ active, onNav, onLock, collapsed, onToggleCollapse, profileName, profileInitials }: Props) {
  const w = collapsed ? 70 : 240;

  return (
    <aside
      className="sidebar-shell"
      style={{
        width: w,
        minWidth: w,
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        position: 'sticky',
        top: 0,
        transition: 'width 0.22s ease',
        overflow: 'hidden',
        zIndex: 20,
      }}
    >
      <div
        style={{
          padding: collapsed ? '20px 14px' : '24px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'space-between',
          gap: '12px',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: collapsed ? '0' : '12px' }}>
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 10px 22px rgba(124,58,237,0.26)',
            }}
          >
            <IconShield size={18} color="#fff" />
          </div>
          {!collapsed && (
            <div style={{ overflow: 'hidden' }}>
              <p style={{ margin: 0, fontSize: '14px', fontWeight: 800, color: '#f8fafc' }}>Panther Vault</p>
              <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Secure Access</p>
            </div>
          )}
        </div>

        {!collapsed && (
          <button
            onClick={onToggleCollapse}
            title="Collapse sidebar"
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '12px',
              border: '1px solid rgba(255,255,255,0.1)',
              background: 'rgba(255,255,255,0.04)',
              cursor: 'pointer',
              display: 'grid',
              placeItems: 'center',
              color: '#c4b5fd',
            }}
            aria-label="Toggle navigation"
          >
            <IconMenu size={16} />
          </button>
        )}
      </div>

      <nav style={{ flex: 1, padding: collapsed ? '14px 10px' : '18px 16px', overflowY: 'auto' }}>
        {NAV.map(({ id, label, Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              onClick={() => onNav(id)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: collapsed ? 0 : '12px',
                padding: collapsed ? '12px 0' : '12px 14px',
                borderRadius: '14px',
                border: 'none',
                background: isActive ? 'rgba(124,58,237,0.16)' : 'transparent',
                color: isActive ? '#f8fafc' : '#94a3b8',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                justifyContent: collapsed ? 'center' : 'flex-start',
                transition: 'background 0.2s, color 0.2s',
                marginBottom: '8px',
              }}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={18} color={isActive ? '#c4b5fd' : '#94a3b8'} />
              {!collapsed && <span style={{ flex: 1, textAlign: 'left' }}>{label}</span>}
            </button>
          );
        })}
      </nav>

      <div style={{ padding: collapsed ? '14px 10px' : '18px 16px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px',
            borderRadius: '16px',
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
              display: 'grid',
              placeItems: 'center',
              color: '#fff',
              fontWeight: 700,
            }}
          >
            {profileInitials ?? 'DV'}
          </div>
          {!collapsed && (
            <div style={{ minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: '13px', fontWeight: 700, color: '#f8fafc', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{profileName ?? 'Dhurga'}</p>
              <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8' }}>Encrypted vault</p>
            </div>
          )}
        </div>
        <button
            onClick={onLock}
            style={{
              width: '100%',
              marginTop: '12px',
              padding: '12px 14px',
              borderRadius: '14px',
              border: '1px solid rgba(255,255,255,0.08)',
              background: 'rgba(255,255,255,0.03)',
              color: '#f87171',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
            }}
          >
            <IconLogout size={16} /> Lock Vault
          </button>
        </div>
      </aside>
  );
}

function Tooltip({ label, show, children }: { label: string; show: boolean; children: React.ReactNode }) {
  const [visible, setVisible] = useState(false);
  if (!show) return <>{children}</>;
  return (
    <div
      style={{ position: 'relative' }}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      {visible && (
        <div
          style={{
            position: 'absolute',
            left: 'calc(100% + 10px)',
            top: '50%',
            transform: 'translateY(-50%)',
            background: '#1e293b',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '7px',
            padding: '5px 10px',
            fontSize: '12px',
            color: '#e2e8f0',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            zIndex: 999,
            boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
          }}
        >
          {label}
          <div
            style={{
              position: 'absolute',
              left: '-5px',
              top: '50%',
              width: '8px',
              height: '8px',
              background: '#1e293b',
              borderLeft: '1px solid rgba(255,255,255,0.1)',
              borderBottom: '1px solid rgba(255,255,255,0.1)',
              transform: 'translateY(-50%) rotate(45deg)',
            }}
          />
        </div>
      )}
    </div>
  );
}
