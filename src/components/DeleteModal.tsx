import { useEffect, useRef, useState } from 'react';
import { IconTrash, IconX, IconAlert } from './icons';

interface Props {
  siteName?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function DeleteModal({ siteName, onConfirm, onCancel }: Props) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const [deleting, setDeleting] = useState(false);

  // Autofocus Cancel (safe default for destructive dialogs)
  useEffect(() => {
    cancelRef.current?.focus();
  }, []);

  // Escape key to cancel
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onCancel]);

  const handleConfirm = () => {
    if (deleting) return;
    setDeleting(true);
    // Brief loading state prevents double-submit and gives visual feedback
    setTimeout(() => {
      onConfirm();
    }, 400);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-title"
      aria-describedby="delete-desc"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.75)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 200,
        padding: '24px',
        animation: 'fadeIn 0.18s ease',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '380px',
          background: '#0e1119',
          border: '1px solid rgba(239,68,68,0.18)',
          borderRadius: '18px',
          overflow: 'hidden',
          boxShadow: '0 32px 80px rgba(0,0,0,0.7)',
          animation: 'fadeIn 0.2s ease',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '8px',
                background: 'rgba(239,68,68,0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              aria-hidden="true"
            >
              <IconAlert size={14} color="#f87171" />
            </div>
            <span
              id="delete-title"
              style={{ fontFamily: 'DM Sans', fontSize: '15px', fontWeight: 700, color: '#f1f5f9' }}
            >
              Delete Password
            </span>
          </div>
          <button
            onClick={onCancel}
            aria-label="Close dialog"
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '7px',
              cursor: 'pointer',
              padding: '5px',
              color: '#64748b',
              display: 'flex',
              transition: 'all 0.15s',
              outline: 'none',
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.08)'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.04)'; }}
            onFocus={(e) => { (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 0 2px rgba(124,58,237,0.4)'; }}
            onBlur={(e) => { (e.currentTarget as HTMLButtonElement).style.boxShadow = 'none'; }}
          >
            <IconX size={15} />
          </button>
        </div>

        <div style={{ padding: '24px 22px' }}>
          {/* Icon */}
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '14px',
              background: 'rgba(239,68,68,0.09)',
              border: '1px solid rgba(239,68,68,0.18)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
            }}
            aria-hidden="true"
          >
            <IconTrash size={22} color="#f87171" />
          </div>

          <h3
            style={{
              fontFamily: 'DM Sans',
              fontSize: '16px',
              fontWeight: 700,
              color: '#f1f5f9',
              textAlign: 'center',
              margin: '0 0 8px',
            }}
          >
            Delete this password?
          </h3>

          <p
            id="delete-desc"
            style={{
              fontSize: '13px',
              color: '#64748b',
              textAlign: 'center',
              lineHeight: 1.6,
              margin: '0 0 6px',
            }}
          >
            This will permanently remove{' '}
            {siteName ? (
              <strong style={{ color: '#94a3b8' }}>{siteName}</strong>
            ) : (
              'this credential'
            )}{' '}
            from your vault.
          </p>

          <p
            style={{
              fontSize: '12px',
              color: '#ef4444',
              textAlign: 'center',
              fontWeight: 500,
              margin: '0 0 22px',
            }}
          >
            This action cannot be undone.
          </p>

          {/* Buttons */}
          <div style={{ display: 'flex', gap: '10px' }}>
            {/* Cancel is focused by default — safe default for destructive dialogs */}
            <button
              ref={cancelRef}
              onClick={onCancel}
              style={{
                flex: 1,
                padding: '11px',
                borderRadius: '10px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.09)',
                color: '#94a3b8',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'DM Sans',
                transition: 'all 0.15s',
                outline: 'none',
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.08)'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.05)'; }}
              onFocus={(e) => { (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 0 2px rgba(124,58,237,0.4)'; }}
              onBlur={(e) => { (e.currentTarget as HTMLButtonElement).style.boxShadow = 'none'; }}
            >
              Cancel
            </button>

            <button
              onClick={handleConfirm}
              disabled={deleting}
              aria-busy={deleting}
              style={{
                flex: 1,
                padding: '11px',
                borderRadius: '10px',
                background: deleting ? 'rgba(185,28,28,0.5)' : 'linear-gradient(135deg, #dc2626, #b91c1c)',
                border: 'none',
                color: '#fff',
                fontSize: '13px',
                fontWeight: 600,
                cursor: deleting ? 'not-allowed' : 'pointer',
                fontFamily: 'DM Sans',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '7px',
                boxShadow: deleting ? 'none' : '0 4px 14px rgba(220,38,38,0.3)',
                transition: 'all 0.2s',
                outline: 'none',
              }}
              onFocus={(e) => { if (!deleting) (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 0 2px rgba(239,68,68,0.4), 0 4px 14px rgba(220,38,38,0.3)'; }}
              onBlur={(e) => { (e.currentTarget as HTMLButtonElement).style.boxShadow = deleting ? 'none' : '0 4px 14px rgba(220,38,38,0.3)'; }}
            >
              {deleting ? (
                <>
                  <div
                    style={{
                      width: '13px',
                      height: '13px',
                      border: '2px solid rgba(255,255,255,0.3)',
                      borderTopColor: '#fff',
                      borderRadius: '50%',
                      animation: 'spin 0.6s linear infinite',
                    }}
                    aria-hidden="true"
                  />
                  Deleting…
                </>
              ) : (
                <>
                  <IconTrash size={14} /> Delete Password
                </>
              )}
            </button>
          </div>

          {/* Keyboard hint */}
          <p style={{ textAlign: 'center', fontSize: '11px', color: '#1e293b', marginTop: '14px', marginBottom: 0 }}>
            Press <kbd style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '4px', padding: '1px 5px', fontSize: '10px', fontFamily: 'JetBrains Mono' }}>Esc</kbd> to cancel
          </p>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
