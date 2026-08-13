import type { PasswordEntry } from '../data';
import { SITE_COLORS, SITE_INITIALS, checkStrength, countReusedPasswords } from '../data';
import { IconLock, IconStar, IconAlert, IconShield, IconChevronRight, IconCopy, IconCheck, IconInfo } from './icons';

interface Props {
  passwords: PasswordEntry[];
  onNav: (s: string) => void;
  onSelectPassword: (entry: PasswordEntry) => void;
  onCopy: (text: string, label: string) => void;
  userName?: string;
}

function SecurityRing({ score }: { score: number }) {
  const r = 54;
  const circ = 2 * Math.PI * r;
  const dash = circ * (score / 100);
  const color = score >= 80 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';
  const label = score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : score >= 40 ? 'Fair' : 'Poor';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
      <svg width="128" height="128" viewBox="0 0 128 128" role="img" aria-label={`Security score ${score} out of 100`}>
        {/* Background track */}
        <circle cx="64" cy="64" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="9" />
        {/* Progress arc */}
        <circle
          cx="64" cy="64" r={r}
          fill="none"
          stroke={color}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circ}`}
          strokeDashoffset="0"
          transform="rotate(-90 64 64)"
          style={{ transition: 'stroke-dasharray 0.8s cubic-bezier(0.4,0,0.2,1), stroke 0.4s' }}
        />
        {/* Center score */}
        <text x="64" y="58" textAnchor="middle" style={{ fontFamily: 'DM Sans', fontWeight: 700, fontSize: '26px', fill: '#f1f5f9' }}>
          {score}
        </text>
        <text x="64" y="72" textAnchor="middle" style={{ fontFamily: 'Inter', fontSize: '11px', fill: '#475569' }}>
          /&nbsp;100
        </text>
      </svg>
      <div style={{ fontFamily: 'DM Sans', fontSize: '13px', fontWeight: 600, color, marginTop: '-4px' }}>{label}</div>
      <div style={{ fontSize: '11px', color: '#334155' }}>Security Score</div>
    </div>
  );
}

const RECOMMENDATIONS = [
  {
    key: 'weak',
    icon: '🔐',
    title: 'Update weak passwords',
    desc: (n: number) => `${n} password${n !== 1 ? 's' : ''} can be improved`,
    action: 'Review passwords',
    screen: 'security',
    urgent: true,
  },
  {
    key: 'generator',
    icon: '⚡',
    title: 'Use the password generator',
    desc: () => 'Create cryptographically strong passwords',
    action: 'Generate now',
    screen: 'passwords',
    urgent: false,
  },
  {
    key: 'unique',
    icon: '🔄',
    title: 'Avoid reusing passwords',
    desc: () => 'Use a unique password for every account',
    action: 'View vault',
    screen: 'passwords',
    urgent: false,
  },
];

export default function Dashboard({ passwords, onNav, onSelectPassword, onCopy, userName }: Props) {
  const total = passwords.length;
  const favs = passwords.filter((p) => p.favorite).length;
  const weak = passwords.filter((p) => p.strength === 'weak').length;
  const reused = countReusedPasswords(passwords);
  const score = Math.max(10, 100 - weak * 12 - passwords.filter((p) => p.strength === 'fair').length * 4 - reused * 8);
  const recent = [...passwords].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5);

  const strengthColor = (s: PasswordEntry['strength']) => {
    if (s === 'very-strong') return '#7c3aed';
    if (s === 'strong') return '#10b981';
    if (s === 'fair') return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div style={{ padding: '24px 28px 32px', overflowY: 'auto', height: '100%' }}>

      {/* ── Hero row: Welcome + Security Score ── */}
      <div
        className="hero-shell"
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr auto',
          gap: '16px',
          alignItems: 'center',
          marginBottom: '24px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Subtle purple glow top-left */}
        <div style={{ position: 'absolute', top: 0, left: 0, width: '260px', height: '100%', background: 'radial-gradient(ellipse at top left, rgba(124,58,237,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />

        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 6px rgba(16,185,129,0.6)' }} />
            <span style={{ fontSize: '11px', fontWeight: 600, color: '#10b981', letterSpacing: '0.06em', textTransform: 'uppercase' }}>Vault Active</span>
          </div>
          <h1 style={{ fontFamily: 'DM Sans', fontSize: '24px', fontWeight: 700, color: '#f1f5f9', margin: '0 0 6px', letterSpacing: '-0.5px' }}>
            Welcome back, {userName ?? 'John'}
          </h1>
          <p style={{ color: '#475569', fontSize: '14px', margin: '0 0 20px', lineHeight: 1.5 }}>
            Your digital vault is protected. {total} credentials encrypted locally.
          </p>

          {/* Trust chips */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {[
              { label: 'Zero-Knowledge', color: '#7c3aed' },
              { label: 'AES-256 Encrypted', color: '#06b6d4' },
              { label: 'Local Only', color: '#10b981' },
            ].map(({ label, color }) => (
              <span
                key={label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '4px 10px',
                  borderRadius: '99px',
                  background: `${color}12`,
                  border: `1px solid ${color}28`,
                  fontSize: '11px',
                  fontWeight: 500,
                  color,
                }}
              >
                <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: color }} />
                {label}
              </span>
            ))}
          </div>
        </div>

        <SecurityRing score={score} />
      </div>

      {/* ── Metric cards ── */}
      <div
        className="responsive-grid-4"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '12px',
          marginBottom: '24px',
        }}
      >
        {[
          { label: 'Total Passwords', value: total, sub: 'credentials', color: '#7c3aed', bg: 'rgba(124,58,237,0.1)', Icon: IconLock },
          { label: 'Favorites', value: favs, sub: 'starred', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', Icon: IconStar },
          { label: 'Weak Passwords', value: weak, sub: 'need attention', color: '#ef4444', bg: 'rgba(239,68,68,0.1)', Icon: IconAlert },
          { label: 'Reused', value: reused, sub: 'duplicates found', color: '#06b6d4', bg: 'rgba(6,182,212,0.1)', Icon: IconShield },
        ].map(({ label, value, sub, color, bg, Icon }) => (
          <div
            key={label}
            style={{
              background: '#0e1119',
              border: `1px solid ${color}18`,
              borderRadius: '14px',
              padding: '18px',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div style={{ position: 'absolute', top: 0, right: 0, width: '60px', height: '60px', background: `radial-gradient(circle at top right, ${color}14, transparent 70%)`, pointerEvents: 'none' }} />
            <div style={{ width: '34px', height: '34px', borderRadius: '9px', background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
              <Icon size={16} color={color} />
            </div>
            <div style={{ fontFamily: 'DM Sans', fontSize: '26px', fontWeight: 700, color: '#f1f5f9', lineHeight: 1, marginBottom: '4px' }}>
              {value}
            </div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748b' }}>{label}</div>
            <div style={{ fontSize: '11px', color: '#334155', marginTop: '2px' }}>{sub}</div>
          </div>
        ))}
      </div>

      {/* ── Bottom two-column grid ── */}
      <div
        className="responsive-grid-2"
        style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '16px' }}
      >
        {/* Recent passwords */}
        <div className="panel-strong" style={{ overflow: 'hidden', minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            <span style={{ fontFamily: 'DM Sans', fontSize: '13px', fontWeight: 600, color: '#e2e8f0' }}>Recently Updated</span>
            <button
              onClick={() => onNav('passwords')}
              style={{ display: 'flex', alignItems: 'center', gap: '3px', background: 'none', border: 'none', color: '#7c3aed', fontSize: '12px', fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter' }}
            >
              View all <IconChevronRight size={13} />
            </button>
          </div>

          {recent.length === 0 ? (
            <div style={{ padding: '40px 20px', textAlign: 'center', color: '#334155', fontSize: '13px' }}>
              No credentials yet. Add your first password.
            </div>
          ) : (
            recent.map((entry, idx) => {
              const color = SITE_COLORS[entry.site] || '#7c3aed';
              const initials = SITE_INITIALS[entry.site] || entry.site[0];
              const strengthKey: PasswordEntry['strength'] = entry.strength ?? ((): PasswordEntry['strength'] => {
                const s = checkStrength(entry.password);
                return s.score >= 4 ? 'very-strong' : s.score === 3 ? 'strong' : s.score === 2 ? 'fair' : 'weak';
              })();
              return (
                <div
                  key={entry.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectPassword(entry)}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelectPassword(entry); } }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 20px',
                    background: 'none',
                    borderBottom: idx < recent.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                    cursor: 'pointer',
                    transition: 'background 0.15s',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.025)'; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.background = 'none'; }}
                  onFocus={(e) => { (e.currentTarget as HTMLDivElement).style.background = 'rgba(124,58,237,0.06)'; }}
                  onBlur={(e) => { (e.currentTarget as HTMLDivElement).style.background = 'none'; }}
                  aria-label={`View ${entry.site}`}
                >
                  <div style={{ width: '36px', height: '36px', borderRadius: '9px', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontFamily: 'DM Sans', fontWeight: 700, fontSize: '12px', color: '#fff', letterSpacing: '-0.3px' }}>
                    {initials}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#f1f5f9', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{entry.site}</div>
                    <div style={{ fontSize: '11px', color: '#475569', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '1px' }}>{entry.username}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: strengthColor(strengthKey) }} aria-hidden="true" />
                    <span style={{ fontSize: '11px', color: strengthColor(strengthKey), fontWeight: 500, textTransform: 'capitalize', minWidth: '60px' }}>
                      {strengthKey.replace('-', ' ')}
                    </span>
                  </div>
                  <span style={{ fontSize: '11px', color: '#1e293b', fontFamily: 'JetBrains Mono', flexShrink: 0 }}>{entry.updatedAt}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); onCopy(entry.password, 'Password copied'); }}
                    title="Copy password"
                    aria-label={`Copy ${entry.site} password`}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#1e293b', display: 'flex', flexShrink: 0, padding: '4px', borderRadius: '5px', transition: 'all 0.15s' }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.07)'; (e.currentTarget as HTMLButtonElement).style.color = '#64748b'; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'none'; (e.currentTarget as HTMLButtonElement).style.color = '#1e293b'; }}
                  >
                    <IconCopy size={13} />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Security Recommendations */}
        <div className="panel-strong" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <IconShield size={14} color="#7c3aed" />
            <span style={{ fontFamily: 'DM Sans', fontSize: '13px', fontWeight: 600, color: '#e2e8f0' }}>Recommendations</span>
          </div>

          <div style={{ padding: '8px', flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {RECOMMENDATIONS.map(({ key, icon, title, desc, action, screen, urgent }) => {
              const count = key === 'weak' ? weak : 0;
              if (key === 'weak' && weak === 0) return null;
              return (
                <div
                  key={key}
                  style={{
                    padding: '12px 14px',
                    borderRadius: '10px',
                    background: urgent ? 'rgba(239,68,68,0.05)' : 'rgba(255,255,255,0.02)',
                    border: `1px solid ${urgent ? 'rgba(239,68,68,0.1)' : 'rgba(255,255,255,0.04)'}`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                    <span style={{ fontSize: '16px', flexShrink: 0, lineHeight: 1.2 }}>{icon}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '12px', fontWeight: 600, color: '#e2e8f0', marginBottom: '2px' }}>{title}</div>
                      <div style={{ fontSize: '11px', color: '#475569', lineHeight: 1.4 }}>{desc(count)}</div>
                      <button
                        onClick={() => onNav(screen)}
                        style={{
                          marginTop: '8px',
                          padding: '4px 10px',
                          borderRadius: '6px',
                          background: urgent ? 'rgba(239,68,68,0.1)' : 'rgba(124,58,237,0.1)',
                          border: `1px solid ${urgent ? 'rgba(239,68,68,0.2)' : 'rgba(124,58,237,0.2)'}`,
                          color: urgent ? '#f87171' : '#c4b5fd',
                          fontSize: '11px',
                          fontWeight: 600,
                          cursor: 'pointer',
                          fontFamily: 'DM Sans',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          transition: 'opacity 0.15s',
                        }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = '0.8'; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = '1'; }}
                      >
                        {action} <IconChevronRight size={11} />
                      </button>
                    </div>
                    {urgent && (
                      <span style={{ padding: '2px 7px', borderRadius: '99px', background: 'rgba(239,68,68,0.15)', color: '#f87171', fontSize: '9px', fontWeight: 700, letterSpacing: '0.06em', flexShrink: 0 }}>
                        ACTION
                      </span>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Always-on privacy reminder */}
            <div style={{ padding: '12px 14px', borderRadius: '10px', background: 'rgba(6,182,212,0.04)', border: '1px solid rgba(6,182,212,0.1)', marginTop: '4px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <IconInfo size={13} color="#06b6d4" style={{ flexShrink: 0, marginTop: '1px' }} />
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#67e8f9', marginBottom: '2px' }}>Your data stays private</div>
                  <div style={{ fontSize: '11px', color: '#334155', lineHeight: 1.5 }}>
                    Master password is <strong style={{ color: '#475569' }}>never stored</strong>. Vault encrypted with AES-256 locally.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
