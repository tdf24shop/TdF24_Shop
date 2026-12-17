import React, { useState } from 'react';
import {
  Layers,
  ChevronRight,
  ArrowRight,
  Flame,
} from 'lucide-react';
import {
  CATEGORIES,
  CategorySlug,
  HERO_IMAGE_PATH,
  HERO_SLIDES,
  LanguageCode,
} from '../data/storeData';
import { CategoryIcon } from './CategoryIcon';

interface HeroSectionProps {
  selectedCategory: CategorySlug;
  onSelectCategory: (cat: CategorySlug) => void;
  language: LanguageCode;
  onShopNow: (cat: CategorySlug) => void;
  sidebarOpenMobile: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  selectedCategory,
  onSelectCategory,
  language,
  onShopNow,
  sidebarOpenMobile,
}) => {
  const [slideIndex, setSlideIndex] = useState(0);
  const currentSlide = HERO_SLIDES[slideIndex];

  return (
    <section className="pt-5 pb-7">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-[248px_1fr] gap-[18px] items-stretch">
          {/* Left Categories Sidebar */}
          <aside
            className={`bg-white dark:bg-slate-900 rounded-[14px] py-3.5 border border-[#e5eaf1] dark:border-slate-800 shadow-[0_2px_8px_rgba(15,23,42,0.04)] ${
              sidebarOpenMobile ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="px-[18px] pt-1 pb-3 text-[14.5px] font-bold flex items-center gap-2 border-b border-[#e5eaf1] dark:border-slate-800 text-[#162235] dark:text-slate-100">
              <Layers className="w-4 h-4 text-[#0d72eb]" />
              <span>{language === 'bn' ? 'ক্যাটাগরি' : 'Categories'}</span>
            </div>
            <ul className="pt-1.5">
              {CATEGORIES.map((cat) => {
                const isActive = selectedCategory === cat.slug;
                return (
                  <li key={cat.slug}>
                    <button
                      type="button"
                      onClick={() => onSelectCategory(cat.slug)}
                      className={`w-full flex items-center justify-between px-[18px] py-[8.5px] text-[13px] font-medium transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#f1f7ff] dark:bg-slate-800 text-[#0d72eb] dark:text-[#60a5fa] font-semibold'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-[#f1f7ff] dark:hover:bg-slate-800 hover:text-[#0d72eb]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <span style={{ color: cat.sidebarColor }} className="shrink-0">
                          <CategoryIcon iconKey={cat.iconKey} className="w-[15px] h-[15px]" />
                        </span>
                        <span className="truncate">
                          {language === 'bn' ? cat.nameBn : cat.name}
                        </span>
                      </span>
                      <ChevronRight className="w-3 h-3 text-slate-400 shrink-0" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          {/* Center Hero Banner */}
          <div
            className="rounded-[14px] px-7 sm:px-10 py-9 text-white relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 shadow-[0_6px_20px_rgba(15,23,42,0.08)]"
            style={{
              background:
                'radial-gradient(circle at 75% 45%, #0e4da4 0%, #061c3d 55%, #041229 100%)',
            }}
          >
            <div className="md:max-w-[54%] z-10 text-center md:text-left">
              <div className="inline-flex items-center gap-1.5 bg-white/15 border border-white/20 px-3 py-1 rounded-full text-[12px] font-semibold mb-4">
                <Flame className="w-3.5 h-3.5 text-[#fbbf24]" />
                <span>{currentSlide.badge}</span>
              </div>
              <h1 className="text-[28px] sm:text-[36px] font-extrabold leading-[1.18] mb-2.5 text-balance">
                {currentSlide.title}
              </h1>
              <p className="text-[15px] text-slate-300 mb-3.5">{currentSlide.subtitle}</p>
              <p className="text-[15px] mb-6">
                <span className="text-[#fbbf24] font-bold">{currentSlide.offerHighlight}</span>{' '}
                <span className="text-slate-200">{currentSlide.offerTail}</span>
              </p>
              <button
                type="button"
                onClick={() => onShopNow(currentSlide.filterTarget)}
                className="inline-flex items-center gap-2.5 bg-gradient-to-r from-[#0d72eb] to-[#2196f3] hover:brightness-110 text-white px-6 py-3 rounded-lg font-semibold text-[14px] shadow-[0_4px_15px_rgba(13,114,235,0.4)] transition-transform hover:-translate-y-0.5 cursor-pointer"
              >
                <span>{language === 'bn' ? 'এখনই কিনুন' : currentSlide.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="relative w-full md:w-[44%] flex items-center justify-center z-10">
              <div className="w-full max-w-[400px] aspect-[4/3] rounded-xl overflow-hidden shadow-2xl border border-white/10 bg-[#041229]">
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Wireless headphones, smartphone, and smartwatch showcase"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Slider Dots */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10">
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => setSlideIndex(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === slideIndex ? 'w-5 bg-white' : 'w-2 bg-white/35 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
