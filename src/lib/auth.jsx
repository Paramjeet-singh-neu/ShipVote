import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { supabase, supabaseConfigured } from './supabase.js';

const AuthContext = createContext(null);

async function ensureProfile(user, displayName) {
  if (!supabase || !user) return null;

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();
    if (error) throw error;
    if (data) return data;

    const name = displayName
      || user.user_metadata?.display_name
      || user.email?.split('@')[0]
      || 'builder';
    const base = String(name).toLowerCase().replace(/[^a-z0-9]+/g, '') || 'builder';
    const username = `${base.slice(0, 24)}${user.id.replace(/-/g, '').slice(0, 6)}`;

    // Trigger may lag; upsert is best-effort (needs profiles_insert_own RLS).
    await supabase.from('profiles').upsert({
      id: user.id,
      email: user.email || `${user.id}@shipvote.local`,
      display_name: name,
      username,
    }, { onConflict: 'id' });

    await new Promise((resolve) => setTimeout(resolve, 200 * (attempt + 1)));
  }

  const { data: fallback } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();
  return fallback;
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProfile = async (user, displayName) => {
    if (!user) {
      setProfile(null);
      return null;
    }
    const data = await ensureProfile(user, displayName);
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
        if (data.session?.user) await loadProfile(data.session.user);
      } catch (err) {
        setError(err.message || 'Failed to load profile');
      } finally {
        if (mounted) setLoading(false);
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      setSession(nextSession);
      try {
        if (nextSession?.user) await loadProfile(nextSession.user);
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
    refreshProfile: () => (session?.user ? loadProfile(session.user) : Promise.resolve(null)),
    async signUp({ email, password, displayName }) {
      setError('');
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { display_name: displayName } },
      });
      if (signUpError) throw signUpError;
      if (!data.session) {
        const err = new Error('Account created, but email confirmation is still enabled in Supabase. Disable Confirm email under Authentication → Providers → Email, then sign in.');
        err.code = 'EMAIL_CONFIRM_REQUIRED';
        throw err;
      }
      if (data.user) await loadProfile(data.user, displayName);
      return data;
    },
    async signIn({ email, password }) {
      setError('');
      const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) throw signInError;
      if (data.user) await loadProfile(data.user);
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
