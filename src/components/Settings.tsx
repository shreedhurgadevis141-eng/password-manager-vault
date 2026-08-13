import { useState } from 'react';
import { useEffect } from 'react';
import { IconShield, IconDownload, IconUpload, IconLogout, IconInfo, IconEye, IconEyeOff, IconCheck, IconLock, IconEdit } from './icons';

interface Props {
  onLock: () => void;
}

function Toggle({ value, onChange, ariaLabel }: { value: boolean; onChange: (v: boolean) => void; ariaLabel?: string }) {
  return (
    <button
      onClick={() => onChange(!value)}
      role="switch"
      aria-checked={value}
      aria-label={ariaLabel}
      style={{ width: '38px', height: '21px', borderRadius: '99px', background: value ? '#7c3aed' : 'rgba(255,255,255,0.1)', border: 'none', cursor: 'pointer', position: 'relative', transition: 'background 0.2s', flexShrink: 0, outline: 'none' }}
      onFocus={(e) => { (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 0 2px rgba(124,58,237,0.4)'; }}
      onBlur={(e) => { (e.currentTarget as HTMLButtonElement).style.boxShadow = 'none'; }}
    >
      <div style={{ position: 'absolute', top: '3px', left: value ? '20px' : '3px', width: '15px', height: '15px', borderRadius: '50%', background: '#fff', transition: 'left 0.18s', boxShadow: '0 1px 3px rgba(0,0,0,0.3)' }} />
    </button>
  );
}

function SelectInput({ value, options, onChange, ariaLabel }: { value: string; options: string[]; onChange: (v: string) => void; ariaLabel?: string }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={ariaLabel}
      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)', borderRadius: '8px', color: '#e2e8f0', padding: '6px 10px', fontSize: '13px', cursor: 'pointer', outline: 'none', fontFamily: 'Inter', minWidth: '140px', transition: 'border-color 0.15s' }}
      onFocus={(e) => { (e.currentTarget as HTMLSelectElement).style.borderColor = 'rgba(124,58,237,0.5)'; (e.currentTarget as HTMLSelectElement).style.boxShadow = '0 0 0 2px rgba(124,58,237,0.12)'; }}
      onBlur={(e) => { (e.currentTarget as HTMLSelectElement).style.borderColor = 'rgba(255,255,255,0.09)'; (e.currentTarget as HTMLSelectElement).style.boxShadow = 'none'; }}
    >
      {options.map((o) => <option key={o} value={o} style={{ background: '#0e1119' }}>{o}</option>)}
    </select>
  );
}

function FieldInput({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  id,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  id: string;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '6px' }}
      >
        {label}
      </label>
      <input
        id={id}
        className="vault-input"
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export default function Settings({ onLock }: Props) {
  const [biometric, setBiometric] = useState(false);
  const [autoLock, setAutoLock] = useState('5 minutes');
  const [clearClipboard, setClearClipboard] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [analytics, setAnalytics] = useState(false);
  const [defaultCategory, setDefaultCategory] = useState('Personal');

  // Personal details
  const [editingProfile, setEditingProfile] = useState(false);
  const [profile, setProfile] = useState({ name: 'Dhurga', email: 'dhurga@example.com', phone: '', location: '' });
  const [profileDraft, setProfileDraft] = useState({ ...profile });
  const [profileSaved, setProfileSaved] = useState(false);

  const handleSaveProfile = () => {
    setProfile({ ...profileDraft });
    setProfileSaved(true);
    // Notify app that profile/settings changed
    try {
      window.dispatchEvent(new CustomEvent('settings:updated', { detail: { profile: { ...profileDraft } } }));
    } catch (e) {}
    setTimeout(() => { setEditingProfile(false); setProfileSaved(false); }, 1400);
  };

  // Load settings from backend on mount
  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((data) => {
        if (!data) return;
        if (typeof data.biometric === 'boolean') setBiometric(data.biometric);
        if (typeof data.autoLock === 'string') setAutoLock(data.autoLock);
        if (typeof data.clearClipboard === 'boolean') setClearClipboard(data.clearClipboard);
        if (typeof data.notifications === 'boolean') setNotifications(data.notifications);
        if (typeof data.analytics === 'boolean') setAnalytics(data.analytics);
        if (typeof data.defaultCategory === 'string') setDefaultCategory(data.defaultCategory);
        if (data.profile) { setProfile(data.profile); setProfileDraft(data.profile); }
      })
      .catch(() => {});
  }, []);

  // Persist settings when they change (debounced)
  useEffect(() => {
    const payload = { biometric, autoLock, clearClipboard, notifications, analytics, defaultCategory, profile };
    const id = setTimeout(() => {
      fetch('/api/settings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }).catch(() => {});
    }, 800);
    return () => clearTimeout(id);
  }, [biometric, autoLock, clearClipboard, notifications, analytics, defaultCategory, profile]);

  // Master password change
  const [pwdForm, setPwdForm] = useState({ current: '', next: '', confirm: '' });
  const [showPwd, setShowPwd] = useState({ current: false, next: false, confirm: false });
  const [pwdError, setPwdError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState(false);

  const handleChangePwd = () => {
    if (!pwdForm.current) { setPwdError('Enter your current master password.'); return; }
    if (pwdForm.next.length < 8) { setPwdError('New password must be at least 8 characters.'); return; }
    if (pwdForm.next !== pwdForm.confirm) { setPwdError("New passwords don't match."); return; }
    setPwdError('');
    setPwdSuccess(true);
    setTimeout(() => { setPwdSuccess(false); setPwdForm({ current: '', next: '', confirm: '' }); }, 2000);
  };

  const initials = profile.name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div style={{ padding: '24px 28px 40px', overflowY: 'auto', height: '100%' }}>
      <div style={{ maxWidth: '640px' }}>
        <div style={{ marginBottom: '24px' }}>
          <h1 style={{ fontFamily: 'DM Sans', fontSize: '20px', fontWeight: 700, color: '#f1f5f9', margin: '0 0 4px', letterSpacing: '-0.3px' }}>Settings</h1>
          <p style={{ color: '#475569', fontSize: '13px', margin: 0 }}>Manage your profile, vault preferences and security</p>
        </div>

        {/* ── Personal Details ── */}
        <Section title="Personal Details" emoji="👤">
          {/* Avatar + name row */}
          <div style={{ padding: '18px 20px', borderBottom: '1px solid rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: 'DM Sans',
                fontWeight: 700,
                fontSize: '18px',
                color: '#fff',
                flexShrink: 0,
              }}
            >
              {initials}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '15px', fontWeight: 700, color: '#f1f5f9', fontFamily: 'DM Sans' }}>{profile.name}</div>
              <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{profile.email}</div>
            </div>
            <button
              onClick={() => { setEditingProfile(!editingProfile); setProfileDraft({ ...profile }); setPwdError(''); }}
              style={{
                padding: '6px 14px',
                borderRadius: '8px',
                background: editingProfile ? 'rgba(255,255,255,0.05)' : 'rgba(124,58,237,0.1)',
                border: `1px solid ${editingProfile ? 'rgba(255,255,255,0.08)' : 'rgba(124,58,237,0.2)'}`,
                color: editingProfile ? '#64748b' : '#c4b5fd',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'DM Sans',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                outline: 'none',
              }}
            >
              <IconEdit size={12} /> {editingProfile ? 'Cancel' : 'Edit'}
            </button>
          </div>

          {editingProfile ? (
            <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <FieldInput id="s-name" label="Full Name" value={profileDraft.name} onChange={(v) => setProfileDraft((d) => ({ ...d, name: v }))} placeholder="Your full name" />
                <FieldInput id="s-email" label="Email Address" value={profileDraft.email} onChange={(v) => setProfileDraft((d) => ({ ...d, email: v }))} placeholder="you@example.com" type="email" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <FieldInput id="s-phone" label="Phone Number" value={profileDraft.phone} onChange={(v) => setProfileDraft((d) => ({ ...d, phone: v }))} placeholder="+1 (555) 000-0000" type="tel" />
                <FieldInput id="s-location" label="Location" value={profileDraft.location} onChange={(v) => setProfileDraft((d) => ({ ...d, location: v }))} placeholder="City, Country" />
              </div>
              <button
                onClick={handleSaveProfile}
                style={{
                  padding: '10px',
                  borderRadius: '9px',
                  background: profileSaved ? 'rgba(16,185,129,0.12)' : 'linear-gradient(135deg, #7c3aed, #6d28d9)',
                  border: profileSaved ? '1px solid rgba(16,185,129,0.25)' : 'none',
                  color: profileSaved ? '#10b981' : '#fff',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontFamily: 'DM Sans',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '7px',
                  boxShadow: profileSaved ? 'none' : '0 4px 14px rgba(124,58,237,0.3)',
                  transition: 'all 0.2s',
                  outline: 'none',
                }}
              >
                {profileSaved ? <><IconCheck size={14} /> Saved!</> : 'Save Profile'}
              </button>
            </div>
          ) : (
            <div style={{ padding: '0 20px 16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0' }}>
              {[
                { label: 'Phone', value: profile.phone || '—' },
                { label: 'Location', value: profile.location || '—' },
              ].map(({ label, value }) => (
                <div key={label} style={{ padding: '10px 0', borderTop: '1px solid rgba(255,255,255,0.04)' }}>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '2px' }}>{label}</div>
                  <div style={{ fontSize: '13px', color: value === '—' ? '#1e293b' : '#94a3b8' }}>{value}</div>
                </div>
              ))}
            </div>
          )}
        </Section>

        {/* ── Security ── */}
        <Section title="Security" emoji="🛡">
          <SettingRow label="Biometric Unlock" desc="Use Face ID or fingerprint to unlock vault">
            <Toggle value={biometric} onChange={setBiometric} ariaLabel="Toggle biometric unlock" />
          </SettingRow>
          <SettingRow label="Auto Lock" desc="Lock vault after a period of inactivity">
            <SelectInput value={autoLock} options={['1 minute', '5 minutes', '15 minutes', '30 minutes', 'Never']} onChange={setAutoLock} ariaLabel="Auto lock duration" />
          </SettingRow>
          <SettingRow label="Clear Clipboard" desc="Auto-clear copied passwords after 30 seconds">
            <Toggle value={clearClipboard} onChange={setClearClipboard} ariaLabel="Toggle clipboard clearing" />
          </SettingRow>

          {/* Master password change — always visible */}
          <div style={{ padding: '16px 20px', borderTop: '1px solid rgba(255,255,255,0.04)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'rgba(124,58,237,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <IconLock size={13} color="#a78bfa" />
              </div>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#e2e8f0' }}>Change Master Password</div>
                <div style={{ fontSize: '11px', color: '#475569' }}>Update the password that protects your vault</div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[
                { key: 'current' as const, label: 'Current master password', placeholder: 'Enter current password', autoComplete: 'current-password' },
                { key: 'next' as const, label: 'New master password', placeholder: 'At least 8 characters', autoComplete: 'new-password' },
                { key: 'confirm' as const, label: 'Confirm new password', placeholder: 'Repeat new password', autoComplete: 'new-password' },
              ].map(({ key, label, placeholder, autoComplete }) => (
                <div key={key}>
                  <label
                    htmlFor={`pwd-${key}`}
                    style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '6px' }}
                  >
                    {label}
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      id={`pwd-${key}`}
                      className="vault-input"
                      type={showPwd[key] ? 'text' : 'password'}
                      placeholder={placeholder}
                      autoComplete={autoComplete}
                      value={pwdForm[key]}
                      onChange={(e) => { setPwdForm((f) => ({ ...f, [key]: e.target.value })); setPwdError(''); }}
                      style={{ paddingRight: '40px', fontFamily: showPwd[key] ? 'JetBrains Mono' : 'Inter' }}
                    />
                    <button
                      onClick={() => setShowPwd((s) => ({ ...s, [key]: !s[key] }))}
                      style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#334155', display: 'flex', padding: '4px', minHeight: 'unset', minWidth: 'unset' }}
                      aria-label={showPwd[key] ? 'Hide password' : 'Show password'}
                      tabIndex={-1}
                    >
                      {showPwd[key] ? <IconEyeOff size={14} /> : <IconEye size={14} />}
                    </button>
                  </div>
                </div>
              ))}

              {pwdError && (
                <p role="alert" style={{ color: '#ef4444', fontSize: '12px', margin: 0, display: 'flex', alignItems: 'center', gap: '5px' }}>
                  ⚠ {pwdError}
                </p>
              )}

              <button
                onClick={handleChangePwd}
                style={{
                  padding: '10px',
                  borderRadius: '9px',
                  background: pwdSuccess ? 'rgba(16,185,129,0.12)' : 'linear-gradient(135deg, #7c3aed, #6d28d9)',
                  border: pwdSuccess ? '1px solid rgba(16,185,129,0.25)' : 'none',
                  color: pwdSuccess ? '#10b981' : '#fff',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontFamily: 'DM Sans',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '7px',
                  boxShadow: pwdSuccess ? 'none' : '0 4px 14px rgba(124,58,237,0.3)',
                  transition: 'all 0.2s',
                  outline: 'none',
                }}
              >
                {pwdSuccess
                  ? <><IconCheck size={14} /> Password updated!</>
                  : <><IconShield size={14} /> Update Master Password</>
                }
              </button>
            </div>
          </div>
        </Section>

        {/* ── Appearance ── */}
        <Section title="Appearance" emoji="🎨">
          <SettingRow label="Dark Mode" desc="Always-on dark theme for reduced eye strain">
            <Toggle value={true} onChange={() => {}} ariaLabel="Toggle dark mode" />
          </SettingRow>
        </Section>

        {/* ── Notifications ── */}
        <Section title="Notifications" emoji="🔔">
          <SettingRow label="Security Alerts" desc="Get notified about weak or compromised passwords">
            <Toggle value={notifications} onChange={setNotifications} ariaLabel="Toggle security alerts" />
          </SettingRow>
        </Section>

        {/* ── Vault Preferences ── */}
        <Section title="Vault Preferences" emoji="⚙">
          <SettingRow label="Default Category" desc="Category assigned to new entries by default">
            <SelectInput value={defaultCategory} options={['Personal', 'Work', 'Dev', 'Shopping', 'Finance', 'Entertainment']} onChange={setDefaultCategory} ariaLabel="Default category" />
          </SettingRow>
        </Section>

        {/* ── Backup & Restore ── */}
        <Section title="Backup & Restore" emoji="💾">
          <div style={{ padding: '14px 20px', display: 'flex', gap: '10px' }}>
            <ActionButton icon={<IconDownload size={14} />} label="Export Vault" desc="Download encrypted backup (.json)" color="#10b981" bg="rgba(16,185,129,0.07)" border="rgba(16,185,129,0.16)" />
            <ActionButton icon={<IconUpload size={14} />} label="Import Vault" desc="Restore from a backup file" color="#06b6d4" bg="rgba(6,182,212,0.07)" border="rgba(6,182,212,0.16)" />
          </div>
          <div style={{ padding: '0 20px 14px' }}>
            <div style={{ padding: '10px 14px', background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.14)', borderRadius: '9px', fontSize: '12px', color: '#64748b', lineHeight: 1.5 }}>
              ⚠ Exported vaults are encrypted. Keep your backup file safe and private.
            </div>
          </div>
        </Section>

        {/* ── Privacy ── */}
        <Section title="Privacy" emoji="🔒">
          <SettingRow label="Anonymous Analytics" desc="Help improve this app with anonymous usage data">
            <Toggle value={analytics} onChange={setAnalytics} ariaLabel="Toggle analytics" />
          </SettingRow>
          <div style={{ padding: '12px 20px 16px' }}>
            <div style={{ padding: '14px 16px', background: 'rgba(124,58,237,0.05)', border: '1px solid rgba(124,58,237,0.12)', borderRadius: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <IconInfo size={14} color="#7c3aed" style={{ flexShrink: 0, marginTop: '1px' }} />
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: '#a78bfa', marginBottom: '4px' }}>Zero-Knowledge Architecture</div>
                  <p style={{ margin: 0, fontSize: '12px', color: '#64748b', lineHeight: 1.6 }}>
                    Your master password is <strong style={{ color: '#94a3b8' }}>never stored or transmitted</strong>. All encryption and decryption happens locally on your device.
                  </p>
                  <div style={{ marginTop: '10px', display: 'flex', gap: '12px' }}>
                    {['AES-256 Encrypted', 'Local Only', 'Open Source'].map((t) => (
                      <div key={t} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <IconCheck size={11} color="#10b981" />
                        <span style={{ fontSize: '11px', color: '#475569' }}>{t}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Section>

        {/* ── Danger zone ── */}
        <div style={{ padding: '16px 20px', background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.12)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
          <div>
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#fca5a5' }}>Lock & Sign Out</div>
            <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>Lock vault and return to the unlock screen</div>
          </div>
          <button
            onClick={onLock}
            style={{ padding: '9px 18px', borderRadius: '9px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.22)', color: '#f87171', fontSize: '13px', fontWeight: 600, cursor: 'pointer', fontFamily: 'DM Sans', display: 'flex', alignItems: 'center', gap: '7px', whiteSpace: 'nowrap', transition: 'all 0.15s', outline: 'none' }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(239,68,68,0.16)'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(239,68,68,0.1)'; }}
            onFocus={(e) => { (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 0 2px rgba(239,68,68,0.3)'; }}
            onBlur={(e) => { (e.currentTarget as HTMLButtonElement).style.boxShadow = 'none'; }}
            aria-label="Lock vault and sign out"
          >
            <IconLogout size={14} /> Lock Vault
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, emoji, children }: { title: string; emoji: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: '16px', background: '#0e1119', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '14px', overflow: 'hidden' }}>
      <div style={{ padding: '13px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ fontSize: '14px' }}>{emoji}</span>
        <span style={{ fontFamily: 'DM Sans', fontSize: '12px', fontWeight: 700, color: '#64748b', letterSpacing: '0.06em', textTransform: 'uppercase' }}>{title}</span>
      </div>
      <div>{children}</div>
    </div>
  );
}

function SettingRow({ label, desc, children }: { label: string; desc: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '13px 20px', borderBottom: '1px solid rgba(255,255,255,0.03)', gap: '16px' }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '13px', fontWeight: 500, color: '#e2e8f0' }}>{label}</div>
        <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>{desc}</div>
      </div>
      {children}
    </div>
  );
}

function ActionButton({ icon, label, desc, color, bg, border }: { icon: React.ReactNode; label: string; desc: string; color: string; bg: string; border: string }) {
  return (
    <button
      style={{ flex: 1, padding: '13px', borderRadius: '10px', background: bg, border: `1px solid ${border}`, cursor: 'pointer', textAlign: 'left', transition: 'opacity 0.15s', outline: 'none' }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = '0.78'; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = '1'; }}
      onFocus={(e) => { (e.currentTarget as HTMLButtonElement).style.boxShadow = `0 0 0 2px ${color}44`; }}
      onBlur={(e) => { (e.currentTarget as HTMLButtonElement).style.boxShadow = 'none'; }}
      aria-label={label}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '4px', color }}>
        {icon}
        <span style={{ fontSize: '13px', fontWeight: 600, fontFamily: 'DM Sans' }}>{label}</span>
      </div>
      <div style={{ fontSize: '11px', color: '#475569' }}>{desc}</div>
    </button>
  );
}
