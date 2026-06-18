import { useEffect, useState, useRef } from 'react';
import { Download, X } from 'lucide-react';

export function InstallPrompt() {
  const [showPrompt, setShowPrompt] = useState(false);
  const deferredPrompt = useRef(null);

  useEffect(() => {
    if (localStorage.getItem('lendloop_install_dismissed') === 'true') {
      return;
    }

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      deferredPrompt.current = e;
      setShowPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt.current) return;
    deferredPrompt.current.prompt();
    const { outcome } = await deferredPrompt.current.userChoice;
    if (outcome === 'accepted') {
      setShowPrompt(false);
    }
    deferredPrompt.current = null;
  };

  const handleDismiss = () => {
    localStorage.setItem('lendloop_install_dismissed', 'true');
    setShowPrompt(false);
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed bottom-20 left-5 right-5 z-40 bg-ink-card border border-border-dim rounded-2xl p-4 flex items-center gap-3">
      <Download className="text-lime w-5 h-5 flex-shrink-0" strokeWidth={1.5} />
      <span className="text-chalk text-sm font-semibold flex-1">Install LendLoop</span>
      <button 
        onClick={handleInstall}
        className="bg-lime text-ink text-xs font-bold rounded-full px-4 py-2"
      >
        Install
      </button>
      <button onClick={handleDismiss} className="p-1">
        <X className="text-fog w-4 h-4" strokeWidth={1.5} />
      </button>
    </div>
  );
}
