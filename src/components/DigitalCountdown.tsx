import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { COPY, Lang } from '../i18n';

// Classic 7-segment bitmask: [a(top), b(top-right), c(bottom-right), d(bottom), e(bottom-left), f(top-left), g(middle)]
const SEGMENT_MAP: Record<string, [boolean, boolean, boolean, boolean, boolean, boolean, boolean]> = {
  '0': [true, true, true, true, true, true, false],
  '1': [false, true, true, false, false, false, false],
  '2': [true, true, false, true, true, false, true],
  '3': [true, true, true, true, false, false, true],
  '4': [false, true, true, false, false, true, true],
  '5': [true, false, true, true, false, true, true],
  '6': [true, false, true, true, true, true, true],
  '7': [true, true, true, false, false, false, false],
  '8': [true, true, true, true, true, true, true],
  '9': [true, true, true, true, false, true, true],
};

// Classic chamfered polygon paths on a 36x60 coordinate box
const SEGMENT_PATHS = [
  'M 6 3 L 30 3 L 26 7.5 L 10 7.5 Z', // a: top
  'M 31.5 4.5 L 31.5 28 L 27 25 L 27 9 Z', // b: top-right
  'M 31.5 32 L 31.5 55.5 L 27 51 L 27 35 Z', // c: bottom-right
  'M 6 57 L 30 57 L 26 52.5 L 10 52.5 Z', // d: bottom
  'M 4.5 32 L 4.5 55.5 L 9 51 L 9 35 Z', // e: bottom-left
  'M 4.5 4.5 L 4.5 28 L 9 25 L 9 9 Z', // f: top-left
  'M 6.5 30 L 10 27.2 L 26 27.2 L 29.5 30 L 26 32.8 L 10 32.8 Z', // g: middle
];

function ClassicDigitalDigit({ digit }: { digit: string }) {
  const activeSegments = SEGMENT_MAP[digit] ?? SEGMENT_MAP['0'];

  return (
    <div className="relative h-8 w-5 sm:h-12 sm:w-7 md:h-14 md:w-8 overflow-hidden select-none">
      {/* Static ghost segment grid for authentic classic digital depth */}
      <svg
        viewBox="0 0 36 60"
        className="absolute inset-0 h-full w-full pointer-events-none"
        aria-hidden="true"
      >
        {SEGMENT_PATHS.map((d, idx) => (
          <path key={idx} d={d} fill="rgba(255, 255, 255, 0.055)" />
        ))}
      </svg>

      {/* Smoothly transitioning active digit segments */}
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={digit}
          initial={{ y: 10, opacity: 0, filter: 'blur(2px)' }}
          animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
          exit={{ y: -10, opacity: 0, filter: 'blur(2px)' }}
          transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0"
        >
          <svg
            viewBox="0 0 36 60"
            className="h-full w-full drop-shadow-[0_0_8px_rgba(165,180,252,0.28)]"
            aria-hidden="true"
          >
            {SEGMENT_PATHS.map((d, idx) =>
              activeSegments[idx] ? (
                <path key={idx} d={d} fill="rgba(248, 250, 252, 0.94)" />
              ) : null
            )}
          </svg>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const STORAGE_KEY = 'aether_dice_launch_target_v1';
const DEFAULT_OFFSET_MS = ((14 * 24 + 8) * 60 + 42) * 60 * 1000 + 27 * 1000;

function getLaunchTimestamp(): number {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = Number(saved);
      if (Number.isFinite(parsed) && parsed > Date.now() + 60 * 1000) {
        return parsed;
      }
    }
    const target = Date.now() + DEFAULT_OFFSET_MS;
    window.localStorage.setItem(STORAGE_KEY, String(target));
    return target;
  } catch {
    return Date.now() + DEFAULT_OFFSET_MS;
  }
}

function computeRemaining(targetTs: number): TimeRemaining {
  const diff = Math.max(0, targetTs - Date.now());
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds };
}

function padTwo(n: number): [string, string] {
  const str = String(n).padStart(2, '0');
  return [str[0], str[1]];
}

export function DigitalCountdown({ lang }: { lang: Lang }) {
  const [targetTs] = useState<number>(() => getLaunchTimestamp());
  const [time, setTime] = useState<TimeRemaining>(() => computeRemaining(targetTs));
  const t = COPY[lang];

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTime(computeRemaining(targetTs));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [targetTs]);

  const units: Array<{ label: string; value: number }> = [
    { label: t.units.days, value: time.days },
    { label: t.units.hours, value: time.hours },
    { label: t.units.minutes, value: time.minutes },
    { label: t.units.seconds, value: time.seconds },
  ];

  return (
    <section
      id="countdown"
      aria-label={t.countdownSubtitle}
      className="relative w-full max-w-2xl mx-auto"
    >
      <div className="relative rounded-2xl border border-white/10 bg-[#0b0b16]/45 px-3 py-3.5 sm:px-7 sm:py-5">
        {/* Hairline muted gradient top accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#6b4e8a]/60 to-transparent"
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-0.5 sm:gap-2 pb-2.5 sm:pb-3 border-b border-white/[0.06]">
          <span className="text-[10px] sm:text-xs tracking-[0.14em] text-slate-300/75 uppercase">
            {t.countdownTitle}
          </span>
          <span className="text-[11px] sm:text-xs text-slate-400">
            {t.countdownSubtitle}
          </span>
        </div>

        <div className="mt-3 sm:mt-4 flex items-center justify-center gap-1.5 sm:gap-4 md:gap-5">
          {units.map((unit, index) => {
            const [d1, d2] = padTwo(unit.value);
            return (
              <div key={unit.label} className="flex items-center gap-1.5 sm:gap-4 md:gap-5">
                <div className="flex flex-col items-center">
                  <div
                    className="flex items-center gap-0.5 sm:gap-1.5 rounded-lg sm:rounded-xl border border-white/[0.07] bg-white/[0.025] px-1.5 py-1.5 sm:px-3.5 sm:py-2.5"
                    aria-label={`${unit.value} ${unit.label}`}
                  >
                    <ClassicDigitalDigit digit={d1} />
                    <ClassicDigitalDigit digit={d2} />
                  </div>
                  <span className="mt-1.5 sm:mt-2 text-[10px] sm:text-[11px] tracking-[0.08em] text-slate-400/90 whitespace-nowrap">
                    {unit.label}
                  </span>
                </div>

                {index < units.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="flex flex-col gap-1.5 sm:gap-2 pb-4 sm:pb-5 opacity-60"
                  >
                    <span className="h-1 w-1 rounded-full bg-slate-300" />
                    <span className="h-1 w-1 rounded-full bg-slate-300" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
