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
} from 'lucide-react';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { cn } from '@/lib/utils';

export function AdminLayout() {
  const { user, isAdmin, authReady, setIsAdmin } = useStore();
  const location = useLocation();
  const navigate = useNavigate();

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
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-postal-red text-white flex flex-col shrink-0">
        <div className="p-6 border-b border-white/10">
          <h2 className="text-xl font-bold tracking-tight">VidyaDaan Admin</h2>
          <p className="text-xs text-postal-yellow mt-1">Management Portal</p>
        </div>

        <nav className="flex-1 py-6 px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              location.pathname === item.path ||
              (item.path !== '/admin' && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-postal-red-light text-white shadow-sm'
                    : 'text-white/80 hover:bg-postal-red-light hover:text-white'
                )}
              >
                <Icon className="w-5 h-5" />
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
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white transition-colors w-full"
          >
            <ChevronLeft className="w-5 h-5" />
            Return to Website
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/80 hover:bg-red-500/20 hover:text-red-100 transition-colors w-full cursor-pointer"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
