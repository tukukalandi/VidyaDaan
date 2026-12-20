import { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { where } from 'firebase/firestore';
import { Search, FolderOpen, Loader2, BookOpen, Home as HomeIcon, ChevronRight } from 'lucide-react';
import { getStudyMaterials, StudyMaterial } from '@/lib/db';
import {
  CLASSES,
  GLOBAL_SUBJECT_BAR,
  RESOURCE_TYPES,
  subjectsMatch,
} from '@/lib/curriculum';
import { ChapterLinksList } from '@/components/ui/ChapterLinksList';
import { useStore } from '@/store/useStore';

export function StudyMaterials() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAdmin } = useStore();

  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const searchParams = new URLSearchParams(location.search);
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [classFilter, setClassFilter] = useState(searchParams.get('class') || '');
  const [subjectFilter, setSubjectFilter] = useState(searchParams.get('subject') || '');
  const [typeFilter, setTypeFilter] = useState(searchParams.get('type') || '');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSearch(params.get('q') || '');
    setClassFilter(params.get('class') || '');
    setSubjectFilter(params.get('subject') || '');
    setTypeFilter(params.get('type') || '');
  }, [location.search]);

  useEffect(() => {
    let active = true;
    const fetchMaterials = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getStudyMaterials([where('isPublished', '==', true)]);
        if (active) setMaterials(data);
      } catch (err) {
        console.error('Failed to fetch materials', err);
        if (active) setError('Could not load study materials right now.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchMaterials();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return materials.filter((m) => {
      if (classFilter && m.classLevel !== classFilter) return false;
      if (subjectFilter && !subjectsMatch(m.subject, subjectFilter)) return false;
      if (typeFilter && m.materialType !== typeFilter) return false;
      if (term) {
        const hay = `${m.title} ${m.description} ${m.examName} ${m.subject} ${m.classLevel} ${m.materialType}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }, [materials, search, classFilter, subjectFilter, typeFilter]);

  const syncUrl = (next: { q?: string; class?: string; subject?: string; type?: string }) => {
    const params = new URLSearchParams();
    if (next.q) params.set('q', next.q);
    if (next.class) params.set('class', next.class);
    if (next.subject) params.set('subject', next.subject);
    if (next.type) params.set('type', next.type);
    const qs = params.toString();
    navigate(qs ? `/study-materials?${qs}` : '/study-materials', { replace: true });
  };

  const clearAll = () => {
    setSearch('');
    setClassFilter('');
    setSubjectFilter('');
    setTypeFilter('');
    navigate('/study-materials', { replace: true });
  };

  const hasFilters = Boolean(search || classFilter || subjectFilter || typeFilter);
  const headingTitle = typeFilter || subjectFilter || 'Study Materials';

  return (
    <div className="bg-white dark:bg-[#0B0B14] min-h-[calc(100vh-112px)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-16">
        <nav className="flex flex-wrap items-center gap-1.5 text-xs text-[#7A7690] dark:text-[#9893B3] mb-6">
          <Link to="/" className="hover:text-[#151326] dark:hover:text-white"><HomeIcon className="w-3.5 h-3.5" /></Link>
          <ChevronRight className="w-3 h-3 opacity-60" />
          <span className="text-[#151326] dark:text-white font-medium">{headingTitle}</span>
        </nav>

        <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#F3F0FF] dark:bg-[#221D42] text-[#6347E8] dark:text-[#A794FF] flex items-center justify-center shrink-0">
            <BookOpen className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={1.75} />
          </div>
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#151326] dark:text-white tracking-tight">
              {headingTitle}
            </h1>
            <p className="text-sm text-[#6B6880] dark:text-[#9C98B8] mt-1 tabular-nums">
              {classFilter || 'All classes'} · {filtered.length}{' '}
              {filtered.length === 1 ? 'link' : 'links'}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="pb-6 mb-8 border-b border-[#EFEDF6] dark:border-[#201E33]">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="relative lg:col-span-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8B87A0]" />
              <input
                type="text"
                placeholder="Search chapter, title, or topic..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  syncUrl({ q: e.target.value, class: classFilter, subject: subjectFilter, type: typeFilter });
                }}
                className="w-full pl-9 pr-3 py-2 text-sm border border-[#E7E5F0] dark:border-[#26243B] rounded-lg bg-white dark:bg-[#141322] text-[#151326] dark:text-white outline-none focus:border-[#6347E8]"
              />
            </div>

            <select
              value={classFilter}
              onChange={(e) => {
                setClassFilter(e.target.value);
                syncUrl({ q: search, class: e.target.value, subject: subjectFilter, type: typeFilter });
              }}
              className="px-3 py-2 text-sm border border-[#E7E5F0] dark:border-[#26243B] rounded-lg bg-white dark:bg-[#141322] text-[#151326] dark:text-white outline-none focus:border-[#6347E8]"
              aria-label="Filter by class"
            >
              <option value="">All Classes</option>
              {CLASSES.map((c) => (
                <option key={c.number} value={c.label}>
                  {c.label}
                </option>
              ))}
            </select>

            <select
              value={subjectFilter}
              onChange={(e) => {
                setSubjectFilter(e.target.value);
                syncUrl({ q: search, class: classFilter, subject: e.target.value, type: typeFilter });
              }}
              className="px-3 py-2 text-sm border border-[#E7E5F0] dark:border-[#26243B] rounded-lg bg-white dark:bg-[#141322] text-[#151326] dark:text-white outline-none focus:border-[#6347E8]"
              aria-label="Filter by subject"
            >
              <option value="">All Subjects</option>
              {GLOBAL_SUBJECT_BAR.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                syncUrl({ q: search, class: classFilter, subject: subjectFilter, type: e.target.value });
              }}
              className="px-3 py-2 text-sm border border-[#E7E5F0] dark:border-[#26243B] rounded-lg bg-white dark:bg-[#141322] text-[#151326] dark:text-white outline-none focus:border-[#6347E8]"
              aria-label="Filter by resource type"
            >
              <option value="">All Resource Types</option>
              {RESOURCE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {hasFilters && (
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={clearAll}
                className="text-xs font-semibold text-[#6347E8] dark:text-[#A794FF] hover:underline cursor-pointer"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <div className="py-20 flex flex-col items-center gap-3 text-[#6B6880]">
            <Loader2 className="w-6 h-6 animate-spin text-[#6347E8] dark:text-[#A794FF]" />
            <span className="text-sm">Loading study materials...</span>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50/70 dark:bg-red-950/30 p-8 text-center">
            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#DCD8EA] dark:border-[#2E2B48] p-12 text-center">
            <div className="w-12 h-12 rounded-xl bg-[#F3F0FF] dark:bg-[#221D42] text-[#6347E8] dark:text-[#A794FF] flex items-center justify-center mx-auto mb-3">
              <FolderOpen className="w-5 h-5" />
            </div>
            <h2 className="text-base font-semibold text-[#151326] dark:text-white mb-1">
              No study materials found
            </h2>
            <p className="text-sm text-[#6B6880] dark:text-[#9C98B8] max-w-md mx-auto">
              Try adjusting your filters or browse by class on the home page.
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={clearAll}
                className="mt-4 text-xs font-semibold text-[#6347E8] dark:text-[#A794FF] hover:underline cursor-pointer"
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          <ChapterLinksList
            items={filtered}
            showSubjectLabel={!subjectFilter}
            showTypeLabel={!typeFilter}
            isAdmin={isAdmin}
          />
        )}
      </div>
    </div>
  );
}
