import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { CLASSES } from '@/lib/curriculum';

export function Footer() {
  return (
    <footer className="bg-[#FAFAFD] dark:bg-[#0D0C16] border-t border-[#EAE8F2] dark:border-[#242238] text-[#524F66] dark:text-[#A6A2C0] pt-12 pb-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-10">
          <div className="space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#6347E8] via-[#8B5CF6] to-[#EC4899] flex items-center justify-center text-white">
                <BookOpen className="w-4 h-4" />
              </span>
              <span className="text-lg font-bold tracking-tight text-[#151326] dark:text-white">
                VidyaDaan
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-[#6B6880] dark:text-[#9C98B8] max-w-xs">
              Free chapter-wise study materials for Classes 1–10, Olympiad resources, videos, and practice quizzes.
            </p>
          </div>

          <div>
            <h3 className="text-[#151326] dark:text-white font-semibold mb-3 text-sm">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/" className="hover:text-[#6347E8] dark:hover:text-[#A794FF] transition-colors">Home</Link></li>
              <li><Link to="/classes" className="hover:text-[#6347E8] dark:hover:text-[#A794FF] transition-colors">Classes</Link></li>
              <li><Link to="/study-materials" className="hover:text-[#6347E8] dark:hover:text-[#A794FF] transition-colors">Study Materials</Link></li>
              <li><Link to="/video-corner" className="hover:text-[#6347E8] dark:hover:text-[#A794FF] transition-colors">Video Corner</Link></li>
              <li><Link to="/quiz" className="hover:text-[#6347E8] dark:hover:text-[#A794FF] transition-colors">Quiz</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-[#151326] dark:text-white font-semibold mb-3 text-sm">
              Classes
            </h3>
            <ul className="grid grid-cols-2 gap-2 text-sm tabular-nums">
              {CLASSES.map((cls) => (
                <li key={cls.number}>
                  <Link
                    to={`/?class=${cls.number}`}
                    className="hover:text-[#6347E8] dark:hover:text-[#A794FF] transition-colors"
                  >
                    {cls.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[#151326] dark:text-white font-semibold mb-3 text-sm">
              Corners
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/study-materials?type=Lesson%20Plan" className="hover:text-[#6347E8] dark:hover:text-[#A794FF] transition-colors">Teacher Corner</Link></li>
              <li><Link to="/study-materials" className="hover:text-[#6347E8] dark:hover:text-[#A794FF] transition-colors">Student Corner</Link></li>
              <li><Link to="/olympiad" className="hover:text-[#6347E8] dark:hover:text-[#A794FF] transition-colors">Olympiad</Link></li>
              <li><Link to="/admin/login" className="hover:text-[#6347E8] dark:hover:text-[#A794FF] transition-colors">Admin Sign In</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-[#EAE8F2] dark:border-[#242238] text-xs text-[#7A7690] dark:text-[#8E89A8] flex flex-col sm:flex-row justify-between items-center gap-3">
          <p>© {new Date().getFullYear()} VidyaDaan. All rights reserved.</p>
          <p>Free digital learning repository for students and teachers</p>
        </div>
      </div>
    </footer>
  );
}
