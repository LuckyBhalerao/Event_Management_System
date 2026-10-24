import { Card, CardContent } from "@/components/ui/card";
import { 
  Zap, 
  ShieldCheck, 
  Users, 
  BarChart3, 
  CalendarDays, 
  QrCode, 
  Layers, 
  Lock
} from "lucide-react";

export const FeaturesSection = () => {
  const features = [
    {
      icon: Zap,
      title: "Real-Time RSVP & Seat Tracking",
      description: "Instant event capacity counters prevent overbooking with automated live waitlists and ticket confirmations.",
      gradient: "from-blue-500 to-indigo-600",
      badge: "Fast & Reliable"
    },
    {
      icon: ShieldCheck,
      title: "Role-Based Access Control",
      description: "Isolated student and administrator authorization gates. Dedicated administrative suites for orchestrating events.",
      gradient: "from-indigo-500 to-purple-600",
      badge: "Secure"
    },
    {
      icon: CalendarDays,
      title: "Multi-Category Event Discovery",
      description: "Smart categorization across Tech, Cultural, Sports, and Academic disciplines with instant multi-facet keyword search.",
      gradient: "from-emerald-500 to-teal-600",
      badge: "Intuitive"
    },
    {
      icon: BarChart3,
      title: "Executive Organizer Analytics",
      description: "Gain live visibility into student registration volumes, fill rates, and historical event engagement statistics.",
      gradient: "from-purple-500 to-pink-600",
      badge: "Data-Driven"
    },
    {
      icon: QrCode,
      title: "One-Click Pass Management",
      description: "Students can view, review, and manage registered event passes with zero paperwork friction.",
      gradient: "from-amber-500 to-orange-600",
      badge: "Paperless"
    },
    {
      icon: Layers,
      title: "Modern Modular Architecture",
      description: "Engineered with React 18, Vite, TypeScript, and TailwindCSS for sub-second page loads and responsive design.",
      gradient: "from-cyan-500 to-blue-600",
      badge: "Tech Stack"
    }
  ];

  return (
    <section id="features" className="py-24 px-4 sm:px-6 lg:px-8 bg-slate-900 text-white relative overflow-hidden">
      {/* Background ambient decorative glow */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-semibold border border-indigo-400/30 mb-4">
            <Lock className="w-3.5 h-3.5" /> Built for Scale & Simplicity
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-4">
            Engineered for Modern <span className="text-indigo-400">Campus Operations</span>
          </h2>
          <p className="text-slate-400 text-base sm:text-lg">
            A comprehensive suite of tools eliminating administrative bottlenecks while delivering a smooth experience for students.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <Card 
                key={idx}
                className="bg-slate-800/70 border border-slate-700/80 rounded-2xl p-6 hover:border-indigo-500/50 hover:bg-slate-800 transition-all duration-300 group shadow-lg"
              >
                <CardContent className="p-0 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center shadow-md group-hover:scale-105 transition-transform`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-400 bg-slate-900/80 px-2.5 py-1 rounded-full border border-slate-700">
                      {feature.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-white group-hover:text-indigo-300 transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

      </div>
    </section>
  );
};
