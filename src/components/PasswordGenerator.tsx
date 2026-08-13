import { useState, useEffect } from 'react';
import { generatePassword, checkStrength } from '../data';
import { IconRefresh, IconCopy, IconX, IconCheck } from './icons';

interface Props {
  onUse?: (pwd: string) => void;
  onClose: () => void;
}

function calcEntropy(pwd: string, upper: boolean, lower: boolean, nums: boolean, syms: boolean): number {
  let pool = 0;
  if (upper) pool += 26;
  if (lower) pool += 26;
  if (nums) pool += 10;
  if (syms) pool += 32;
  if (!pool) pool = 26;
  return Math.floor(pwd.length * Math.log2(pool));
}

export default function PasswordGenerator({ onUse, onClose }: Props) {
  const [length, setLength] = useState(16);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState(false);
  const [used, setUsed] = useState(false);
  const [spinning, setSpinning] = useState(false);

  const generate = () => {
    setSpinning(true);
    setTimeout(() => setSpinning(false), 300);
    setPassword(generatePassword(length, upper, lower, numbers, symbols));
    setCopied(false);
    setUsed(false);
  };

  useEffect(() => { generate(); }, [length, upper, lower, numbers, symbols]);

  const strength = checkStrength(password);
  const entropy = calcEntropy(password, upper, lower, numbers, symbols);

  const entropyLabel =
    entropy < 40 ? 'Very Low' : entropy < 60 ? 'Low' : entropy < 80 ? 'Good' : entropy < 100 ? 'Strong' : 'Very Strong';

  const handleCopy = () => {
    navigator.clipboard.writeText(password).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleUse = () => {
    if (onUse) onUse(password);
    setUsed(true);
    setTimeout(onClose, 500);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.75)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 110,
        padding: '24px',
      }}
      onClick={onClose}
    >
      <div
        className="dialog-card"
        style={{
          width: '100%',
          maxWidth: '460px',
          overflow: 'hidden',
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
          }}
        >
          <div>
            <h2 style={{ fontFamily: 'DM Sans', fontSize: '17px', fontWeight: 700, color: '#f1f5f9', margin: 0 }}>
              Password Generator
            </h2>
            <p style={{ color: '#475569', fontSize: '12px', margin: '2px 0 0' }}>
              Cryptographically secure · locally generated
            </p>
          </div>
          <button
            onClick={onClose}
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

        <div style={{ padding: '22px' }}>
          {/* Password display */}
          <div
            style={{
              padding: '14px 16px',
              background: 'rgba(124,58,237,0.06)',
              border: '1px solid rgba(124,58,237,0.18)',
              borderRadius: '12px',
              marginBottom: '6px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <span
              style={{
                flex: 1,
                fontFamily: 'JetBrains Mono',
                fontSize: '14px',
                color: '#e2e8f0',
                wordBreak: 'break-all',
                letterSpacing: '0.5px',
                lineHeight: 1.5,
              }}
            >
              {password}
            </span>
            <button
              onClick={generate}
              title="Regenerate"
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                cursor: 'pointer',
                padding: '8px',
                color: '#94a3b8',
                display: 'flex',
                flexShrink: 0,
                transition: 'all 0.2s',
                transform: spinning ? 'rotate(180deg)' : 'rotate(0deg)',
              }}
            >
              <IconRefresh size={15} />
            </button>
          </div>

          {/* Strength + entropy */}
          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', gap: '4px', marginBottom: '6px' }}>
              {[1, 2, 3, 4].map((b) => (
                <div
                  key={b}
                  className="strength-bar"
                  style={{
                    flex: 1,
                    height: '4px',
                    borderRadius: '99px',
                    background: b <= strength.score ? strength.color : 'rgba(255,255,255,0.06)',
                  }}
                />
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', color: strength.color, fontWeight: 600 }}>
                Strength: {strength.label}
              </span>
              <span style={{ fontSize: '11px', color: '#475569', fontFamily: 'JetBrains Mono' }}>
                {entropy} bits · {entropyLabel}
              </span>
            </div>
          </div>

          {/* Length slider */}
          <div style={{ marginBottom: '18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: '#94a3b8' }}>Length</label>
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: '14px', color: '#c4b5fd', fontWeight: 600 }}>
                {length}
              </span>
            </div>
            <input
              type="range"
              min={8}
              max={32}
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#7c3aed', cursor: 'pointer', height: '4px' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
              <span style={{ fontSize: '10px', color: '#1e293b' }}>8</span>
              <span style={{ fontSize: '10px', color: '#1e293b' }}>32</span>
            </div>
          </div>

          {/* Toggles */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '8px',
              marginBottom: '22px',
            }}
          >
            {[
              { label: 'Uppercase (A–Z)', ex: 'ABC', value: upper, set: setUpper },
              { label: 'Lowercase (a–z)', ex: 'abc', value: lower, set: setLower },
              { label: 'Numbers (0–9)', ex: '123', value: numbers, set: setNumbers },
              { label: 'Symbols (!@#$)', ex: '!@#', value: symbols, set: setSymbols },
            ].map(({ label, ex, value, set }) => (
              <button
                key={label}
                onClick={() => set(!value)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '9px',
                  padding: '10px 13px',
                  borderRadius: '10px',
                  border: `1px solid ${value ? 'rgba(124,58,237,0.3)' : 'rgba(255,255,255,0.07)'}`,
                  background: value ? 'rgba(124,58,237,0.09)' : 'rgba(255,255,255,0.02)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s',
                  outline: 'none',
                }}
                onFocus={(e) => { (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 0 2px rgba(124,58,237,0.3)'; }}
                onBlur={(e) => { (e.currentTarget as HTMLButtonElement).style.boxShadow = 'none'; }}
              >
                <div
                  style={{
                    width: '16px',
                    height: '16px',
                    borderRadius: '4px',
                    border: `2px solid ${value ? '#7c3aed' : '#334155'}`,
                    background: value ? '#7c3aed' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    transition: 'all 0.15s',
                  }}
                >
                  {value && <IconCheck size={9} color="#fff" />}
                </div>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 500, color: value ? '#c4b5fd' : '#64748b', lineHeight: 1.2 }}>
                    {label}
                  </div>
                  <div style={{ fontSize: '10px', color: '#334155', fontFamily: 'JetBrains Mono', marginTop: '1px' }}>
                    {ex}
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={handleCopy}
              style={{
                flex: 1,
                padding: '11px',
                borderRadius: '10px',
                background: copied ? 'rgba(16,185,129,0.1)' : 'rgba(255,255,255,0.05)',
                border: `1px solid ${copied ? 'rgba(16,185,129,0.25)' : 'rgba(255,255,255,0.09)'}`,
                color: copied ? '#10b981' : '#94a3b8',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'DM Sans',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '7px',
                transition: 'all 0.2s',
              }}
            >
              {copied ? <><IconCheck size={14} /> Copied!</> : <><IconCopy size={14} /> Copy</>}
            </button>
            {onUse && (
              <button
                onClick={handleUse}
                style={{
                  flex: 1,
                  padding: '11px',
                  borderRadius: '10px',
                  background: used ? 'rgba(16,185,129,0.1)' : 'linear-gradient(135deg, #7c3aed, #6d28d9)',
                  border: used ? '1px solid rgba(16,185,129,0.25)' : 'none',
                  color: used ? '#10b981' : '#fff',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontFamily: 'DM Sans',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '7px',
                  boxShadow: used ? 'none' : '0 4px 14px rgba(124,58,237,0.3)',
                  transition: 'all 0.2s',
                }}
              >
                {used ? <><IconCheck size={14} /> Used!</> : 'Use Password'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
