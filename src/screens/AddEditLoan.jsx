import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { ChevronLeft, ArrowUpRight, ArrowDownLeft, ImagePlus, X } from 'lucide-react';
import { useLoanStore } from '../store/useLoanStore';
import { CATEGORY_CONFIG } from '../utils/categoryConfig';
import { useToast } from '../hooks/useToast';

export function AddEditLoan() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const showToast = useToast();
  const { loans, addLoan, updateLoan } = useLoanStore();
  
  const isEdit = location.pathname.includes('/edit');
  const existingLoan = isEdit ? loans.find(l => l.id === Number(id)) : null;

  const [form, setForm] = useState({
    title: '',
    direction: 'lent',
    category: 'other',
    person_name: '',
    date_out: new Date().toISOString().split('T')[0],
    due_date: '',
    value: '',
    notes: '',
    photo: null
  });

  const [errors, setErrors] = useState({});
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (isEdit && existingLoan) {
      const timer = setTimeout(() => {
        setForm(prev => {
          if (prev.id === existingLoan.id) return prev;
          return {
            ...existingLoan,
            due_date: existingLoan.due_date || '',
            value: existingLoan.value || '',
            notes: existingLoan.notes || ''
          };
        });
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isEdit, existingLoan]);

  const handleSave = async () => {
    const newErrors = {};
    if (!form.title.trim()) newErrors.title = 'Give it a name';
    if (!form.person_name.trim()) newErrors.person_name = 'Enter a name';
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      const payload = {
        title: form.title.trim(),
        direction: form.direction,
        category: form.category,
        person_name: form.person_name.trim(),
        date_out: form.date_out,
        due_date: form.due_date || null,
        value: form.value ? Number(form.value) : null,
        notes: form.notes || '',
        photo: form.photo,
        status: existingLoan ? existingLoan.status : 'active',
        date_returned: existingLoan ? existingLoan.date_returned : null
      };

      if (isEdit) {
        await updateLoan(Number(id), payload);
        showToast('Loan updated');
        navigate(`/loan/${id}`);
      } else {
        const newId = await addLoan(payload);
        showToast('Loan saved');
        navigate(`/loan/${newId}`);
      }
    } catch (err) {
      showToast(err.message || 'Error saving loan', 'error');
    }
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm(f => ({ ...f, photo: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="pb-10">
      <div className="flex items-center mb-5 relative">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-lime absolute left-0 z-10">
          <ChevronLeft className="w-5 h-5" strokeWidth={1.5} />
          <span className="text-sm">Back</span>
        </button>
        <h1 className="text-chalk text-xl font-bold mx-auto w-full text-center">
          {isEdit ? 'Edit loan' : 'Log a loan'}
        </h1>
      </div>

      <div className="flex gap-3 mb-6">
        <button 
          onClick={() => setForm(f => ({ ...f, direction: 'lent' }))}
          className={`flex-1 py-4 rounded-2xl flex flex-col items-center gap-1.5 transition-colors ${form.direction === 'lent' ? 'bg-lime text-ink' : 'bg-ink-card border border-border-dim text-fog'}`}
        >
          <ArrowUpRight className="w-5 h-5" strokeWidth={1.5} />
          <span className="text-sm font-semibold">I lent this</span>
        </button>
        <button 
          onClick={() => setForm(f => ({ ...f, direction: 'borrowed' }))}
          className={`flex-1 py-4 rounded-2xl flex flex-col items-center gap-1.5 transition-colors ${form.direction === 'borrowed' ? 'bg-borrowed/20 border border-borrowed text-borrowed' : 'bg-ink-card border border-border-dim text-fog'}`}
        >
          <ArrowDownLeft className="w-5 h-5" strokeWidth={1.5} />
          <span className="text-sm font-semibold">I borrowed this</span>
        </button>
      </div>

      <div className="space-y-5">
        <div>
          <label className="block text-fog text-[10px] uppercase tracking-widest mb-1.5">What is it?</label>
          <input 
            type="text"
            value={form.title}
            onChange={(e) => { setForm(f => ({ ...f, title: e.target.value })); setErrors(err => ({ ...err, title: null })); }}
            className={`w-full bg-ink-raised border ${errors.title ? 'border-overdue' : 'border-white/10'} rounded-xl px-4 py-3.5 text-chalk text-base font-medium placeholder-fog/40 focus:border-lime/40 outline-none`}
            placeholder="What did you lend or borrow?"
          />
          {errors.title && <p className="text-overdue text-xs mt-1">{errors.title}</p>}
        </div>

        <div>
          <label className="block text-fog text-[10px] uppercase tracking-widest mb-1.5">Category</label>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {Object.keys(CATEGORY_CONFIG).map(cat => {
              const Icon = CATEGORY_CONFIG[cat].icon;
              const isSelected = form.category === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setForm(f => ({ ...f, category: cat }))}
                  className={`flex items-center gap-1.5 flex-shrink-0 px-3 py-1.5 rounded-full border transition-colors
                    ${isSelected ? 'bg-lime text-ink font-semibold border-lime' : 'bg-ink-raised text-fog border-border-dim'}
                  `}
                >
                  <Icon size={14} strokeWidth={1.5} />
                  <span className="text-xs capitalize">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-fog text-[10px] uppercase tracking-widest mb-1.5">Who?</label>
          <input 
            type="text"
            value={form.person_name}
            onChange={(e) => { setForm(f => ({ ...f, person_name: e.target.value })); setErrors(err => ({ ...err, person_name: null })); }}
            className={`w-full bg-ink-raised border ${errors.person_name ? 'border-overdue' : 'border-white/10'} rounded-xl px-4 py-3.5 text-chalk text-base font-medium placeholder-fog/40 focus:border-lime/40 outline-none`}
            placeholder="Enter name..."
          />
          {errors.person_name && <p className="text-overdue text-xs mt-1">{errors.person_name}</p>}
        </div>

        <div>
          <label className="block text-fog text-[10px] uppercase tracking-widest mb-1.5">Date lent</label>
          <input 
            type="date"
            value={form.date_out}
            onChange={(e) => setForm(f => ({ ...f, date_out: e.target.value }))}
            className="w-full bg-ink-raised border border-white/10 rounded-xl px-4 py-3.5 text-chalk text-base font-medium outline-none font-mono focus:border-lime/40"
          />
        </div>

        <div>
          <label className="block text-fog text-[10px] uppercase tracking-widest mb-1.5">Due date (optional)</label>
          <input 
            type="date"
            value={form.due_date}
            onChange={(e) => setForm(f => ({ ...f, due_date: e.target.value }))}
            className="w-full bg-ink-raised border border-white/10 rounded-xl px-4 py-3.5 text-chalk text-base font-medium outline-none font-mono focus:border-lime/40"
          />
        </div>

        <div>
          <label className="block text-fog text-[10px] uppercase tracking-widest mb-1.5">Value (optional)</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-fog text-sm font-mono select-none">₹</span>
            <input 
              type="number"
              value={form.value}
              onChange={(e) => setForm(f => ({ ...f, value: e.target.value }))}
              className="w-full bg-ink-raised border border-white/10 rounded-xl pl-8 pr-4 py-3.5 text-chalk text-base font-medium outline-none font-mono focus:border-lime/40 placeholder-fog/40"
              placeholder="0"
            />
          </div>
        </div>

        <div>
          <label className="block text-fog text-[10px] uppercase tracking-widest mb-1.5">Notes (optional)</label>
          <textarea 
            value={form.notes}
            onChange={(e) => setForm(f => ({ ...f, notes: e.target.value }))}
            className="w-full bg-ink-raised border border-white/10 rounded-xl px-4 py-3.5 text-chalk text-base font-medium outline-none focus:border-lime/40 resize-none placeholder-fog/40"
            placeholder="Any extra details..."
            rows={3}
          />
        </div>

        <div>
          <label className="block text-fog text-[10px] uppercase tracking-widest mb-1.5">Photo (optional)</label>
          {!form.photo ? (
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="w-full border-2 border-dashed border-white/10 rounded-2xl p-6 flex flex-col items-center justify-center gap-2 text-fog hover:border-white/20 transition-colors"
            >
              <ImagePlus className="w-7 h-7" strokeWidth={1.5} />
              <span className="text-sm">Add a photo</span>
            </button>
          ) : (
            <div className="relative">
              <img src={form.photo} alt="Item" className="w-full max-h-40 object-cover rounded-xl" />
              <button 
                onClick={() => setForm(f => ({ ...f, photo: null }))}
                className="absolute top-2 right-2 bg-ink-raised rounded-full p-1 border border-border-dim"
              >
                <X className="w-4 h-4 text-chalk" strokeWidth={1.5} />
              </button>
            </div>
          )}
          <input 
            type="file" 
            accept="image/*" 
            ref={fileInputRef} 
            className="hidden" 
            onChange={handlePhotoUpload}
          />
        </div>
      </div>

      <button 
        onClick={handleSave}
        className="bg-lime text-ink font-bold rounded-full py-4 w-full text-base mt-8 mb-6 active:bg-lime-dim transition-colors"
      >
        {isEdit ? 'Update loan' : 'Save'}
      </button>
    </div>
  );
}
