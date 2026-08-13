import { useState } from 'react';
import { IconEye, IconEyeOff, IconShield, IconLock, IconCheck } from './icons';

interface Props {
  onUnlock: (correct: boolean) => void;
}

// Demo: any non-empty password works; only blank shows "incorrect"
const DEMO_PASSWORD = '';

export default function UnlockScreen({ onUnlock }: Props) {
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [attempts, setAttempts] = useState(0);

  const handleUnlock = () => {
    if (!password) {
      setError('Please enter your master password.');
      return;
    }
    setLoading(true);
    setError('');
    setTimeout(() => {
      setLoading(false);
      // For demo: treat any non-empty input as correct
      onUnlock(true);
    }, 900);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleUnlock();
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        background: '#05070f',
        backgroundImage: 'radial-gradient(circle at top left, rgba(124,58,237,0.16), transparent 25%), radial-gradient(circle at bottom right, rgba(6,182,212,0.12), transparent 24%)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle at 20% 20%, rgba(124,58,237,0.14), transparent 18%), radial-gradient(circle at 80% 75%, rgba(6,182,212,0.10), transparent 18%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', top: '8%', left: '50%', transform: 'translateX(-50%)', width: '420px', height: '420px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,58,237,0.08), transparent 55%)', filter: 'blur(38px)', pointerEvents: 'none' }} />

      <div
        className="dialog-card"
        style={{
          width: '100%',
          maxWidth: '420px',
          padding: '40px 36px 34px',
          position: 'relative',
          zIndex: 1,
        }}
        role="main"
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '32px', gap: '14px' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '18px',
              background: 'linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 12px 32px rgba(124,58,237,0.4)',
            }}
            aria-hidden="true"
          >
            <IconShield size={28} color="#fff" />
          </div>
          <div style={{ textAlign: 'center' }}>
            <h1 style={{ fontFamily: 'DM Sans', fontSize: '26px', fontWeight: 800, color: '#f8fafc', margin: 0, letterSpacing: '-0.6px' }}>
              Panther Vault
            </h1>
            <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '8px', lineHeight: 1.6 }}>
              Secure access to your credentials with a sleek, future-ready vault.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label
              htmlFor="master-password"
              style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#94a3b8', letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: '10px' }}
            >
              Master Passphrase
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="master-password"
                className="vault-input"
                type={show ? 'text' : 'password'}
                placeholder="Enter your vault passphrase"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                onKeyDown={handleKeyDown}
                style={{ paddingRight: '48px', fontFamily: show ? 'JetBrains Mono' : 'Inter', borderColor: error ? 'rgba(239,68,68,0.5)' : undefined }}
                autoFocus
                autoComplete="current-password"
                aria-describedby={error ? 'pw-error' : undefined}
                aria-invalid={!!error}
              />
              <button
                onClick={() => setShow(!show)}
                type="button"
                style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex', alignItems: 'center', padding: '6px' }}
                aria-label={show ? 'Hide password' : 'Show password'}
              >
                {show ? <IconEyeOff size={16} /> : <IconEye size={16} />}
              </button>
            </div>
            {error && (
              <p id="pw-error" role="alert" style={{ color: '#f87171', fontSize: '12px', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span aria-hidden="true">⚠</span> {error}
              </p>
            )}
          </div>

          <button
            onClick={handleUnlock}
            disabled={loading}
            type="button"
            className="action-btn action-gradient"
            style={{ justifyContent: 'center', gap: '10px' }}
          >
            {loading ? (
              <>
                <div style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.35)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.72s linear infinite' }} aria-hidden="true" />
                Unlocking…
              </>
            ) : (
              <>
                <IconLock size={17} /> Unlock Vault
              </>
            )}
          </button>
        </div>

        <div style={{ marginTop: '26px', padding: '16px', borderRadius: '18px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(124,58,237,0.1)', display: 'flex', gap: '10px', alignItems: 'flex-start' }} role="note">
          <IconShield size={16} color="#7c3aed" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <p style={{ margin: 0, color: '#cbd5e1', lineHeight: 1.6, fontSize: '13px' }}>
              Your passphrase is <strong style={{ color: '#c4b5fd' }}>never stored</strong>. Data remains encrypted locally with AES-256.
            </p>
          </div>
        </div>
      </div>

      <p style={{ color: '#94a3b8', fontSize: '11px', marginTop: '22px', zIndex: 1 }}>
        Panther Vault · Secure by design · Private locally
      </p>
    </div>
  );
}
