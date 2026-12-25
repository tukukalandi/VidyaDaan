import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ExternalLink, Pencil, Loader2 } from 'lucide-react';
import { getStudyMaterials, StudyMaterial } from '@/lib/db';
import { isSafeExternalUrl } from '@/lib/curriculum';

export function AdminDashboard() {
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getStudyMaterials()
      .then((data) => {
        if (active) setMaterials(data);
      })
      .catch((err) => console.error('Error loading dashboard stats:', err))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const publishedCount = materials.filter((m) => m.isPublished).length;
  const draftCount = materials.length - publishedCount;
  const classesCovered = new Set(materials.map((m) => m.classLevel)).size;
  const recent = materials.slice(0, 8);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Upload links organized by Subject › Class › Resource Card › Chapter.
          </p>
        </div>
        <Link
          to="/admin/materials/add"
          className="inline-flex items-center gap-2 bg-postal-red hover:bg-postal-red-light text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Upload Chapter Link
        </Link>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Published Chapter Links
          </p>
          <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2 tabular-nums">
            {loading ? '—' : publishedCount}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Draft Links
          </p>
          <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2 tabular-nums">
            {loading ? '—' : draftCount}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Classes Covered
          </p>
          <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2 tabular-nums">
            {loading ? '—' : `${classesCovered} / 10`}
          </p>
        </div>
      </div>

      {/* Recent Uploads */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between gap-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Recent Chapter Links
          </h2>
          <Link
            to="/admin/materials"
            className="text-xs font-semibold text-postal-red dark:text-postal-yellow hover:underline"
          >
            Manage all
          </Link>
        </div>

        {loading ? (
          <div className="py-12 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-postal-red dark:text-postal-yellow" />
          </div>
        ) : recent.length === 0 ? (
          <div className="py-12 px-6 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
              No resource links uploaded yet. Add your first link to see it live under its Subject, Class, and Resource Card on the home page.
            </p>
            <Link
              to="/admin/materials/add"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-postal-red dark:text-postal-yellow hover:underline"
            >
              <Plus className="w-4 h-4" />
              Upload Chapter Link
            </Link>
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-slate-200 dark:divide-slate-700">
              {recent.map((item) => (
                <div key={item.id} className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-slate-900 dark:text-white leading-snug">
                        {item.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {item.examName || 'General Resources'}
                      </div>
                    </div>
                    <span
                      className={`text-xs font-semibold shrink-0 ${
                        item.isPublished
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {item.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <span className="truncate">
                      {item.subject} • {item.classLevel} • {item.materialType}
                    </span>
                    <div className="flex items-center gap-3 shrink-0">
                      {isSafeExternalUrl(item.googleDriveUrl) && (
                        <a
                          href={item.googleDriveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-slate-500 hover:text-postal-red dark:hover:text-postal-yellow p-1"
                          title="Open link"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      <Link
                        to={`/admin/materials/edit/${item.id}`}
                        className="text-slate-500 hover:text-postal-red dark:hover:text-postal-yellow p-1"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900/50 text-xs font-medium text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                    <th className="px-6 py-3">Title & Chapter</th>
                    <th className="px-6 py-3">Subject & Class</th>
                    <th className="px-6 py-3">Resource Card</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                  {recent.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-700/30">
                      <td className="px-6 py-3.5">
                        <div className="font-medium text-slate-900 dark:text-white">{item.title}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {item.examName || 'General Resources'}
                        </div>
                      </td>
                      <td className="px-6 py-3.5 text-slate-700 dark:text-slate-300">
                        <div>{item.subject}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{item.classLevel}</div>
                      </td>
                      <td className="px-6 py-3.5 text-slate-600 dark:text-slate-300">
                        {item.materialType}
                      </td>
                      <td className="px-6 py-3.5 text-xs font-medium">
                        <span
                          className={
                            item.isPublished
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }
                        >
                          {item.isPublished ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="flex items-center justify-end gap-3">
                          {isSafeExternalUrl(item.googleDriveUrl) && (
                            <a
                              href={item.googleDriveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-slate-500 hover:text-postal-red dark:hover:text-postal-yellow"
                              title="Open link"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          )}
                          <Link
                            to={`/admin/materials/edit/${item.id}`}
                            className="text-slate-500 hover:text-postal-red dark:hover:text-postal-yellow"
                            title="Edit"
                          >
                            <Pencil className="w-4 h-4" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
