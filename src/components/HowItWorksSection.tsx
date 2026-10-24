import { Search, Ticket, CheckCircle2, ArrowRight } from "lucide-react";

export const HowItWorksSection = () => {
  const steps = [
    {
      step: "01",
      icon: Search,
      title: "Discover & Filter Events",
      desc: "Browse by department, category, or schedule. Search by keywords to find technical workshops, hackathons, or sports matches."
    },
    {
      step: "02",
      icon: Ticket,
      title: "1-Click Instant RSVP",
      desc: "Sign in with your student credentials and secure entry in a single click with instant capacity updates and pass confirmation."
    },
    {
      step: "03",
      icon: CheckCircle2,
      title: "Attend & Manage Schedule",
      desc: "Check real-time session dates, locations, and timings from your personalized dashboard with zero physical tickets required."
    }
  ];

  return (
    <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 bg-white/60 border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-md border border-indigo-100">
            Simple 3-Step Flow
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-3">
            How The Platform Works
          </h2>
          <p className="text-slate-600 text-sm sm:text-base mt-2">
            Engineered to streamline event access for both students and event directors.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {steps.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div 
                key={idx}
                className="relative p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-3xl font-black text-slate-200 tracking-tighter">
                    {item.step}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900 mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
