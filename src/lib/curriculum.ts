import type { StudyMaterial } from './db';

export interface ClassMeta {
  number: number;
  label: string;
  stage: 'Primary' | 'Middle' | 'Secondary';
  textbooksHint: string;
}

export const CLASSES: ClassMeta[] = [
  { number: 1, label: 'Class 1', stage: 'Primary', textbooksHint: 'Hindi, English, Math' },
  { number: 2, label: 'Class 2', stage: 'Primary', textbooksHint: 'Hindi, English, Math' },
  { number: 3, label: 'Class 3', stage: 'Primary', textbooksHint: 'Hindi, English, Math, TWAU' },
  { number: 4, label: 'Class 4', stage: 'Primary', textbooksHint: 'Hindi, English, Math, TWAU' },
  { number: 5, label: 'Class 5', stage: 'Primary', textbooksHint: 'Hindi, English, Math, TWAU' },
  { number: 6, label: 'Class 6', stage: 'Middle', textbooksHint: 'Math, Science, SST, Languages' },
  { number: 7, label: 'Class 7', stage: 'Middle', textbooksHint: 'Math, Science, SST, Languages' },
  { number: 8, label: 'Class 8', stage: 'Middle', textbooksHint: 'Math, Science, SST, Languages' },
  { number: 9, label: 'Class 9', stage: 'Secondary', textbooksHint: 'Math, Science, SST, Languages' },
  { number: 10, label: 'Class 10', stage: 'Secondary', textbooksHint: 'Board Prep & All Subjects' },
];

export const GLOBAL_SUBJECT_BAR = [
  'Hindi',
  'English',
  'Math',
  'TWAU',
  'Science',
  'Social Science',
  'Sanskrit',
  'Odia',
  'Computer',
  'Art',
];

export interface SubjectTheme {
  bgLight: string;
  bgDark: string;
  textLight: string;
  textDark: string;
}

export function getSubjectTheme(subject: string): SubjectTheme {
  const key = normalizeSubjectName(subject).toLowerCase();
  switch (key) {
    case 'twau':
    case 'evs':
    case 'environmental studies':
      return {
        bgLight: 'bg-[#DFFCF2]',
        bgDark: 'dark:bg-[#12362B]',
        textLight: 'text-[#0E9F6E]',
        textDark: 'dark:text-[#6EE7B7]',
      };
    case 'hindi':
      return {
        bgLight: 'bg-[#FFF1E6]',
        bgDark: 'dark:bg-[#3A2416]',
        textLight: 'text-[#D97706]',
        textDark: 'dark:text-[#FCD34D]',
      };
    case 'english':
      return {
        bgLight: 'bg-[#E6F2FF]',
        bgDark: 'dark:bg-[#16293F]',
        textLight: 'text-[#2563EB]',
        textDark: 'dark:text-[#93C5FD]',
      };
    case 'math':
      return {
        bgLight: 'bg-[#F3F0FF]',
        bgDark: 'dark:bg-[#221D42]',
        textLight: 'text-[#6347E8]',
        textDark: 'dark:text-[#A794FF]',
      };
    case 'science':
      return {
        bgLight: 'bg-[#E0F7FA]',
        bgDark: 'dark:bg-[#133238]',
        textLight: 'text-[#0891B2]',
        textDark: 'dark:text-[#67E8F9]',
      };
    case 'social science':
      return {
        bgLight: 'bg-[#FCEEF5]',
        bgDark: 'dark:bg-[#381C2B]',
        textLight: 'text-[#DB2777]',
        textDark: 'dark:text-[#F9A8D4]',
      };
    case 'sanskrit':
    case 'odia':
      return {
        bgLight: 'bg-[#FEF3C7]',
        bgDark: 'dark:bg-[#3B2E12]',
        textLight: 'text-[#B45309]',
        textDark: 'dark:text-[#FCD34D]',
      };
    default:
      return {
        bgLight: 'bg-[#F3F0FF]',
        bgDark: 'dark:bg-[#221D42]',
        textLight: 'text-[#6347E8]',
        textDark: 'dark:text-[#A794FF]',
      };
  }
}

export function getSubjectsForClass(classLevel: string | number): string[] {
  const num =
    typeof classLevel === 'number'
      ? classLevel
      : parseInt(String(classLevel).replace(/\D/g, ''), 10);

  if (num >= 1 && num <= 5) {
    return ['Hindi', 'English', 'Math', 'TWAU', 'Art', 'Computer'];
  }
  return [
    'Hindi',
    'English',
    'Math',
    'Science',
    'Social Science',
    'Sanskrit',
    'Odia',
    'Computer',
    'Art',
  ];
}

export function getClassesForSubject(subject: string): ClassMeta[] {
  const key = normalizeSubjectName(subject).toLowerCase();
  if (key === 'twau' || key === 'evs' || key === 'environmental studies') {
    return CLASSES.filter((c) => c.number >= 1 && c.number <= 5);
  }
  if (key === 'science' || key === 'social science' || key === 'sanskrit') {
    return CLASSES.filter((c) => c.number >= 6 && c.number <= 10);
  }
  return CLASSES;
}

export interface ResourceCategoryMeta {
  name: string;
  unitSingular: string;
  unitPlural: string;
  singleLinkMode?: boolean;
}

