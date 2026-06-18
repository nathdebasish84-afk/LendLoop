import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLoanStore, getLoanStatus } from '../store/useLoanStore';
import { Search, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { CATEGORY_CONFIG } from '../utils/categoryConfig';

export function History() {
  const { loans } = useLoanStore();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [directionFilter, setDirectionFilter] = useState('all'); // all, lent, borrowed
  const [categoryFilter, setCategoryFilter] = useState('all');

  const filteredLoans = loans.filter(loan => {
    if (directionFilter !== 'all' && loan.direction !== directionFilter) return false;
    if (categoryFilter !== 'all' && loan.category !== categoryFilter) return false;
    
    if (search) {
      const q = search.toLowerCase();
      const personName = loan.person_name ? loan.person_name.toLowerCase() : '';
      return loan.title.toLowerCase().includes(q) || personName.includes(q);
    }
    return true;
  }).sort((a, b) => new Date(b.date_out) - new Date(a.date_out));

  const groupedLoans = filteredLoans.reduce((groups, loan) => {
    const monthYear = format(new Date(loan.date_out), 'MMMM yyyy');
    if (!groups[monthYear]) {
      groups[monthYear] = [];
    }
    groups[monthYear].push(loan);
    return groups;
  }, {});

  const categories = Object.keys(CATEGORY_CONFIG);

  return (
    <div className="pb-10">
      <h1 className="text-chalk text-2xl font-extrabold mt-4 mb-4">History</h1>

      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-3">
        <button 
          onClick={() => setDirectionFilter('all')}
          className={`px-4 py-1.5 text-sm rounded-full whitespace-nowrap transition-colors ${directionFilter === 'all' ? 'bg-lime text-ink font-semibold' : 'bg-ink-raised text-fog border border-border-dim'}`}
        >
          All
        </button>
        <button 
          onClick={() => setDirectionFilter('lent')}
          className={`px-4 py-1.5 text-sm rounded-full whitespace-nowrap transition-colors ${directionFilter === 'lent' ? 'bg-lime text-ink font-semibold' : 'bg-ink-raised text-fog border border-border-dim'}`}
        >
          Lent
        </button>
        <button 
          onClick={() => setDirectionFilter('borrowed')}
          className={`px-4 py-1.5 text-sm rounded-full whitespace-nowrap transition-colors ${directionFilter === 'borrowed' ? 'bg-lime text-ink font-semibold' : 'bg-ink-raised text-fog border border-border-dim'}`}
        >
          Borrowed
        </button>
        
        <div className="w-px h-5 bg-border-dim self-center mx-1 flex-shrink-0" />
        
        <button 
          onClick={() => setCategoryFilter('all')}
          className={`px-4 py-1.5 text-sm rounded-full whitespace-nowrap transition-colors ${categoryFilter === 'all' ? 'bg-lime text-ink font-semibold' : 'bg-ink-raised text-fog border border-border-dim'}`}
        >
          All Categories
        </button>
        {categories.map(cat => (
          <button 
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-4 py-1.5 text-sm rounded-full capitalize whitespace-nowrap transition-colors ${categoryFilter === cat ? 'bg-lime text-ink font-semibold' : 'bg-ink-raised text-fog border border-border-dim'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="relative mb-4">
        <Search className="w-4 h-4 text-fog absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
        <input 
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search items or people..."
          className="w-full bg-ink-raised border border-white/10 rounded-xl pl-9 pr-4 py-3 text-chalk text-sm placeholder-fog/50 outline-none focus:border-lime/40"
        />
      </div>

      {Object.keys(groupedLoans).length > 0 ? (
        <div>
          {Object.keys(groupedLoans).map(month => (
            <div key={month} className="mb-6">
              <div className="text-fog text-[10px] uppercase tracking-widest py-2 border-b border-border-dim mb-1 sticky top-14 bg-ink z-10">
                {month}
              </div>
              <div>
                {groupedLoans[month].map(loan => {
                  const Icon = CATEGORY_CONFIG[loan.category]?.icon || CATEGORY_CONFIG.other.icon;
                  const color = CATEGORY_CONFIG[loan.category]?.color || CATEGORY_CONFIG.other.color;
                  const isOverdue = getLoanStatus(loan) === 'overdue';

                  return (
                    <div 
                      key={loan.id} 
                      onClick={() => navigate(`/loan/${loan.id}`)}
                      className="py-3 border-b border-border-dim flex items-center cursor-pointer opacity-90 hover:opacity-100"
                    >
                      <div className="w-9 h-9 bg-ink-raised rounded-xl flex-shrink-0 flex items-center justify-center relative">
                        <Icon size={16} color={color} strokeWidth={1.5} />
                        {loan.status === 'returned' && (
                          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-ink-card rounded-full flex items-center justify-center border border-border-dim">
                            <div className="w-2 h-2 bg-borrowed rounded-full" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 ml-3 truncate">
                        <div className={`text-sm font-semibold leading-tight truncate ${loan.status === 'returned' ? 'text-fog' : 'text-chalk'}`}>
                          {loan.title}
                        </div>
                        <div className="text-fog text-xs mt-0.5 truncate">{loan.person_name || 'Unknown'}</div>
                      </div>
                      <div className="text-right flex-shrink-0 ml-2">
                        {loan.direction === 'lent' ? (
                          <span className={`inline-block text-[10px] font-semibold rounded-full px-2 py-0.5 ${loan.status === 'returned' ? 'bg-ink-raised text-fog' : 'bg-lime/15 text-lime'}`}>Lent</span>
                        ) : (
                          <span className={`inline-block text-[10px] font-semibold rounded-full px-2 py-0.5 ${loan.status === 'returned' ? 'bg-ink-raised text-fog' : 'bg-borrowed/15 text-borrowed'}`}>Borrowed</span>
                        )}
                        <div className={`text-[10px] mt-1 font-mono ${loan.status === 'returned' ? 'text-fog' : (isOverdue ? 'text-overdue font-semibold' : 'text-fog')}`}>
                          {loan.status === 'returned' ? 'Returned' : (loan.due_date ? format(new Date(loan.due_date), 'dd MMM') : '')}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-20 flex flex-col items-center text-center">
          <Clock className="w-10 h-10 text-fog" strokeWidth={1} />
          <h2 className="text-chalk font-bold text-lg mt-4">Nothing here</h2>
          <p className="text-fog text-sm mt-1">Your tracked loans will appear here</p>
        </div>
      )}
    </div>
  );
}
