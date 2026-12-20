import { useState, useEffect } from 'react';
import { signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, signInWithGoogle, ADMIN_EMAIL } from '@/lib/firebase';
import { useStore } from '@/store/useStore';
import { useNavigate, Link } from 'react-router-dom';
import { BookOpen, ArrowLeft, LogOut, ShieldAlert, Loader2 } from 'lucide-react';

function GoogleIcon() {
  return (
    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

function getFriendlyAuthError(err: any): string {
  const code = err?.code || '';
  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Sign-in was cancelled before finishing. Please try again.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the sign-in popup. Please allow popups for this site and try again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized for Google Sign-In in Firebase Authentication.';
    case 'auth/operation-not-allowed':
      return 'Google Sign-In is not enabled in the Firebase console yet.';
    case 'auth/network-request-failed':
      return 'Network error while signing in. Please check your internet connection.';
    case 'auth/cancelled-popup-request':
      return 'Another sign-in popup is already open.';
    default:
      return err?.message || 'Google sign-in failed. Please try again.';
  }
}

export function AdminLogin() {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user, isAdmin, authReady, setUser, setIsAdmin } = useStore();

  useEffect(() => {
    if (authReady && user && isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [authReady, user, isAdmin, navigate]);

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const result = await signInWithGoogle();
      const signedInUser = result.user;
      setUser(signedInUser);

      const isBootstrappedAdmin = Boolean(
        signedInUser.emailVerified &&
          signedInUser.email?.toLowerCase() === ADMIN_EMAIL
      );

      if (isBootstrappedAdmin) {
        setIsAdmin(true);
        navigate('/admin', { replace: true });
        return;
      }

      try {
        const adminDoc = await getDoc(doc(db, 'admins', signedInUser.uid));
        const hasAdminAccess = adminDoc.exists();
        setIsAdmin(hasAdminAccess);
        if (hasAdminAccess) {
          navigate('/admin', { replace: true });
        }
      } catch (adminCheckErr) {
        console.error('Error verifying admin access:', adminCheckErr);
        setIsAdmin(false);
      }
    } catch (err: any) {
      setError(getFriendlyAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchAccount = async () => {
    setError('');
    setLoading(true);
    try {
      await signOut(auth);
      setIsAdmin(false);
      await handleGoogleLogin();
    } catch (err: any) {
      setError(getFriendlyAuthError(err));
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    setError('');
    await signOut(auth);
    setIsAdmin(false);
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex items-center justify-center p-4">
        <Loader2 className="w-8 h-8 text-postal-red dark:text-postal-yellow animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex items-center justify-center p-4 transition-colors">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl max-w-md w-full p-8 border-t-4 border-postal-red border-x border-b border-slate-200/80 dark:border-slate-700">
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="bg-postal-red/10 dark:bg-postal-yellow/15 p-3.5 rounded-full mb-4">
            <BookOpen className="w-9 h-9 text-postal-red dark:text-postal-yellow" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            VidyaDaan Portal
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {user && !isAdmin
              ? 'This account does not have admin access'
              : 'Sign in directly with your Google account'}
          </p>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 p-3.5 rounded-lg text-sm mb-6 border border-red-200 dark:border-red-800/50">
            {error}
          </div>
        )}

        {user && !isAdmin ? (
          <div className="space-y-5">
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 rounded-xl p-4 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                  Signed in without admin privileges
                </p>
                <p className="text-xs text-amber-800/90 dark:text-amber-300/90 mt-1 break-all">
                  You are currently logged in as <span className="font-medium">{user.email}</span>.
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleSwitchAccount}
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600 text-slate-800 dark:text-white font-semibold py-3 px-4 rounded-xl border border-slate-300 dark:border-slate-600 shadow-sm transition-all disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin text-postal-red dark:text-postal-yellow" />
                ) : (
                  <GoogleIcon />
                )}
                <span>Switch Google Account</span>
              </button>

              <button
                type="button"
                onClick={handleSignOut}
                className="w-full flex items-center justify-center gap-2 text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 font-medium py-2.5 px-4 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700/60 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600 text-slate-800 dark:text-white font-semibold py-3.5 px-4 rounded-xl border border-slate-300 dark:border-slate-600 shadow-sm hover:shadow transition-all disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin text-postal-red dark:text-postal-yellow" />
                  <span>Signing in with Google...</span>
                </>
              ) : (
                <>
                  <GoogleIcon />
                  <span>Continue with Google</span>
                </>
              )}
            </button>

            <p className="text-xs text-center text-slate-500 dark:text-slate-400 leading-relaxed">
              Use your authorized Google account to access the VidyaDaan management portal.
            </p>
          </div>
        )}

        <div className="mt-8 pt-5 border-t border-slate-200 dark:border-slate-700 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-postal-red dark:text-postal-yellow hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Website
          </Link>
        </div>
      </div>
    </div>
  );
}