export const RESOURCE_CATEGORY_CARDS: ResourceCategoryMeta[] = [
  { name: 'NCERT Book', unitSingular: 'chapter', unitPlural: 'chapters' },
  { name: 'Book Solution', unitSingular: 'chapter', unitPlural: 'chapters' },
  { name: 'Interactive Games', unitSingular: 'game', unitPlural: 'games' },
  { name: 'Lesson Plan', unitSingular: 'file', unitPlural: 'files', singleLinkMode: true },
  { name: 'My Learning Page', unitSingular: 'file', unitPlural: 'files' },
  { name: 'Chapter Test', unitSingular: 'test', unitPlural: 'tests' },
  { name: 'Practice Paper', unitSingular: 'chapter', unitPlural: 'chapters' },
  { name: 'Holiday Homework', unitSingular: 'file', unitPlural: 'files', singleLinkMode: true },
  { name: 'PPT', unitSingular: 'chapter', unitPlural: 'chapters' },
  { name: 'Teaching Plan', unitSingular: 'chapter', unitPlural: 'chapters' },
  { name: 'Worksheet', unitSingular: 'chapter', unitPlural: 'chapters' },
  { name: 'MDP Work', unitSingular: 'chapter', unitPlural: 'chapters' },
  { name: 'Video Lesson', unitSingular: 'chapter', unitPlural: 'chapters' },
  { name: 'Split-up Syllabus', unitSingular: 'file', unitPlural: 'files', singleLinkMode: true },
  { name: 'Audio Lesson', unitSingular: 'audio book', unitPlural: 'audio books' },
  { name: 'DIY Activities', unitSingular: 'project', unitPlural: 'projects' },
  { name: 'Chapter Notes', unitSingular: 'chapter', unitPlural: 'chapters' },
  { name: 'Concept Explanation', unitSingular: 'chapter', unitPlural: 'chapters' },
  { name: 'Revision Notes', unitSingular: 'chapter', unitPlural: 'chapters' },
  { name: 'Grammar Practice', unitSingular: 'sheet', unitPlural: 'sheets' },
  { name: 'Previous Year Papers', unitSingular: 'paper', unitPlural: 'papers' },
  { name: 'Model Papers', unitSingular: 'paper', unitPlural: 'papers' },
  { name: 'Sample Papers', unitSingular: 'paper', unitPlural: 'papers' },
  { name: 'Mock Tests', unitSingular: 'test', unitPlural: 'tests' },
  { name: 'Answer Keys', unitSingular: 'file', unitPlural: 'files' },
  { name: 'Important Questions', unitSingular: 'set', unitPlural: 'sets' },
  { name: 'Other', unitSingular: 'file', unitPlural: 'files' },
];

export const RESOURCE_TYPES = RESOURCE_CATEGORY_CARDS.map((c) => c.name);

export function getResourceCategoryMeta(name: string): ResourceCategoryMeta {
  const lower = (name || '').trim().toLowerCase();
  const match = RESOURCE_CATEGORY_CARDS.find((c) => c.name.toLowerCase() === lower);
  if (match) return match;
  // Backwards-compatible aliases
  if (lower === 'practice papers') {
    return { name: 'Practice Paper', unitSingular: 'chapter', unitPlural: 'chapters' };
  }
  if (lower === 'study notes') {
    return { name: 'Chapter Notes', unitSingular: 'chapter', unitPlural: 'chapters' };
  }
  if (lower === 'syllabus') {
    return { name: 'Split-up Syllabus', unitSingular: 'file', unitPlural: 'files', singleLinkMode: true };
  }
  return { name: name || 'Other', unitSingular: 'file', unitPlural: 'files' };
}

export const EXAM_TYPES = [
  'School Examination',
  'Olympiad',
  'Competitive',
  'Other',
];

export const LANGUAGES = ['English', 'Hindi', 'Odia', 'Sanskrit', 'Bilingual'];

export const ACADEMIC_YEARS = ['2025-26', '2026-27', '2024-25'];

export function normalizeSubjectName(subject: string): string {
  const lower = (subject || '').trim().toLowerCase();
  if (lower === 'mathematics' || lower === 'maths') return 'Math';
  return (subject || '').trim();
}

export function subjectsMatch(a: string, b: string): boolean {
  return normalizeSubjectName(a).toLowerCase() === normalizeSubjectName(b).toLowerCase();
}

export function isSafeExternalUrl(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function extractGoogleDriveFileId(url: string): string {
  if (!url) return '';
  const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/) || url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  return match ? match[1] : '';
}

export interface ChapterGroup {
  chapterKey: string;
  chapterTitle: string;
  subject: string;
  materials: StudyMaterial[];
}

function extractLeadingNumber(text: string): number {
  const match = text.match(/(\d+)/);
  return match ? parseInt(match[1], 10) : Number.MAX_SAFE_INTEGER;
}

export function groupMaterialsByChapter(materials: StudyMaterial[]): ChapterGroup[] {
  const map = new Map<string, ChapterGroup>();

  for (const item of materials) {
    const chapterTitle = (item.examName || '').trim() || 'General Resources';
    const subject = normalizeSubjectName(item.subject || 'General');
    const key = `${subject.toLowerCase()}::${chapterTitle.toLowerCase()}`;

    const existing = map.get(key);
    if (existing) {
      existing.materials.push(item);
    } else {
      map.set(key, {
        chapterKey: key,
        chapterTitle,
        subject,
        materials: [item],
      });
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    if (a.chapterTitle === 'General Resources') return 1;
    if (b.chapterTitle === 'General Resources') return -1;
    const numA = extractLeadingNumber(a.chapterTitle);
    const numB = extractLeadingNumber(b.chapterTitle);
    if (numA !== numB) return numA - numB;
    return a.chapterTitle.localeCompare(b.chapterTitle, undefined, { numeric: true });
  });
}

export function getResourceHostLabel(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    if (host.includes('drive.google.com')) return 'Google Drive';
    if (host.includes('docs.google.com')) return 'Google Docs';
    if (host.includes('youtube.com') || host.includes('youtu.be')) return 'YouTube';
    if (host.includes('ncert.nic.in')) return 'NCERT';
    return host;
  } catch {
    return 'Link';
  }
}
