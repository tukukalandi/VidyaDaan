import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Video, ChevronRight, Grid, PlayCircle } from 'lucide-react';
import { getVideos, Video as VideoModel } from '@/lib/db';
import { where, QueryConstraint } from 'firebase/firestore';

export function VideoCorner() {
  const [videos, setVideos] = useState<VideoModel[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const data = await getVideos([where('status', '==', true)]);
        setVideos(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchVideos();
  }, []);

  const categories = [
    { title: 'Class 1-10', path: '/video-corner/classes', color: 'bg-postal-red' },
    { title: 'Competitive Exams', path: '/video-corner/competitive', color: 'bg-emerald-600' },
    { title: 'Olympiad', path: '/video-corner/olympiad', color: 'bg-postal-yellow-dark' },
  ];

  return (
    <div className="py-8 px-4 bg-slate-50 dark:bg-slate-900 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Video Corner</h1>
          <p className="text-slate-600 dark:text-slate-400">Interactive educational videos categorized by classes and exams.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {categories.map(category => (
            <Link 
              key={category.title}
              to={category.path}
              className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden group hover:shadow-md transition-all flex"
            >
              <div className={`${category.color} w-3 group-hover:w-4 transition-all`} />
              <div className="p-6 flex-1 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="bg-slate-100 dark:bg-slate-700 p-3 rounded-full">
                    <Grid className="w-6 h-6 text-slate-700 dark:text-slate-300" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">{category.title}</h3>
                </div>
                <ChevronRight className="w-6 h-6 text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-300 transition-colors" />
              </div>
            </Link>
          ))}
        </div>

        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Recently Added Videos</h2>
          {loading ? (
            <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-postal-red"></div></div>
          ) : videos.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 p-8 rounded-xl text-center border border-slate-200 dark:border-slate-700">
              <Video className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">No videos available yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {videos.slice(0, 8).map(video => (
                <div key={video.id} className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-700 group cursor-pointer hover:shadow-md transition-all">
                  <div className="aspect-video bg-slate-900 relative">
                    {video.thumbnailUrl ? (
                      <img src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-800">
                        <Video className="w-10 h-10 text-slate-600" />
                      </div>
                    )}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-transparent transition-colors">
                      <PlayCircle className="w-12 h-12 text-white/90 drop-shadow-lg scale-90 group-hover:scale-100 transition-transform" />
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="text-xs font-semibold text-postal-red dark:text-postal-yellow mb-1">{video.classOrExam} &bull; {video.subject}</div>
                    <h3 className="font-bold text-slate-900 dark:text-white line-clamp-2">{video.title}</h3>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
