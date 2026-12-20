import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { where } from 'firebase/firestore';
import { GraduationCap, ExternalLink, Home as HomeIcon, ChevronRight } from 'lucide-react';
import { getStudyMaterials, StudyMaterial } from '@/lib/db';
import { CLASSES } from '@/lib/curriculum';

export function Classes() {
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);

  useEffect(() => {
    let active = true;
    getStudyMaterials([where('isPublished', '==', true)])
      .then((data) => {
        if (active) setMaterials(data);
      })
      .catch((err) => console.error('Failed to load classes overview:', err));
    return () => {
      active = false;
    };
  }, []);

  const classCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of materials) {
      map.set(m.classLevel, (map.get(m.classLevel) || 0) + 1);
    }
    return map;
  }, [materials]);

  return (
    <div className="bg-white dark:bg-[#0B0B14] min-h-[calc(100vh-112px)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-16">
        <nav className="flex items-center gap-1.5 text-xs text-[#7A7690] dark:text-[#9893B3] mb-6">
          <Link to="/" className="hover:text-[#151326] dark:hover:text-white"><HomeIcon className="w-3.5 h-3.5" /></Link>
          <ChevronRight className="w-3 h-3 opacity-60" />
          <span className="text-[#151326] dark:text-white font-medium">Classes</span>
        </nav>

        <div className="flex items-center gap-4 mb-9">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#F3F0FF] dark:bg-[#221D42] text-[#6347E8] dark:text-[#A794FF] flex items-center justify-center shrink-0">
            <GraduationCap className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={1.75} />
          </div>
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#151326] dark:text-white tracking-tight">
              Classes 1–10
            </h1>
            <p className="text-sm text-[#6B6880] dark:text-[#9C98B8] mt-1 tabular-nums">
              {CLASSES.length} classes · {materials.length} published chapter links
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CLASSES.map((cls) => {
            const count = classCounts.get(cls.label) || 0;
            return (
              <Link
                key={cls.number}
                to={`/?class=${cls.number}`}
                className="group flex items-center gap-3.5 rounded-xl border border-[#E7E5F0] dark:border-[#26243B] bg-white dark:bg-[#141322] px-4 py-4 transition-all hover:border-[#C2B6F8] dark:hover:border-[#5D4BC2] hover:shadow-[0_2px_12px_rgba(99,71,232,0.08)]"
              >
                <div className="w-10 h-10 rounded-lg bg-[#F3F0FF] dark:bg-[#221D42] text-[#6347E8] dark:text-[#A794FF] font-semibold text-sm flex items-center justify-center shrink-0 tabular-nums">
                  {cls.number}
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-[15px] font-semibold text-[#151326] dark:text-[#F4F3FA] tabular-nums">
                    {cls.label}
                  </h2>
                  <p className="text-xs text-[#6B6880] dark:text-[#9C98B8] mt-0.5 truncate tabular-nums">
                    {cls.stage} · {count} {count === 1 ? 'link' : 'links'}
                  </p>
                </div>
                <ExternalLink className="w-4 h-4 text-[#7D7A94] group-hover:text-[#6347E8] dark:group-hover:text-[#A794FF] shrink-0" />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
