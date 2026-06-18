import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLoanStore, getLoanStatus } from '../store/useLoanStore';
import { CATEGORY_CONFIG } from '../utils/categoryConfig';
import { ChevronLeft, MoreVertical, Pencil, Trash2, ArrowUpRight, ArrowDownLeft, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '../hooks/useToast';

export function LoanDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const showToast = useToast();
  const { loans, deleteLoan, markReturned } = useLoanStore();
  
  const [showMenu, setShowMenu] = useState(false);
  const [success, setSuccess] = useState(false);

  const loan = loans.find(l => l.id === Number(id));
  if (!loan) return <div className="text-chalk p-5">Loan not found</div>;

  const status = getLoanStatus(loan);
  const Icon = CATEGORY_CONFIG[loan.category]?.icon || CATEGORY_CONFIG.other.icon;
  const color = CATEGORY_CONFIG[loan.category]?.color || CATEGORY_CONFIG.other.color;

  const handleDelete = () => {
    if (window.confirm('Delete this loan?')) {
      deleteLoan(loan.id);
      showToast('Loan deleted');
      navigate('/');
    }
  };

  const handleMarkReturned = () => {
    markReturned(loan.id);
    setSuccess(true);
    showToast('Marked as returned ✓');
    setTimeout(() => navigate('/'), 1500);
  };

  return (
    <div className="pb-10">
      <div className="flex justify-between items-center mb-4 relative">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-lime">
          <ChevronLeft className="w-5 h-5" strokeWidth={1.5} />
          <span className="text-sm">Back</span>
        </button>
        <button onClick={() => setShowMenu(!showMenu)} className="text-fog">
          <MoreVertical className="w-5 h-5" strokeWidth={1.5} />
        </button>

        {showMenu && (
          <div className="bg-ink-card border border-border-dim rounded-xl p-1.5 absolute top-8 right-0 z-50 shadow-none">
            <button 
              onClick={() => { setShowMenu(false); navigate(`/loan/${loan.id}/edit`); }}
              className="flex items-center gap-2 w-full px-3 py-2 text-left hover:bg-ink-raised rounded-lg"
            >
              <Pencil className="w-4 h-4 text-fog" strokeWidth={1.5} />
              <span className="text-chalk text-sm">Edit loan</span>
            </button>
            <button 
              onClick={() => { setShowMenu(false); handleDelete(); }}
              className="flex items-center gap-2 w-full px-3 py-2 text-left hover:bg-ink-raised rounded-lg"
            >
              <Trash2 className="w-4 h-4 text-overdue" strokeWidth={1.5} />
              <span className="text-overdue text-sm">Delete loan</span>
            </button>
          </div>
        )}
      </div>

      <div className="bg-ink-card border border-border-dim rounded-2xl p-5 mb-3">
        <div className="flex justify-between items-start">
          <div className="bg-ink-raised rounded-xl p-2">
            <Icon size={20} color={color} strokeWidth={1.5} />
          </div>
          <div>
            {status === 'active' && <span className="bg-lime/10 text-lime text-xs font-semibold rounded-full px-3 py-1">Active</span>}
            {status === 'returned' && <span className="bg-borrowed/10 text-borrowed text-xs font-semibold rounded-full px-3 py-1">Returned</span>}
            {status === 'overdue' && <span className="bg-overdue/10 text-overdue text-xs font-semibold rounded-full px-3 py-1">Overdue</span>}
          </div>
        </div>

        <h1 className="text-chalk text-2xl font-extrabold mt-4 leading-tight">{loan.title}</h1>

        <div className="mt-2 flex items-center gap-1.5">
          {loan.direction === 'lent' ? (
            <ArrowUpRight className="text-fog w-[14px] h-[14px]" strokeWidth={1.5} />
          ) : (
            <ArrowDownLeft className="text-fog w-[14px] h-[14px]" strokeWidth={1.5} />
          )}
          <span className="text-fog text-sm">{loan.direction === 'lent' ? 'Lent to' : 'Borrowed from'}</span>
          <span className="text-lime text-sm font-semibold">
            {loan.person_name || 'Unknown'}
          </span>
        </div>

        {loan.value && (
          <div className="text-chalk font-mono text-lg font-bold mt-3">₹{loan.value}</div>
        )}
      </div>

      {loan.photo && (
        <img src={loan.photo} alt={loan.title} className="w-full max-h-56 object-cover rounded-2xl mb-3" />
      )}

      <div className="bg-ink-card border border-border-dim rounded-2xl overflow-hidden mb-3">
        <div className="flex justify-between items-center px-4 py-3.5 border-b border-border-dim">
          <span className="text-fog text-xs">Date lent</span>
          <span className="text-chalk text-sm font-medium font-mono">{format(new Date(loan.date_out), 'dd MMM yyyy')}</span>
        </div>
        <div className="flex justify-between items-center px-4 py-3.5 border-b border-border-dim">
          <span className="text-fog text-xs">Due date</span>
          {loan.due_date ? (
            <span className={`text-sm font-medium font-mono ${status === 'overdue' ? 'text-overdue' : 'text-chalk'}`}>
              {format(new Date(loan.due_date), 'dd MMM yyyy')}
            </span>
          ) : (
            <span className="text-fog text-sm italic">None set</span>
          )}
        </div>
        <div className="flex justify-between items-center px-4 py-3.5 border-b border-border-dim">
          <span className="text-fog text-xs">Value</span>
          {loan.value ? (
            <span className="text-chalk text-sm font-medium font-mono">₹{loan.value}</span>
          ) : (
            <span className="text-fog text-sm italic">Not tracked</span>
          )}
        </div>
        <div className="flex justify-between items-start px-4 py-3.5">
          <span className="text-fog text-xs w-20 flex-shrink-0">Notes</span>
          {loan.notes ? (
            <span className="text-chalk text-sm font-medium text-right whitespace-pre-wrap">{loan.notes}</span>
          ) : (
            <span className="text-fog text-sm italic text-right">None</span>
          )}
        </div>
      </div>

      {loan.status === 'active' && (
        <div className="mt-6 mb-4">
          {!success ? (
            <button 
              onClick={handleMarkReturned}
              className="bg-lime text-ink font-bold rounded-full py-4 w-full text-base active:bg-lime-dim transition-colors"
            >
              Mark as returned
            </button>
          ) : (
            <button 
              disabled
              className="bg-lime/20 text-lime font-semibold rounded-full py-4 w-full text-base flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-5 h-5" strokeWidth={1.5} />
              Marked as returned
            </button>
          )}
        </div>
      )}
    </div>
  );
}
