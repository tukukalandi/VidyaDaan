import { useState, useEffect } from 'react';
import { useStore } from '@/store/useStore';
import { Sun, Moon, Globe } from 'lucide-react';
import { format } from 'date-fns';

export function TopUtilityBar() {
  const [time, setTime] = useState(new Date());
  const { theme, setTheme, language, setLanguage } = useStore();

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-xs sm:text-sm py-1.5 px-4 flex justify-between items-center transition-colors">
      <div className="flex items-center text-slate-600 dark:text-slate-400 font-medium">
        <span>{format(time, 'EEEE, dd MMM yyyy')}</span>
        <span className="mx-2">|</span>
        <span className="tabular-nums">{format(time, 'hh:mm:ss a')}</span>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
          <Globe className="w-4 h-4" />
          <select 
            value={language}
            onChange={(e) => setLanguage(e.target.value as any)}
            className="bg-transparent border-none outline-none cursor-pointer hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
          >
            <option value="en" className="dark:bg-slate-800">English</option>
            <option value="hi" className="dark:bg-slate-800">हिन्दी</option>
            <option value="or" className="dark:bg-slate-800">ଓଡ଼ିଆ</option>
          </select>
        </div>

        <button
          onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
          className="p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-colors"
          aria-label="Toggle theme"
        >
          {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
