import { useEffect, useState } from 'react';
import { IconCheck, IconAlert, IconInfo, IconX } from './icons';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
}

interface Props {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

const CONFIG: Record<ToastType, { bg: string; border: string; icon: React.ReactNode; textColor: string }> = {
  success: {
    bg: 'rgba(16,185,129,0.1)',
    border: 'rgba(16,185,129,0.25)',
    icon: <IconCheck size={14} color="#10b981" />,
    textColor: '#6ee7b7',
  },
  error: {
    bg: 'rgba(239,68,68,0.1)',
    border: 'rgba(239,68,68,0.25)',
    icon: <IconAlert size={14} color="#ef4444" />,
    textColor: '#fca5a5',
  },
  warning: {
    bg: 'rgba(245,158,11,0.1)',
    border: 'rgba(245,158,11,0.25)',
    icon: <IconAlert size={14} color="#f59e0b" />,
    textColor: '#fcd34d',
  },
  info: {
    bg: 'rgba(124,58,237,0.1)',
    border: 'rgba(124,58,237,0.25)',
    icon: <IconInfo size={14} color="#7c3aed" />,
    textColor: '#c4b5fd',
  },
};

function ToastCard({ item, onDismiss }: { item: ToastItem; onDismiss: () => void }) {
  const [visible, setVisible] = useState(false);
  const cfg = CONFIG[item.type];

  useEffect(() => {
    const show = setTimeout(() => setVisible(true), 10);
    const hide = setTimeout(() => {
      setVisible(false);
      setTimeout(onDismiss, 300);
    }, 3500);
    return () => { clearTimeout(show); clearTimeout(hide); };
  }, []);

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '12px 14px',
        borderRadius: '10px',
        background: cfg.bg,
        border: `1px solid ${cfg.border}`,
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
        minWidth: '240px',
        maxWidth: '340px',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(12px)',
        transition: 'opacity 0.25s ease, transform 0.25s ease',
        pointerEvents: 'all',
      }}
    >
      <div style={{ flexShrink: 0 }}>{cfg.icon}</div>
      <span style={{ fontSize: '13px', color: cfg.textColor, fontWeight: 500, flex: 1 }}>
        {item.message}
      </span>
      <button
        onClick={() => { setVisible(false); setTimeout(onDismiss, 300); }}
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: '#475569',
          display: 'flex',
          padding: '2px',
          flexShrink: 0,
        }}
      >
        <IconX size={13} />
      </button>
    </div>
  );
}

export default function ToastContainer({ toasts, onDismiss }: Props) {
  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        zIndex: 9999,
        pointerEvents: 'none',
        alignItems: 'flex-end',
      }}
    >
      {toasts.map((t) => (
        <ToastCard key={t.id} item={t} onDismiss={() => onDismiss(t.id)} />
      ))}
    </div>
  );
}
