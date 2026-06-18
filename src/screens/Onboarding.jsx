import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Wallet, ShieldCheck, Zap } from 'lucide-react';

export function Onboarding({ onComplete }) {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);

  const handleFinish = () => {
    localStorage.setItem('lendloop_onboarding_done', 'true');
    if (onComplete) onComplete();
    navigate('/', { replace: true });
  };

  const steps = [
    {
      title: "Take control of your favors",
      desc: "Track everything you lend to friends and family in one beautiful place.",
      icon: <Wallet className="text-lime w-12 h-12" strokeWidth={1.5} />,
      color: "bg-lime"
    },
    {
      title: "Never forget a debt",
      desc: "Keep a clean log of what you owe others. Transparency builds better bonds.",
      icon: <ShieldCheck className="text-borrowed w-12 h-12" strokeWidth={1.5} />,
      color: "bg-borrowed"
    },
    {
      title: "Fast & Private",
      desc: "Local-first storage ensures your data stays on your device. Always snappy.",
      icon: <Zap className="text-lime w-12 h-12" strokeWidth={1.5} />,
      color: "bg-lime"
    }
  ];

  return (
    <div className="fixed inset-0 z-[100] bg-ink flex flex-col overflow-hidden">
      {/* Hero Image Area */}
      <div className="relative h-[55%] w-full overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-ink z-10" />
        
        {/* Abstract Premium Visual */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-64 h-64 bg-lime/20 rounded-full blur-[100px] animate-pulse" />
          <div className="w-48 h-48 bg-borrowed/10 rounded-full blur-[80px] absolute -top-10 -right-10" />
        </div>

        <div className="absolute inset-0 flex flex-col items-center justify-center z-20 px-10 text-center">
          <div className="mb-6 p-4 bg-ink-card border border-border-dim rounded-3xl">
            {steps[step].icon}
          </div>
          <h1 className="text-chalk text-4xl font-extrabold tracking-tighter leading-[1.1]">
            {steps[step].title}
          </h1>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 px-8 pb-12 flex flex-col justify-between">
        <div className="text-center">
          <p className="text-fog text-lg leading-relaxed max-w-[280px] mx-auto">
            {steps[step].desc}
          </p>
          
          {/* Pagination Dots */}
          <div className="flex justify-center gap-2 mt-8">
            {steps.map((_, i) => (
              <div 
                key={i} 
                className={`h-1.5 rounded-full transition-all duration-300 ${i === step ? 'w-6 bg-lime' : 'w-1.5 bg-ink-raised'}`}
              />
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {step < steps.length - 1 ? (
            <button 
              onClick={() => setStep(step + 1)}
              className="w-full bg-lime text-ink font-bold py-5 rounded-full flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
            >
              Continue
              <ArrowRight size={20} strokeWidth={2.5} />
            </button>
          ) : (
            <button 
              onClick={handleFinish}
              className="w-full bg-lime text-ink font-bold py-5 rounded-full flex items-center justify-center gap-2 animate-in fade-in slide-in-from-bottom-4 duration-500"
            >
              Get Started
            </button>
          )}
          
          <button 
            onClick={handleFinish}
            className="w-full text-fog text-sm font-medium py-2"
          >
            Skip for now
          </button>
        </div>
      </div>
    </div>
  );
}
