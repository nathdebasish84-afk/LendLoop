import { cloneElement } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { House, Clock, SlidersHorizontal, Plus } from 'lucide-react';
import { InstallPrompt } from './InstallPrompt';

export function Layout() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-ink">
      <header className="fixed top-0 left-0 right-0 h-14 bg-ink border-b border-border-dim z-40">
        <div className="flex items-center justify-between px-5 h-full max-w-md mx-auto">
          <h1 className="font-sans font-bold text-chalk text-lg tracking-tight">
            LendLoop
          </h1>
        </div>
      </header>

      <main className="pt-14 pb-20 px-5 max-w-md mx-auto min-h-screen">
        <Outlet />
      </main>

      <div className="fixed bottom-0 left-0 right-0 z-50 pointer-events-none">
        <div className="max-w-md mx-auto relative h-full">
          <button 
            onClick={() => navigate('/add')}
            className="absolute bottom-20 right-5 w-[52px] h-[52px] bg-lime rounded-full flex items-center justify-center shadow-none pointer-events-auto"
          >
            <Plus className="text-ink w-[22px] h-[22px]" strokeWidth={2.5} />
          </button>
        </div>
      </div>

      <InstallPrompt />

      <nav className="fixed bottom-0 left-0 right-0 h-16 bg-ink-card border-t border-border-dim z-40 pb-[env(safe-area-inset-bottom)]">
        <div className="flex justify-around items-center h-full max-w-md mx-auto">
          <NavItem to="/" icon={<House strokeWidth={1.5} className="w-6 h-6" />} label="Home" />
          <NavItem to="/history" icon={<Clock strokeWidth={1.5} className="w-6 h-6" />} label="History" />
          <NavItem to="/settings" icon={<SlidersHorizontal strokeWidth={1.5} className="w-6 h-6" />} label="Settings" />
        </div>
      </nav>
    </div>
  );
}

function NavItem({ to, icon, label }) {
  return (
    <NavLink 
      to={to} 
      className={({ isActive }) => 
        `flex flex-col items-center justify-center w-16 h-full ${isActive ? 'text-ink' : 'text-fog'}`
      }
    >
      {({ isActive }) => (
        <>
          <div className={`${isActive ? 'bg-lime rounded-full px-3 py-1 mb-0.5' : ''}`}>
            {cloneElement(icon, { className: 'w-5 h-5' })}
          </div>
          {isActive && <span className="text-lime text-[10px] font-medium leading-none">{label}</span>}
        </>
      )}
    </NavLink>
  );
}
