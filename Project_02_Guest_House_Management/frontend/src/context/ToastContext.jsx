import { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, XCircle } from '../components/icons';

const ToastContext = createContext(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((message, kind = 'success') => {
    const id = Date.now() + Math.random();
    setItems((list) => [...list, { id, message, kind }]);
    window.setTimeout(() => setItems((list) => list.filter((t) => t.id !== id)), 4000);
  }, []);
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 top-4 z-[60] flex flex-col items-center gap-2 sm:items-end">
        {items.map((t) => (
          <div key={t.id} role="status" className="flex max-w-sm animate-rise items-center gap-2.5 rounded-lg bg-fg px-4 py-3 text-sm font-medium text-bg shadow-pop">
            {t.kind === 'success'
              ? <CheckCircle2 className="size-5 shrink-0 text-ok" />
              : <XCircle className="size-5 shrink-0 text-bad" />}
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
