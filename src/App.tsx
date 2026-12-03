import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Globe } from 'lucide-react';
import { CrystalDiceCanvas } from './components/CrystalDiceCanvas';
import { DigitalCountdown } from './components/DigitalCountdown';
import { AdminLoginModal } from './components/AdminLoginModal';
import { COPY, Lang } from './i18n';

const LANG_STORAGE_KEY = 'prizefordice_lang_v1';

type AmbientMood = 'default' | 'black' | 'blue' | 'purple' | 'red';

const AMBIENT_PALETTE: Record<
  AmbientMood,
  { left: string; center: string; right: string }
> = {
  default: {
    left: 'rgba(59, 77, 143, 0.22)',
    center: 'rgba(107, 78, 138, 0.18)',
    right: 'rgba(140, 59, 82, 0.19)',
  },
  black: {
    left: 'rgba(100, 116, 139, 0.14)',
    center: 'rgba(71, 85, 105, 0.12)',
    right: 'rgba(148, 163, 184, 0.1)',
  },
  blue: {
    left: 'rgba(46, 68, 140, 0.28)',
    center: 'rgba(59, 77, 143, 0.2)',
    right: 'rgba(67, 56, 120, 0.16)',
  },
  purple: {
    left: 'rgba(88, 62, 128, 0.24)',
    center: 'rgba(107, 78, 138, 0.26)',
    right: 'rgba(118, 58, 110, 0.18)',
  },
  red: {
    left: 'rgba(108, 46, 74, 0.22)',
    center: 'rgba(140, 59, 82, 0.26)',
    right: 'rgba(128, 42, 64, 0.22)',
  },
};

const BRAND_MARKS: Array<{
  id: Exclude<AmbientMood, 'default'>;
  src: string;
  alt: string;
}> = [
  {
    id: 'black',
    src: './assets/aistudio/PRIZEBLACK_c433df6e.png',
    alt: 'PRIZE',
  },
  {
    id: 'blue',
    src: './assets/aistudio/DICEBLUE_fa3c7675.png',
    alt: 'DICE BLUE',
  },
  {
    id: 'purple',
    src: './assets/aistudio/DICEPURPLE_1fa45834.png',
    alt: 'DICE PURPLE',
  },
  {
    id: 'red',
    src: './assets/aistudio/DICERED_41e8cdc1.png',
    alt: 'DICE RED',
  },
];

