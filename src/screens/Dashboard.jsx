import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLoanStore, getLoanStatus } from '../store/useLoanStore';
import { CATEGORY_CONFIG } from '../utils/categoryConfig';
import { AlertCircle, ChevronRight, ArrowLeftRight } from 'lucide-react';
import { format } from 'date-fns';

export function Dashboard() {
  const { loans } = useLoanStore();
  const navigate = useNavigate();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(timer);
  }, []);

  const activeLoans = loans.filter(l => l.status === 'active');
  const lentOut = activeLoans.filter(l => l.direction === 'lent');
  const borrowed = activeLoans.filter(l => l.direction === 'borrowed');

  const totalLentValue = lentOut.reduce((sum, l) => sum + (Number(l.value) || 0), 0);
  const totalBorrowedValue = borrowed.reduce((sum, l) => sum + (Number(l.value) || 0), 0);

  const overdueCount = activeLoans.filter(l => getLoanStatus(l) === 'overdue').length;

  const categoryCounts = activeLoans.reduce((acc, loan) => {
    acc[loan.category] = (acc[loan.category] || 0) + 1;
    return acc;
  }, {});

  const sortedCategories = Object.entries(categoryCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([cat, count]) => ({ cat, count }));

  const recentLoans = [...loans].sort((a, b) => new Date(b.date_out) - new Date(a.date_out)).slice(0, 5);

  return (
    <div className={`transition-all duration-300 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}>
      <div className="mt-4 flex justify-between items-start">
        <div>
          <div className="text-fog text-sm">Hey there 👋</div>
          <div className="text-chalk text-2xl font-extrabold mt-0.5">Your overview</div>
        </div>
        <div className="w-10 h-10 bg-ink-raised rounded-full flex items-center justify-center text-lime font-bold text-sm">
          ME
        </div>
      </div>

      <div className="mt-4 flex gap-3 relative">
        <div className="absolute inset-0 bg-lime opacity-10 blur-2xl rounded-full z-0 pointer-events-none"></div>
        <div className="flex-1 bg-lime rounded-2xl p-5 relative z-10">
          <div className="text-ink/60 text-[10px] font-semibold uppercase tracking-widest">Lent Out</div>
          <div className="text-ink text-4xl font-extrabold font-mono leading-none mt-2">{lentOut.length}</div>
          <div className="text-ink/50 text-xs mt-1">items out</div>
          {totalLentValue > 0 && <div className="text-ink/60 text-xs mt-3 font-mono">₹{totalLentValue} out</div>}
        </div>

        <div className="flex-1 bg-ink-card border border-border-dim rounded-2xl p-5 relative z-10">
          <div className="text-fog text-[10px] font-semibold uppercase tracking-widest">Borrowed</div>
          <div className="text-borrowed text-4xl font-extrabold font-mono leading-none mt-2">{borrowed.length}</div>
          <div className="text-fog text-xs mt-1">from others</div>
          {totalBorrowedValue > 0 && <div className="text-fog text-xs mt-3 font-mono">₹{totalBorrowedValue} owed</div>}
        </div>
      </div>

      {activeLoans.length > 0 && (
        <div className="mt-4">
          <div className="w-full h-1.5 rounded-full bg-ink-raised overflow-hidden flex">
            {sortedCategories.map(({ cat, count }) => (
              <div 
                key={cat} 
                style={{ width: `${(count / activeLoans.length) * 100}%`, backgroundColor: CATEGORY_CONFIG[cat].color }}
              />
            ))}
          </div>
          <div className="mt-2 flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {sortedCategories.map(({ cat, count }) => {
              const Icon = CATEGORY_CONFIG[cat].icon;
              return (
                <div key={cat} className="bg-ink-raised rounded-full px-3 py-1 flex items-center gap-1.5 whitespace-nowrap">
                  <Icon size={12} color={CATEGORY_CONFIG[cat].color} strokeWidth={1.5} />
                  <span className="text-fog text-xs capitalize">{cat}</span>
                  <span className="text-chalk text-xs font-medium font-mono">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {overdueCount > 0 && (
        <div 
          onClick={() => navigate('/history')}
          className="mt-3 bg-overdue/10 border border-overdue/20 rounded-xl p-3 flex items-center gap-3 cursor-pointer"
        >
          <AlertCircle className="text-overdue w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
          <span className="text-overdue text-sm font-semibold flex-1">
            {overdueCount} item{overdueCount > 1 ? 's' : ''} overdue
          </span>
          <ChevronRight className="text-overdue w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
        </div>
      )}

      {loans.length > 0 ? (
        <div className="mt-5">
          <div className="flex justify-between items-end mb-2">
            <h2 className="text-chalk font-bold text-[15px]">Recent Activity</h2>
            <button onClick={() => navigate('/history')} className="text-lime text-sm">See all</button>
          </div>
          <div>
            {recentLoans.map(loan => {
              const Icon = CATEGORY_CONFIG[loan.category]?.icon || CATEGORY_CONFIG.other.icon;
              const color = CATEGORY_CONFIG[loan.category]?.color || CATEGORY_CONFIG.other.color;
              const isOverdue = getLoanStatus(loan) === 'overdue';
              
              return (
                <div 
                  key={loan.id} 
                  onClick={() => navigate(`/loan/${loan.id}`)}
                  className="py-3 border-b border-border-dim flex items-center cursor-pointer"
                >
                  <div className="w-9 h-9 bg-ink-raised rounded-xl flex-shrink-0 flex items-center justify-center">
                    <Icon size={16} color={color} strokeWidth={1.5} />
                  </div>
                  <div className="flex-1 ml-3 truncate">
                    <div className="text-chalk text-sm font-semibold leading-tight truncate">{loan.title}</div>
                    <div className="text-fog text-xs mt-0.5 truncate">{loan.person_name || 'Unknown'}</div>
                  </div>
                  <div className="text-right flex-shrink-0 ml-2">
                    {loan.direction === 'lent' ? (
                      <span className="inline-block bg-lime/15 text-lime text-[10px] font-semibold rounded-full px-2 py-0.5">Lent</span>
                    ) : (
                      <span className="inline-block bg-borrowed/15 text-borrowed text-[10px] font-semibold rounded-full px-2 py-0.5">Borrowed</span>
                    )}
                    <div className={`text-[10px] mt-1 font-mono ${isOverdue ? 'text-overdue font-semibold' : 'text-fog'}`}>
                      {loan.due_date ? format(new Date(loan.due_date), 'dd MMM') : 'No due date'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="mt-20 flex flex-col items-center text-center">
          <ArrowLeftRight className="text-fog w-11 h-11" strokeWidth={1} />
          <h2 className="text-chalk font-bold text-lg mt-4">Nothing tracked yet</h2>
          <p className="text-fog text-sm mt-1">Tap + to log your first loan</p>
          <button 
            onClick={() => navigate('/add')}
            className="bg-lime text-ink font-semibold rounded-full px-6 py-3 mt-6 text-sm"
          >
            Add your first loan
          </button>
        </div>
      )}
    </div>
  );
}
