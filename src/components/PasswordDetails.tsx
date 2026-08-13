import { useState, useEffect } from 'react';
import { useWindowSize, BREAKPOINTS } from '../hooks/useWindowSize';
import type { PasswordEntry } from '../data';
import { SITE_COLORS, SITE_INITIALS, checkStrength } from '../data';
import {
  IconEye,
  IconEyeOff,
  IconCopy,
  IconEdit,
  IconTrash,
  IconStar,
  IconX,
  IconExternalLink,
  IconShield,
} from './icons';

interface Props {
  entry: PasswordEntry;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onToggleFavorite: () => void;
  onCopy: (text: string, label: string) => void;
}

export default function PasswordDetails({
  entry,
  onClose,
  onEdit,
  onDelete,
  onToggleFavorite,
  onCopy,
}: Props) {
  const [showPwd, setShowPwd] = useState(false);
  const [copied, setCopied] = useState<'username' | 'password' | 'url' | null>(null);
  const { width } = useWindowSize();
  const isMobile = width < BREAKPOINTS.mobile;

  // Escape key to close
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  const copy = (text: string, field: 'username' | 'password' | 'url') => {
    const labels = { username: 'Username copied', password: 'Password copied', url: 'URL copied' };
    onCopy(text, labels[field]);
    setCopied(field);
    setTimeout(() => setCopied(null), 1600);
  };

  const color = SITE_COLORS[entry.site] || '#7c3aed';
  const initials = SITE_INITIALS[entry.site] || entry.site[0];
  const strength = checkStrength(entry.password);

  const strengthBars = [1, 2, 3, 4];

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.7)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: isMobile ? 'flex-end' : 'center',
        justifyContent: isMobile ? 'center' : 'flex-end',
        zIndex: 100,
      }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${entry.site} credential details`}
    >
      <div
        className="modal-card"
        style={{
          width: isMobile ? '100%' : '440px',
          height: isMobile ? '90vh' : '100vh',
          borderLeft: isMobile ? 'none' : '1px solid rgba(255,255,255,0.08)',
          borderTop: isMobile ? '1px solid rgba(255,255,255,0.08)' : 'none',
          borderRadius: isMobile ? '16px 16px 0 0' : '0',
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto',
          animation: isMobile
            ? 'slideUp 0.25s cubic-bezier(0.4,0,0.2,1)'
            : 'slideInRight 0.24s cubic-bezier(0.4,0,0.2,1)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '24px',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              background: color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'DM Sans',
              fontWeight: 700,
              fontSize: '16px',
              color: '#fff',
              flexShrink: 0,
            }}
          >
            {initials}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{ fontFamily: 'DM Sans', fontSize: '17px', fontWeight: 700, color: '#f1f5f9' }}
            >
              {entry.site}
            </div>
            <div style={{ fontSize: '12px', color: '#475569' }}>{entry.url}</div>
          </div>
          <button
            onClick={onToggleFavorite}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '6px',
              color: entry.favorite ? '#f59e0b' : '#334155',
            }}
          >
            <IconStar size={18} />
          </button>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '8px',
              cursor: 'pointer',
              padding: '6px',
              color: '#64748b',
              display: 'flex',
            }}
          >
            <IconX size={16} />
          </button>
        </div>

        {/* Fields */}
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <FieldRow label="Website URL" value={entry.url}>
            <div style={{ display: 'flex', gap: '6px' }}>
              <CopyBtn copied={copied === 'url'} onClick={() => copy(entry.url, 'url')} />
              <a
                href={`https://${entry.url}`}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '30px',
                  height: '30px',
                  borderRadius: '7px',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: '#64748b',
                  textDecoration: 'none',
                }}
              >
                <IconExternalLink size={13} />
              </a>
            </div>
          </FieldRow>

          <FieldRow label="Username / Email" value={entry.username}>
            <CopyBtn copied={copied === 'username'} onClick={() => copy(entry.username, 'username')} />
          </FieldRow>

          <div>
            <label style={{ fontSize: '11px', fontWeight: 600, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Password
            </label>
            <div
              style={{
                marginTop: '8px',
                padding: '10px 14px',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span
                style={{
                  flex: 1,
                  fontFamily: 'JetBrains Mono',
                  fontSize: '14px',
                  color: showPwd ? '#e2e8f0' : '#334155',
                  letterSpacing: showPwd ? '1px' : '3px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {showPwd ? entry.password : '•'.repeat(Math.min(entry.password.length, 16))}
              </span>
              <button
                onClick={() => setShowPwd(!showPwd)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#475569',
                  display: 'flex',
                  flexShrink: 0,
                }}
              >
                {showPwd ? <IconEyeOff size={15} /> : <IconEye size={15} />}
              </button>
              <CopyBtn copied={copied === 'password'} onClick={() => copy(entry.password, 'password')} />
            </div>
          </div>

          {/* Tags */}
          {entry.tags.length > 0 && (
            <div>
              <label style={{ fontSize: '11px', fontWeight: 600, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Tags
              </label>
              <div style={{ display: 'flex', gap: '6px', marginTop: '8px', flexWrap: 'wrap' }}>
                {entry.tags.map((tag) => (
                  <span
                    key={tag}
                    style={{
                      padding: '3px 10px',
                      borderRadius: '99px',
                      background: 'rgba(124,58,237,0.12)',
                      border: '1px solid rgba(124,58,237,0.2)',
                      color: '#c4b5fd',
                      fontSize: '11px',
                      fontWeight: 500,
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Security info */}
        <div
          style={{
            margin: '0 24px',
            padding: '18px',
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <IconShield size={14} color="#7c3aed" />
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#94a3b8' }}>
              Security Information
            </span>
          </div>

          {/* Strength */}
          <div style={{ marginBottom: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontSize: '12px', color: '#64748b' }}>Password Strength</span>
              <span style={{ fontSize: '12px', fontWeight: 600, color: strength.color }}>
                {strength.label}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '4px' }}>
              {strengthBars.map((i) => (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: '4px',
                    borderRadius: '99px',
                    background:
                      i <= strength.score ? strength.color : 'rgba(255,255,255,0.06)',
                    transition: 'background 0.3s',
                  }}
                />
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[
              { label: 'Created', value: entry.createdAt },
              { label: 'Last Updated', value: entry.updatedAt },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '12px', color: '#475569' }}>{label}</span>
                <span style={{ fontSize: '12px', color: '#64748b', fontFamily: 'JetBrains Mono' }}>
                  {value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div style={{ padding: '20px 24px 28px', display: 'flex', gap: '10px', marginTop: 'auto' }}>
          <button
            onClick={onEdit}
            style={{
              flex: 1,
              padding: '11px',
              borderRadius: '10px',
              background: 'rgba(124,58,237,0.15)',
              border: '1px solid rgba(124,58,237,0.25)',
              color: '#c4b5fd',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              fontFamily: 'DM Sans',
            }}
          >
            <IconEdit size={14} /> Edit
          </button>
          <button
            onClick={onDelete}
            style={{
              flex: 1,
              padding: '11px',
              borderRadius: '10px',
              background: 'rgba(239,68,68,0.1)',
              border: '1px solid rgba(239,68,68,0.2)',
              color: '#f87171',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              fontFamily: 'DM Sans',
            }}
          >
            <IconTrash size={14} /> Delete
          </button>
        </div>
      </div>
    </div>
  );
}

function FieldRow({
  label,
  value,
  children,
}: {
  label: string;
  value: string;
  children?: React.ReactNode;
}) {
  return (
    <div>
      <label
        style={{
          fontSize: '11px',
          fontWeight: 600,
          color: '#475569',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
        }}
      >
        {label}
      </label>
      <div
        style={{
          marginTop: '8px',
          padding: '10px 14px',
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        <span
          style={{
            flex: 1,
            fontSize: '13px',
            color: '#e2e8f0',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {value}
        </span>
        {children}
      </div>
    </div>
  );
}

function CopyBtn({ copied, onClick }: { copied: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: copied ? 'rgba(16,185,129,0.12)' : 'rgba(255,255,255,0.05)',
        border: `1px solid ${copied ? 'rgba(16,185,129,0.3)' : 'rgba(255,255,255,0.08)'}`,
        borderRadius: '7px',
        cursor: 'pointer',
        padding: '5px 8px',
        color: copied ? '#10b981' : '#64748b',
        fontSize: '11px',
        fontWeight: 600,
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        flexShrink: 0,
        transition: 'all 0.2s',
      }}
    >
      {copied ? 'Copied!' : <><IconCopy size={12} /> Copy</>}
    </button>
  );
}
