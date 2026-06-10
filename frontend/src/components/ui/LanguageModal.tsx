import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { Button } from './Button';

export function LanguageModal() {
  const { pendingLang, confirmSwitch, cancelSwitch } = useLanguage();
  const open = pendingLang === 'UK';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={cancelSwitch}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92 }}
            className="relative w-full max-w-md bg-dark-300 border border-white/10 rounded-2xl p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={cancelSwitch}
              className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center shrink-0">
                <AlertTriangle size={20} className="text-yellow-400" />
              </div>
              <h2 className="text-lg font-bold text-white">Зміна мови інтерфейсу</h2>
            </div>

            <p className="text-white/70 text-sm leading-relaxed mb-2">
              Вивчення англійської мови через англомовний інтерфейс зазвичай є ефективнішим для засвоєння матеріалу.
            </p>
            <p className="text-white/50 text-sm leading-relaxed mb-6">
              Використання рідної мови може знизити ефективність навчання. Рекомендуємо залишити англійський інтерфейс для досягнення кращих результатів.
            </p>

            <div className="flex gap-3">
              <Button variant="secondary" className="flex-1" onClick={cancelSwitch}>
                Залишити англійську
              </Button>
              <Button variant="ghost" className="flex-1 text-white/50 hover:text-white" onClick={confirmSwitch}>
                Все одно переключити
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
