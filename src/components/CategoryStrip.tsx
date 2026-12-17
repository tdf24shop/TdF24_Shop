import React from 'react';
import { Layers } from 'lucide-react';
import { CATEGORIES, CategorySlug, LanguageCode } from '../data/storeData';
import { CategoryIcon } from './CategoryIcon';

interface CategoryStripProps {
  selectedCategory: CategorySlug;
  onSelectCategory: (cat: CategorySlug) => void;
  language: LanguageCode;
}

export const CategoryStrip: React.FC<CategoryStripProps> = ({
  selectedCategory,
  onSelectCategory,
  language,
}) => {
  return (
    <section className="pt-1 pb-7">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="bg-white dark:bg-slate-900 rounded-[14px] border border-[#e5eaf1] dark:border-slate-800 shadow-[0_2px_8px_rgba(15,23,42,0.04)] overflow-x-auto">
          <div className="flex items-stretch min-w-max divide-x divide-[#e5eaf1] dark:divide-slate-800">
            {/* Shop by Category Header Cell */}
            <div className="px-4 py-3 flex items-center gap-2 shrink-0 bg-[#f8fafc] dark:bg-slate-800/70">
              <Layers className="w-4 h-4 text-[#0d72eb] shrink-0" />
              <h2 className="text-[14px] font-extrabold text-[#162235] dark:text-slate-100 whitespace-nowrap">
                {language === 'bn' ? 'ক্যাটাগরি অনুযায়ী কিনুন' : 'Shop by Category'}
              </h2>
            </div>

            {/* All Category Cell */}
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className={`px-3.5 py-2.5 flex items-center gap-2 text-[12px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-[#eef6ff] dark:bg-sky-950/60 text-[#0d72eb] dark:text-[#60a5fa]'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-[#f8fafc] dark:hover:bg-slate-800/60 hover:text-[#0d72eb]'
              }`}
            >
              <span className="w-7 h-7 rounded-full bg-[#e0f2fe] dark:bg-sky-950 text-[#0d72eb] dark:text-[#60a5fa] flex items-center justify-center shrink-0">
                <Layers className="w-3.5 h-3.5" />
              </span>
              <span>{language === 'bn' ? 'সব' : 'All'}</span>
            </button>

            {/* All 10 Categories in Same Horizontal Table Row */}
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => onSelectCategory(cat.slug)}
                  className={`px-3 py-2.5 flex items-center gap-2 text-[12px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#eef6ff] dark:bg-sky-950/60 text-[#0d72eb] dark:text-[#60a5fa]'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-[#f8fafc] dark:hover:bg-slate-800/60 hover:text-[#0d72eb]'
                  }`}
                >
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                    style={{ backgroundColor: cat.circleBg, color: cat.circleText }}
                  >
                    <CategoryIcon iconKey={cat.iconKey} className="w-3.5 h-3.5" />
                  </span>
                  <span>{language === 'bn' ? cat.nameBn : cat.shortName}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
