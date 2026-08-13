import { useState, useCallback, useEffect } from 'react';
import type { PasswordEntry, Note } from './data';
import { INITIAL_PASSWORDS, INITIAL_NOTES, checkStrength } from './data';
import { useWindowSize, BREAKPOINTS } from './hooks/useWindowSize';
import UnlockScreen from './components/UnlockScreen';
import Sidebar from './components/Sidebar';
import type { Screen } from './components/Sidebar';
import BottomNav from './components/BottomNav';
import TopBar from './components/TopBar';
import Dashboard from './components/Dashboard';
import PasswordVault from './components/PasswordVault';
import PasswordDetails from './components/PasswordDetails';
import AddPassword from './components/AddPassword';
import PasswordGenerator from './components/PasswordGenerator';
import SecurityDashboard from './components/SecurityDashboard';
import SecureNotes from './components/SecureNotes';
import Settings from './components/Settings';
import DeleteModal from './components/DeleteModal';
import ToastContainer from './components/Toast';
import type { ToastItem, ToastType } from './components/Toast';
import { DashboardSkeleton, SecuritySkeleton, NotesSkeleton } from './components/Skeleton';

type AppState = 'locked' | 'loading' | 'unlocked';

let nextId = 100;
let toastId = 0;

export default function App() {
  const { width } = useWindowSize();
  const isMobile = width < BREAKPOINTS.mobile;
  const isTablet = width >= BREAKPOINTS.mobile && width < BREAKPOINTS.tablet;

  const [appState, setAppState] = useState<AppState>('locked');
  const [screen, setScreen] = useState<Screen>('dashboard');
  const [passwords, setPasswords] = useState<PasswordEntry[]>(INITIAL_PASSWORDS);
  const [notes, setNotes] = useState<Note[]>(INITIAL_NOTES);
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [profileName, setProfileName] = useState('Dhurga');

  // Modals
  const [selectedPassword, setSelectedPassword] = useState<PasswordEntry | null>(null);
  const [editingPassword, setEditingPassword] = useState<PasswordEntry | null>(null);
  const [addingPassword, setAddingPassword] = useState(false);
  const [showGenerator, setShowGenerator] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<PasswordEntry | null>(null);

  const screenTitles: Record<Screen, string> = {
    dashboard: 'Dashboard',
    passwords: 'Panther Vault',
    favorites: 'Favorites',
    notes: 'Secure Notes',
    security: 'Security Center',
    settings: 'Settings',
  };

  const toast = useCallback((message: string, type: ToastType = 'success') => {
    const id = String(++toastId);
    setToasts((t) => [...t, { id, type, message }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const handleCopy = useCallback((text: string, label = 'Copied to clipboard') => {
    navigator.clipboard.writeText(text).catch(() => {});
    toast(label, 'success');
  }, [toast]);

  const navigate = useCallback((s: string) => {
    setScreen(s as Screen);
    setSearchQuery('');
  }, []);

  const handleUnlock = () => {
    setAppState('loading');
    setTimeout(() => {
      setAppState('unlocked');
      toast('Vault unlocked successfully', 'success');
    }, 1000);
  };

  const handleLock = () => {
    setAppState('locked');
    setScreen('dashboard');
    setSelectedPassword(null);
    setEditingPassword(null);
    setAddingPassword(false);
    setShowGenerator(false);
    setDeleteTarget(null);
    setSearchQuery('');
    toast('Vault locked', 'info');
  };

  const handleSavePassword = (data: Omit<PasswordEntry, 'id' | 'createdAt' | 'updatedAt' | 'strength'>) => {
    const s = checkStrength(data.password);
    const strengthLabel: PasswordEntry['strength'] =
      s.score >= 4 ? 'very-strong' : s.score === 3 ? 'strong' : s.score === 2 ? 'fair' : 'weak';

    if (editingPassword) {
      // update via API
      fetch(`/api/passwords/${editingPassword.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, strength: strengthLabel }),
      })
        .then((r) => r.json())
        .then((updated: PasswordEntry) => {
          setPasswords((ps) => ps.map((p) => (String(p.id) === String(updated.id) ? updated : p)));
          toast('Password updated', 'success');
          setEditingPassword(null);
          setSelectedPassword(null);
        })
        .catch(() => toast('Failed to update password', 'warning'));
    } else {
      // create via API
      fetch('/api/passwords', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, strength: strengthLabel }),
      })
        .then((r) => r.json())
        .then((created: PasswordEntry) => {
          setPasswords((ps) => [created, ...ps]);
          toast('Password saved', 'success');
        })
        .catch(() => toast('Failed to save password', 'warning'));
    }
    setAddingPassword(false);
  };

  const handleDeleteConfirm = () => {
    if (deleteTarget) {
      fetch(`/api/passwords/${deleteTarget.id}`, { method: 'DELETE' })
        .then((r) => r.json())
        .then(() => {
          setPasswords((ps) => ps.filter((p) => p.id !== deleteTarget.id));
          if (selectedPassword?.id === deleteTarget.id) setSelectedPassword(null);
          toast(`${deleteTarget.site} deleted`, 'warning');
          setDeleteTarget(null);
        })
        .catch(() => toast('Failed to delete password', 'warning'));
    }
  };

  const handleToggleFavorite = (id: string) => {
    const current = passwords.find((p) => p.id === id);
    if (!current) return;
    const newFav = !current.favorite;
    fetch(`/api/passwords/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ favorite: newFav }),
    })
      .then((r) => r.json())
      .then((updated: PasswordEntry) => {
        setPasswords((ps) => ps.map((p) => (String(p.id) === String(updated.id) ? updated : p)));
        if (selectedPassword?.id === id) setSelectedPassword((s) => s ? { ...s, favorite: updated.favorite } : null);
        toast(newFav ? 'Added to favorites' : 'Removed from favorites', 'info');
      })
      .catch(() => toast('Failed to toggle favorite', 'warning'));
  };

  const handleAddNote = (data: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => {
    setNotes((ns) => [{ ...data, id: String(++nextId), createdAt: new Date().toISOString().slice(0, 10), updatedAt: new Date().toISOString().slice(0, 10) }, ...ns]);
    toast('Note saved', 'success');
  };

  const handleEditNote = (id: string, data: Partial<Note>) => {
    setNotes((ns) => ns.map((n) => n.id === id ? { ...n, ...data, updatedAt: new Date().toISOString().slice(0, 10) } : n));
    toast('Note updated', 'success');
  };

  const handleDeleteNote = (id: string) => {
    setNotes((ns) => ns.filter((n) => n.id !== id));
    toast('Note deleted', 'warning');
  };

  // Load passwords from backend (if available)
  useEffect(() => {
    let mounted = true;
    fetch('/api/passwords')
      .then((res) => {
        if (!res.ok) throw new Error('Network response was not ok');
        return res.json();
      })
      .then((data: PasswordEntry[]) => {
        if (mounted && Array.isArray(data) && data.length > 0) {
          setPasswords(
            data.map((p) => {
              const strength = p.strength ?? (() => {
                const s = checkStrength(p.password);
                return s.score >= 4 ? 'very-strong' : s.score === 3 ? 'strong' : s.score === 2 ? 'fair' : 'weak';
              })();
              return { ...p, id: String(p.id), strength } as PasswordEntry;
            })
          );
        }
      })
      .catch(() => {
        // ignore — fall back to initial data
      });
    return () => { mounted = false };
  }, []);
  // Load settings (profile) so we can display user name in Dashboard
  useEffect(() => {
    let mounted = true;
    fetch('/api/settings')
      .then((r) => r.json())
      .then((data) => {
        if (!mounted || !data) return;
        if (data.profile && typeof data.profile.name === 'string') setProfileName(data.profile.name);
      })
      .catch(() => {});

    const handler = (e: any) => {
      try {
        if (e?.detail?.profile?.name) setProfileName(e.detail.profile.name);
      } catch (err) {}
    };
    window.addEventListener('settings:updated', handler as EventListener);
    return () => { mounted = false; window.removeEventListener('settings:updated', handler as EventListener); };
  }, []);

  // Unlock screen
  if (appState === 'locked') {
    return (
      <>
        <UnlockScreen onUnlock={handleUnlock} />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  const isLoading = appState === 'loading';

  // Auto-collapse sidebar on tablet
  const effectiveCollapsed = isMobile ? false : (isTablet || sidebarCollapsed);

  const profileInitials = profileName.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div
      className="app-shell"
      style={{
        display: 'flex',
        height: '100vh',
        overflow: 'hidden',
        background: 'transparent',
        // Bottom padding on mobile for BottomNav
        paddingBottom: isMobile ? '60px' : 0,
      }}
    >
      {/* Sidebar — hidden on mobile */}
      {!isMobile && (
        <Sidebar
          active={screen}
          onNav={navigate}
          onLock={handleLock}
          collapsed={effectiveCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
          profileName={profileName}
          profileInitials={profileInitials}
        />
      )}

      {/* Main content */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          minWidth: 0,
        }}
      >
        <TopBar
          title={screenTitles[screen]}
          searchQuery={searchQuery}
          onSearch={setSearchQuery}
          onAddPassword={() => { setAddingPassword(true); setEditingPassword(null); }}
          onLock={handleLock}
          onNav={navigate}
          profileName={profileName}
          profileInitials={profileInitials}
        />

        <main
          style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
          role="main"
          aria-label={screenTitles[screen]}
        >
          {screen === 'dashboard' && (
            isLoading ? <DashboardSkeleton /> : (
              <Dashboard
                passwords={passwords}
                onNav={navigate}
                onSelectPassword={(entry) => { setSelectedPassword(entry); setScreen('passwords'); }}
                onCopy={handleCopy}
                userName={profileName}
              />
            )
          )}

          {(screen === 'passwords' || screen === 'favorites') && (
            <PasswordVault
              passwords={passwords}
              filterFavorites={screen === 'favorites'}
              searchQuery={searchQuery}
              onSearch={setSearchQuery}
              onSelect={(entry) => setSelectedPassword(entry)}
              onAdd={() => { setAddingPassword(true); setEditingPassword(null); }}
              onToggleFavorite={handleToggleFavorite}
              onDelete={(id) => { const e = passwords.find((p) => p.id === id); if (e) setDeleteTarget(e); }}
              onCopy={handleCopy}
              loading={isLoading}
            />
          )}

          {screen === 'notes' && (
            isLoading ? <NotesSkeleton /> : (
              <SecureNotes
                notes={notes}
                onAdd={handleAddNote}
                onDelete={handleDeleteNote}
                onEdit={handleEditNote}
              />
            )
          )}

          {screen === 'security' && (
            isLoading ? <SecuritySkeleton /> : (
              <SecurityDashboard
                passwords={passwords}
                onSelectPassword={(entry) => { setSelectedPassword(entry); setScreen('passwords'); }}
                onNav={navigate}
              />
            )
          )}

          {screen === 'settings' && <Settings onLock={handleLock} />}
        </main>
      </div>

      {/* Mobile bottom navigation */}
      {isMobile && <BottomNav active={screen} onNav={navigate} />}

      {/* Password details panel (responsive — sheet on mobile) */}
      {selectedPassword && (
        <PasswordDetails
          entry={selectedPassword}
          onClose={() => setSelectedPassword(null)}
          onEdit={() => { setEditingPassword(selectedPassword); setSelectedPassword(null); setAddingPassword(true); }}
          onDelete={() => { setDeleteTarget(selectedPassword); setSelectedPassword(null); }}
          onToggleFavorite={() => handleToggleFavorite(selectedPassword.id)}
          onCopy={handleCopy}
        />
      )}

      {/* Add / Edit modal */}
      {addingPassword && (
        <AddPassword
          existing={editingPassword || undefined}
          onSave={handleSavePassword}
          onCancel={() => { setAddingPassword(false); setEditingPassword(null); }}
          onShowGenerator={() => setShowGenerator(true)}
        />
      )}

      {/* Password generator */}
      {showGenerator && (
        <PasswordGenerator onClose={() => setShowGenerator(false)} />
      )}

      {/* Delete confirmation */}
      {deleteTarget && (
        <DeleteModal
          siteName={deleteTarget.site}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
