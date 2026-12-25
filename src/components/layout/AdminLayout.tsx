import { useState, useEffect } from 'react';
import { Outlet, Navigate, Link, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import {
  LayoutDashboard,
  BookOpen,
  Video,
  HelpCircle,
  Settings,
  LogOut,
  ChevronLeft,
  Users,
  Tags,
  Loader2,
  Menu,
  X,
} from 'lucide-react';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { cn } from '@/lib/utils';

export function AdminLayout() {
  const { user, isAdmin, authReady, setIsAdmin } = useStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Close mobile sidebar drawer whenever route changes
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-postal-red dark:text-postal-yellow animate-spin" />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = async () => {
    await signOut(auth);
    setIsAdmin(false);
    navigate('/');
  };

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/admin' },
    { icon: BookOpen, label: 'Study Materials', path: '/admin/materials' },
    { icon: Video, label: 'Video Corner', path: '/admin/videos' },
    { icon: HelpCircle, label: 'Quiz', path: '/admin/quizzes' },
    { icon: Tags, label: 'Categories', path: '/admin/categories' },
    { icon: Users, label: 'Admins', path: '/admin/admins' },
    { icon: Settings, label: 'Settings', path: '/admin/settings' },
  ];

  const userInitial = (user.displayName || user.email || 'A').charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex flex-col lg:flex-row">
      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between gap-3 h-14 px-4 bg-postal-red text-white shadow-sm">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="p-2 -ml-2 rounded-lg hover:bg-white/10 active:bg-white/20 transition-colors cursor-pointer"
            aria-label="Open admin menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold tracking-tight truncate">VidyaDaan Admin</span>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-xs font-medium text-white/90 hover:text-white bg-white/10 px-3 py-1.5 rounded-full whitespace-nowrap shrink-0"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Website
        </Link>
      </header>

      {/* Mobile Backdrop Overlay */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-[1px]"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar (Drawer on Mobile, Fixed Column on Desktop) */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 max-w-[82vw] bg-postal-red text-white flex flex-col shrink-0 transition-transform duration-200 ease-out lg:static lg:translate-x-0',
          sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        )}
      >
        <div className="p-5 sm:p-6 border-b border-white/10 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold tracking-tight">VidyaDaan Admin</h2>
            <p className="text-xs text-postal-yellow mt-0.5">Management Portal</p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
            aria-label="Close admin menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 sm:py-6 px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              location.pathname === item.path ||
              (item.path !== '/admin' && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-postal-red-light text-white shadow-sm'
                    : 'text-white/80 hover:bg-postal-red-light hover:text-white'
                )}
              >
                <Icon className="w-5 h-5 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <div className="flex items-center gap-3 px-3 py-2 mb-1 rounded-lg bg-white/10">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'Admin'}
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover shrink-0 border border-white/30"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-postal-yellow text-postal-red font-bold text-sm flex items-center justify-center shrink-0">
                {userInitial}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">
                {user.displayName || 'Admin'}
              </p>
              <p className="text-[11px] text-white/75 truncate">{user.email}</p>
            </div>
          </div>

          <Link
            to="/"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white transition-colors w-full"
          >
            <ChevronLeft className="w-5 h-5 shrink-0" />
            Return to Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/80 hover:bg-red-500/20 hover:text-red-100 transition-colors w-full cursor-pointer"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 overflow-x-clip">
        <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
