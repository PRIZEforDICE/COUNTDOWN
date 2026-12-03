import { FormEvent, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { KeyRound, Lock, Mail, X } from 'lucide-react';
import { COPY, Lang } from '../i18n';

interface AdminLoginModalProps {
  open: boolean;
  onClose: () => void;
  lang: Lang;
}

export function AdminLoginModal({ open, onClose, lang }: AdminLoginModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorType, setErrorType] = useState<
    'invalidEmail' | 'missingPassword' | 'denied' | null
  >(null);

  const t = COPY[lang];

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleClose = () => {
    setErrorType(null);
    onClose();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedEmail)) {
      setErrorType('invalidEmail');
      return;
    }
    if (!password.trim()) {
      setErrorType('missingPassword');
      return;
    }
    setErrorType('denied');
  };

  const errorMessage =
    errorType === 'invalidEmail'
      ? t.adminInvalidEmail
      : errorType === 'missingPassword'
        ? t.adminMissingPassword
        : errorType === 'denied'
          ? t.adminDenied
          : null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={handleClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-login-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-2xl border border-white/15 bg-[#0b0b16]/95 p-5 sm:p-6 text-slate-100 shadow-2xl"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#6b4e8a]/65 to-transparent"
            />

            <div className="flex items-start justify-between gap-3 pb-4 border-b border-white/10">
              <div>
                <h2
                  id="admin-login-title"
                  className="inline-flex items-center gap-2 text-base font-medium text-white"
                >
                  <Lock className="h-4 w-4 text-slate-300" aria-hidden="true" />
                  <span>{t.adminModalTitle}</span>
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  {t.adminModalSubtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={handleClose}
                aria-label={t.adminCloseLabel}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-400 hover:text-white hover:border-white/25 transition-colors cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs text-slate-300 mb-1.5"
                >
                  {t.adminEmailLabel}
                </label>
                <div className="relative">
                  <Mail
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                  />
                  <input
                    id="admin-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorType) setErrorType(null);
                    }}
                    placeholder={t.adminEmailPlaceholder}
                    className="w-full h-11 rounded-xl border border-white/12 bg-white/[0.03] pl-10 pr-4 text-base sm:text-sm text-slate-100 placeholder:text-slate-500 outline-none transition-colors duration-200 focus:border-[#6b4e8a]/80 focus:bg-white/[0.05]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs text-slate-300 mb-1.5"
                >
                  {t.adminPasswordLabel}
                </label>
                <div className="relative">
                  <KeyRound
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                  />
                  <input
                    id="admin-password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorType) setErrorType(null);
                    }}
                    placeholder={t.adminPasswordPlaceholder}
                    className="w-full h-11 rounded-xl border border-white/12 bg-white/[0.03] pl-10 pr-4 text-base sm:text-sm text-slate-100 placeholder:text-slate-500 outline-none transition-colors duration-200 focus:border-[#6b4e8a]/80 focus:bg-white/[0.05]"
                  />
                </div>
              </div>

              {errorMessage && (
                <p role="alert" className="text-xs text-rose-300/90 leading-relaxed">
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                className="w-full inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/20 px-5 text-sm font-medium text-white transition-all duration-200 hover:border-white/35 active:scale-[0.99] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6b4e8a]"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(59,77,143,0.48), rgba(107,78,138,0.48), rgba(140,59,82,0.48))',
                }}
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.adminSubmit}</span>
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
