import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { UserSession } from '../types/session';
import { clearStoredSession, getStoredSession, saveStoredSession } from '../storage/session.storage';

type AuthContextValue = {
  session: UserSession | null;
  loading: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
  startSession: (token: string, pacienteId: string | null, usuario: unknown) => Promise<void>;
  endSession: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<UserSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setSession(await getStoredSession());
    } catch (cause) {
      setError(cause instanceof Error ? cause : new Error(String(cause)));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const startSession = useCallback(async (
    token: string,
    pacienteId: string | null,
    usuario: unknown
  ) => {
    const savedSession = await saveStoredSession(token, pacienteId, usuario);
    setSession(savedSession);
    setError(null);
  }, []);

  const endSession = useCallback(async () => {
    await clearStoredSession();
    setSession(null);
    setError(null);
  }, []);

  const value = useMemo(
    () => ({ session, loading, error, refresh, startSession, endSession }),
    [session, loading, error, refresh, startSession, endSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth debe usarse dentro de AuthProvider.');
  return auth;
}
