import {
  BookOpen,
  FileCheck,
  Gamepad2,
  ClipboardList,
  Sparkles,
  FileQuestion,
  Presentation,
  FileText,
  Folder,
  Video,
  PlayCircle,
  PencilLine,
  ArrowRight,
  Eye,
  Plus,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { StudyMaterial } from '@/lib/db';
import { getResourceCategoryMeta, isSafeExternalUrl } from '@/lib/curriculum';

export interface ResourceCategoryCardItem {
  categoryName: string;
  items: StudyMaterial[];
}

interface ResourceCategoryCardsProps {
  cards: ResourceCategoryCardItem[];
  onSelectCategory: (categoryName: string) => void;
  subject: string;
  classLabel: string;
  isAdmin?: boolean;
}

export function getCategoryIcon(categoryName: string) {
  const lower = (categoryName || '').toLowerCase();
  if (lower.includes('ncert') && lower.includes('book')) return BookOpen;
  if (lower.includes('solution') || lower.includes('answer')) return FileCheck;
  if (lower.includes('game')) return Gamepad2;
  if (lower.includes('lesson plan') || lower.includes('teaching plan')) return ClipboardList;
  if (lower.includes('learning page')) return Sparkles;
  if (lower.includes('test') || lower.includes('paper') || lower.includes('question')) return FileQuestion;
  if (lower.includes('ppt')) return Presentation;
  if (lower.includes('worksheet') || lower.includes('note') || lower.includes('grammar')) return FileText;
  if (lower.includes('homework') || lower.includes('syllabus') || lower.includes('mdp')) return Folder;
  if (lower.includes('video')) return Video;
  if (lower.includes('audio')) return PlayCircle;
  if (lower.includes('diy') || lower.includes('activit')) return PencilLine;
  return BookOpen;
}

export function ResourceCategoryCards({
  cards,
  onSelectCategory,
  subject,
  classLabel,
  isAdmin = false,
}: ResourceCategoryCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map(({ categoryName, items }) => {
        const Icon = getCategoryIcon(categoryName);
        const meta = getResourceCategoryMeta(categoryName);
        const count = items.length;

        const isDirectSingleLink =
          count === 1 &&
          isSafeExternalUrl(items[0].googleDriveUrl) &&
          (meta.singleLinkMode || !items[0].examName);

        const subtitle =
          count === 0
            ? 'No links yet'
            : isDirectSingleLink
              ? 'Tap to view'
              : `${count} ${count === 1 ? meta.unitSingular : meta.unitPlural}`;

        const cardClasses =
          'group flex items-center gap-3.5 rounded-2xl border border-[#E7E5F0] dark:border-[#26243B] bg-white dark:bg-[#141322] px-5 py-5 text-left transition-all duration-150 hover:border-[#C2B6F8] dark:hover:border-[#5D4BC2] hover:shadow-[0_4px_16px_rgba(99,71,232,0.08)]';

        const inner = (
          <>
            <div className="w-11 h-11 rounded-xl bg-[#F3F0FF] dark:bg-[#221D42] text-[#6347E8] dark:text-[#A794FF] flex items-center justify-center shrink-0 transition-colors group-hover:bg-[#EAE4FF] dark:group-hover:bg-[#2C2555]">
              <Icon className="w-5 h-5" strokeWidth={1.75} />
            </div>

            <div className="min-w-0 flex-1">
              <div className="text-[15px] font-semibold text-[#151326] dark:text-[#F4F3FA] leading-snug line-clamp-2">
                {categoryName}
              </div>
              <div className="text-xs text-[#6B6880] dark:text-[#9C98B8] mt-0.5 tabular-nums">
                {subtitle}
              </div>
            </div>

            {count === 0 && isAdmin ? (
              <Plus className="w-4 h-4 text-[#7D7A94] group-hover:text-[#6347E8] shrink-0" />
            ) : isDirectSingleLink ? (
              <Eye className="w-4 h-4 text-[#7D7A94] group-hover:text-[#6347E8] dark:group-hover:text-[#A794FF] shrink-0" />
            ) : (
              <ArrowRight className="w-4 h-4 text-[#7D7A94] group-hover:text-[#6347E8] group-hover:translate-x-0.5 dark:group-hover:text-[#A794FF] transition-transform shrink-0" />
            )}
          </>
        );

        if (count === 0 && isAdmin) {
          return (
            <Link
              key={categoryName}
              to={`/admin/materials/add?subject=${encodeURIComponent(subject)}&class=${encodeURIComponent(classLabel)}&type=${encodeURIComponent(categoryName)}`}
              className={`${cardClasses} border-dashed opacity-80 hover:opacity-100`}
            >
              {inner}
            </Link>
          );
        }

        if (isDirectSingleLink) {
          return (
            <a
              key={categoryName}
              href={items[0].googleDriveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cardClasses}
            >
              {inner}
            </a>
          );
        }

        return (
          <button
            key={categoryName}
            type="button"
            onClick={() => onSelectCategory(categoryName)}
            className={`${cardClasses} cursor-pointer w-full`}
          >
            {inner}
          </button>
        );
      })}
    </div>
  );
}
