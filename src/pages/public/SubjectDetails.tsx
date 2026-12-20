import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { where } from 'firebase/firestore';
import { BookOpen, Home as HomeIcon, ChevronRight, FolderOpen, Loader2, Plus } from 'lucide-react';
import { getStudyMaterials, StudyMaterial } from '@/lib/db';
import { getSubjectsForClass, subjectsMatch } from '@/lib/curriculum';
import { ChapterLinksList } from '@/components/ui/ChapterLinksList';
import { useStore } from '@/store/useStore';

export function SubjectDetails() {
  const { classId, subjectId } = useParams();
  const { isAdmin } = useStore();
  const classNum = parseInt(classId || '1', 10);
  const classLabel = `Class ${classNum}`;
  const subjectName = decodeURIComponent(subjectId || '');

  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedType, setSelectedType] = useState('All');

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getStudyMaterials([
          where('isPublished', '==', true),
          where('classLevel', '==', classLabel),
        ]);
        if (!active) return;
        setMaterials(data.filter((item) => subjectsMatch(item.subject, subjectName)));
      } catch (err) {
        console.error('Failed to load subject resources:', err);
        if (active) setError('Could not load chapter links for this subject.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [classLabel, subjectName]);

  const resourceTypes = useMemo(() => {
    const types = new Set<string>();
    for (const m of materials) {
      if (m.materialType) types.add(m.materialType);
    }
    return Array.from(types).sort();
  }, [materials]);

  const filtered = useMemo(() => {
    if (selectedType === 'All') return materials;
    return materials.filter((m) => m.materialType === selectedType);
  }, [materials, selectedType]);

  const siblingSubjects = useMemo(() => getSubjectsForClass(classNum), [classNum]);
  const addHref = `/admin/materials/add?class=${encodeURIComponent(classLabel)}&subject=${encodeURIComponent(subjectName)}`;
  const headingTitle = selectedType !== 'All' ? selectedType : subjectName;

  return (
    <div className="bg-white dark:bg-[#0B0B14] min-h-[calc(100vh-112px)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-16">
        <nav className="flex flex-wrap items-center gap-1.5 text-xs text-[#7A7690] dark:text-[#9893B3] mb-6">
          <Link to="/" className="hover:text-[#151326] dark:hover:text-white"><HomeIcon className="w-3.5 h-3.5" /></Link>
          <ChevronRight className="w-3 h-3 opacity-60" />
          <Link to={`/?subject=${encodeURIComponent(subjectName)}`} className="hover:text-[#151326] dark:hover:text-white">
            {subjectName}
          </Link>
          <ChevronRight className="w-3 h-3 opacity-60" />
          <Link to={`/class/${classNum}`} className="hover:text-[#151326] dark:hover:text-white">
            {classLabel}
          </Link>
          {selectedType !== 'All' && (
            <>
              <ChevronRight className="w-3 h-3 opacity-60" />
              <span className="text-[#151326] dark:text-white font-medium">{selectedType}</span>
            </>
          )}
        </nav>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#F3F0FF] dark:bg-[#221D42] text-[#6347E8] dark:text-[#A794FF] flex items-center justify-center shrink-0">
              <BookOpen className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#151326] dark:text-white tracking-tight">
                {headingTitle}
              </h1>
              <p className="text-sm text-[#6B6880] dark:text-[#9C98B8] mt-1 tabular-nums">
                {classLabel} {subjectName} · {filtered.length}{' '}
                {filtered.length === 1 ? 'chapter' : 'chapters'}
              </p>
            </div>
          </div>

          {isAdmin && (
            <Link
              to={addHref}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-[#1C1536] hover:bg-[#2D2254] dark:bg-[#F3F0FF] dark:text-[#1C1536] whitespace-nowrap shrink-0 self-start sm:self-center"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Chapter Link
            </Link>
          )}
        </div>

        {/* Subject switcher */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-3 mb-4 border-b border-[#EFEDF6] dark:border-[#201E33]">
          {siblingSubjects.map((sub) => {
            const active = subjectsMatch(sub, subjectName);
            return (
              <Link
                key={sub}
                to={`/class/${classNum}/subject/${encodeURIComponent(sub)}`}
                className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#1C1536] text-white dark:bg-[#F3F0FF] dark:text-[#1C1536]'
                    : 'text-[#5C5872] dark:text-[#A6A2C0] hover:bg-[#F3F0FF] dark:hover:bg-[#1C1A2E]'
                }`}
              >
                {sub}
              </Link>
            );
          })}
        </div>

        {resourceTypes.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5 mb-6">
            <button
              type="button"
              onClick={() => setSelectedType('All')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                selectedType === 'All'
                  ? 'bg-[#F3F0FF] text-[#5B46E5] font-semibold dark:bg-[#221D42] dark:text-[#B4A3FF]'
                  : 'text-[#5C5872] dark:text-[#A6A2C0] hover:bg-[#F8F7FC] dark:hover:bg-[#1A182B]'
              }`}
            >
              All Types
            </button>
            {resourceTypes.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setSelectedType(type)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  selectedType === type
                    ? 'bg-[#F3F0FF] text-[#5B46E5] font-semibold dark:bg-[#221D42] dark:text-[#B4A3FF]'
                    : 'text-[#5C5872] dark:text-[#A6A2C0] hover:bg-[#F8F7FC] dark:hover:bg-[#1A182B]'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="py-20 flex flex-col items-center gap-3 text-[#6B6880]">
            <Loader2 className="w-6 h-6 animate-spin text-[#6347E8] dark:text-[#A794FF]" />
            <span className="text-sm">Loading chapter links...</span>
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
              No chapter links uploaded yet
            </h2>
            <p className="text-sm text-[#6B6880] dark:text-[#9C98B8] max-w-md mx-auto">
              Resources for {classLabel} {subjectName} will appear here as numbered cards once published.
            </p>
            {isAdmin && (
              <Link
                to={addHref}
                className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-gradient-to-r from-[#7C4DFF] to-[#A855F7]"
              >
                <Plus className="w-3.5 h-3.5" />
                Upload First Link
              </Link>
            )}
          </div>
        ) : (
          <ChapterLinksList
            items={filtered}
            showTypeLabel={selectedType === 'All'}
            isAdmin={isAdmin}
          />
        )}
      </div>
    </div>
  );
}
