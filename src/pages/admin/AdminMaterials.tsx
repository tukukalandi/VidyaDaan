import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2, ExternalLink } from 'lucide-react';
import {
  getStudyMaterials,
  deleteStudyMaterial,
  StudyMaterial,
  updateStudyMaterial,
} from '@/lib/db';
import {
  CLASSES,
  GLOBAL_SUBJECT_BAR,
  RESOURCE_CATEGORY_CARDS,
  getResourceCategoryMeta,
  isSafeExternalUrl,
  subjectsMatch,
} from '@/lib/curriculum';

export function AdminMaterials() {
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [cardFilter, setCardFilter] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const loadMaterials = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getStudyMaterials();
      setMaterials(data);
    } catch (err) {
      console.error('Error loading materials', err);
      setError('Could not load resource links. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMaterials();
  }, []);

  const handleDelete = async (id: string) => {
    try {
      await deleteStudyMaterial(id);
      setConfirmDeleteId(null);
      await loadMaterials();
    } catch (err) {
      console.error('Error deleting material', err);
      setError('Could not delete this link. Please try again.');
    }
  };

  const togglePublish = async (id: string, currentStatus: boolean) => {
    try {
      await updateStudyMaterial(id, { isPublished: !currentStatus });
      await loadMaterials();
    } catch (err) {
      console.error('Error updating publish status', err);
      setError('Could not update publish status.');
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return materials.filter((m) => {
      if (subjectFilter && !subjectsMatch(m.subject, subjectFilter)) return false;
      if (classFilter && m.classLevel !== classFilter) return false;
      if (
        cardFilter &&
        getResourceCategoryMeta(m.materialType || 'Other').name.toLowerCase() !==
          cardFilter.toLowerCase()
      ) {
        return false;
      }
      if (q) {
        const hay = `${m.title} ${m.examName} ${m.subject} ${m.classLevel} ${m.materialType}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [materials, search, subjectFilter, classFilter, cardFilter]);

  const addHref = useMemo(() => {
    const p = new URLSearchParams();
    if (subjectFilter) p.set('subject', subjectFilter);
    if (classFilter) p.set('class', classFilter);
    if (cardFilter) p.set('type', cardFilter);
    const qs = p.toString();
    return qs ? `/admin/materials/add?${qs}` : '/admin/materials/add';
  }, [subjectFilter, classFilter, cardFilter]);

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Resource Links
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Filter and manage links by Subject → Class → Resource Card.
          </p>
        </div>
        <Link
          to={addHref}
          className="inline-flex items-center gap-2 bg-[#1C1536] hover:bg-[#2E2356] text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Upload Resource Link
        </Link>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search title or chapter..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6347E8]"
            />
          </div>

          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6347E8]"
            aria-label="Filter by subject"
          >
            <option value="">All Subjects</option>
            {GLOBAL_SUBJECT_BAR.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6347E8]"
            aria-label="Filter by class"
          >
            <option value="">All Classes</option>
            {CLASSES.map((c) => (
              <option key={c.number} value={c.label}>{c.label}</option>
            ))}
          </select>

          <select
            value={cardFilter}
            onChange={(e) => setCardFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 dark:border-slate-600 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6347E8]"
            aria-label="Filter by resource card"
          >
            <option value="">All Resource Cards</option>
            {RESOURCE_CATEGORY_CARDS.map((card) => (
              <option key={card.name} value={card.name}>{card.name}</option>
            ))}
          </select>
        </div>

        {/* Mobile Card List */}
        <div className="md:hidden divide-y divide-slate-200 dark:divide-slate-700">
          {loading ? (
            <div className="px-4 py-10 text-center text-sm text-slate-500">
              Loading resource links...
            </div>
          ) : filtered.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-slate-500">
              No resource links match your filters.
            </div>
          ) : (
            filtered.map((material) => (
              <div key={material.id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-slate-900 dark:text-white leading-snug">
                      {material.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {material.examName || 'Direct single link'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => togglePublish(material.id!, material.isPublished)}
                    className={`text-xs font-semibold shrink-0 px-2.5 py-1 rounded-full cursor-pointer ${
                      material.isPublished
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                        : 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                    }`}
                  >
                    {material.isPublished ? 'Published' : 'Draft'}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                  <span className="font-medium">{material.subject}</span>
                  <span className="text-slate-300 dark:text-slate-600">•</span>
                  <span>{material.classLevel}</span>
                  <span className="text-slate-300 dark:text-slate-600">•</span>
                  <span>{getResourceCategoryMeta(material.materialType || 'Other').name}</span>
                </div>

                <div className="flex items-center justify-end gap-4 pt-1">
                  {confirmDeleteId === material.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleDelete(material.id!)}
                        className="text-xs font-semibold text-red-600 dark:text-red-400 py-1 px-2 cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="text-xs text-slate-500 py-1 px-2 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      {isSafeExternalUrl(material.googleDriveUrl) && (
                        <a
                          href={material.googleDriveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#6347E8] py-1"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          Open
                        </a>
                      )}
                      <Link
                        to={`/admin/materials/edit/${material.id}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#6347E8] py-1"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(material.id!)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400 py-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 text-xs font-medium border-b border-slate-200 dark:border-slate-700">
                <th className="px-6 py-3.5">Title & Chapter</th>
                <th className="px-6 py-3.5">Subject & Class</th>
                <th className="px-6 py-3.5">Resource Card</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-slate-500">
                    Loading resource links...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-slate-500">
                    No resource links match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((material) => (
                  <tr
                    key={material.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-700/30 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900 dark:text-white">
                        {material.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-xs">
                        {material.examName || 'Direct single link'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-slate-900 dark:text-white">{material.subject}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {material.classLevel}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-700 dark:text-slate-300">
                      {getResourceCategoryMeta(material.materialType || 'Other').name}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        type="button"
                        onClick={() => togglePublish(material.id!, material.isPublished)}
                        className={`text-xs font-semibold underline-offset-2 hover:underline cursor-pointer ${
                          material.isPublished
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {material.isPublished ? 'Published' : 'Draft'}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-3">
                        {confirmDeleteId === material.id ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleDelete(material.id!)}
                              className="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-xs text-slate-500 hover:underline cursor-pointer"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            {isSafeExternalUrl(material.googleDriveUrl) && (
                              <a
                                href={material.googleDriveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-slate-500 hover:text-[#6347E8]"
                                title="Open link"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            )}
                            <Link
                              to={`/admin/materials/edit/${material.id}`}
                              className="text-slate-500 hover:text-[#6347E8]"
                              title="Edit"
                            >
                              <Pencil className="w-4 h-4" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(material.id!)}
                              className="text-slate-500 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
