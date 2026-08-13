export type PasswordEntry = {
  id: string;
  site: string;
  url: string;
  username: string;
  password: string;
  favorite: boolean;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  strength: 'weak' | 'fair' | 'strong' | 'very-strong';
};

export type Note = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
};

export const INITIAL_PASSWORDS: PasswordEntry[] = [
  {
    id: '1',
    site: 'GitHub',
    url: 'github.com',
    username: 'john.doe@gmail.com',
    password: 'Gh#9xK@mP2!vQ',
    favorite: true,
    tags: ['dev', 'work'],
    createdAt: '2024-11-03',
    updatedAt: '2025-01-14',
    strength: 'very-strong',
  },
  {
    id: '2',
    site: 'Google',
    url: 'accounts.google.com',
    username: 'john.doe@gmail.com',
    password: 'google2024pass',
    favorite: true,
    tags: ['personal'],
    createdAt: '2024-08-17',
    updatedAt: '2024-08-17',
    strength: 'weak',
  },
  {
    id: '3',
    site: 'Microsoft',
    url: 'login.microsoft.com',
    username: 'john.doe@outlook.com',
    password: 'Ms!7rXw#Lq3&Zn',
    favorite: false,
    tags: ['work'],
    createdAt: '2024-09-22',
    updatedAt: '2025-02-01',
    strength: 'very-strong',
  },
  {
    id: '4',
    site: 'Netflix',
    url: 'netflix.com',
    username: 'john.doe@gmail.com',
    password: 'netflix2024',
    favorite: false,
    tags: ['entertainment'],
    createdAt: '2024-07-05',
    updatedAt: '2024-07-05',
    strength: 'weak',
  },
  {
    id: '5',
    site: 'Amazon',
    url: 'amazon.com',
    username: 'john.doe@gmail.com',
    password: 'Amz@8wK#2pL!',
    favorite: false,
    tags: ['shopping'],
    createdAt: '2024-10-11',
    updatedAt: '2025-01-28',
    strength: 'strong',
  },
  {
    id: '6',
    site: 'Figma',
    url: 'figma.com',
    username: 'john.doe@gmail.com',
    password: 'Fig#M4d3$ignPro',
    favorite: true,
    tags: ['dev', 'design'],
    createdAt: '2025-01-08',
    updatedAt: '2025-03-02',
    strength: 'very-strong',
  },
  {
    id: '7',
    site: 'Notion',
    url: 'notion.so',
    username: 'john.doe@gmail.com',
    password: 'notion123',
    favorite: false,
    tags: ['work'],
    createdAt: '2024-06-30',
    updatedAt: '2024-06-30',
    strength: 'weak',
  },
];

export const INITIAL_NOTES: Note[] = [
  {
    id: '1',
    title: 'Server SSH Keys',
    content: 'Production server key fingerprint: SHA256:abc123xyz... Keep this private. Rotate every 90 days.',
    createdAt: '2025-01-15',
    updatedAt: '2025-02-10',
  },
  {
    id: '2',
    title: 'Recovery Codes – GitHub 2FA',
    content: 'XXXX-XXXX-XXXX\nXXXX-XXXX-XXXX\nXXXX-XXXX-XXXX\nStore offline copies.',
    createdAt: '2025-02-01',
    updatedAt: '2025-02-01',
  },
  {
    id: '3',
    title: 'API Keys – Dev Environment',
    content: 'Stripe test key: sk_test_...\nSendGrid: SG...\nDo not commit to git.',
    createdAt: '2025-03-10',
    updatedAt: '2025-03-10',
  },
];

export const SITE_COLORS: Record<string, string> = {
  GitHub: '#171515',
  Google: '#4285F4',
  Microsoft: '#00A4EF',
  Netflix: '#E50914',
  Amazon: '#FF9900',
  Figma: '#F24E1E',
  Notion: '#000000',
};

export const SITE_INITIALS: Record<string, string> = {
  GitHub: 'GH',
  Google: 'G',
  Microsoft: 'MS',
  Netflix: 'N',
  Amazon: 'AZ',
  Figma: 'FG',
  Notion: 'NT',
};

export function checkStrength(password: string): { label: string; score: number; color: string } {
  if (!password) return { label: 'None', score: 0, color: '#374151' };
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 14) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) return { label: 'Weak', score: 1, color: '#ef4444' };
  if (score === 2) return { label: 'Fair', score: 2, color: '#f59e0b' };
  if (score === 3 || score === 4) return { label: 'Strong', score: 3, color: '#10b981' };
  return { label: 'Very Strong', score: 4, color: '#7c3aed' };
}

export function countReusedPasswords(passwords: PasswordEntry[]): number {
  const counts = passwords.reduce((acc, entry) => {
    acc[entry.password] = (acc[entry.password] ?? 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  return passwords.filter((entry) => counts[entry.password] > 1).length;
}

export function generatePassword(
  length: number,
  upper: boolean,
  lower: boolean,
  numbers: boolean,
  symbols: boolean
): string {
  const UC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const LC = 'abcdefghijklmnopqrstuvwxyz';
  const NUM = '0123456789';
  const SYM = '!@#$%^&*()-_=+[]{}|;:,.<>?';
  let pool = '';
  if (upper) pool += UC;
  if (lower) pool += LC;
  if (numbers) pool += NUM;
  if (symbols) pool += SYM;
  if (!pool) pool = LC;
  return Array.from({ length }, () => pool[Math.floor(Math.random() * pool.length)]).join('');
}
