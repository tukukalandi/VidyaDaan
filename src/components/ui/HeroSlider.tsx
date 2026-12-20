import { useState, FormEvent } from 'react';
import { Search, ArrowDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import heroLibraryImage from '@/assets/images/hero_library_study_1797752686604.jpg';

export function HeroSlider() {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/study-materials?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/study-materials');
    }
  };

  const scrollToClasses = () => {
    const el = document.getElementById('classes-section');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section className="relative w-full overflow-hidden bg-postal-red">
      <img
        src={heroLibraryImage}
        alt="Sunlit school library desk with textbooks and notebooks"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#2c090b]/92 via-[#3e0e11]/82 to-[#1f0608]/70"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-postal-yellow mb-3">
            Classes 1 to 10 · Free chapter-wise repository
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-[1.15] mb-4">
            Organized study links for every class, subject, and chapter
          </h1>
          <p className="text-base sm:text-lg text-slate-100/90 leading-relaxed mb-8 max-w-2xl">
            Browse NCERT textbooks, book solutions, chapter notes, worksheets, PPTs, lesson plans, and video lessons—grouped cleanly under each class.
          </p>

          <form
            onSubmit={handleSearch}
            className="w-full max-w-2xl bg-white dark:bg-slate-900 p-2 rounded-xl shadow-lg flex flex-col sm:flex-row gap-2"
          >
            <div className="flex-1 flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg px-3.5 py-2.5 min-w-0">
              <Search className="w-4 h-4 text-slate-500 dark:text-slate-400 mr-2.5 shrink-0" />
              <input
                type="text"
                placeholder="Search chapter, subject, or topic..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent border-none outline-none text-sm text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 min-w-0"
              />
            </div>
            <button
              type="submit"
              className="bg-postal-red hover:bg-postal-red-light text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Search
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={scrollToClasses}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-postal-yellow hover:text-white transition-colors cursor-pointer"
            >
              Select a class below
              <ArrowDown className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
