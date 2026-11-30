import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Info, X } from 'lucide-react';
import {
  registerModalHost,
  type ModalRequest,
} from './modalService';

export default function ModalProvider({ children }: { children: ReactNode }) {
  const [queue, setQueue] = useState<ModalRequest[]>([]);
  const confirmButtonRef = useRef<HTMLButtonElement>(null);
  const activeRequest = queue[0] || null;

  const enqueue = useCallback((request: ModalRequest) => {
    setQueue(current => [...current, request]);
  }, []);

  useEffect(() => registerModalHost(enqueue), [enqueue]);

  const closeModal = useCallback((confirmed: boolean) => {
    if (!activeRequest) return;
    activeRequest.resolve(confirmed);
    setQueue(current => current.filter(request => request.id !== activeRequest.id));
  }, [activeRequest]);

  useEffect(() => {
    if (!activeRequest) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    confirmButtonRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeRequest, closeModal]);

  return (
    <>
      {children}
      {activeRequest && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/60 p-4"
          onMouseDown={event => {
            if (event.target === event.currentTarget) closeModal(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby={`modal-title-${activeRequest.id}`}
            aria-describedby={`modal-message-${activeRequest.id}`}
            className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <header className="mb-4 flex items-start gap-3">
              <span className="rounded-xl bg-blue-50 p-2 text-blue-700">
                <Info size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <h2
                  id={`modal-title-${activeRequest.id}`}
                  className="text-lg font-black text-slate-900"
                >
                  {activeRequest.title}
                </h2>
                <p
                  id={`modal-message-${activeRequest.id}`}
                  className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600"
                >
                  {activeRequest.message}
                </p>
              </div>
              <button
                type="button"
                onClick={() => closeModal(false)}
                aria-label="Close dialog"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </header>
            <footer className="flex justify-end gap-2">
              {activeRequest.kind === 'confirmation' && (
                <button
                  type="button"
                  onClick={() => closeModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  {activeRequest.cancelLabel}
                </button>
              )}
              <button
                ref={confirmButtonRef}
                type="button"
                onClick={() => closeModal(true)}
                className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-blue-700"
              >
                {activeRequest.confirmLabel}
              </button>
            </footer>
          </section>
        </div>
      )}
    </>
  );
}
