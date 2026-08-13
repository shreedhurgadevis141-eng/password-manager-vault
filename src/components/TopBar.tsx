import { useState } from 'react';
import { IconSearch, IconPlus, IconLock, IconShield, IconSettings, IconLogout } from './icons';
import type { Screen } from './Sidebar';

interface Props {
  searchQuery: string;
  onSearch: (q: string) => void;
  onAddPassword: () => void;
  onLock: () => void;
  title: string;
  onNav?: (s: Screen) => void;
  profileName?: string;
  profileInitials?: string;
}

export default function TopBar({ searchQuery, onSearch, onAddPassword, onLock, title, onNav, profileName, profileInitials }: Props) {
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <header
      role="banner"
      className="topbar-shell"
      style={{
        height: '62px',
        display: 'flex',
        alignItems: 'center',
        padding: '0 20px',
        gap: '14px',
        position: 'sticky',
        top: 0,
        zIndex: 10,
        flexShrink: 0,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', minWidth: '160px' }}>
        <span style={{ fontFamily: 'DM Sans', fontSize: '14px', fontWeight: 800, color: '#f8fafc', letterSpacing: '-0.03em' }}>{title}</span>
        <span style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>Your secure digital command center</span>
      </div>

      <div style={{ position: 'relative', flex: 1, maxWidth: '420px' }}>
        <IconSearch
          size={14}
          color="#64748b"
          style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
        />
        <input
          className="vault-input"
          type="search"
          placeholder="Search vault…"
          value={searchQuery}
          onChange={(e) => onSearch(e.target.value)}
          style={{ paddingLeft: '36px', height: '38px', fontSize: '13px' }}
          aria-label="Search vault"
        />
        {searchQuery && (
          <button
            onClick={() => onSearch('')}
            style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', fontSize: '16px', lineHeight: 1 }}
            aria-label="Clear search"
          >
            ×
          </button>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button
          onClick={onAddPassword}
          className="action-btn action-gradient"
          style={{ display: 'flex', alignItems: 'center', gap: '8px', whiteSpace: 'nowrap' }}
          aria-label="Add new password"
        >
          <IconPlus size={14} />
          Add Password
        </button>

        <button
          onClick={onLock}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 14px',
            borderRadius: '14px',
            border: '1px solid rgba(255,255,255,0.08)',
            background: 'rgba(255,255,255,0.04)',
            color: '#f87171',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: 700,
          }}
          aria-label="Lock vault"
        >
          <IconLock size={14} />
          Lock
        </button>

        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setProfileOpen((v) => !v)}
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
              border: profileOpen ? '2px solid rgba(124,58,237,0.6)' : '2px solid transparent',
              cursor: 'pointer',
              display: 'grid',
              placeItems: 'center',
              color: '#fff',
              fontFamily: 'DM Sans',
              fontWeight: 700,
            }}
            aria-label="Open profile menu"
            aria-expanded={profileOpen}
          >
            {profileInitials ?? (profileName ? profileName.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0,2) : 'DV')}
          </button>

          {profileOpen && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 10px)',
                right: 0,
                width: '220px',
                background: '#0b1224',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '18px',
                boxShadow: '0 20px 40px rgba(0,0,0,0.45)',
                overflow: 'hidden',
                zIndex: 50,
              }}
              role="menu"
            >
              <div style={{ padding: '16px 18px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#f8fafc' }}>{profileName ?? 'Dhurga'}</div>
                <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>Personal vault saved</div>
              </div>
              {onNav && (
                <button
                  role="menuitem"
                  onClick={() => { onNav('settings'); setProfileOpen(false); }}
                  style={menuItemStyle}
                >
                  <IconSettings size={14} /> Settings
                </button>
              )}
              <button
                role="menuitem"
                onClick={() => { onLock(); setProfileOpen(false); }}
                style={{ ...menuItemStyle, color: '#f87171' }}
              >
                <IconLogout size={14} /> Lock Vault
              </button>
            </div>
          )}
        </div>
      </div>

      {profileOpen && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 49 }}
          onClick={() => setProfileOpen(false)}
          aria-hidden="true"
        />
      )}
    </header>
  );
}

const menuItemStyle: React.CSSProperties = {
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  padding: '12px 16px',
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  color: '#c4b5fd',
  fontSize: '13px',
  fontWeight: 500,
  fontFamily: 'Inter',
  textAlign: 'left',
  transition: 'background 0.15s',
  outline: 'none',
};
