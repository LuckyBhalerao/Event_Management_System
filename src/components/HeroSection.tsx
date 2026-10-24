import { Button } from "@/components/ui/button";
import { 
  Calendar, 
  ShieldCheck, 
  Sparkles, 
  ArrowDown, 
  Users, 
  CheckCircle2, 
  TrendingUp, 
  Zap,
  Code2,
  Palette,
  Trophy,
  GraduationCap
} from "lucide-react";

interface HeroSectionProps {
  onOpenLogin: (type: 'admin' | 'student') => void;
  onScrollToEvents: () => void;
  onSelectCategory?: (category: string) => void;
}

export const HeroSection = ({ onOpenLogin, onScrollToEvents, onSelectCategory }: HeroSectionProps) => {
  const categories = [
    { label: "Technology", icon: Code2, color: "text-blue-600 bg-blue-50 border-blue-200" },
    { label: "Cultural", icon: Palette, color: "text-purple-600 bg-purple-50 border-purple-200" },
    { label: "Sports", icon: Trophy, color: "text-emerald-600 bg-emerald-50 border-emerald-200" },
    { label: "Academic", icon: GraduationCap, color: "text-amber-600 bg-amber-50 border-amber-200" },
  ];

  return (
    <section className="relative pt-12 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
      <div className="max-w-6xl mx-auto text-center">
        
        {/* Release Pill Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50/90 border border-indigo-200/80 text-xs font-semibold text-indigo-700 shadow-sm mb-8 hover:bg-indigo-100/80 transition-all cursor-default">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Next-Generation Event Management System v2.0</span>
          <span className="text-indigo-400">•</span>
          <span className="inline-flex items-center gap-1 text-slate-600 font-normal">
            <Zap className="w-3 h-3 text-amber-500" /> Instant RSVPs & Real-Time Sync
          </span>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-slate-900 leading-[1.15] mb-6">
          Orchestrate & Discover <br className="hidden sm:inline" />
          <span className="gradient-text-vibrant">
            Campus Events Seamlessly
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-lg sm:text-xl text-slate-600 max-w-3xl mx-auto mb-10 leading-relaxed font-normal">
          An intuitive, centralized Event Management System engineered for modern universities, 
          student communities, and organizers. Discover exciting gatherings, register in seconds, 
          and manage registrations with precision.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-14">
          <Button
            size="lg"
            onClick={onScrollToEvents}
            className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-8 py-6 rounded-xl shadow-lg shadow-indigo-500/25 transition-all duration-200 flex items-center justify-center gap-2.5 group"
          >
            <Calendar className="w-5 h-5 text-indigo-200 group-hover:scale-110 transition-transform" />
            <span>Explore All Events</span>
            <ArrowDown className="w-4 h-4 opacity-70 group-hover:translate-y-0.5 transition-transform" />
          </Button>

          <Button
            size="lg"
            variant="outline"
            onClick={() => onOpenLogin('student')}
            className="w-full sm:w-auto bg-white/90 hover:bg-slate-50 border-slate-200 text-slate-800 font-semibold px-7 py-6 rounded-xl shadow-sm hover:border-indigo-300 transition-all duration-200 flex items-center justify-center gap-2"
          >
            <Users className="w-5 h-5 text-indigo-600" />
            <span>Student Registration</span>
          </Button>

          <Button
            size="lg"
            variant="ghost"
            onClick={() => onOpenLogin('admin')}
            className="w-full sm:w-auto text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 font-medium px-5 py-6 rounded-xl transition-all flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4 text-slate-500" />
            <span>Admin Portal</span>
          </Button>
        </div>

        {/* Category Quick Filters */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-16">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 mr-1">Trending Topics:</span>
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.label}
                onClick={() => {
                  if (onSelectCategory) onSelectCategory(cat.label);
                  onScrollToEvents();
                }}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border text-xs font-semibold transition-all hover:scale-105 active:scale-95 ${cat.color}`}
              >
                <Icon className="w-3.5 h-3.5" />
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Live Metrics Showcase */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto p-4 sm:p-6 rounded-2xl glass-card border border-slate-200/80 shadow-xl shadow-indigo-500/5">
          <div className="p-3 text-center border-r border-slate-100 last:border-0">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">1,500+</div>
            <div className="text-xs font-medium text-slate-500 mt-0.5 flex items-center justify-center gap-1">
              <Users className="w-3.5 h-3.5 text-indigo-500" /> Active Students
            </div>
          </div>

          <div className="p-3 text-center border-r border-slate-100 last:border-0">
            <div className="text-2xl sm:text-3xl font-extrabold text-indigo-600">99.2%</div>
            <div className="text-xs font-medium text-slate-500 mt-0.5 flex items-center justify-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Verified RSVPs
            </div>
          </div>

          <div className="p-3 text-center border-r border-slate-100 last:border-0">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">100+</div>
            <div className="text-xs font-medium text-slate-500 mt-0.5 flex items-center justify-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-purple-500" /> Yearly Events
            </div>
          </div>

          <div className="p-3 text-center">
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600">Zero</div>
            <div className="text-xs font-medium text-slate-500 mt-0.5 flex items-center justify-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-cyan-500" /> Friction & Queues
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
