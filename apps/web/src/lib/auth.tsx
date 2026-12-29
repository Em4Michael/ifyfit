'use client';
import type { LoginInput, RegisterInput, User } from '@ifyfit/shared';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api } from './api';

interface Auth {
  user: User | null;
  ready: boolean;
  login: (input: LoginInput) => Promise<User>;
  register: (input: RegisterInput) => Promise<User>;
  logout: () => Promise<void>;
}
const Context = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    api<User>('/auth/me')
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setReady(true));
  }, []);

  const value = useMemo<Auth>(() => {
    const signIn = async (path: string, body: unknown) => {
      const next = await api<User>(path, { method: 'POST', body });
      setUser(next);
      return next;
    };
    return {
      user,
      ready,
      login: (input) => signIn('/auth/login', input),
      register: (input) => signIn('/auth/register', input),
      logout: async () => {
        await api('/auth/logout', { method: 'POST' });
        setUser(null);
      },
    };
  }, [user, ready]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useAuth() {
  const value = useContext(Context);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
