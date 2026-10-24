import { Button } from "@/components/ui/button";
import { CalendarRange, Sparkles, UserCheck, ShieldCheck, ArrowRight } from "lucide-react";

interface HeaderProps {
  onOpenLogin: (type: 'admin' | 'student') => void;
  onScrollToEvents?: () => void;
}

export const Header = ({ onOpenLogin, onScrollToEvents }: HeaderProps) => {
  return (
    <header className="glass-nav sticky top-0 z-50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          {/* Logo & Brand Identity */}
          <div className="flex items-center space-x-3.5 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="w-11 h-11 rounded-xl gradient-brand flex items-center justify-center shadow-lg shadow-indigo-500/25 ring-2 ring-indigo-400/30">
              <CalendarRange className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-heading font-extrabold text-xl tracking-tight text-slate-900">
                  Event<span className="text-indigo-600">Sync</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                  <Sparkles className="w-2.5 h-2.5 text-indigo-500" /> EMS v2
                </span>
              </div>
              <p className="text-xs font-medium text-slate-500 hidden sm:block">Event Management System</p>
            </div>
          </div>

          {/* Quick Nav Anchors */}
          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-600">
            <button 
              onClick={onScrollToEvents}
              className="hover:text-indigo-600 transition-colors"
            >
              Browse Events
            </button>
            <a href="#features" className="hover:text-indigo-600 transition-colors">
              Platform Features
            </a>
            <a href="#how-it-works" className="hover:text-indigo-600 transition-colors">
              How It Works
            </a>
            <a href="#about" className="hover:text-indigo-600 transition-colors">
              About
            </a>
          </nav>

          {/* Action Portals */}
          <div className="flex items-center space-x-3">
            <Button
              onClick={() => onOpenLogin('student')}
              variant="ghost"
              className="font-medium text-slate-700 hover:text-indigo-600 hover:bg-indigo-50/80 rounded-xl px-4 py-2 text-sm transition-all"
            >
              <UserCheck className="w-4 h-4 mr-2 text-indigo-600" />
              Student Login
            </Button>
            
            <Button
              onClick={() => onOpenLogin('admin')}
              className="bg-slate-900 hover:bg-indigo-600 text-white font-medium rounded-xl px-4 py-2 text-sm shadow-md shadow-slate-900/10 hover:shadow-indigo-500/25 transition-all duration-200 flex items-center gap-2 group"
            >
              <ShieldCheck className="w-4 h-4 text-indigo-400 group-hover:text-white transition-colors" />
              <span>Admin Portal</span>
              <ArrowRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
            </Button>
          </div>

        </div>
      </div>
    </header>
  );
};
