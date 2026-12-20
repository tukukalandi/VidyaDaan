import { ExternalLink, Pencil } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { StudyMaterial } from '@/lib/db';
import { ChapterGroup, isSafeExternalUrl } from '@/lib/curriculum';

interface ChapterLinksListProps {
  groups?: ChapterGroup[];
  items?: StudyMaterial[];
  showSubjectLabel?: boolean;
  showTypeLabel?: boolean;
  isAdmin?: boolean;
}

function sortMaterialsNaturally(list: StudyMaterial[]): StudyMaterial[] {
  const extractNum = (text: string) => {
    const match = (text || '').match(/(\d+)/);
    return match ? parseInt(match[1], 10) : Number.MAX_SAFE_INTEGER;
  };
  return [...list].sort((a, b) => {
    const aText = (a.examName || a.title || '').trim();
    const bText = (b.examName || b.title || '').trim();
    if (/prelim/i.test(aText) && !/prelim/i.test(bText)) return -1;
    if (/prelim/i.test(bText) && !/prelim/i.test(aText)) return 1;
    const numA = extractNum(aText);
    const numB = extractNum(bText);
    if (numA !== numB) return numA - numB;
    return aText.localeCompare(bText, undefined, { numeric: true });
  });
}

export function ChapterLinksList({
  groups,
  items,
  showSubjectLabel = false,
  showTypeLabel = true,
  isAdmin = false,
}: ChapterLinksListProps) {
  // Flatten groups into ordered chapter link cards so every card follows the numbered grid from the reference layout
  const cards = sortMaterialsNaturally(
    items ?? (groups ? groups.flatMap((g) => g.materials) : [])
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {cards.map((item, idx) => {
        const safeUrl = isSafeExternalUrl(item.googleDriveUrl);
        const displayTitle =
          item.examName && item.title && !item.title.toLowerCase().includes(item.examName.toLowerCase())
            ? `${item.examName} — ${item.title}`
            : item.title || item.examName || `Chapter ${idx + 1}`;

        const metaParts: string[] = [];
        if (showSubjectLabel && item.subject) metaParts.push(item.subject);
        if (showTypeLabel && item.materialType) metaParts.push(item.materialType);
        metaParts.push(safeUrl ? 'Opens in new tab' : 'Link unavailable');

        const cardClasses =
          'group relative flex items-center rounded-xl border border-[#E7E5F0] dark:border-[#26243B] bg-white dark:bg-[#141322] transition-all duration-150 hover:border-[#C2B6F8] dark:hover:border-[#5D4BC2] hover:shadow-[0_2px_12px_rgba(99,71,232,0.08)]';

        const cardBody = (
          <>
            <div className="w-10 h-10 rounded-lg bg-[#F3F0FF] dark:bg-[#221D42] text-[#6347E8] dark:text-[#A794FF] font-semibold text-sm flex items-center justify-center shrink-0 tabular-nums transition-colors group-hover:bg-[#EAE4FF] dark:group-hover:bg-[#2C2555]">
              {idx + 1}
            </div>

            <div className="min-w-0 flex-1 pr-1">
              <div className="text-[15px] font-semibold text-[#151326] dark:text-[#F4F3FA] leading-snug line-clamp-2">
                {displayTitle}
              </div>
              <div className="text-xs text-[#6B6880] dark:text-[#9C98B8] mt-0.5 truncate">
                {metaParts.join(' · ')}
              </div>
            </div>

            {safeUrl && (
              <ExternalLink className="w-4 h-4 text-[#7D7A94] group-hover:text-[#6347E8] dark:group-hover:text-[#A794FF] transition-colors shrink-0" />
            )}
          </>
        );

        return (
          <div key={item.id || `${idx}-${displayTitle}`} className={cardClasses}>
            {safeUrl ? (
              <a
                href={item.googleDriveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center gap-3.5 min-w-0 px-4 py-4"
              >
                {cardBody}
              </a>
            ) : (
              <div className="flex flex-1 items-center gap-3.5 min-w-0 px-4 py-4">
                {cardBody}
              </div>
            )}

            {isAdmin && item.id && (
              <Link
                to={`/admin/materials/edit/${item.id}`}
                className="mr-3 p-1.5 rounded-lg text-[#7A7690] hover:text-[#6347E8] hover:bg-[#F3F0FF] dark:hover:bg-[#221D42] transition-colors shrink-0"
                title="Edit chapter link"
                aria-label={`Edit ${displayTitle}`}
              >
                <Pencil className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        );
      })}
    </div>
  );
}
