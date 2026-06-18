import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpFromLine, ArrowDownToLine, Trash2, Info, ChevronRight, LogOut } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useLoanStore } from '../store/useLoanStore';
import { useToast } from '../hooks/useToast';

export function Settings() {
  const { clearAllData, importData, people, loans } = useLoanStore();
  const navigate = useNavigate();
  const showToast = useToast();
  const fileInputRef = useRef(null);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/auth');
  };

  const handleExport = () => {
    const data = { people, loans };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lendloop-export-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Data exported');
  };

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (data.people && data.loans) {
          if (window.confirm('Importing data will replace all your current data. Continue?')) {
            await importData(data.people, data.loans);
            showToast('Data imported');
          }
        } else {
          showToast('Invalid backup file', 'error');
        }
      } catch {
        showToast('Error reading file', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = null; // reset
  };

  const handleClearData = async () => {
    if (window.confirm('Are you sure you want to delete ALL data? This cannot be undone.')) {
      await clearAllData();
      showToast('All data cleared', 'error');
      navigate('/');
    }
  };

  return (
    <div className="pb-10">
      <h1 className="text-chalk text-2xl font-extrabold mt-4 mb-5">Settings</h1>

      <div className="mb-4">
        <div className="text-fog text-[10px] uppercase tracking-widest mb-2">Data</div>
        <div className="bg-ink-card border border-border-dim rounded-2xl overflow-hidden">
          <button 
            onClick={handleExport}
            className="w-full flex items-center justify-between px-4 py-4 border-b border-border-dim active:bg-ink-raised"
          >
            <div className="flex items-center">
              <ArrowUpFromLine className="w-[18px] h-[18px] text-fog" strokeWidth={1.5} />
              <span className="text-chalk text-sm ml-3">Export data</span>
            </div>
            <ChevronRight className="w-[18px] h-[18px] text-fog" strokeWidth={1.5} />
          </button>
          
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center justify-between px-4 py-4 border-b border-border-dim active:bg-ink-raised"
          >
            <div className="flex items-center">
              <ArrowDownToLine className="w-[18px] h-[18px] text-fog" strokeWidth={1.5} />
              <span className="text-chalk text-sm ml-3">Import data</span>
            </div>
            <ChevronRight className="w-[18px] h-[18px] text-fog" strokeWidth={1.5} />
          </button>
          <input 
            type="file" 
            accept=".json" 
            ref={fileInputRef} 
            onChange={handleImport} 
            className="hidden" 
          />
          
          <button 
            onClick={handleClearData}
            className="w-full flex items-center justify-between px-4 py-4 border-b border-border-dim active:bg-ink-raised"
          >
            <div className="flex items-center">
              <Trash2 className="w-[18px] h-[18px] text-overdue" strokeWidth={1.5} />
              <span className="text-overdue text-sm ml-3">Clear all data</span>
            </div>
            <ChevronRight className="w-[18px] h-[18px] text-fog" strokeWidth={1.5} />
          </button>

          <button 
            onClick={handleSignOut}
            className="w-full flex items-center justify-between px-4 py-4 active:bg-ink-raised"
          >
            <div className="flex items-center">
              <LogOut className="w-[18px] h-[18px] text-overdue" strokeWidth={1.5} />
              <span className="text-overdue text-sm ml-3">Sign out</span>
            </div>
            <ChevronRight className="w-[18px] h-[18px] text-fog" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <div className="mb-4">
        <div className="text-fog text-[10px] uppercase tracking-widest mb-2">About</div>
        <div className="bg-ink-card border border-border-dim rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-4 border-b border-border-dim">
            <div className="flex items-center">
              <Info className="w-[18px] h-[18px] text-fog" strokeWidth={1.5} />
              <span className="text-chalk text-sm ml-3">LendLoop</span>
            </div>
            <span className="text-fog text-xs font-mono">v1.0.0</span>
          </div>
          <div className="px-4 py-4 text-fog text-xs">
            Track what you lend. Know what you owe.
          </div>
        </div>
      </div>
    </div>
  );
}
