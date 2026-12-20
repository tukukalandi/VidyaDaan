import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { where } from 'firebase/firestore';
import {
  BookOpen,
  Leaf,
  Home as HomeIcon,
  ChevronRight,
  Plus,
  Loader2,
  FolderOpen,
  ArrowRight,
  FileText,
} from 'lucide-react';
import { ChapterLinksList } from '@/components/ui/ChapterLinksList';
import {
  ResourceCategoryCards,
  ResourceCategoryCardItem,
  getCategoryIcon,
} from '@/components/ui/ResourceCategoryCards';
import { getQuizzes, getStudyMaterials, QuizData, StudyMaterial } from '@/lib/db';
import {
  CLASSES,
  GLOBAL_SUBJECT_BAR,
  RESOURCE_CATEGORY_CARDS,
  getClassesForSubject,
  getResourceCategoryMeta,
  getSubjectTheme,
  subjectsMatch,
} from '@/lib/curriculum';
import { useStore } from '@/store/useStore';

function renderSubjectIcon(subject: string) {
  const lower = subject.toLowerCase();
  if (lower === 'twau' || lower === 'evs' || lower === 'environmental studies') {
    return Leaf;
  }
  return BookOpen;
}

export function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAdmin } = useStore();

  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quizzes, setQuizzes] = useState<QuizData[]>([]);

  const params = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const selectedSubject = params.get('subject') || '';
  const selectedClassParam = parseInt(params.get('class') || '', 10);
  const selectedClass =
    selectedClassParam >= 1 && selectedClassParam <= 10 ? selectedClassParam : null;
  const selectedType = params.get('type') || '';

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [materialData, quizData] = await Promise.all([
          getStudyMaterials([where('isPublished', '==', true)]),
          getQuizzes([where('status', '==', true)]),
        ]);
        if (!active) return;
        setMaterials(materialData);
        setQuizzes(quizData.slice(0, 6));
      } catch (err) {
        console.error('Failed to load home page resources:', err);
        if (active) setError('Could not load study materials right now. Please refresh to try again.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const goTo = (subject?: string, classNum?: number | null, type?: string) => {
    const next = new URLSearchParams();
    if (subject) next.set('subject', subject);
    if (classNum) next.set('class', String(classNum));
    if (type) next.set('type', type);
    const qs = next.toString();
    navigate(qs ? `/?${qs}` : '/');
  };

  // Materials matching the currently selected subject
  const subjectMaterials = useMemo(() => {
    if (!selectedSubject) return materials;
    return materials.filter((m) => subjectsMatch(m.subject, selectedSubject));
  }, [materials, selectedSubject]);

  // Classes shown when a subject is clicked
  const subjectClasses = useMemo(() => {
    const base = selectedSubject ? getClassesForSubject(selectedSubject) : CLASSES;
    const extraNums = subjectMaterials
      .map((m) => parseInt(String(m.classLevel).replace(/\D/g, ''), 10))
      .filter((n) => n >= 1 && n <= 10 && !base.some((c) => c.number === n));
    const extras = Array.from(new Set(extraNums))
      .map((n) => CLASSES.find((c) => c.number === n)!)
      .filter(Boolean);
    return [...base, ...extras].sort((a, b) => a.number - b.number);
  }, [selectedSubject, subjectMaterials]);

  const selectedClassLabel = selectedClass ? `Class ${selectedClass}` : '';

  // Materials matching Subject + Class
  const classSubjectMaterials = useMemo(() => {
    if (!selectedClassLabel) return subjectMaterials;
    return subjectMaterials.filter((m) => m.classLevel === selectedClassLabel);
  }, [subjectMaterials, selectedClassLabel]);

  // Build ordered Resource Category Cards for Subject + Class
  const categoryCards: ResourceCategoryCardItem[] = useMemo(() => {
    const map = new Map<string, StudyMaterial[]>();

    for (const item of classSubjectMaterials) {
      const normalized = getResourceCategoryMeta(item.materialType || 'Other').name;
      const list = map.get(normalized) || [];
      list.push(item);
      map.set(normalized, list);
    }

    const orderedNames: string[] = [];
    // Include predefined order first
    for (const def of RESOURCE_CATEGORY_CARDS) {
      if (map.has(def.name) || (isAdmin && RESOURCE_CATEGORY_CARDS.slice(0, 16).some((c) => c.name === def.name))) {
        orderedNames.push(def.name);
      }
    }
    // Include any custom category names not in predefined list
    for (const key of map.keys()) {
      if (!orderedNames.includes(key)) {
        orderedNames.push(key);
      }
    }

    return orderedNames.map((name) => ({
      categoryName: name,
      items: map.get(name) || [],
    }));
  }, [classSubjectMaterials, isAdmin]);

  // Materials matching Subject + Class + Resource Category (Step 3: chapter cards!)
  const chapterMaterials = useMemo(() => {
    if (!selectedType) return [];
    return classSubjectMaterials.filter(
      (item) =>
        getResourceCategoryMeta(item.materialType || 'Other').name.toLowerCase() ===
        selectedType.toLowerCase()
    );
  }, [classSubjectMaterials, selectedType]);

  const otherClasses = useMemo(
    () => subjectClasses.filter((c) => c.number !== selectedClass),
    [subjectClasses, selectedClass]
  );

  const subjectTheme = getSubjectTheme(selectedSubject);
  const SubjectIcon = renderSubjectIcon(selectedSubject);
  const CategoryIcon = getCategoryIcon(selectedType);

  const adminAddHref = useMemo(() => {
    const p = new URLSearchParams();
    if (selectedSubject) p.set('subject', selectedSubject);
    if (selectedClassLabel) p.set('class', selectedClassLabel);
    if (selectedType) p.set('type', selectedType);
    const qs = p.toString();
    return qs ? `/admin/materials/add?${qs}` : '/admin/materials/add';
  }, [selectedSubject, selectedClassLabel, selectedType]);

  return (
    <div className="bg-white dark:bg-[#0B0B14] min-h-[calc(100vh-112px)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-16">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-[#7A7690] dark:text-[#9893B3] mb-6"
        >
          <button
            type="button"
            onClick={() => goTo()}
            className="inline-flex items-center hover:text-[#151326] dark:hover:text-white transition-colors cursor-pointer"
            aria-label="Home"
          >
            <HomeIcon className="w-3.5 h-3.5" />
          </button>

          {selectedSubject && (
            <>
              <ChevronRight className="w-3 h-3 opacity-60" />
              <button
                type="button"
                onClick={() => goTo(selectedSubject)}
                className={`hover:text-[#151326] dark:hover:text-white transition-colors cursor-pointer ${
                  !selectedClass ? 'text-[#151326] dark:text-white font-medium' : ''
                }`}
              >
                {selectedSubject}
              </button>
            </>
          )}

          {selectedClass && (
            <>
              <ChevronRight className="w-3 h-3 opacity-60" />
              <button
                type="button"
                onClick={() => goTo(selectedSubject, selectedClass)}
                className={`hover:text-[#151326] dark:hover:text-white transition-colors cursor-pointer ${
                  !selectedType ? 'text-[#151326] dark:text-white font-medium' : ''
                }`}
              >
                {selectedClassLabel}
              </button>
            </>
          )}

          {selectedType && (
            <>
              <ChevronRight className="w-3 h-3 opacity-60" />
              <span className="text-[#151326] dark:text-white font-medium">{selectedType}</span>
            </>
          )}
        </nav>

        {/* STEP 3: Subject -> Class -> Category -> Numbered Chapter Cards */}
        {selectedClass && selectedType ? (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-9">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#F3F0FF] dark:bg-[#221D42] text-[#6347E8] dark:text-[#A794FF] flex items-center justify-center shrink-0">
                  <CategoryIcon className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={1.75} />
                </div>
                <div>
                  <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#151326] dark:text-white tracking-tight">
                    {selectedType}
                  </h1>
                  <p className="text-sm text-[#6B6880] dark:text-[#9C98B8] mt-1 tabular-nums">
                    {selectedClassLabel}
                    {selectedSubject ? ` ${selectedSubject}` : ''} · {chapterMaterials.length}{' '}
                    {chapterMaterials.length === 1 ? 'chapter' : 'chapters'}
                  </p>
                </div>
              </div>

              {isAdmin && (
                <Link
                  to={adminAddHref}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-[#1C1536] hover:bg-[#2D2254] dark:bg-[#F3F0FF] dark:text-[#1C1536] whitespace-nowrap shrink-0 self-start sm:self-center"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Chapter Link
                </Link>
              )}
            </div>

            {loading ? (
              <div className="py-20 flex flex-col items-center gap-3 text-[#6B6880]">
                <Loader2 className="w-6 h-6 animate-spin text-[#6347E8] dark:text-[#A794FF]" />
                <span className="text-sm">Loading chapters...</span>
              </div>
            ) : chapterMaterials.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#DCD8EA] dark:border-[#2E2B48] py-14 px-6 text-center">
                <FolderOpen className="w-10 h-10 text-[#9893B3] mx-auto mb-3" />
                <h2 className="text-base font-semibold text-[#151326] dark:text-white mb-1">
                  No chapters uploaded in {selectedType} yet
                </h2>
                <p className="text-sm text-[#6B6880] dark:text-[#9C98B8] mb-5">
                  {isAdmin
                    ? 'Add chapter links for this card from the Admin portal.'
                    : 'Choose another card or check back soon.'}
                </p>
                {isAdmin && (
                  <Link
                    to={adminAddHref}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-gradient-to-r from-[#7C4DFF] to-[#A855F7]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Chapter Link
                  </Link>
                )}
              </div>
            ) : (
              <ChapterLinksList
                items={chapterMaterials}
                showSubjectLabel={!selectedSubject}
                showTypeLabel={false}
                isAdmin={isAdmin}
              />
            )}
          </>
        ) : selectedClass ? (
          /* STEP 2: Subject -> Class -> Resource Category Cards Grid (Exact Screenshot!) */
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-9">
              <div className="flex items-center gap-4">
                <div
                  className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl ${subjectTheme.bgLight} ${subjectTheme.bgDark} ${subjectTheme.textLight} ${subjectTheme.textDark} flex items-center justify-center shrink-0`}
                >
                  <SubjectIcon className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={1.75} />
                </div>
                <div>
                  <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#151326] dark:text-white tracking-tight">
                    {selectedClassLabel}
                    {selectedSubject ? ` ${selectedSubject}` : ''}
                  </h1>
                  <p className="text-sm text-[#6B6880] dark:text-[#9C98B8] mt-1">
                    {classSubjectMaterials.length > 0
                      ? `${classSubjectMaterials.length} ${classSubjectMaterials.length === 1 ? 'link' : 'links'} available · Pick what you need.`
                      : 'Pick what you need.'}
                  </p>
                </div>
              </div>

              {isAdmin && (
                <Link
                  to={adminAddHref}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-[#1C1536] hover:bg-[#2D2254] dark:bg-[#F3F0FF] dark:text-[#1C1536] whitespace-nowrap shrink-0 self-start sm:self-center"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Link
                </Link>
              )}
            </div>

            {loading ? (
              <div className="py-20 flex flex-col items-center gap-3 text-[#6B6880]">
                <Loader2 className="w-6 h-6 animate-spin text-[#6347E8] dark:text-[#A794FF]" />
                <span className="text-sm">Loading {selectedClassLabel} cards...</span>
              </div>
            ) : error ? (
              <div className="rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50/70 dark:bg-red-950/30 p-8 text-center">
                <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
              </div>
            ) : categoryCards.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#DCD8EA] dark:border-[#2E2B48] py-14 px-6 text-center">
                <div className="w-12 h-12 rounded-xl bg-[#F3F0FF] dark:bg-[#221D42] text-[#6347E8] dark:text-[#A794FF] flex items-center justify-center mx-auto mb-3">
                  <FolderOpen className="w-5 h-5" />
                </div>
                <h2 className="text-base font-semibold text-[#151326] dark:text-white mb-1">
                  No resources uploaded for {selectedClassLabel}
                  {selectedSubject ? ` ${selectedSubject}` : ''} yet
                </h2>
                <p className="text-sm text-[#6B6880] dark:text-[#9C98B8] max-w-md mx-auto">
                  {isAdmin
                    ? 'Click Add Link above to upload links under NCERT Book, Book Solution, Worksheet, PPT, and more.'
                    : 'Choose another class below or pick another subject from the top bar.'}
                </p>
                {isAdmin && (
                  <Link
                    to={adminAddHref}
                    className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-gradient-to-r from-[#7C4DFF] to-[#A855F7]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add First Link
                  </Link>
                )}
              </div>
            ) : (
              <ResourceCategoryCards
                cards={categoryCards}
                onSelectCategory={(cat) => goTo(selectedSubject, selectedClass, cat)}
                subject={selectedSubject}
                classLabel={selectedClassLabel}
                isAdmin={isAdmin}
              />
            )}

            {/* Other Classes Section (Exact Screenshot Style!) */}
            {otherClasses.length > 0 && (
              <section className="mt-14 pt-2">
                <h2 className="text-base font-bold text-[#151326] dark:text-white mb-4">
                  Other classes
                </h2>
                <div className="flex flex-wrap items-center gap-2.5">
                  {otherClasses.map((cls) => (
                    <button
                      key={cls.number}
                      type="button"
                      onClick={() => goTo(selectedSubject, cls.number)}
                      className="px-4 py-2 rounded-full border border-[#E4E2EE] dark:border-[#2A2842] bg-white dark:bg-[#141322] text-xs font-semibold text-[#151326] dark:text-[#F4F3FA] hover:border-[#6347E8] hover:bg-[#F3F0FF] dark:hover:bg-[#221D42] transition-colors cursor-pointer tabular-nums"
                    >
                      {cls.label}
                    </button>
                  ))}
                </div>
              </section>
            )}
          </>
        ) : selectedSubject ? (
          /* STEP 1: Subject Selected -> Show Classes for this Subject */
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-9">
              <div className="flex items-center gap-4">
                <div
                  className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl ${subjectTheme.bgLight} ${subjectTheme.bgDark} ${subjectTheme.textLight} ${subjectTheme.textDark} flex items-center justify-center shrink-0`}
                >
                  <SubjectIcon className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={1.75} />
                </div>
                <div>
                  <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#151326] dark:text-white tracking-tight">
                    {selectedSubject}
                  </h1>
                  <p className="text-sm text-[#6B6880] dark:text-[#9C98B8] mt-1 tabular-nums">
                    Select a class to open its resource cards · {subjectClasses.length} classes
                  </p>
                </div>
              </div>

              {isAdmin && (
                <Link
                  to={adminAddHref}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-[#1C1536] hover:bg-[#2D2254] dark:bg-[#F3F0FF] dark:text-[#1C1536] whitespace-nowrap shrink-0 self-start sm:self-center"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add {selectedSubject} Link
                </Link>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {subjectClasses.map((cls) => {
                const count = subjectMaterials.filter((m) => m.classLevel === cls.label).length;
                const categoryCount = new Set(
                  subjectMaterials
                    .filter((m) => m.classLevel === cls.label)
                    .map((m) => getResourceCategoryMeta(m.materialType || 'Other').name)
                ).size;

                return (
                  <button
                    key={cls.number}
                    type="button"
                    onClick={() => goTo(selectedSubject, cls.number)}
                    className="group flex items-center gap-3.5 rounded-2xl border border-[#E7E5F0] dark:border-[#26243B] bg-white dark:bg-[#141322] px-5 py-5 text-left transition-all hover:border-[#C2B6F8] dark:hover:border-[#5D4BC2] hover:shadow-[0_4px_16px_rgba(99,71,232,0.08)] cursor-pointer"
                  >
                    <div className="w-11 h-11 rounded-xl bg-[#F3F0FF] dark:bg-[#221D42] text-[#6347E8] dark:text-[#A794FF] font-semibold text-sm flex items-center justify-center shrink-0 tabular-nums">
                      {cls.number}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[16px] font-semibold text-[#151326] dark:text-[#F4F3FA] tabular-nums">
                        {cls.label} {selectedSubject}
                      </div>
                      <div className="text-xs text-[#6B6880] dark:text-[#9C98B8] mt-0.5 tabular-nums">
                        {count > 0
                          ? `${categoryCount} ${categoryCount === 1 ? 'card' : 'cards'} · ${count} ${count === 1 ? 'link' : 'links'}`
                          : `${cls.stage} stage`}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#7D7A94] group-hover:text-[#6347E8] group-hover:translate-x-0.5 transition-transform shrink-0" />
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          /* DEFAULT HOME: Pick a Subject to See Classes */
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-9">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#F3F0FF] dark:bg-[#221D42] text-[#6347E8] dark:text-[#A794FF] flex items-center justify-center shrink-0">
                  <BookOpen className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={1.75} />
                </div>
                <div>
                  <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#151326] dark:text-white tracking-tight">
                    Choose a Subject
                  </h1>
                  <p className="text-sm text-[#6B6880] dark:text-[#9C98B8] mt-1 tabular-nums">
                    Select a subject to view classes, then pick a class for its resource cards ·{' '}
                    {materials.length} published {materials.length === 1 ? 'link' : 'links'}
                  </p>
                </div>
              </div>

              {isAdmin && (
                <Link
                  to="/admin/materials/add"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-[#1C1536] hover:bg-[#2D2254] dark:bg-[#F3F0FF] dark:text-[#1C1536] whitespace-nowrap shrink-0 self-start sm:self-center"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Upload Resource Link
                </Link>
              )}
            </div>

            {loading ? (
              <div className="py-20 flex flex-col items-center gap-3 text-[#6B6880]">
                <Loader2 className="w-6 h-6 animate-spin text-[#6347E8] dark:text-[#A794FF]" />
                <span className="text-sm">Loading subjects...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {GLOBAL_SUBJECT_BAR.map((subject) => {
                  const theme = getSubjectTheme(subject);
                  const Icon = renderSubjectIcon(subject);
                  const count = materials.filter((m) => subjectsMatch(m.subject, subject)).length;
                  const classCount = getClassesForSubject(subject).length;

                  return (
                    <button
                      key={subject}
                      type="button"
                      onClick={() => goTo(subject)}
                      className="group flex items-center gap-3.5 rounded-2xl border border-[#E7E5F0] dark:border-[#26243B] bg-white dark:bg-[#141322] px-5 py-5 text-left transition-all hover:border-[#C2B6F8] dark:hover:border-[#5D4BC2] hover:shadow-[0_4px_16px_rgba(99,71,232,0.08)] cursor-pointer"
                    >
                      <div
                        className={`w-11 h-11 rounded-xl ${theme.bgLight} ${theme.bgDark} ${theme.textLight} ${theme.textDark} flex items-center justify-center shrink-0`}
                      >
                        <Icon className="w-5 h-5" strokeWidth={1.75} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[15px] font-semibold text-[#151326] dark:text-[#F4F3FA]">
                          {subject}
                        </div>
                        <div className="text-xs text-[#6B6880] dark:text-[#9C98B8] mt-0.5 tabular-nums">
                          {count > 0
                            ? `${classCount} classes · ${count} ${count === 1 ? 'link' : 'links'}`
                            : `${classCount} classes`}
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#7D7A94] group-hover:text-[#6347E8] group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Quick Class Jump Strip */}
            <section className="mt-14 pt-8 border-t border-[#EFEDF6] dark:border-[#201E33]">
              <h2 className="text-base font-bold text-[#151326] dark:text-white mb-4">
                Browse by class
              </h2>
              <div className="flex flex-wrap items-center gap-2.5">
                {CLASSES.map((cls) => (
                  <button
                    key={cls.number}
                    type="button"
                    onClick={() => goTo(undefined, cls.number)}
                    className="px-4 py-2 rounded-full border border-[#E4E2EE] dark:border-[#2A2842] bg-white dark:bg-[#141322] text-xs font-semibold text-[#151326] dark:text-[#F4F3FA] hover:border-[#6347E8] hover:bg-[#F3F0FF] dark:hover:bg-[#221D42] transition-colors cursor-pointer tabular-nums"
                  >
                    {cls.label}
                  </button>
                ))}
              </div>
            </section>

            {quizzes.length > 0 && (
              <section className="mt-14 pt-8 border-t border-[#EFEDF6] dark:border-[#201E33]">
                <div className="flex items-end justify-between gap-4 mb-5">
                  <h2 className="text-base font-bold text-[#151326] dark:text-white">
                    Latest quizzes
                  </h2>
                  <Link
                    to="/quiz"
                    className="text-xs font-semibold text-[#6347E8] dark:text-[#A794FF] hover:underline"
                  >
                    View all
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {quizzes.map((quiz, idx) => (
                    <Link
                      key={quiz.id}
                      to="/quiz"
                      className="flex items-center gap-3.5 rounded-2xl border border-[#E7E5F0] dark:border-[#26243B] bg-white dark:bg-[#141322] px-4 py-4 hover:border-[#C2B6F8] dark:hover:border-[#5D4BC2] transition-all"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#F3F0FF] dark:bg-[#221D42] text-[#6347E8] dark:text-[#A794FF] flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#151326] dark:text-white truncate">
                          {quiz.title || `Quiz ${idx + 1}`}
                        </div>
                        <div className="text-xs text-[#6B6880] dark:text-[#9C98B8] truncate">
                          {quiz.classLevel} · {quiz.subject}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
