import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useToastContext } from '../hooks/useToast';

export function Toast() {
  const { toast } = useToastContext();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (toast) {
      const showTimer = setTimeout(() => setIsVisible(true), 10);
      const hideTimer = setTimeout(() => setIsVisible(false), 2200); // start fade out before unmount
      return () => {
        clearTimeout(showTimer);
        clearTimeout(hideTimer);
      };
    } else {
      const timer = setTimeout(() => setIsVisible(false), 0);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  if (!toast && !isVisible) return null;

  return (
    <div 
      className={`fixed bottom-24 left-1/2 -translate-x-1/2 z-[100] min-w-[240px] max-w-xs
        bg-ink-card border border-border-dim rounded-2xl px-4 py-3 flex items-center gap-3
        transition-all duration-300 transform
        ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'}`}
    >
      {toast?.type === 'success' && <CheckCircle2 className="text-lime w-5 h-5" strokeWidth={1.5} />}
      {toast?.type === 'error' && <AlertCircle className="text-overdue w-5 h-5" strokeWidth={1.5} />}
      {toast?.type === 'info' && <Info className="text-fog w-5 h-5" strokeWidth={1.5} />}
      <span className="text-chalk text-sm">{toast?.message}</span>
    </div>
  );
}
