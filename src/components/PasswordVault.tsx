import { useState } from 'react';
import type { PasswordEntry } from '../data';
import { SITE_COLORS, SITE_INITIALS, checkStrength } from '../data';
import {
  IconStar,
  IconCopy,
  IconEdit,
  IconTrash,
  IconChevronRight,
  IconPlus,
  IconLock,
} from './icons';
import { VaultSkeleton } from './Skeleton';

interface Props {
  passwords: PasswordEntry[];
  filterFavorites?: boolean;
  searchQuery: string;
  onSearch: (q: string) => void;
  onSelect: (entry: PasswordEntry) => void;
  onAdd: () => void;
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
  onCopy: (text: string, label: string) => void;
  loading?: boolean;
}

const CATEGORIES = ['All', 'Dev', 'Work', 'Personal', 'Entertainment', 'Shopping', 'Finance'];

export default function PasswordVault({
  passwords,
  filterFavorites,
  searchQuery,
  onSearch,
  onSelect,
  onAdd,
  onToggleFavorite,
  onDelete,
  onCopy,
  loading,
}: Props) {
  const [category, setCategory] = useState('All');

  let filtered = passwords;
  if (filterFavorites) filtered = filtered.filter((p) => p.favorite);
  if (searchQuery)
    filtered = filtered.filter(
      (p) =>
        p.site.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.username.toLowerCase().includes(searchQuery.toLowerCase())
    );
  if (category !== 'All')
    filtered = filtered.filter((p) =>
      p.tags.some((t) => t.toLowerCase() === category.toLowerCase())
    );

  const strengthColor = (s: PasswordEntry['strength']) => {
    if (s === 'very-strong') return '#7c3aed';
    if (s === 'strong') return '#10b981';
    if (s === 'fair') return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '14px 22px',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          flexShrink: 0,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ position: 'relative', flex: '0 0 260px' }}>
          <IconSearch
            size={13}
            color="#475569"
            style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
          />
          <input
            className="vault-input"
            type="text"
            placeholder="Search passwords…"
            value={searchQuery}
            onChange={(e) => onSearch(e.target.value)}
            style={{ paddingLeft: '30px', height: '34px', fontSize: '13px' }}
            aria-label="Search passwords"
          />
        </div>

        {/* Category pills */}
        <div style={{ display: 'flex', gap: '5px', overflowX: 'auto', flex: 1 }}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              style={{
                padding: '4px 11px',
                borderRadius: '99px',
                border: '1px solid',
                borderColor: category === cat ? '#7c3aed' : 'rgba(255,255,255,0.07)',
                background: category === cat ? 'rgba(124,58,237,0.14)' : 'transparent',
                color: category === cat ? '#c4b5fd' : '#4b5563',
                fontSize: '12px',
                fontWeight: 500,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                fontFamily: 'Inter',
                transition: 'all 0.15s',
                outline: 'none',
              }}
              onFocus={(e) => { (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 0 2px rgba(124,58,237,0.3)'; }}
              onBlur={(e) => { (e.currentTarget as HTMLButtonElement).style.boxShadow = 'none'; }}
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          onClick={onAdd}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '7px 14px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, #7c3aed, #6d28d9)',
            border: 'none',
            cursor: 'pointer',
            color: '#fff',
            fontSize: '13px',
            fontWeight: 600,
            fontFamily: 'DM Sans',
            boxShadow: '0 2px 10px rgba(124,58,237,0.25)',
            flexShrink: 0,
            transition: 'opacity 0.15s',
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = '0.88'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = '1'; }}
          aria-label="Add new password"
        >
          <IconPlus size={13} /> Add
        </button>
      </div>

      {/* Count */}
      <div style={{ padding: '10px 22px 0', flexShrink: 0 }}>
        <span style={{ fontSize: '12px', color: '#334155' }}>
          {filtered.length} credential{filtered.length !== 1 ? 's' : ''}
          {filterFavorites ? ' · Favorites' : ''}
          {searchQuery ? ` matching "${searchQuery}"` : ''}
        </span>
      </div>

      {/* List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '8px 22px 24px' }}>
        {loading ? (
          <VaultSkeleton />
        ) : filtered.length === 0 ? (
          <EmptyState
            filterFavorites={filterFavorites}
            searchQuery={searchQuery}
            onAdd={onAdd}
          />
        ) : (
          <div
            className="panel-strong"
            style={{ overflow: 'hidden', marginTop: '8px' }}
            role="list"
            aria-label="Password list"
          >
            {filtered.map((entry, idx) => {
              const color = SITE_COLORS[entry.site] || '#7c3aed';
              const initials = SITE_INITIALS[entry.site] || entry.site[0];
              const strengthKey: PasswordEntry['strength'] = entry.strength ?? ((): PasswordEntry['strength'] => {
                const s = checkStrength(entry.password);
                return s.score >= 4 ? 'very-strong' : s.score === 3 ? 'strong' : s.score === 2 ? 'fair' : 'weak';
              })();
              return (
                <div
                  key={entry.id}
                  role="listitem"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    padding: '13px 16px',
                    borderBottom:
                      idx < filtered.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                    cursor: 'pointer',
                    transition: 'background 0.15s',
                    outline: 'none',
                  }}
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onSelect(entry); }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.02)'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.background = 'none'; }}
                  onClick={() => onSelect(entry)}
                >
                  {/* Site icon */}
                  <div
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '10px',
                      background: color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      fontFamily: 'DM Sans',
                      fontWeight: 700,
                      fontSize: '12px',
                      color: '#fff',
                      letterSpacing: '-0.3px',
                    }}
                    aria-hidden="true"
                  >
                    {initials}
                  </div>

                  {/* Name + user */}
                  <div style={{ minWidth: '130px', flex: '0 0 130px' }}>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#f1f5f9', lineHeight: 1.2 }}>
                      {entry.site}
                    </div>
                    <div
                      style={{
                        fontSize: '12px',
                        color: '#4b5563',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        maxWidth: '130px',
                        marginTop: '2px',
                      }}
                    >
                      {entry.username}
                    </div>
                  </div>

                  {/* Password masked */}
                  <div
                    style={{
                      flex: 1,
                      fontFamily: 'JetBrains Mono',
                      fontSize: '13px',
                      color: '#64748b',
                      letterSpacing: '3px',
                      userSelect: 'none',
                    }}
                    aria-label="Password (masked)"
                  >
                    ••••••••••••
                  </div>

                  {/* Last updated */}
                  <div
                    style={{
                      fontSize: '11px',
                      color: '#334155',
                      minWidth: '72px',
                      textAlign: 'right',
                      fontFamily: 'JetBrains Mono',
                    }}
                  >
                    {entry.updatedAt}
                  </div>

                  {/* Strength dot */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', minWidth: '82px' }}>
                    <div
                      style={{
                        width: '6px',
                        height: '6px',
                        borderRadius: '50%',
                        background: strengthColor(strengthKey),
                        flexShrink: 0,
                      }}
                      aria-hidden="true"
                    />
                    <span
                      style={{
                        fontSize: '11px',
                        color: strengthColor(strengthKey),
                        fontWeight: 600,
                        textTransform: 'capitalize',
                      }}
                    >
                      {strengthKey.replace('-', ' ')}
                    </span>
                  </div>

                  {/* Actions */}
                  <div
                    style={{ display: 'flex', alignItems: 'center', gap: '1px', flexShrink: 0 }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ActionBtn
                      onClick={() => onToggleFavorite(entry.id)}
                      title={entry.favorite ? 'Remove favorite' : 'Add to favorites'}
                      danger={false}
                      aria-label={entry.favorite ? 'Remove favorite' : 'Favorite'}
                    >
                      <IconStar size={14} color={entry.favorite ? '#f59e0b' : '#334155'} />
                    </ActionBtn>
                    <ActionBtn
                      onClick={() => onCopy(entry.password, 'Password copied')}
                      title="Copy password"
                      aria-label="Copy password"
                    >
                      <IconCopy size={14} color="#334155" />
                    </ActionBtn>
                    <ActionBtn
                      onClick={() => onSelect(entry)}
                      title="Edit"
                      aria-label="View & edit"
                    >
                      <IconEdit size={14} color="#334155" />
                    </ActionBtn>
                    <ActionBtn
                      onClick={() => onDelete(entry.id)}
                      danger
                      title="Delete"
                      aria-label="Delete"
                    >
                      <IconTrash size={14} color="#334155" />
                    </ActionBtn>
                  </div>

                  <IconChevronRight size={13} color="#64748b" style={{ flexShrink: 0 }} />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyState({
  filterFavorites,
  searchQuery,
  onAdd,
}: {
  filterFavorites?: boolean;
  searchQuery?: string;
  onAdd: () => void;
}) {
  if (searchQuery) {
    return (
      <div style={emptyWrap}>
        <div style={emptyIcon}><IconSearch size={28} color="#334155" /></div>
        <h3 style={emptyTitle}>No results for "{searchQuery}"</h3>
        <p style={emptyDesc}>Try a different name or username.</p>
      </div>
    );
  }
  if (filterFavorites) {
    return (
      <div style={emptyWrap}>
        <div style={emptyIcon}><IconStar size={28} color="#334155" /></div>
        <h3 style={emptyTitle}>No favorites yet</h3>
        <p style={emptyDesc}>Star your most-used credentials for quick access.</p>
      </div>
    );
  }
  return (
    <div style={emptyWrap}>
      <div style={{ ...emptyIcon, background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)' }}>
        <IconLock size={28} color="#7c3aed" />
      </div>
      <h3 style={emptyTitle}>Your vault is empty</h3>
      <p style={emptyDesc}>Add your first password to start protecting your accounts.</p>
      <button
        onClick={onAdd}
        style={{
          marginTop: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '7px',
          padding: '10px 20px',
          borderRadius: '10px',
          background: 'linear-gradient(135deg, #7c3aed, #6d28d9)',
          border: 'none',
          cursor: 'pointer',
          color: '#fff',
          fontSize: '13px',
          fontWeight: 600,
          fontFamily: 'DM Sans',
          boxShadow: '0 4px 14px rgba(124,58,237,0.3)',
        }}
      >
        <IconPlus size={14} /> Add Password
      </button>
    </div>
  );
}

function ActionBtn({
  children,
  onClick,
  danger,
  title,
  'aria-label': ariaLabel,
}: {
  children: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
  title?: string;
  'aria-label'?: string;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      aria-label={ariaLabel}
      style={{
        width: '28px',
        height: '28px',
        borderRadius: '6px',
        border: 'none',
        background: 'transparent',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'background 0.15s',
        outline: 'none',
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background = danger
          ? 'rgba(239,68,68,0.12)'
          : 'rgba(255,255,255,0.07)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
      }}
      onFocus={(e) => {
        (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 0 2px rgba(124,58,237,0.35)';
      }}
      onBlur={(e) => {
        (e.currentTarget as HTMLButtonElement).style.boxShadow = 'none';
      }}
    >
      {children}
    </button>
  );
}

const emptyWrap: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '64px 24px',
  textAlign: 'center',
};
const emptyIcon: React.CSSProperties = {
  width: '64px',
  height: '64px',
  borderRadius: '16px',
  background: 'rgba(255,255,255,0.03)',
  border: '1px solid rgba(255,255,255,0.07)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: '16px',
};
const emptyTitle: React.CSSProperties = {
  fontFamily: 'DM Sans',
  fontSize: '16px',
  fontWeight: 700,
  color: '#475569',
  margin: '0 0 6px',
};
const emptyDesc: React.CSSProperties = {
  fontSize: '13px',
  color: '#334155',
  margin: 0,
  maxWidth: '260px',
  lineHeight: 1.6,
};

function IconSearch({ size, color, style }: { size?: number; color?: string; style?: React.CSSProperties }) {
  return (
    <svg width={size || 18} height={size || 18} viewBox="0 0 24 24" fill="none" stroke={color || 'currentColor'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={style}>
      <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
    </svg>
  );
}
