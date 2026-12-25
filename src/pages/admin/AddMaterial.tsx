import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams, Link } from 'react-router-dom';
import { ChevronLeft, Save, Send, Plus, Loader2, CheckCircle2, ChevronRight } from 'lucide-react';
import {
  addStudyMaterial,
  getStudyMaterialById,
  updateStudyMaterial,
} from '@/lib/db';
import {
  ACADEMIC_YEARS,
  EXAM_TYPES,
  GLOBAL_SUBJECT_BAR,
  LANGUAGES,
  RESOURCE_CATEGORY_CARDS,
  extractGoogleDriveFileId,
  getClassesForSubject,
  getResourceCategoryMeta,
  isSafeExternalUrl,
} from '@/lib/curriculum';
import { useStore } from '@/store/useStore';

export function AddMaterial() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const isEditMode = Boolean(id);
  const { user } = useStore();

  const initialSubject = searchParams.get('subject') || 'TWAU';
  const initialClasses = getClassesForSubject(initialSubject);
  const paramClass = searchParams.get('class');
  const initialClass =
    paramClass || (initialClasses[0] ? initialClasses[0].label : 'Class 4');
  const initialType = searchParams.get('type')
    ? getResourceCategoryMeta(searchParams.get('type')!).name
    : 'NCERT Book';

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEditMode);
  const [error, setError] = useState('');
  const [successNotice, setSuccessNotice] = useState('');

  const [formData, setFormData] = useState({
    subject: initialSubject,
    classLevel: initialClass,
    materialType: initialType,
    examType: 'School Examination',
    examName: '',
    title: '',
    description: '',
    academicYear: '2025-26',
    language: 'English',
    fileName: '',
    googleDriveUrl: '',
    googleDriveFileId: '',
    tags: '',
  });

  useEffect(() => {
    if (!id) return;
    let active = true;
    setInitialLoading(true);
    getStudyMaterialById(id)
      .then((item) => {
        if (!active) return;
        if (!item) {
          setError('That resource link could not be found.');
          return;
        }
        setFormData({
          subject: item.subject || 'TWAU',
          classLevel: item.classLevel || 'Class 4',
          materialType: getResourceCategoryMeta(item.materialType || 'NCERT Book').name,
          examType: item.examType || 'School Examination',
          examName: item.examName || '',
          title: item.title || '',
          description: item.description || '',
          academicYear: item.academicYear || '2025-26',
          language: item.language || 'English',
          fileName: item.fileName || '',
          googleDriveUrl: item.googleDriveUrl || '',
          googleDriveFileId: item.googleDriveFileId || '',
          tags: Array.isArray(item.tags) ? item.tags.join(', ') : '',
        });
      })
      .catch((err) => {
        console.error(err);
        if (active) setError('Failed to load link details.');
      })
      .finally(() => {
        if (active) setInitialLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const availableClasses = getClassesForSubject(formData.subject);
  const selectedCardMeta = getResourceCategoryMeta(formData.materialType);

  const canSubmit = Boolean(
    formData.subject &&
      formData.classLevel &&
      formData.materialType &&
      formData.title.trim() &&
      formData.googleDriveUrl.trim()
  );

  const handleSubjectChange = (nextSubject: string) => {
    const validClasses = getClassesForSubject(nextSubject);
    const keepClass = validClasses.some((c) => c.label === formData.classLevel);
    setFormData({
      ...formData,
      subject: nextSubject,
      classLevel: keepClass ? formData.classLevel : validClasses[0].label,
    });
  };

  const handleSave = async (isPublished: boolean, addAnother = false) => {
    setError('');
    setSuccessNotice('');

    const trimmedUrl = formData.googleDriveUrl.trim();
    if (!isSafeExternalUrl(trimmedUrl)) {
      setError('Please enter a valid URL starting with https:// or http://');
      return;
    }

    if (!user) {
      setError('Please sign in with your Google admin account first.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        title: formData.title.trim(),
        examName: formData.examName.trim(),
        googleDriveUrl: trimmedUrl,
        googleDriveFileId:
          formData.googleDriveFileId.trim() || extractGoogleDriveFileId(trimmedUrl),
        tags: formData.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
          .slice(0, 10),
        isPublished,
      };

      if (isEditMode && id) {
        await updateStudyMaterial(id, payload);
        navigate('/admin/materials');
      } else {
        await addStudyMaterial(payload, user.uid);
        if (addAnother) {
          setSuccessNotice(
            `Published "${payload.title}" under ${payload.subject} › ${payload.classLevel} › ${payload.materialType}. Add the next chapter link below.`
          );
          setFormData((prev) => ({
            ...prev,
            examName: '',
            title: '',
            description: '',
            fileName: '',
            googleDriveUrl: '',
            googleDriveFileId: '',
          }));
        } else {
          navigate('/admin/materials');
        }
      }
    } catch (err: any) {
      console.error(err);
      let msg = 'Failed to save link. Please try again.';
      try {
        const parsed = JSON.parse(err?.message || '');
        if (parsed?.error) msg = parsed.error;
      } catch {
        if (err?.message) msg = err.message;
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="py-20 flex justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#6347E8]" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      <div className="flex items-center gap-3 mb-5">
        <Link
          to="/admin/materials"
          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          aria-label="Back to materials"
        >
          <ChevronLeft className="w-5 h-5 text-slate-600 dark:text-slate-300" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            {isEditMode ? 'Edit Resource Link' : 'Upload Resource Link'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Follow the same Subject → Class → Card hierarchy shown on the website.
          </p>
        </div>
      </div>

      {/* Live Placement Breadcrumb Preview */}
      <div className="mb-5 px-4 py-3 rounded-xl bg-[#F3F0FF] dark:bg-[#221D42] border border-[#E2DCFB] dark:border-[#342C63] flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#4A35D1] dark:text-[#C5B8FF]">
        <span className="opacity-75 mr-1">Will appear under:</span>
        <span className="font-semibold">{formData.subject}</span>
        <ChevronRight className="w-3.5 h-3.5 opacity-60" />
        <span className="font-semibold">{formData.classLevel}</span>
        <ChevronRight className="w-3.5 h-3.5 opacity-60" />
        <span className="font-semibold">{formData.materialType}</span>
        {formData.examName.trim() && (
          <>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <span>{formData.examName.trim()}</span>
          </>
        )}
      </div>

      {error && (
        <div className="mb-5 p-3.5 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {successNotice && (
        <div className="mb-5 p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/50 text-sm text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successNotice}</span>
        </div>
      )}

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Step 1: Subject -> Class -> Resource Card */}
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4 pb-2 border-b border-slate-200 dark:border-slate-700">
            1. Choose Subject, Class & Resource Card
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Subject *
              </label>
              <select
                value={formData.subject}
                onChange={(e) => handleSubjectChange(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-[#6347E8]"
              >
                {GLOBAL_SUBJECT_BAR.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Class *
              </label>
              <select
                value={formData.classLevel}
                onChange={(e) => setFormData({ ...formData, classLevel: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-[#6347E8]"
              >
                {availableClasses.map((c) => (
                  <option key={c.number} value={c.label}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Resource Card *
              </label>
              <select
                value={formData.materialType}
                onChange={(e) => setFormData({ ...formData, materialType: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-[#6347E8]"
              >
                {RESOURCE_CATEGORY_CARDS.map((card) => (
                  <option key={card.name} value={card.name}>
                    {card.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {selectedCardMeta.singleLinkMode && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              Tip: If only 1 link is uploaded under <strong>{selectedCardMeta.name}</strong>, the card shows <em>Tap to view</em> and opens directly in a new tab.
            </p>
          )}
        </div>

        {/* Step 2: Chapter & Link Details */}
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4 pb-2 border-b border-slate-200 dark:border-slate-700">
            2. Chapter & Link Details
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Chapter Name / Number (optional for single-link cards)
              </label>
              <input
                type="text"
                value={formData.examName}
                onChange={(e) => setFormData({ ...formData, examName: e.target.value })}
                placeholder="e.g. Prelims & Contents or Chapter 1 – Living Together"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-[#6347E8]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Display Title *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g. Chapter 1 – Living Together"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-[#6347E8]"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Link URL *
              </label>
              <input
                type="url"
                value={formData.googleDriveUrl}
                onChange={(e) => setFormData({ ...formData, googleDriveUrl: e.target.value })}
                placeholder="https://drive.google.com/file/d/... or any https:// link"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-[#6347E8]"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Category / Exam Type
              </label>
              <select
                value={formData.examType}
                onChange={(e) => setFormData({ ...formData, examType: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-[#6347E8]"
              >
                {EXAM_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Language
              </label>
              <select
                value={formData.language}
                onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-[#6347E8]"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Academic Year
              </label>
              <select
                value={formData.academicYear}
                onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-[#6347E8]"
              >
                {ACADEMIC_YEARS.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Tags (optional)
              </label>
              <input
                type="text"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                placeholder="ncert, chapter 1, ppt"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-[#6347E8]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Description (optional)
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={2}
                placeholder="Optional note about this file or link"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-[#6347E8]"
              />
            </div>
          </div>
        </div>

        <div className="pt-5 border-t border-slate-200 dark:border-slate-700 flex flex-col-reverse sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-end gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => handleSave(false, false)}
            disabled={loading || !canSubmit}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 text-sm font-medium transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save Draft
          </button>

          {!isEditMode && (
            <button
              type="button"
              onClick={() => handleSave(true, true)}
              disabled={loading || !canSubmit}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#F3F0FF] hover:bg-[#E6E0FF] text-[#4A35D1] text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Publish & Add Another
            </button>
          )}

          <button
            type="button"
            onClick={() => handleSave(true, false)}
            disabled={loading || !canSubmit}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#1C1536] hover:bg-[#2E2356] text-white text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            {isEditMode ? 'Update & Publish' : 'Publish'}
          </button>
        </div>
      </div>
    </div>
  );
}
