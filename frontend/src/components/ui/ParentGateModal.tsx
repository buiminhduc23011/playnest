import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, X } from 'lucide-react';
import { ToyButton } from './ToyButton';
import { useSoundEffects } from '../../hooks/useSoundEffects';

interface ParentGateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  title?: string;
}

export const ParentGateModal: React.FC<ParentGateModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  title = 'Cổng Phụ Huynh',
}) => {
  const { playCorrect, playWrong } = useSoundEffects();
  const [seed, setSeed] = useState(0);
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');

  const challenge = useMemo(() => {
    const a = 11 + Math.floor(Math.random() * 9); // 11..19
    const b = 4 + Math.floor(Math.random() * 6); // 4..9
    return { a, b, product: a * b };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, seed]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parseInt(answer.trim(), 10) === challenge.product) {
      playCorrect();
      setAnswer('');
      setError('');
      onSuccess();
    } else {
      playWrong();
      setError('Kết quả chưa đúng, bố mẹ thử lại nhé!');
      setAnswer('');
      setSeed((s) => s + 1);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ scale: 0.85, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            className="relative w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-3xl bg-white p-7 shadow-2xl border-4 border-sky-200"
          >
            <button
              onClick={onClose}
              className="absolute right-4 top-4 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              aria-label="Đóng"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-100 text-sky-600 mb-3">
                <ShieldCheck className="h-9 w-9" />
              </div>
              <h2 className="text-2xl font-black text-slate-800">{title}</h2>
              <p className="mt-1 text-sm font-semibold text-slate-500">
                Dành riêng cho bố mẹ! Hãy giải phép nhân sau để tiếp tục:
              </p>

              <div className="my-5 w-full rounded-2xl bg-amber-50 border-2 border-amber-200 py-4 text-3xl font-black text-amber-800 tracking-wider">
                {challenge.a} × {challenge.b} = ?
              </div>

              <form onSubmit={handleSubmit} className="w-full space-y-4">
                <input
                  type="number"
                  inputMode="numeric"
                  autoFocus
                  value={answer}
                  onChange={(e) => {
                    setAnswer(e.target.value);
                    setError('');
                  }}
                  placeholder="Nhập kết quả..."
                  className="w-full rounded-2xl border-2 border-slate-200 px-4 py-3 text-center text-2xl font-extrabold text-slate-800 focus:border-sky-400 focus:outline-none"
                />

                {error && (
                  <p className="text-sm font-bold text-rose-500">{error}</p>
                )}

                <div className="flex gap-3 pt-1">
                  <ToyButton
                    color="slate"
                    className="flex-1"
                    onClick={onClose}
                  >
                    Hủy
                  </ToyButton>
                  <ToyButton type="submit" color="blue" className="flex-1">
                    Xác nhận
                  </ToyButton>
                </div>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
