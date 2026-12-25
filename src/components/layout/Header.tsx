import { useState, useEffect, useRef, FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  Search,
  Sun,
  Moon,
  ChevronDown,
  LogOut,
  BookOpen,
} from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { cn } from '@/lib/utils';
import { useStore } from '@/store/useStore';
import { GLOBAL_SUBJECT_BAR, getClassesForSubject, subjectsMatch } from '@/lib/curriculum';

export function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openDropdownSubject, setOpenDropdownSubject] = useState<string | null>(null);
  const [searchValue, setSearchValue] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const subjectBarRef = useRef<HTMLDivElement>(null);

  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAdmin, setIsAdmin, theme, setTheme } = useStore();

  const searchParams = new URLSearchParams(location.search);
  const activeSubjectFromQuery = searchParams.get('subject') || '';

  // Focus search on '/' shortcut (matches screenshot hint)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (e.key === '/' && !isTyping) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setOpenDropdownSubject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Close subject dropdown when clicking outside
  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (subjectBarRef.current && !subjectBarRef.current.contains(e.target as Node)) {
        setOpenDropdownSubject(null);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Teacher Corner', path: '/study-materials?type=Lesson%20Plan' },
    { name: 'Student Corner', path: '/classes' },
    { name: 'Videos', path: '/video-corner' },
    { name: 'Quiz', path: '/quiz' },
  ];

  const closeMenu = () => setIsMobileMenuOpen(false);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = searchValue.trim();
    if (q) {
      navigate(`/study-materials?q=${encodeURIComponent(q)}`);
    } else {
      navigate('/study-materials');
    }
    closeMenu();
  };

  const handleSelectSubjectClass = (subject: string, classNumber: number) => {
    setOpenDropdownSubject(null);
    closeMenu();
    navigate(`/?subject=${encodeURIComponent(subject)}&class=${classNumber}`);
  };

  const handleSelectAllSubject = (subject: string) => {
    setOpenDropdownSubject(null);
    closeMenu();
    navigate(`/?subject=${encodeURIComponent(subject)}`);
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setIsAdmin(false);
    closeMenu();
  };

  const userInitial = (user?.displayName || user?.email || 'U').charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-50 bg-white/95 dark:bg-[#0B0B14]/95 backdrop-blur-md">
      {/* Row 1: Top Utility / Primary Navigation */}
      <div className="border-b border-[#EAE8F2] dark:border-[#242238]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 lg:gap-6 h-16">
            {/* Brand */}
            <Link
              to="/"
              onClick={() => {
                setOpenDropdownSubject(null);
                closeMenu();
              }}
              className="flex items-center gap-2.5 shrink-0 whitespace-nowrap"
            >
              <span className="w-9 h-9 rounded-full bg-gradient-to-br from-[#6347E8] via-[#8B5CF6] to-[#EC4899] flex items-center justify-center text-white shadow-sm shrink-0">
                <BookOpen className="w-4 h-4" />
              </span>
              <span className="text-lg font-bold tracking-tight text-[#151326] dark:text-white leading-none">
                VidyaDaan
              </span>
            </Link>

            {/* Primary Nav Links */}
            <nav className="hidden lg:flex items-center gap-5 xl:gap-6">
              {navLinks.map((link) => {
                const isHome = link.path === '/';
                const isActive = isHome
                  ? location.pathname === '/' && !location.search
                  : location.pathname + location.search === link.path ||
                    (link.path !== '/' && !link.path.includes('?') && location.pathname.startsWith(link.path));
                return (
                  <Link
                    key={link.name}
                    to={link.path}
                    className={cn(
                      'text-sm font-medium transition-colors whitespace-nowrap shrink-0',
                      isActive
                        ? 'text-[#151326] dark:text-white font-semibold'
                        : 'text-[#524F66] dark:text-[#A6A2C0] hover:text-[#151326] dark:hover:text-white'
                    )}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </nav>

            {/* Search + Theme + Auth CTA */}
            <div className="hidden md:flex items-center gap-2.5 shrink-0">
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center gap-2 h-9 px-3 rounded-full border border-[#E4E2EE] dark:border-[#2A2842] bg-white dark:bg-[#141322] focus-within:border-[#6347E8] transition-colors w-48 xl:w-56"
              >
                <Search className="w-3.5 h-3.5 text-[#7A7690] shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="Search files, classes..."
                  className="w-full bg-transparent border-none outline-none text-xs text-[#151326] dark:text-white placeholder-[#8B87A0] min-w-0"
                />
                <kbd className="hidden xl:inline-flex items-center justify-center w-5 h-5 text-[10px] font-medium text-[#7A7690] bg-[#F3F2F8] dark:bg-[#222038] rounded shrink-0">
                  /
                </kbd>
              </form>

              <button
                type="button"
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#524F66] dark:text-[#B5B1CC] hover:bg-[#F3F2F8] dark:hover:bg-[#1C1A2E] transition-colors cursor-pointer shrink-0"
                aria-label="Toggle theme"
                title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              >
                {theme === 'light' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              {user && !isAdmin ? (
                <div className="flex items-center gap-2 pl-1.5 pr-1 py-1 rounded-full border border-[#E4E2EE] dark:border-[#2A2842] bg-[#F8F7FC] dark:bg-[#141322]">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'Account'}
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 rounded-full object-cover"
                    />
                  ) : (
                    <span className="w-6 h-6 rounded-full bg-[#6347E8] text-white text-[11px] font-semibold flex items-center justify-center">
                      {userInitial}
                    </span>
                  )}
                  <span className="text-xs font-medium max-w-[90px] truncate text-[#151326] dark:text-white">
                    {user.displayName || user.email}
                  </span>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="p-1 rounded-full hover:bg-[#EAE8F2] dark:hover:bg-[#25233D] text-[#6B6880] cursor-pointer"
                    aria-label="Sign Out"
                    title="Sign Out"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <Link
                  to={user && isAdmin ? '/admin' : '/admin/login'}
                  className="inline-flex items-center justify-center h-9 px-4 rounded-full text-xs font-semibold text-white bg-gradient-to-r from-[#7C4DFF] to-[#A855F7] hover:from-[#6B3BF0] hover:to-[#9333EA] shadow-sm transition-all whitespace-nowrap shrink-0"
                >
                  {user && isAdmin ? 'Admin Panel' : 'Sign In'}
                </Link>
              )}
            </div>

            {/* Mobile controls */}
            <div className="flex md:hidden items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                className="p-2 rounded-full text-[#524F66] dark:text-[#B5B1CC] hover:bg-[#F3F2F8] dark:hover:bg-[#1C1A2E]"
                aria-label="Toggle theme"
              >
                {theme === 'light' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 rounded-lg text-[#151326] dark:text-white hover:bg-[#F3F2F8] dark:hover:bg-[#1C1A2E]"
                aria-label="Toggle menu"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Subject Navigation Strip (Exact Screenshot Style) */}
      <div
        ref={subjectBarRef}
        className="relative border-b border-[#EAE8F2] dark:border-[#242238] bg-white dark:bg-[#0B0B14]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-2">
            {GLOBAL_SUBJECT_BAR.map((subject) => {
              const isActive =
                activeSubjectFromQuery !== '' &&
                subjectsMatch(activeSubjectFromQuery, subject);
              const isOpen = openDropdownSubject === subject;

              return (
                <div key={subject} className="relative shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenDropdownSubject(isOpen ? null : subject);
                    }}
                    className={cn(
                      'inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer',
                      isActive || isOpen
                        ? 'bg-[#1C1536] text-white dark:bg-[#F3F0FF] dark:text-[#1C1536]'
                        : 'text-[#3F3C54] dark:text-[#C8C4DE] hover:bg-[#F3F0FF] dark:hover:bg-[#1C1A2E] hover:text-[#151326] dark:hover:text-white'
                    )}
                    aria-expanded={isOpen}
                  >
                    <span>{subject}</span>
                    <ChevronDown
                      className={cn(
                        'w-3 h-3 opacity-70 transition-transform',
                        isOpen && 'rotate-180'
                      )}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Clean Dropdown for the Selected Subject */}
        {openDropdownSubject && (
          <div className="border-t border-[#EAE8F2] dark:border-[#242238] bg-white dark:bg-[#11101E] shadow-lg absolute left-0 right-0 top-full z-40 max-h-[60vh] overflow-y-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-xs font-semibold text-[#6B6880] dark:text-[#9C98B8]">
                  Choose a class for {openDropdownSubject}
                </span>
                <button
                  type="button"
                  onClick={() => handleSelectAllSubject(openDropdownSubject)}
                  className="text-xs font-semibold text-[#6347E8] dark:text-[#A794FF] hover:underline cursor-pointer"
                >
                  View all {openDropdownSubject} links
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {getClassesForSubject(openDropdownSubject).map((cls) => (
                  <button
                    key={cls.number}
                    type="button"
                    onClick={() => handleSelectSubjectClass(openDropdownSubject, cls.number)}
                    className="min-h-[40px] px-4 py-2 rounded-lg border border-[#E7E5F0] dark:border-[#26243B] bg-white dark:bg-[#181629] text-xs font-semibold text-[#151326] dark:text-[#F4F3FA] hover:border-[#6347E8] hover:bg-[#F3F0FF] dark:hover:bg-[#221D42] transition-colors cursor-pointer tabular-nums"
                  >
                    {cls.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-b border-[#EAE8F2] dark:border-[#242238] bg-white dark:bg-[#0B0B14] shadow-lg px-4 py-4 space-y-3 max-h-[calc(100vh-4rem)] overflow-y-auto">
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center gap-2 h-10 px-3 rounded-full border border-[#E4E2EE] dark:border-[#2A2842] bg-[#F8F7FC] dark:bg-[#141322]"
          >
            <Search className="w-4 h-4 text-[#7A7690]" />
            <input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search files, classes..."
              className="w-full bg-transparent border-none outline-none text-sm text-[#151326] dark:text-white placeholder-[#8B87A0]"
            />
          </form>

          <nav className="flex flex-col space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={closeMenu}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#2F2C44] dark:text-[#E2DFF2] hover:bg-[#F3F0FF] dark:hover:bg-[#1C1A2E]"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          <div className="pt-2 border-t border-[#EAE8F2] dark:border-[#242238]">
            {user && !isAdmin ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full text-sm font-semibold border border-[#E4E2EE] dark:border-[#2A2842] text-[#151326] dark:text-white"
              >
                <LogOut className="w-4 h-4" />
                Sign Out ({user.displayName || user.email})
              </button>
            ) : (
              <Link
                to={user && isAdmin ? '/admin' : '/admin/login'}
                onClick={closeMenu}
                className="w-full inline-flex items-center justify-center py-2.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#7C4DFF] to-[#A855F7]"
              >
                {user && isAdmin ? 'Admin Panel' : 'Sign In'}
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
