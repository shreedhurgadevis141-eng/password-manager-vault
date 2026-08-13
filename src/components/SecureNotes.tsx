import { useState } from 'react';
import type { Note } from '../data';
import { IconPlus, IconTrash, IconNote, IconX, IconCheck, IconStar } from './icons';

interface NoteWithFav extends Note { favorite?: boolean }

interface Props {
  notes: Note[];
  onAdd: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, data: Partial<Note>) => void;
}

function IconSearch({ size = 14, color = 'currentColor', style }: { size?: number; color?: string; style?: React.CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={style}>
      <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
    </svg>
  );
}

export default function SecureNotes({ notes, onAdd, onDelete, onEdit }: Props) {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Note | null>(null);
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ title: '', content: '' });
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const toggleFav = (id: string) => {
    setFavorites((f) => {
      const next = new Set(f);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const filtered = notes.filter(
    (n) =>
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.content.toLowerCase().includes(search.toLowerCase())
  );

  // Favorites first
  const sorted = [...filtered].sort((a, b) => {
    if (favorites.has(a.id) && !favorites.has(b.id)) return -1;
    if (!favorites.has(a.id) && favorites.has(b.id)) return 1;
    return b.updatedAt.localeCompare(a.updatedAt);
  });

  const startAdd = () => {
    setForm({ title: '', content: '' });
    setAdding(true);
    setSelected(null);
    setEditing(false);
  };

  const startEdit = (note: Note) => {
    setForm({ title: note.title, content: note.content });
    setEditing(true);
    setAdding(false);
  };

  const handleSave = () => {
    if (!form.title.trim()) return;
    if (adding) {
      onAdd({ title: form.title.trim(), content: form.content });
      setAdding(false);
      setForm({ title: '', content: '' });
    } else if (editing && selected) {
      onEdit(selected.id, { title: form.title.trim(), content: form.content });
      setSelected({ ...selected, title: form.title.trim(), content: form.content });
      setEditing(false);
    }
  };

  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>

      {/* ── Left panel ── */}
      <div style={{ width: '272px', minWidth: '272px', borderRight: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', background: '#090c14' }}>

        {/* Toolbar */}
        <div style={{ padding: '14px 14px 10px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ position: 'relative' }}>
            <IconSearch size={13} color="#334155" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
            <input
              className="vault-input"
              placeholder="Search notes…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: '29px', height: '34px', fontSize: '13px' }}
              aria-label="Search notes"
            />
          </div>
          <button
            onClick={startAdd}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              padding: '8px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #7c3aed, #6d28d9)',
              border: 'none',
              cursor: 'pointer',
              color: '#fff',
              fontSize: '13px',
              fontWeight: 600,
              fontFamily: 'DM Sans',
              boxShadow: '0 2px 10px rgba(124,58,237,0.25)',
              transition: 'opacity 0.15s',
              outline: 'none',
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = '0.88'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = '1'; }}
            aria-label="Add new note"
          >
            <IconPlus size={13} /> Add Note
          </button>
        </div>

        {/* Count */}
        <div style={{ padding: '8px 14px 2px' }}>
          <span style={{ fontSize: '11px', color: '#1e293b' }}>
            {sorted.length} note{sorted.length !== 1 ? 's' : ''}
            {search ? ` matching "${search}"` : ''}
          </span>
        </div>

        {/* Note list */}
        <div style={{ flex: 1, overflowY: 'auto' }} role="list" aria-label="Notes list">
          {sorted.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px 20px', color: '#1e293b', textAlign: 'center' }}>
              <IconNote size={28} />
              <p style={{ fontSize: '12px', marginTop: '10px', color: '#334155', lineHeight: 1.5 }}>
                {search ? `No notes matching "${search}"` : 'Your private notes will appear here.'}
              </p>
              {!search && (
                <button
                  onClick={startAdd}
                  style={{ marginTop: '12px', padding: '7px 14px', borderRadius: '8px', background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)', color: '#c4b5fd', fontSize: '12px', fontWeight: 600, cursor: 'pointer', fontFamily: 'DM Sans' }}
                >
                  Add Note
                </button>
              )}
            </div>
          ) : (
            sorted.map((note) => {
              const isActive = selected?.id === note.id && !adding && !editing;
              const isFav = favorites.has(note.id);
              return (
                <div
                  key={note.id}
                  role="listitem"
                  style={{
                    display: 'flex',
                    alignItems: 'stretch',
                    borderBottom: '1px solid rgba(255,255,255,0.04)',
                    background: isActive ? 'rgba(124,58,237,0.09)' : 'none',
                    borderLeft: isActive ? '2px solid #7c3aed' : '2px solid transparent',
                    transition: 'all 0.15s',
                  }}
                >
                  <button
                    onClick={() => { setSelected(note); setEditing(false); setAdding(false); }}
                    style={{
                      flex: 1,
                      padding: '13px 12px',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      textAlign: 'left',
                      minWidth: 0,
                      outline: 'none',
                    }}
                    onMouseEnter={(e) => { if (!isActive) (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.025)'; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'none'; }}
                    onFocus={(e) => { (e.currentTarget as HTMLButtonElement).style.boxShadow = 'inset 0 0 0 2px rgba(124,58,237,0.3)'; }}
                    onBlur={(e) => { (e.currentTarget as HTMLButtonElement).style.boxShadow = 'none'; }}
                    aria-current={isActive ? 'true' : undefined}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '3px' }}>
                      {isFav && <IconStar size={11} color="#f59e0b" />}
                      <div style={{ fontSize: '13px', fontWeight: 600, color: isActive ? '#c4b5fd' : '#e2e8f0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                        {note.title}
                      </div>
                    </div>
                    <div style={{ fontSize: '11px', color: '#334155', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', lineHeight: 1.4 }}>
                      {note.content.slice(0, 55)}{note.content.length > 55 ? '…' : ''}
                    </div>
                    <div style={{ fontSize: '10px', color: '#1e293b', marginTop: '5px', fontFamily: 'JetBrains Mono' }}>
                      {note.updatedAt}
                    </div>
                  </button>

                  {/* Favorite toggle */}
                  <button
                    onClick={() => toggleFav(note.id)}
                    title={isFav ? 'Remove from favorites' : 'Add to favorites'}
                    aria-label={isFav ? `Remove ${note.title} from favorites` : `Favorite ${note.title}`}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '0 10px',
                      color: isFav ? '#f59e0b' : '#1e293b',
                      display: 'flex',
                      alignItems: 'center',
                      transition: 'color 0.15s',
                      outline: 'none',
                      flexShrink: 0,
                    }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = isFav ? '#fbbf24' : '#334155'; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = isFav ? '#f59e0b' : '#1e293b'; }}
                    onFocus={(e) => { (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 0 2px rgba(245,158,11,0.3)'; }}
                    onBlur={(e) => { (e.currentTarget as HTMLButtonElement).style.boxShadow = 'none'; }}
                  >
                    <IconStar size={13} />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ── Right panel ── */}
      <div className="panel-strong" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        {adding || (editing && selected) ? (
          /* ── Edit / Add form ── */
          <div style={{ flex: 1, padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto' }}>
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '7px' }}>
                Note Title <span style={{ color: '#7c3aed' }}>*</span>
              </label>
              <input
                className="vault-input"
                placeholder="e.g. SSH Keys, Recovery Codes…"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                style={{ fontSize: '15px', fontWeight: 600 }}
                autoFocus
              />
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 600, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '7px' }}>
                Content
              </label>
              <textarea
                className="vault-input"
                placeholder="Write your secure note here…"
                value={form.content}
                onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                style={{ flex: 1, resize: 'none', fontSize: '14px', lineHeight: 1.7, minHeight: '220px', fontFamily: 'JetBrains Mono' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => { setAdding(false); setEditing(false); }}
                style={{ padding: '9px 18px', borderRadius: '9px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#64748b', fontSize: '13px', fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontFamily: 'Inter', outline: 'none' }}
              >
                <IconX size={13} /> Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={!form.title.trim()}
                style={{ padding: '9px 20px', borderRadius: '9px', background: form.title.trim() ? 'linear-gradient(135deg, #7c3aed, #6d28d9)' : 'rgba(124,58,237,0.3)', border: 'none', color: '#fff', fontSize: '13px', fontWeight: 600, cursor: form.title.trim() ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', gap: '6px', fontFamily: 'DM Sans', boxShadow: form.title.trim() ? '0 4px 14px rgba(124,58,237,0.3)' : 'none', outline: 'none' }}
              >
                <IconCheck size={13} /> Save Note
              </button>
            </div>
          </div>
        ) : selected ? (
          /* ── View note ── */
          <div style={{ flex: 1, padding: '28px', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px', gap: '12px' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  {favorites.has(selected.id) && <IconStar size={14} color="#f59e0b" />}
                  <h2 style={{ fontFamily: 'DM Sans', fontSize: '20px', fontWeight: 700, color: '#f1f5f9', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {selected.title}
                  </h2>
                </div>
                <div style={{ fontSize: '12px', color: '#1e293b', fontFamily: 'JetBrains Mono' }}>
                  Updated {selected.updatedAt} · Created {selected.createdAt}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                <ActionBtn onClick={() => toggleFav(selected.id)} label={favorites.has(selected.id) ? 'Unfavorite' : 'Favorite'} color={favorites.has(selected.id) ? '#f59e0b' : undefined}>
                  <IconStar size={13} color={favorites.has(selected.id) ? '#f59e0b' : undefined} />
                </ActionBtn>
                <ActionBtn onClick={() => startEdit(selected)} label="Edit" accent>
                  <IconEdit size={13} />
                </ActionBtn>
                <ActionBtn
                  onClick={() => { onDelete(selected.id); setSelected(null); }}
                  label="Delete"
                  danger
                >
                  <IconTrash size={13} />
                </ActionBtn>
              </div>
            </div>

            {/* Note body */}
            <div
              style={{
                padding: '20px',
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: '12px',
                fontSize: '14px',
                color: '#94a3b8',
                lineHeight: 1.8,
                whiteSpace: 'pre-wrap',
                fontFamily: 'JetBrains Mono',
                minHeight: '160px',
              }}
            >
              {selected.content || <span style={{ color: '#334155', fontStyle: 'italic' }}>No content</span>}
            </div>

            {/* Security note */}
            <div style={{ marginTop: '16px', padding: '11px 14px', background: 'rgba(124,58,237,0.05)', border: '1px solid rgba(124,58,237,0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '12px' }}>🔒</span>
              <span style={{ fontSize: '12px', color: '#475569' }}>This note is encrypted in your local vault.</span>
            </div>
          </div>
        ) : (
          /* ── Empty / placeholder ── */
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#1e293b', padding: '40px' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '16px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
              <IconNote size={28} color="#1e293b" />
            </div>
            <h3 style={{ fontFamily: 'DM Sans', fontSize: '16px', fontWeight: 600, color: '#334155', margin: '0 0 6px' }}>
              Select a note
            </h3>
            <p style={{ fontSize: '13px', color: '#1e293b', margin: '0 0 20px', textAlign: 'center', maxWidth: '240px', lineHeight: 1.5 }}>
              Choose a note from the list, or create a new one to get started.
            </p>
            <button
              onClick={startAdd}
              style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '9px 18px', borderRadius: '9px', background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)', color: '#c4b5fd', fontSize: '13px', fontWeight: 600, cursor: 'pointer', fontFamily: 'DM Sans' }}
            >
              <IconPlus size={13} /> New Note
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function ActionBtn({
  children, onClick, label, danger, accent, color,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
  danger?: boolean;
  accent?: boolean;
  color?: string;
}) {
  const bg = danger ? 'rgba(239,68,68,0.08)' : accent ? 'rgba(124,58,237,0.1)' : 'rgba(255,255,255,0.04)';
  const border = danger ? 'rgba(239,68,68,0.18)' : accent ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.08)';
  const textColor = color || (danger ? '#f87171' : accent ? '#c4b5fd' : '#64748b');
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      style={{ padding: '7px 12px', borderRadius: '8px', background: bg, border: `1px solid ${border}`, color: textColor, fontSize: '12px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontFamily: 'DM Sans', transition: 'opacity 0.15s', outline: 'none' }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = '0.75'; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = '1'; }}
      onFocus={(e) => { (e.currentTarget as HTMLButtonElement).style.boxShadow = `0 0 0 2px ${danger ? 'rgba(239,68,68,0.3)' : 'rgba(124,58,237,0.3)'}`; }}
      onBlur={(e) => { (e.currentTarget as HTMLButtonElement).style.boxShadow = 'none'; }}
    >
      {children} {label}
    </button>
  );
}

function IconEdit({ size = 14, color }: { size?: number; color?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color || 'currentColor'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>;
}