export default function App() {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [ambientMood, setAmbientMood] = useState<AmbientMood>('default');
  const langMenuRef = useRef<HTMLDivElement | null>(null);
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'th' || saved === 'en') return saved;
    } catch {
      // Ignore
    }
    return 'th';
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore
    }
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!langMenuOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (
        langMenuRef.current &&
        !langMenuRef.current.contains(e.target as Node)
      ) {
        setLangMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLangMenuOpen(false);
    };
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [langMenuOpen]);

  const t = COPY[lang];
  const palette = AMBIENT_PALETTE[ambientMood];

  return (
    <div className="relative min-h-screen min-h-dvh w-full overflow-x-hidden bg-[#07070d] text-slate-100 flex flex-col justify-between">
      {/* Z-0: Muted Purple / Crimson / Blue Atmospheric Ambient Washes */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <motion.div
          animate={
            reducedMotion
              ? undefined
              : {
                  x: ['-4%', '3%', '-4%'],
                  y: ['-3%', '4%', '-3%'],
                }
          }
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -left-[12%] top-[-10%] h-[62vh] w-[58vw] rounded-full blur-[120px] transition-colors duration-700"
          style={{ background: palette.left }}
        />

        <motion.div
          animate={
            reducedMotion
              ? undefined
              : {
                  x: ['3%', '-4%', '3%'],
                  y: ['2%', '-5%', '2%'],
                }
          }
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute left-[22%] top-[14%] h-[54vh] w-[54vw] rounded-full blur-[130px] transition-colors duration-700"
          style={{ background: palette.center }}
        />

        <motion.div
          animate={
            reducedMotion
              ? undefined
              : {
                  x: ['4%', '-3%', '4%'],
                  y: ['4%', '-3%', '4%'],
                }
          }
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -right-[10%] bottom-[-8%] h-[58vh] w-[55vw] rounded-full blur-[125px] transition-colors duration-700"
          style={{ background: palette.right }}
        />
      </div>

      {/* Z-10: Hero Condensed Typography Layer (behind translucent colorless dice) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center px-3 sm:px-10 pb-28 sm:pb-24"
      >
        <div className="w-full max-w-6xl flex items-center justify-center gap-3 sm:gap-12 md:gap-20 select-none">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="text-right font-display-condensed font-extrabold uppercase tracking-tight text-white/92 leading-[0.84]"
            style={{ fontSize: 'clamp(2.15rem, 8.2vw, 7.2rem)' }}
          >
            <div>NEW</div>
            <div>WEBSITE</div>
          </motion.div>

          {/* Breathing window for center crystal dice cluster */}
          <div className="w-12 sm:w-32 md:w-44 shrink-0" />

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="text-left font-display-condensed font-extrabold uppercase tracking-tight text-white/92 leading-[0.84]"
            style={{ fontSize: 'clamp(2.15rem, 8.2vw, 7.2rem)' }}
          >
            <div>SOON</div>
          </motion.div>
        </div>
      </div>

      {/* Z-20: Continuous 3D Translucent Colorless Crystal Dice Canvas */}
      <CrystalDiceCanvas reducedMotion={reducedMotion} />

      {/* Z-30: Subtle Corner Controls, Centered Brand Logo, Countdown & Footer */}
      <main
        id="top"
        className="relative z-30 pointer-events-none flex-1 flex flex-col justify-between px-3.5 sm:px-8 pt-4 sm:pt-7 pb-5 sm:pb-8"
      >
        <h1 className="sr-only">
          PRIZE FOR DICE | WEBSITE — Coming Soon
        </h1>

        <div className="w-full max-w-6xl mx-auto flex flex-col items-center gap-2 sm:gap-3">
          {/* Top-Right Subtle Utilities: Quiet Admin link + Language Switcher */}
          <div className="w-full flex justify-end items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              className="pointer-events-auto min-h-[36px] px-2 text-xs text-slate-400/65 hover:text-slate-200 transition-colors duration-200 cursor-pointer whitespace-nowrap"
            >
              {t.adminTrigger}
            </button>

            <div ref={langMenuRef} className="relative pointer-events-auto">
              <button
                type="button"
                onClick={() => setLangMenuOpen((prev) => !prev)}
                aria-label={t.langLabel}
                aria-haspopup="menu"
                aria-expanded={langMenuOpen}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/12 bg-[#0b0b16]/55 text-slate-300/80 hover:text-white hover:border-white/25 transition-colors duration-200 cursor-pointer shrink-0"
              >
                <Globe aria-hidden="true" className="h-4 w-4" />
              </button>

              <AnimatePresence>
                {langMenuOpen && (
                  <motion.div
                    role="menu"
                    aria-label={t.langLabel}
                    initial={{ opacity: 0, y: 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.96 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute right-0 mt-2 w-36 rounded-xl border border-white/15 bg-[#0b0b16]/95 p-1 shadow-2xl z-40"
                  >
                    {(
                      [
                        { code: 'th', label: 'ภาษาไทย' },
                        { code: 'en', label: 'English' },
                      ] as const
                    ).map((option) => {
                      const active = lang === option.code;
                      return (
                        <button
                          key={option.code}
                          type="button"
                          role="menuitemradio"
                          aria-checked={active}
                          onClick={() => {
                            setLang(option.code);
                            setLangMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-white/12 text-white font-medium'
                              : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                          }`}
                        >
                          <span>{option.label}</span>
                          {active && (
                            <Check className="h-3.5 w-3.5 text-slate-200 shrink-0" aria-hidden="true" />
                          )}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Floating Brand Logo */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="flex justify-center w-full"
          >
            <img
              src="./assets/aistudio/WEBSITEWT-Photoroom_3e750556.png"
              alt="PRIZE FOR DICE | WEBSITE"
              referrerPolicy="no-referrer"
              className="max-w-[76vw] sm:max-w-md h-auto max-h-12 sm:max-h-16 md:max-h-20 w-auto object-contain select-none drop-shadow-[0_4px_24px_rgba(255,255,255,0.12)]"
            />
          </motion.div>
        </div>

        {/* Open center canvas space for 3D crystal dice + background giant typography */}
        <div className="min-h-[26vh] sm:min-h-[36vh]" />

        {/* Lower Stack: Classic Digital Countdown + Brand Edition Emblems */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-auto w-full space-y-4"
        >
          <DigitalCountdown lang={lang} />

          <div>
            <div
              aria-label="Prize For Dice Editions"
              className="flex items-center justify-center gap-3 sm:gap-4 pt-1"
            >
              {BRAND_MARKS.map((mark) => {
                const isSelected = ambientMood === mark.id;
                return (
                  <button
                    key={mark.id}
                    type="button"
                    onClick={() =>
                      setAmbientMood((prev) =>
                        prev === mark.id ? 'default' : mark.id
                      )
                    }
                    aria-pressed={isSelected}
                    title={mark.alt}
                    className={`group relative h-11 w-11 sm:h-12 sm:w-12 rounded-xl border p-1 overflow-hidden transition-all duration-300 cursor-pointer shrink-0 ${
                      isSelected
                        ? 'border-white/40 bg-white/10 scale-105'
                        : 'border-white/10 bg-[#0b0b16]/45 hover:border-white/25 hover:scale-105'
                    }`}
                  >
                    <img
                      src={mark.src}
                      alt={mark.alt}
                      referrerPolicy="no-referrer"
                      className={`h-full w-full rounded-lg object-cover transition-all duration-300 ${
                        isSelected
                          ? 'opacity-95 saturate-90'
                          : 'opacity-70 saturate-[0.65] group-hover:opacity-95 group-hover:saturate-90'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-center text-[11px] text-slate-400/70 tracking-wide">
              {t.editionsHint}
            </p>
          </div>
        </motion.div>

        <footer className="pointer-events-auto mt-6 text-center text-[11px] sm:text-xs text-slate-400/80 px-2">
          Copyright © 2026 prizefordice.com. All Rights Reserved.
        </footer>
      </main>

      <AdminLoginModal
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        lang={lang}
      />
    </div>
  );
}
