import type { PasswordEntry } from '../data';
import { IconShield, IconAlert, IconCheck, IconChevronRight } from './icons';
import { SITE_COLORS, SITE_INITIALS, countReusedPasswords } from '../data';

interface Props {
  passwords: PasswordEntry[];
  onSelectPassword: (entry: PasswordEntry) => void;
  onNav: (s: string) => void;
}

function ScoreRing({ score }: { score: number }) {
  const r = 52;
  const circ = 2 * Math.PI * r;
  const dash = circ * (score / 100);
  const color = score >= 80 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';
  const label = score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : score >= 40 ? 'Fair' : 'Poor';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
      <svg width="120" height="120" viewBox="0 0 120 120" role="img" aria-label={`Security score ${score} out of 100`}>
        <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
        <circle
          cx="60" cy="60" r={r}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circ}`}
          transform="rotate(-90 60 60)"
          style={{ transition: 'stroke-dasharray 0.8s cubic-bezier(0.4,0,0.2,1)' }}
        />
        <text x="60" y="55" textAnchor="middle" style={{ fontFamily: 'DM Sans', fontWeight: 700, fontSize: '24px', fill: '#f1f5f9' }}>{score}</text>
        <text x="60" y="70" textAnchor="middle" style={{ fontFamily: 'Inter', fontSize: '10px', fill: '#475569' }}>/ 100</text>
      </svg>
      <div style={{ fontFamily: 'DM Sans', fontSize: '14px', fontWeight: 700, color }}>{label}</div>
      <div style={{ fontSize: '11px', color: '#334155' }}>Security Score</div>
    </div>
  );
}

function IssueCard({
  icon, label, count, total, desc, color, bg, border,
  actionLabel, onAction, isEmpty,
}: {
  icon: React.ReactNode; label: string; count: number; total: number;
  desc: string; color: string; bg: string; border: string;
  actionLabel: string; onAction: () => void; isEmpty?: boolean;
}) {
  return (
    <div style={{ background: bg, border: `1px solid ${border}`, borderRadius: '12px', padding: '16px 18px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {icon}
          </div>
          <span style={{ fontSize: '13px', fontWeight: 600, color: '#e2e8f0' }}>{label}</span>
        </div>
        <span style={{ fontFamily: 'JetBrains Mono', fontSize: '13px', color, fontWeight: 700 }}>
          {count}<span style={{ color: '#334155', fontWeight: 400 }}>/{total}</span>
        </span>
      </div>

      {/* Progress bar */}
      <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '99px', overflow: 'hidden', marginBottom: '8px' }}>
        <div className="strength-bar" style={{ height: '100%', width: total > 0 ? `${(count / total) * 100}%` : '0%', background: color, borderRadius: '99px' }} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '11px', color: '#475569' }}>{desc}</span>
        {!isEmpty && (
          <button
            onClick={onAction}
            style={{
              display: 'flex', alignItems: 'center', gap: '4px',
              padding: '4px 10px', borderRadius: '6px',
              background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)',
              color: '#64748b', fontSize: '11px', fontWeight: 600, cursor: 'pointer',
              fontFamily: 'DM Sans', transition: 'all 0.15s', outline: 'none',
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = color; (e.currentTarget as HTMLButtonElement).style.borderColor = `${color}44`; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = '#64748b'; (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.09)'; }}
          >
            Review <IconChevronRight size={11} />
          </button>
        )}
        {isEmpty && (
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#10b981', fontWeight: 600 }}>
            <IconCheck size={11} /> All good
          </span>
        )}
      </div>
    </div>
  );
}

// Flag passwords older than 180 days
function isOld(dateStr: string) {
  const then = new Date(dateStr).getTime();
  return Date.now() - then > 180 * 24 * 60 * 60 * 1000;
}

export default function SecurityDashboard({ passwords, onSelectPassword, onNav }: Props) {
  const weak = passwords.filter((p) => p.strength === 'weak');
  const old = passwords.filter((p) => isOld(p.updatedAt));
  const reused = countReusedPasswords(passwords);
  const score = Math.max(10, 100 - weak.length * 12 - passwords.filter((p) => p.strength === 'fair').length * 4 - reused * 8);

  return (
    <div style={{ padding: '24px 28px 32px', overflowY: 'auto', height: '100%' }}>

      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontFamily: 'DM Sans', fontSize: '20px', fontWeight: 700, color: '#f1f5f9', margin: '0 0 4px', letterSpacing: '-0.3px' }}>
          Security Center
        </h1>
        <p style={{ color: '#475569', fontSize: '13px', margin: 0 }}>
          Analyze and strengthen your vault security
        </p>
      </div>

      {/* Hero: score ring + issue cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: '16px', marginBottom: '20px', alignItems: 'start' }}>

        {/* Score ring card */}
        <div className="panel-strong" style={{
          border: `1px solid ${score >= 80 ? 'rgba(16,185,129,0.14)' : score >= 50 ? 'rgba(245,158,11,0.14)' : 'rgba(239,68,68,0.14)'}`,
          borderRadius: '16px',
          padding: '24px 16px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '12px',
        }}>
          <ScoreRing score={score} />
          <div style={{ width: '100%', height: '1px', background: 'rgba(255,255,255,0.05)' }} />
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {[
              { label: 'Total', value: passwords.length },
              { label: 'Weak', value: weak.length },
              { label: 'Old (>6mo)', value: old.length },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11px', color: '#475569' }}>{label}</span>
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: '11px', color: '#64748b', fontWeight: 600 }}>{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Issue cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <IssueCard
            icon={<IconAlert size={14} color="#fca5a5" />}
            label="Weak Passwords"
            count={weak.length}
            total={passwords.length}
            desc={weak.length > 0 ? `${weak.length} password${weak.length !== 1 ? 's' : ''} are easy to crack` : 'No weak passwords found'}
            color="#ef4444"
            bg="rgba(239,68,68,0.06)"
            border="rgba(239,68,68,0.12)"
            actionLabel="Review"
            onAction={() => onNav('passwords')}
            isEmpty={weak.length === 0}
          />
          <IssueCard
            icon={<IconAlert size={14} color="#fcd34d" />}
            label="Reused Passwords"
            count={reused}
            total={passwords.length}
            desc={reused > 0 ? `${reused} password${reused !== 1 ? 's' : ''} used on multiple sites` : 'No reused passwords detected'}
            color="#f59e0b"
            bg="rgba(245,158,11,0.06)"
            border="rgba(245,158,11,0.12)"
            actionLabel="Review"
            onAction={() => onNav('passwords')}
            isEmpty={reused < 1}
          />
          <IssueCard
            icon={<IconAlert size={14} color="#93c5fd" />}
            label="Old Passwords"
            count={old.length}
            total={passwords.length}
            desc={old.length > 0 ? `${old.length} password${old.length !== 1 ? 's' : ''} not updated in 6+ months` : 'All passwords updated recently'}
            color="#3b82f6"
            bg="rgba(59,130,246,0.06)"
            border="rgba(59,130,246,0.12)"
            actionLabel="Review"
            onAction={() => onNav('passwords')}
            isEmpty={old.length === 0}
          />
        </div>
      </div>

      {/* Recommendations */}
      <div className="panel-strong" style={{ padding: '20px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <IconShield size={14} color="#7c3aed" />
          <span style={{ fontFamily: 'DM Sans', fontSize: '13px', fontWeight: 600, color: '#e2e8f0' }}>Security Recommendations</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {[
            { icon: '🔐', title: 'Update weak passwords', desc: 'Replace weak passwords with generated strong ones', action: 'Update now', screen: 'passwords', urgent: weak.length > 0 },
            { icon: '🔄', title: 'Avoid reusing passwords', desc: 'Each account deserves a unique, strong password', action: 'Review vault', screen: 'passwords', urgent: false },
            { icon: '⚡', title: 'Use the password generator', desc: 'Generate cryptographically secure passwords instantly', action: 'Open generator', screen: 'passwords', urgent: false },
            { icon: '🔑', title: 'Enable two-factor authentication', desc: 'Add 2FA to your most critical accounts for extra protection', action: null, screen: '', urgent: false },
          ].map(({ icon, title, desc, action, screen, urgent }) => (
            <div
              key={title}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 14px',
                borderRadius: '10px',
                background: urgent ? 'rgba(239,68,68,0.05)' : 'rgba(255,255,255,0.02)',
                border: `1px solid ${urgent ? 'rgba(239,68,68,0.1)' : 'rgba(255,255,255,0.04)'}`,
              }}
            >
              <span style={{ fontSize: '18px', flexShrink: 0, lineHeight: 1 }}>{icon}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#e2e8f0' }}>{title}</div>
                <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>{desc}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                {urgent && (
                  <span style={{ padding: '2px 8px', borderRadius: '99px', background: 'rgba(239,68,68,0.15)', color: '#f87171', fontSize: '9px', fontWeight: 700, letterSpacing: '0.06em' }}>
                    URGENT
                  </span>
                )}
                {action && (
                  <button
                    onClick={() => onNav(screen)}
                    style={{
                      padding: '5px 12px', borderRadius: '7px',
                      background: urgent ? 'rgba(239,68,68,0.1)' : 'rgba(124,58,237,0.1)',
                      border: `1px solid ${urgent ? 'rgba(239,68,68,0.2)' : 'rgba(124,58,237,0.2)'}`,
                      color: urgent ? '#f87171' : '#c4b5fd',
                      fontSize: '11px', fontWeight: 600, cursor: 'pointer', fontFamily: 'DM Sans',
                      display: 'flex', alignItems: 'center', gap: '4px', transition: 'opacity 0.15s', outline: 'none',
                      whiteSpace: 'nowrap',
                    }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = '0.78'; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = '1'; }}
                  >
                    {action} <IconChevronRight size={11} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Weak password list */}
      {weak.length > 0 && (
        <div className="panel-strong" style={{ border: '1px solid rgba(239,68,68,0.12)', overflow: 'hidden' }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: 'DM Sans', fontSize: '13px', fontWeight: 600, color: '#f1f5f9' }}>
              Weak Passwords — Immediate Attention Required
            </span>
            <span style={{ padding: '2px 8px', borderRadius: '99px', background: 'rgba(239,68,68,0.15)', color: '#f87171', fontSize: '10px', fontWeight: 700 }}>
              {weak.length} issue{weak.length !== 1 ? 's' : ''}
            </span>
          </div>
          {weak.map((entry, idx) => {
            const color = SITE_COLORS[entry.site] || '#7c3aed';
            const initials = SITE_INITIALS[entry.site] || entry.site[0];
            return (
              <button
                key={entry.id}
                onClick={() => onSelectPassword(entry)}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center', gap: '12px',
                  padding: '12px 20px', background: 'none', border: 'none',
                  borderBottom: idx < weak.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                  cursor: 'pointer', textAlign: 'left', transition: 'background 0.15s', outline: 'none',
                }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(239,68,68,0.04)'; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'none'; }}
                onFocus={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(239,68,68,0.06)'; }}
                onBlur={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'none'; }}
                aria-label={`View ${entry.site} — weak password`}
              >
                <div style={{ width: '34px', height: '34px', borderRadius: '8px', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'DM Sans', fontWeight: 700, fontSize: '11px', color: '#fff', flexShrink: 0 }}>
                  {initials}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#f1f5f9' }}>{entry.site}</div>
                  <div style={{ fontSize: '11px', color: '#475569', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{entry.username}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '11px', color: '#ef4444', fontWeight: 600, padding: '2px 8px', borderRadius: '99px', background: 'rgba(239,68,68,0.1)' }}>Weak</span>
                  <IconChevronRight size={13} color="#334155" />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
