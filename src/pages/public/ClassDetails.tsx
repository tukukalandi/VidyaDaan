import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { where } from 'firebase/firestore';
import { BookOpen, Home as HomeIcon, ChevronRight, Plus } from 'lucide-react';
import { getStudyMaterials, StudyMaterial } from '@/lib/db';
import { getSubjectsForClass, subjectsMatch } from '@/lib/curriculum';
import { useStore } from '@/store/useStore';

export function ClassDetails() {
  const { classId } = useParams();
  const { isAdmin } = useStore();
  const classNum = parseInt(classId || '1', 10);
  const classLabel = `Class ${classNum}`;
  const subjects = getSubjectsForClass(classNum);

  const [materials, setMaterials] = useState<StudyMaterial[]>([]);

  useEffect(() => {
    let active = true;
    getStudyMaterials([
      where('isPublished', '==', true),
      where('classLevel', '==', classLabel),
    ])
      .then((data) => {
        if (active) setMaterials(data);
      })
      .catch((err) => console.error('Failed to load class materials:', err));
    return () => {
      active = false;
    };
  }, [classLabel]);

  return (
    <div className="bg-white dark:bg-[#0B0B14] min-h-[calc(100vh-112px)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-16">
        <nav className="flex items-center gap-1.5 text-xs text-[#7A7690] dark:text-[#9893B3] mb-6">
          <Link to="/" className="hover:text-[#151326] dark:hover:text-white"><HomeIcon className="w-3.5 h-3.5" /></Link>
          <ChevronRight className="w-3 h-3 opacity-60" />
          <Link to="/classes" className="hover:text-[#151326] dark:hover:text-white">Classes</Link>
          <ChevronRight className="w-3 h-3 opacity-60" />
          <span className="text-[#151326] dark:text-white font-medium">{classLabel}</span>
        </nav>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-9">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#F3F0FF] dark:bg-[#221D42] text-[#6347E8] dark:text-[#A794FF] flex items-center justify-center shrink-0">
              <BookOpen className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#151326] dark:text-white tracking-tight">
                {classLabel} Subjects
              </h1>
              <p className="text-sm text-[#6B6880] dark:text-[#9C98B8] mt-1 tabular-nums">
                {subjects.length} subjects · {materials.length} published chapter links
              </p>
            </div>
          </div>

          {isAdmin && (
            <Link
              to={`/admin/materials/add?class=${encodeURIComponent(classLabel)}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-[#1C1536] hover:bg-[#2D2254] dark:bg-[#F3F0FF] dark:text-[#1C1536] whitespace-nowrap shrink-0 self-start sm:self-center"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Chapter Link
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map((subject, idx) => {
            const count = materials.filter((m) => subjectsMatch(m.subject, subject)).length;
            return (
              <Link
                key={subject}
                to={`/class/${classNum}/subject/${encodeURIComponent(subject)}`}
                className="group flex items-center gap-3.5 rounded-xl border border-[#E7E5F0] dark:border-[#26243B] bg-white dark:bg-[#141322] px-4 py-4 transition-all hover:border-[#C2B6F8] dark:hover:border-[#5D4BC2] hover:shadow-[0_2px_12px_rgba(99,71,232,0.08)]"
              >
                <div className="w-10 h-10 rounded-lg bg-[#F3F0FF] dark:bg-[#221D42] text-[#6347E8] dark:text-[#A794FF] font-semibold text-sm flex items-center justify-center shrink-0 tabular-nums">
                  {idx + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-[15px] font-semibold text-[#151326] dark:text-[#F4F3FA] truncate">
                    {subject}
                  </h2>
                  <p className="text-xs text-[#6B6880] dark:text-[#9C98B8] mt-0.5 tabular-nums">
                    {count} {count === 1 ? 'chapter link' : 'chapter links'}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-[#7D7A94] group-hover:text-[#6347E8] dark:group-hover:text-[#A794FF] shrink-0" />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
