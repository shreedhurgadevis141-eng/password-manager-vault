import { useState, useEffect } from 'react';
import type { PasswordEntry } from '../data';
import { checkStrength, generatePassword } from '../data';
import { IconEye, IconEyeOff, IconRefresh, IconX, IconCopy, IconShield, IconLock, IconNote } from './icons';

interface Props {
  existing?: PasswordEntry;
  onSave: (data: Omit<PasswordEntry, 'id' | 'createdAt' | 'updatedAt' | 'strength'>) => void;
  onCancel: () => void;
  onShowGenerator?: () => void;
}

const CATEGORIES = ['Personal', 'Work', 'Dev', 'Shopping', 'Entertainment', 'Finance', 'Social'];

export default function AddPassword({ existing, onSave, onCancel, onShowGenerator }: Props) {
  const [form, setForm] = useState({
    site: existing?.site || '',
    url: existing?.url || '',
    username: existing?.username || '',
    password: existing?.password || '',
    notes: '',
    tags: existing?.tags.join(', ') || '',
    category: existing?.tags[0] || 'Personal',
    favorite: existing?.favorite || false,
  });
  const [showPwd, setShowPwd] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  // Escape key to cancel
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onCancel]);

  const strength = checkStrength(form.password);
  const bars = [1, 2, 3, 4];

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.site.trim()) e.site = 'Website name is required';
    if (!form.username.trim()) e.username = 'Username or email is required';
    if (!form.password.trim()) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleGenerate = () => {
    const pwd = generatePassword(16, true, true, true, true);
    setForm((f) => ({ ...f, password: pwd }));
    setShowPwd(true);
    setErrors((e) => ({ ...e, password: '' }));
  };

  const handleCopyPwd = () => {
    navigator.clipboard.writeText(form.password).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleSave = () => {
    if (!validate()) return;
    const tags = form.tags.split(',').map((t) => t.trim()).filter(Boolean);
    if (form.category && !tags.includes(form.category.toLowerCase())) {
      tags.unshift(form.category.toLowerCase());
    }
    onSave({
      site: form.site.trim(),
      url: form.url.trim(),
      username: form.username.trim(),
      password: form.password,
      favorite: form.favorite,
      tags,
    });
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.72)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
        padding: '24px',
      }}
      onClick={onCancel}
    >
      <div
        className="dialog-card"
        style={{
          width: '100%',
          maxWidth: '560px',
          overflow: 'hidden',
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '18px 22px',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            flexShrink: 0,
          }}
        >
          <div>
            <h2
              style={{
                fontFamily: 'DM Sans',
                fontSize: '17px',
                fontWeight: 700,
                color: '#f1f5f9',
                margin: 0,
              }}
            >
              {existing ? 'Edit Credential' : 'Add New Password'}
            </h2>
            <p style={{ color: '#475569', fontSize: '12px', margin: '2px 0 0' }}>
              Encrypted and stored locally on your device
            </p>
          </div>
          <button
            onClick={onCancel}
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '8px',
              cursor: 'pointer',
              padding: '7px',
              color: '#64748b',
              display: 'flex',
              transition: 'all 0.15s',
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.08)'; (e.currentTarget as HTMLButtonElement).style.color = '#94a3b8'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.05)'; (e.currentTarget as HTMLButtonElement).style.color = '#64748b'; }}
          >
            <IconX size={16} />
          </button>
        </div>

        {/* Scrollable body */}
        <div style={{ overflowY: 'auto', flex: 1, padding: '20px 22px' }}>
          {/* Section: Login Information */}
          <SectionHeader icon={<IconLock size={13} color="#7c3aed" />} label="Login Information" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
            <Row label="Website / App Name" error={errors.site} required>
              <input
                className="vault-input"
                placeholder="e.g. GitHub, Netflix, Amazon"
                value={form.site}
                onChange={(e) => {
                  setForm((f) => ({ ...f, site: e.target.value }));
                  if (errors.site) setErrors((er) => ({ ...er, site: '' }));
                }}
                style={{ borderColor: errors.site ? 'rgba(239,68,68,0.5)' : undefined }}
              />
            </Row>
            <Row label="Website URL">
              <input
                className="vault-input"
                placeholder="github.com"
                value={form.url}
                onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
              />
            </Row>
            <Row label="Username / Email" error={errors.username} required>
              <input
                className="vault-input"
                placeholder="you@email.com"
                value={form.username}
                onChange={(e) => {
                  setForm((f) => ({ ...f, username: e.target.value }));
                  if (errors.username) setErrors((er) => ({ ...er, username: '' }));
                }}
                style={{ borderColor: errors.username ? 'rgba(239,68,68,0.5)' : undefined }}
              />
            </Row>
          </div>

          {/* Section: Security */}
          <SectionHeader icon={<IconShield size={13} color="#7c3aed" />} label="Security" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
            <Row label="Password" error={errors.password} required>
              <div style={{ position: 'relative' }}>
                <input
                  className="vault-input"
                  type={showPwd ? 'text' : 'password'}
                  placeholder="Enter or generate a strong password"
                  value={form.password}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, password: e.target.value }));
                    if (errors.password) setErrors((er) => ({ ...er, password: '' }));
                  }}
                  style={{
                    paddingRight: '92px',
                    fontFamily: showPwd ? 'JetBrains Mono' : 'Inter',
                    borderColor: errors.password ? 'rgba(239,68,68,0.5)' : undefined,
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    right: '8px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    display: 'flex',
                    gap: '2px',
                  }}
                >
                  {form.password && (
                    <IconBtn onClick={handleCopyPwd} title="Copy password">
                      {copied
                        ? <span style={{ fontSize: '10px', color: '#10b981', fontWeight: 600 }}>✓</span>
                        : <IconCopy size={13} color="#475569" />}
                    </IconBtn>
                  )}
                  <IconBtn onClick={() => setShowPwd(!showPwd)} title={showPwd ? 'Hide' : 'Show'}>
                    {showPwd ? <IconEyeOff size={13} color="#475569" /> : <IconEye size={13} color="#475569" />}
                  </IconBtn>
                  <button
                    onClick={handleGenerate}
                    title="Generate password"
                    style={{
                      background: 'rgba(124,58,237,0.14)',
                      border: '1px solid rgba(124,58,237,0.25)',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      color: '#c4b5fd',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '4px 6px',
                      transition: 'all 0.15s',
                      gap: '3px',
                    }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(124,58,237,0.22)'; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(124,58,237,0.14)'; }}
                  >
                    <IconRefresh size={13} />
                  </button>
                </div>
              </div>

              {/* Strength meter */}
              {form.password && (
                <div style={{ marginTop: '8px' }}>
                  <div style={{ display: 'flex', gap: '4px', marginBottom: '5px' }}>
                    {bars.map((b) => (
                      <div
                        key={b}
                        className="strength-bar"
                        style={{
                          flex: 1,
                          height: '3px',
                          borderRadius: '99px',
                          background: b <= strength.score ? strength.color : 'rgba(255,255,255,0.06)',
                          transition: 'background 0.3s',
                        }}
                      />
                    ))}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '11px', color: strength.color, fontWeight: 600 }}>
                      {strength.label}
                    </span>
                    {strength.score < 3 && (
                      <span style={{ fontSize: '11px', color: '#475569' }}>
                        Add uppercase, numbers & symbols
                      </span>
                    )}
                  </div>
                </div>
              )}
            </Row>

            {onShowGenerator && (
              <button
                onClick={onShowGenerator}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '9px 14px',
                  borderRadius: '9px',
                  background: 'rgba(124,58,237,0.08)',
                  border: '1px solid rgba(124,58,237,0.18)',
                  color: '#c4b5fd',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontFamily: 'DM Sans',
                  alignSelf: 'flex-start',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(124,58,237,0.14)'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(124,58,237,0.08)'; }}
              >
                <IconRefresh size={13} /> Open Password Generator
              </button>
            )}
          </div>

          {/* Section: Organization */}
          <SectionHeader icon={<IconNote size={13} color="#7c3aed" />} label="Organization" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <Row label="Category">
              <select
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '10px',
                  color: '#e8eaf0',
                  outline: 'none',
                  width: '100%',
                  padding: '10px 14px',
                  fontFamily: 'Inter',
                  fontSize: '14px',
                  cursor: 'pointer',
                  transition: 'border-color 0.2s',
                  appearance: 'none',
                  WebkitAppearance: 'none',
                }}
                onFocus={(e) => { (e.currentTarget as HTMLSelectElement).style.borderColor = 'rgba(124,58,237,0.6)'; (e.currentTarget as HTMLSelectElement).style.boxShadow = '0 0 0 3px rgba(124,58,237,0.12)'; }}
                onBlur={(e) => { (e.currentTarget as HTMLSelectElement).style.borderColor = 'rgba(255,255,255,0.08)'; (e.currentTarget as HTMLSelectElement).style.boxShadow = 'none'; }}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c} style={{ background: '#0e1119' }}>{c}</option>
                ))}
              </select>
            </Row>
            <Row label="Tags">
              <input
                className="vault-input"
                placeholder="work, personal, dev (comma separated)"
                value={form.tags}
                onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
              />
            </Row>
            <Row label="Notes">
              <textarea
                className="vault-input"
                placeholder="Optional notes about this credential…"
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                rows={3}
                style={{ resize: 'none', lineHeight: 1.6 }}
              />
            </Row>

            {/* Favorite toggle */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                onClick={() => setForm((f) => ({ ...f, favorite: !f.favorite }))}
                style={{
                  padding: '5px 14px',
                  borderRadius: '8px',
                  border: `1px solid ${form.favorite ? 'rgba(245,158,11,0.3)' : 'rgba(255,255,255,0.08)'}`,
                  background: form.favorite ? 'rgba(245,158,11,0.1)' : 'rgba(255,255,255,0.03)',
                  color: form.favorite ? '#fcd34d' : '#64748b',
                  fontSize: '12px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  fontFamily: 'Inter',
                  transition: 'all 0.2s',
                }}
              >
                {form.favorite ? '⭐ Favorited' : '☆ Add to Favorites'}
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '14px 22px 18px',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            display: 'flex',
            gap: '10px',
            justifyContent: 'flex-end',
            flexShrink: 0,
          }}
        >
          <button
            onClick={onCancel}
            style={{
              padding: '10px 20px',
              borderRadius: '10px',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: '#64748b',
              fontSize: '13px',
              fontWeight: 500,
              cursor: 'pointer',
              fontFamily: 'Inter',
              transition: 'all 0.15s',
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.07)'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.04)'; }}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            style={{
              padding: '10px 24px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #7c3aed, #6d28d9)',
              border: 'none',
              color: '#fff',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: 'DM Sans',
              boxShadow: '0 4px 14px rgba(124,58,237,0.3)',
              transition: 'opacity 0.15s, box-shadow 0.15s',
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = '0.9'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = '1'; }}
          >
            {existing ? 'Save Changes' : 'Save Password'}
          </button>
        </div>
      </div>
    </div>
  );
}

function SectionHeader({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '7px',
        marginBottom: '10px',
        paddingBottom: '8px',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
      }}
    >
      {icon}
      <span style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.09em' }}>
        {label}
      </span>
    </div>
  );
}

function Row({ label, required, error, children }: { label: string; required?: boolean; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>
        {label}{required && <span style={{ color: '#7c3aed', marginLeft: '3px' }}>*</span>}
      </label>
      {children}
      {error && <p style={{ color: '#ef4444', fontSize: '11px', marginTop: '5px' }}>{error}</p>}
    </div>
  );
}

function IconBtn({ children, onClick, title }: { children: React.ReactNode; onClick: () => void; title?: string }) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: '6px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '4px',
        transition: 'all 0.15s',
        minWidth: '24px',
      }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.08)'; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.04)'; }}
    >
      {children}
    </button>
  );
}
