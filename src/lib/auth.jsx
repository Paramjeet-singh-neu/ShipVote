import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { supabase, supabaseConfigured } from './supabase.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProfile = async (userId) => {
    if (!supabase || !userId) {
      setProfile(null);
      return null;
    }
    const { data, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    if (profileError) throw profileError;
    setProfile(data);
    return data;
  };

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return undefined;
    }

    let mounted = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      setSession(data.session || null);
      try {
        if (data.session?.user) await loadProfile(data.session.user.id);
      } catch (err) {
        setError(err.message || 'Failed to load profile');
      } finally {
        if (mounted) setLoading(false);
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      setSession(nextSession);
      try {
        if (nextSession?.user) await loadProfile(nextSession.user.id);
        else setProfile(null);
      } catch (err) {
        setError(err.message || 'Failed to load profile');
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo(() => ({
    configured: supabaseConfigured,
    session,
    user: session?.user || null,
    profile,
    loading,
    error,
    setError,
    refreshProfile: () => (session?.user ? loadProfile(session.user.id) : Promise.resolve(null)),
    async signUp({ email, password, displayName }) {
      setError('');
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { display_name: displayName } },
      });
      if (signUpError) throw signUpError;
      if (data.user) await loadProfile(data.user.id);
      return data;
    },
    async signIn({ email, password }) {
      setError('');
      const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) throw signInError;
      if (data.user) await loadProfile(data.user.id);
      return data;
    },
    async signOut() {
      setError('');
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) throw signOutError;
      setProfile(null);
    },
  }), [session, profile, loading, error]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
