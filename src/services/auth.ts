import { User } from '@/types';
import { mockUser } from './mockData';
import { storage } from './storage';

export interface AuthResult {
  success: boolean;
  message: string;
}

const LATENCY_MS = 900;
const ACCOUNTS_KEY = 'investlink.accounts.v1';
const REMEMBERED_EMAIL_KEY = 'investlink.remembered-email.v1';
const SESSION_KEY = 'investlink.session.v1';
const DEMO_EMAIL = 'demo@sharesorbit.mw';
const DEMO_PASSWORD = 'Demo1234';

interface RegisteredAccount {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  password: string;
  accountNumber: string;
}

interface RememberedEmail {
  email: string;
}

function delay(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function accountNumberForEmail(email: string): string {
  let hash = 0;
  for (let i = 0; i < email.length; i += 1) {
    hash = (hash * 31 + email.charCodeAt(i)) >>> 0;
  }
  return `MW-IL-${String(100000 + (hash % 900000))}`;
}

function toSessionUser(account: RegisteredAccount): User {
  return {
    id: account.id,
    fullName: account.fullName,
    email: account.email,
    accountNumber: account.accountNumber,
    phone: account.phone || undefined,
  };
}

async function readAccounts(): Promise<RegisteredAccount[]> {
  const accounts = await storage.get<RegisteredAccount[]>(ACCOUNTS_KEY, []);
  if (!Array.isArray(accounts)) return [];

  return accounts
    .filter((account) => account && typeof account.email === 'string')
    .map((account) => {
      const email = normalizeEmail(account.email);
      return {
        id: typeof account.id === 'string' ? account.id : `usr-${email}`,
        fullName: typeof account.fullName === 'string' ? account.fullName : 'SharesOrbit User',
        email,
        phone: typeof account.phone === 'string' ? account.phone : '',
        password: typeof account.password === 'string' ? account.password : '',
        accountNumber:
          typeof account.accountNumber === 'string' ? account.accountNumber : accountNumberForEmail(email),
      };
    });
}

async function saveRememberedEmail(email: string | null): Promise<void> {
  if (email) {
    await storage.set<RememberedEmail>(REMEMBERED_EMAIL_KEY, { email });
  } else {
    await storage.remove(REMEMBERED_EMAIL_KEY);
  }
}

async function saveSession(user: User | null): Promise<void> {
  if (user) {
    await storage.set<User>(SESSION_KEY, user);
  } else {
    await storage.remove(SESSION_KEY);
  }
}

// Demonstration-only accounts. Replace these functions with calls to a
// real backend (Node/Express) without changing the UI layer.
export const auth = {
  async signIn(email: string, password: string, rememberMe = false): Promise<AuthResult> {
    await delay(LATENCY_MS);

    const normalized = normalizeEmail(email);
    const accounts = await readAccounts();
    const registered = accounts.find((account) => normalizeEmail(account.email) === normalized);
    const isDemo = normalized === DEMO_EMAIL && password === DEMO_PASSWORD;
    const isRegistered = registered !== undefined && registered.password === password;

    if (!isDemo && !isRegistered) {
      return {
        success: false,
        message: `Incorrect email or password. Try ${DEMO_EMAIL} / ${DEMO_PASSWORD}.`,
      };
    }

    const sessionUser = isDemo ? mockUser : toSessionUser(registered!);
    await saveSession(sessionUser);
    await saveRememberedEmail(rememberMe ? normalized : null);
    return { success: true, message: 'Signed in.' };
  },

  async register(fullName: string, email: string, phone: string, password: string): Promise<AuthResult> {
    await delay(LATENCY_MS);

    const name = fullName.trim();
    const normalized = normalizeEmail(email);
    const accounts = await readAccounts();

    if (normalized === DEMO_EMAIL || accounts.some((account) => normalizeEmail(account.email) === normalized)) {
      return { success: false, message: 'That email is already registered. Try signing in instead.' };
    }

    const account: RegisteredAccount = {
      id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      fullName: name,
      email: normalized,
      phone: phone.trim(),
      password,
      accountNumber: accountNumberForEmail(normalized),
    };

    accounts.push(account);
    await storage.set(ACCOUNTS_KEY, accounts);
    await saveSession(toSessionUser(account));

    return { success: true, message: `Welcome aboard, ${name.split(' ')[0]}.` };
  },

  async getCurrentUser(): Promise<User | null> {
    const user = await storage.get<User | null>(SESSION_KEY, null);
    if (!user || typeof user !== 'object') return null;
    if (typeof user.email !== 'string' || typeof user.fullName !== 'string') return null;
    return {
      id: typeof user.id === 'string' ? user.id : `usr-${normalizeEmail(user.email)}`,
      fullName: user.fullName,
      email: normalizeEmail(user.email),
      accountNumber:
        typeof user.accountNumber === 'string' ? user.accountNumber : accountNumberForEmail(user.email),
      phone: typeof user.phone === 'string' && user.phone.trim() ? user.phone.trim() : undefined,
    };
  },

  async updateProfile(fullName: string, phone: string): Promise<AuthResult> {
    await delay(LATENCY_MS);

    const name = fullName.trim();
    const trimmedPhone = phone.trim();
    if (!name) {
      return { success: false, message: 'Please enter your full name.' };
    }

    const current = await storage.get<User | null>(SESSION_KEY, null);
    if (!current || typeof current !== 'object' || typeof current.email !== 'string') {
      return { success: false, message: 'Your session has expired. Please sign in again.' };
    }

    const email = normalizeEmail(current.email);
    const nextUser: User = {
      ...current,
      fullName: name,
      email,
      phone: trimmedPhone || undefined,
    };

    await saveSession(nextUser);

    // Keep a registered account in sync so the new name/phone survive
    // signing out and back in. Demo accounts only have a session record.
    const accounts = await readAccounts();
    const matchIndex = accounts.findIndex((account) => normalizeEmail(account.email) === email);
    if (matchIndex >= 0) {
      const nextAccounts = [...accounts];
      nextAccounts[matchIndex] = {
        ...nextAccounts[matchIndex],
        fullName: name,
        phone: trimmedPhone,
      };
      await storage.set(ACCOUNTS_KEY, nextAccounts);
    }

    return { success: true, message: 'Profile updated.' };
  },

  async getRememberedEmail(): Promise<string | null> {
    const remembered = await storage.get<RememberedEmail | null>(REMEMBERED_EMAIL_KEY, null);
    return typeof remembered?.email === 'string' ? remembered.email : null;
  },

  async signOut(): Promise<void> {
    await saveSession(null);
    await saveRememberedEmail(null);
  },

  async requestPasswordReset(email: string): Promise<AuthResult> {
    await delay(LATENCY_MS);
    return {
      success: true,
      message: `If an account exists for ${email.trim()}, reset instructions are on the way.`,
    };
  },
};
